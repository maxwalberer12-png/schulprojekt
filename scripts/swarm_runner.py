#!/usr/bin/env python
"""Robust External Swarm Runner for Autonomous Task Execution."""

from __future__ import annotations

import argparse
import json
import os
import re
import shlex
import shutil
import subprocess
import sys
import time
from pathlib import Path
from typing import Dict, List, Optional, Sequence, Tuple

# Windows / POSIX lock support
try:
    import msvcrt
except ImportError:
    msvcrt = None

try:
    import fcntl
except ImportError:
    fcntl = None


class SwarmError(Exception):
    """Base error for swarm runner."""


class SwarmLockError(SwarmError):
    """Raised when runner lock cannot be acquired."""


class TaskPlanError(SwarmError):
    """Raised when task plan is invalid or malformed."""


class ValidationError(SwarmError):
    """Raised when task validation fails."""


class PartialWorkHaltError(SwarmError):
    """Raised when an attempt leaves dirty partial work."""


class Task:
    def __init__(self, id: str, status: str, complexity: str, title: str, files: List[str], verify: str):
        self.id = id
        self.status = status
        self.complexity = complexity
        self.title = title
        self.files = files
        self.verify = verify

    def __repr__(self) -> str:
        return f"Task(id={self.id!r}, status={self.status!r}, complexity={self.complexity!r}, title={self.title!r})"


class FileLock:
    def __init__(self, lock_file_path: Path):
        self.lock_file_path = lock_file_path
        self._fp = None

    def acquire(self) -> None:
        self.lock_file_path.parent.mkdir(parents=True, exist_ok=True)
        try:
            self._fp = open(self.lock_file_path, "a+b")
            if msvcrt:
                self._fp.seek(0)
                # Try to lock 1 byte non-blocking
                msvcrt.locking(self._fp.fileno(), msvcrt.LK_NBLCK, 1)
            elif fcntl:
                fcntl.flock(self._fp.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
            else:
                # Fallback: simple pid check if neither is available
                pass
            self._fp.seek(0)
            self._fp.truncate()
            self._fp.write(f"{os.getpid()}\n".encode("utf-8"))
            self._fp.flush()
        except (OSError, IOError) as exc:
            if self._fp:
                try:
                    self._fp.close()
                except Exception:
                    pass
                self._fp = None
            raise SwarmLockError(f"Could not acquire swarm lock at {self.lock_file_path}: {exc}") from exc

    def release(self) -> None:
        if self._fp:
            try:
                if msvcrt:
                    self._fp.seek(0)
                    msvcrt.locking(self._fp.fileno(), msvcrt.LK_UNLCK, 1)
                elif fcntl:
                    fcntl.flock(self._fp.fileno(), fcntl.LOCK_UN)
                self._fp.close()
            except Exception:
                pass
            finally:
                self._fp = None

    def __enter__(self):
        self.acquire()
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        self.release()


def parse_tasks(content: str) -> List[Task]:
    """Parse tasks from SWARM_TASKS.md format."""
    tasks: List[Task] = []
    seen_ids = set()

    # Exact heading format: ## TASK-001 [TODO] [STANDARD] Title
    heading_re = re.compile(r"^##\s+(TASK-[A-Za-z0-9_-]+)\s+\[([A-Z_]+)\]\s+\[(STANDARD|COMPLEX)\]\s+(.+)$")
    files_re = re.compile(r"^Files:\s*(.*)$")
    verify_re = re.compile(r"^Verify:\s*(.*)$")

    current_task: Optional[Dict] = None

    def finalize_task(t: Dict):
        t_id = t["id"]
        if t_id in seen_ids:
            raise TaskPlanError(f"Duplicate task ID found: {t_id}")
        seen_ids.add(t_id)

        # Extract file paths from backticks or comma list
        files_raw = t.get("files_raw", "")
        backtick_files = re.findall(r"`([^`]+)`", files_raw)
        if backtick_files:
            file_list = [f.strip() for f in backtick_files if f.strip()]
        else:
            file_list = [f.strip() for f in files_raw.split(",") if f.strip()]

        # Check max 3 implementation files plus SWARM_TASKS.md
        impl_files = [f for f in file_list if f != "SWARM_TASKS.md"]
        if len(impl_files) > 3:
            raise TaskPlanError(f"Task {t_id} specifies {len(impl_files)} implementation files (max allowed is 3): {impl_files}")

        verify_raw = t.get("verify_raw", "").strip()
        # Extract verify command if enclosed in backticks
        verify_match = re.search(r"`([^`]+)`", verify_raw)
        verify_cmd = verify_match.group(1).strip() if verify_match else verify_raw
        if not impl_files or not verify_cmd:
            raise TaskPlanError(f"Task {t_id} requires files and a verification command")
        if t["status"] not in ("TODO", "DONE"):
            raise TaskPlanError(f"Invalid task status: {t['status']}")
        for file in file_list:
            path = Path(file)
            if path.is_absolute() or ".." in path.parts or "\\" in file or any(x in file.lower() for x in ("supabase", ".env", "auth")) or file == "middleware.ts":
                raise TaskPlanError(f"Forbidden task path: {file}")

        tasks.append(Task(
            id=t_id,
            status=t["status"],
            complexity=t["complexity"],
            title=t["title"],
            files=file_list,
            verify=verify_cmd,
        ))

    for line in content.splitlines():
        line_stripped = line.strip()
        h_match = heading_re.match(line_stripped)
        if h_match:
            if current_task:
                finalize_task(current_task)
            current_task = {
                "id": h_match.group(1),
                "status": h_match.group(2),
                "complexity": h_match.group(3),
                "title": h_match.group(4).strip(),
                "files_raw": "",
                "verify_raw": "",
            }
            continue

        if current_task:
            f_match = files_re.match(line_stripped)
            if f_match:
                current_task["files_raw"] = f_match.group(1)
                continue
            v_match = verify_re.match(line_stripped)
            if v_match:
                current_task["verify_raw"] = v_match.group(1)
                continue

    if current_task:
        finalize_task(current_task)

    return tasks


def get_model_pipeline(complexity: str) -> List[Tuple[str, str]]:
    """COMPLEX: gemini-4-argon then claude-opus-5-5-high then claude-sonnet-5-5-high via antigravity.
    STANDARD: gemini-4-argon then claude-sonnet-5-5-high then claude-opus-5-5-high via antigravity.
    """
    if complexity.upper() == "COMPLEX":
        return [
            ("gemini-4-argon", "antigravity"),
            ("claude-opus-5-5-high", "antigravity"),
            ("claude-sonnet-5-5-high", "antigravity"),
        ]
    else:
        return [
            ("gemini-4-argon", "antigravity"),
            ("claude-sonnet-5-5-high", "antigravity"),
            ("claude-opus-5-5-high", "antigravity"),
        ]


def parse_verify_command(cmd_str: str, repo_root: Path) -> List[str]:
    """Parse verification command without shell=True, resolving node/npx/npm on Windows."""
    is_windows = os.name == "nt"
    # Use shlex with posix=False on Windows to preserve Windows paths/quotes properly
    parts = shlex.split(cmd_str, posix=not is_windows)
    if not parts:
        raise ValidationError("Empty verify command")

    exe = parts[0]
    args = parts[1:]

    # Normalise node/npm/npx/python execution
    if exe == "node":
        node_exe = shutil.which("node") or "node"
        if args and not args[0].startswith("-"):
            script_candidate = repo_root / args[0]
            if script_candidate.exists():
                args[0] = str(script_candidate)
        return [node_exe] + args
    elif exe in ("npm", "npx"):
        cmd_path = shutil.which(exe) or shutil.which(f"{exe}.cmd") or shutil.which(f"{exe}.exe") or exe
        return [cmd_path] + args
    elif exe in ("python", "python3"):
        py_exe = sys.executable
        return [py_exe] + args
    else:
        resolved = shutil.which(exe)
        if resolved:
            return [resolved] + args
        return parts


def run_process_tree(cmd: Sequence[str], cwd: Path, timeout_seconds: int) -> Tuple[int, str, str, bool]:
    """Run command with process tree watchdog termination.
    Returns (exit_code, stdout, stderr, timed_out).
    """
    timed_out = False
    is_windows = os.name == "nt"

    kwargs = {
        "cwd": str(cwd),
        "stdout": subprocess.PIPE,
        "stderr": subprocess.PIPE,
        "text": True,
        "encoding": "utf-8",
        "errors": "replace",
    }

    if not is_windows:
        kwargs["preexec_fn"] = os.setsid

    proc = subprocess.Popen(cmd, **kwargs)
    try:
        stdout, stderr = proc.communicate(timeout=timeout_seconds)
        exit_code = proc.returncode
    except subprocess.TimeoutExpired:
        timed_out = True
        if is_windows:
            # Kill process tree via taskkill
            try:
                subprocess.run(["taskkill", "/F", "/T", "/PID", str(proc.pid)], capture_output=True)
            except Exception:
                proc.kill()
        else:
            try:
                import signal
                os.killpg(os.getpgid(proc.pid), signal.SIGKILL)
            except Exception:
                proc.kill()
        stdout, stderr = proc.communicate()
        exit_code = -1

    return exit_code, stdout or "", stderr or "", timed_out


def run_git(args: Sequence[str], cwd: Path) -> subprocess.CompletedProcess:
    return subprocess.run(["git"] + list(args), cwd=str(cwd), capture_output=True, text=True, check=True)


def check_git_clean(cwd: Path) -> Tuple[bool, List[str]]:
    """Check if git status is clean, ignoring .swarm directory."""
    res = subprocess.run(["git", "status", "--porcelain"], cwd=str(cwd), capture_output=True, text=True)
    lines = res.stdout.splitlines()
    dirty = []
    for line in lines:
        entry = line[3:].strip()
        # Ignore .swarm files
        if entry.startswith(".swarm/") or entry == ".swarm":
            continue
        dirty.append(line)
    return len(dirty) == 0, dirty


def build_task_prompt(task: Task, repo_root: Path) -> str:
    files_str = ", ".join(task.files)
    plan = (repo_root / "SWARM_TASKS.md").read_text(encoding="utf-8")
    block = re.search(r"(?ms)^## " + re.escape(task.id) + r" \[.*?(?=^## TASK-|\Z)", plan)
    if not block:
        raise TaskPlanError(f"Missing task description for {task.id}")
    return f"""You are an autonomous engineering agent executing task {task.id}.

Context and Guidelines:
1. Read ARCHITECTURE.md, DESIGN_SYSTEM.md, AGENTS.md, and the exact task requirements below.
2. Plan necessary types; use the actual delegate_task tool to delegate implementation to the configured gemini-3.8-flash worker. Follow TDD: failing test first, then implementation. Wait for and review the worker's actual result before proceeding. Do not ask workers to commit or mark tasks DONE.
3. Independently run `npx tsc --noEmit`, the verification command and `git diff --check`, then inspect `git diff`. You may use `node node_modules/typescript/bin/tsc --noEmit` as the equivalent local compiler invocation. Read faecher/README.md, relevant index, PROJECT_RULES.md and ARBEITSBLATT_QUALITAET.md. Use only current task files, no broad scans.
4. STRICT SCOPE CONSTRAINT: You may only modify the files designated for this task:
   Allowed Files: {files_str}, SWARM_TASKS.md
5. STRICT SECURITY CONSTRAINT: Absolutely NO changes to Supabase, authentication, or environment configurations (.env / supabase / auth).
6. Only when tests and verification command pass completely, update {task.id} in SWARM_TASKS.md from [TODO] to [DONE].
7. Commit all work with a commit message containing the task ID: '{task.id}'.

TASK DETAILS:
Task ID: {task.id}
Complexity: {task.complexity}
Title: {task.title}
Designated Files: {files_str}
Verification Command: {task.verify}

FULL CURRENT TASK (all acceptance criteria are binding):
{block.group(0)}
"""


def is_quota_or_empty_failure(exit_code: int, stdout: str, stderr: str) -> bool:
    if exit_code == 0:
        # For exit_code 0, only empty stdout & stderr indicates empty failure; never mistake normal text mentioning quota/fallback for failure
        return not stdout.strip() and not stderr.strip()

    output = f"{stderr}\n{stdout}".lower()
    indicators = [
        "quota",
        "rate limit",
        "ratelimit",
        "429",
        "resource exhausted",
        "resource_exhausted",
        "credits",
        "insufficient",
        "capacity",
        "overloaded",
    ]
    return any(ind in output for ind in indicators)


def validate_task_execution(
    task: Task,
    repo_root: Path,
    baseline_commit: str,
    initial_tasks_content: str,
) -> None:
    """Independently validate that task execution succeeded according to strict rules."""
    tasks_file = repo_root / "SWARM_TASKS.md"
    if not tasks_file.exists():
        raise ValidationError("SWARM_TASKS.md missing after execution")

    new_tasks_content = tasks_file.read_text(encoding="utf-8")
    new_tasks = parse_tasks(new_tasks_content)
    current_task = next((t for t in new_tasks if t.id == task.id), None)
    if not current_task:
        raise ValidationError(f"Task {task.id} not found in SWARM_TASKS.md after run")
    if current_task.status != "DONE":
        raise ValidationError(f"Task status is {current_task.status}, expected DONE")

    # Status tampering detection: check that ONLY current task status was changed
    old_tasks = parse_tasks(initial_tasks_content)
    old_tasks_map = {t.id: t.status for t in old_tasks}
    for nt in new_tasks:
        if nt.id == task.id:
            continue
        if nt.id not in old_tasks_map:
            raise ValidationError(f"Task plan altered: unexpected task {nt.id} added")
        if nt.status != old_tasks_map[nt.id]:
            raise ValidationError(f"Status tampering detected: task {nt.id} status changed from {old_tasks_map[nt.id]} to {nt.status}")
    expected_plan = re.sub(r"(?m)^(## " + re.escape(task.id) + r" )\[TODO\]", r"\1[DONE]", initial_tasks_content, count=1)
    if new_tasks_content != expected_plan:
        raise ValidationError("Task plan altered beyond the current TODO to DONE transition")

    # Git checks
    curr_commit = run_git(["rev-parse", "HEAD"], repo_root).stdout.strip()
    if curr_commit == baseline_commit:
        raise ValidationError(f"No git commit made for task {task.id}")

    # Baseline is ancestor
    try:
        run_git(["merge-base", "--is-ancestor", baseline_commit, curr_commit], repo_root)
    except subprocess.CalledProcessError:
        raise ValidationError(f"Baseline commit {baseline_commit} is not ancestor of current HEAD {curr_commit}")

    # Check commit message contains task ID
    commit_msg = run_git(["log", "-1", "--format=%B"], repo_root).stdout
    if task.id not in commit_msg:
        raise ValidationError(f"Commit message missing task ID {task.id}: {commit_msg.strip()}")

    # Check diff scope
    diff_files = run_git(["diff", "--name-only", baseline_commit, curr_commit], repo_root).stdout.splitlines()
    allowed_files = set(task.files) | {"SWARM_TASKS.md"}

    # Normalize separators for path comparison
    def norm(p: str) -> str:
        return p.replace("\\", "/").strip()

    norm_allowed = {norm(f) for f in allowed_files}
    for df in diff_files:
        ndf = norm(df)
        if ndf not in norm_allowed:
            raise ValidationError(f"Scope violation: modified unallowed file {df}. Allowed: {norm_allowed}")
        # Check no supabase / auth / env changes
        if any(keyword in ndf.lower() for keyword in ["supabase", "auth", ".env"]):
            raise ValidationError(f"Forbidden file modification detected: {df}")

    run_git(["diff", "--check", baseline_commit, curr_commit], repo_root)

    # Working tree clean
    is_clean, dirty = check_git_clean(repo_root)
    if not is_clean:
        raise ValidationError(f"Working tree not clean after commit: {dirty}")

    # Run TypeScript check: node_modules/typescript/bin/tsc --noEmit
    tsc_script = repo_root / "node_modules" / "typescript" / "bin" / "tsc"
    if not tsc_script.is_file():
        raise ValidationError("TypeScript compiler missing; install project dependencies before running")
    node_exe = shutil.which("node") or "node"
    code, out, err, timed_out = run_process_tree([node_exe, str(tsc_script), "--noEmit"], repo_root, 180)
    if timed_out or code != 0:
        raise ValidationError(f"TypeScript compilation check failed:\n{out}\n{err}")
    print("Independent TypeScript check: PASS (0 errors)")

    # Run task verification command
    if task.verify:
        verify_cmd = parse_verify_command(task.verify, repo_root)
        v_code, v_out, v_err, v_timeout = run_process_tree(verify_cmd, repo_root, timeout_seconds=600)
        if v_timeout or v_code != 0:
            raise ValidationError(f"Task verification command failed (exit {v_code}, timeout {v_timeout}):\n{v_out}\n{v_err}")
        print(f"Independent verification PASS: {task.verify}\n{v_out}\n{v_err}")
    is_clean, dirty = check_git_clean(repo_root)
    if not is_clean:
        raise ValidationError(f"Verification modified the working tree: {dirty}")


class SwarmRunner:
    def __init__(
        self,
        repo_root: Path,
        task_target: Optional[str] = None,
        once: bool = False,
        max_tasks: Optional[int] = None,
        dry_run: bool = False,
        timeout: int = 1800,
        cooldown: int = 120,
        max_failures: int = 3,
    ):
        self.repo_root = repo_root.resolve()
        self.task_target = task_target
        self.once = once
        self.max_tasks = max_tasks
        self.dry_run = dry_run
        self.timeout = timeout
        self.cooldown = cooldown
        self.max_failures = max_failures
        self.swarm_dir = self.repo_root / ".swarm"
        self.stop_file = self.swarm_dir / "STOP"
        self.lock_file = self.swarm_dir / "runner.lock"
        self.checkpoint_file = self.swarm_dir / "inflight.json"

    def save_checkpoint(self, task: Task, baseline: str, plan: str) -> None:
        temporary = self.checkpoint_file.with_suffix('.tmp')
        temporary.write_text(json.dumps({'task_id': task.id, 'baseline': baseline, 'plan': plan}, ensure_ascii=False), encoding='utf-8')
        temporary.replace(self.checkpoint_file)

    def recover_checkpoint(self) -> None:
        if not self.checkpoint_file.exists():
            return
        checkpoint = json.loads(self.checkpoint_file.read_text(encoding='utf-8'))
        task = next(t for t in parse_tasks(checkpoint['plan']) if t.id == checkpoint['task_id'])
        head = run_git(['rev-parse', 'HEAD'], self.repo_root).stdout.strip()
        plan = (self.repo_root / 'SWARM_TASKS.md').read_text(encoding='utf-8')
        if head == checkpoint['baseline'] and plan == checkpoint['plan']:
            print(f"Resuming unchanged interrupted attempt: {task.id}")
        else:
            try:
                validate_task_execution(task, self.repo_root, checkpoint['baseline'], checkpoint['plan'])
            except (ValidationError, subprocess.CalledProcessError) as exc:
                raise SwarmError(f"Unverified previous attempt {task.id}; review git status/log and .swarm/inflight.json before resuming: {exc}") from exc
            print(f"Recovered and independently verified completed task {task.id}")
        self.checkpoint_file.unlink(missing_ok=True)

    def check_branch_and_clean(self) -> None:
        branch = run_git(["branch", "--show-current"], self.repo_root).stdout.strip()
        if branch != "swarm/auto-dev":
            raise SwarmError(f"Unexpected git branch: '{branch}'. Expected 'swarm/auto-dev'.")
        is_clean, dirty = check_git_clean(self.repo_root)
        if not is_clean:
            raise SwarmError(f"Repository has uncommitted changes:\n" + "\n".join(dirty))

    def should_stop(self) -> bool:
        return self.stop_file.exists()

    def execute_hermes_run(
        self,
        task: Task,
        model: str,
        provider: str,
        prompt_file: Path,
    ) -> Tuple[int, str, str, bool]:
        cmd = [
            "hermes",
            "chat",
            "--oneshot",
            "-Q",
            "--query-file",
            str(prompt_file),
            "-m",
            model,
            "--provider",
            provider,
            "--max-turns",
            "80",
            "--run-budget",
            str(self.timeout),
        ]
        try:
            return run_process_tree(cmd, self.repo_root, self.timeout)
        except OSError as exc:
            return 127, '', str(exc), False

    def run(self) -> int:
        self.swarm_dir.mkdir(parents=True, exist_ok=True)

        with FileLock(self.lock_file):
            self.check_branch_and_clean()
            if not self.dry_run:
                self.recover_checkpoint()

            tasks_path = self.repo_root / "SWARM_TASKS.md"
            if not tasks_path.exists():
                raise SwarmError(f"SWARM_TASKS.md not found at {tasks_path}")

            initial_content = tasks_path.read_text(encoding="utf-8")
            tasks = parse_tasks(initial_content)

            if self.task_target:
                matching = [t for t in tasks if t.id == self.task_target]
                if not matching:
                    raise SwarmError(f"Target task {self.task_target} not found in SWARM_TASKS.md")
                pending_tasks = [t for t in matching if t.status == "TODO"]
            else:
                pending_tasks = [t for t in tasks if t.status == "TODO"]

            if not pending_tasks:
                print("No pending tasks to execute.")
                return 0

            if self.dry_run:
                print(f"[DRY-RUN] Found {len(pending_tasks)} pending tasks:")
                for t in pending_tasks:
                    print(f"  - {t.id} [{t.complexity}] {t.title} (Files: {t.files}, Verify: {t.verify})")
                return 0

            tasks_completed = 0
            failure_count = 0

            while pending_tasks:
                task = pending_tasks[0]
                if self.should_stop():
                    print(f"Stop file detected at {self.stop_file}. Halting swarm runner.")
                    break

                if self.max_tasks and tasks_completed >= self.max_tasks:
                    break

                print(f"\n=== Starting {task.id}: {task.title} [{task.complexity}] ===")
                pipeline = get_model_pipeline(task.complexity)
                task_succeeded = False

                for model, provider in pipeline:
                    if self.should_stop():
                        print("Stop file requested during pipeline execution. Stopping.")
                        break

                    baseline_commit = run_git(["rev-parse", "HEAD"], self.repo_root).stdout.strip()
                    current_tasks_content = tasks_path.read_text(encoding="utf-8")
                    self.save_checkpoint(task, baseline_commit, current_tasks_content)

                    prompt_text = build_task_prompt(task, self.repo_root)
                    prompt_file = self.swarm_dir / f"{task.id}_{model}_prompt.txt"
                    prompt_file.write_text(prompt_text, encoding="utf-8")

                    print(f"Trying model {model} (provider {provider})...")
                    code, stdout, stderr, timed_out = self.execute_hermes_run(task, model, provider, prompt_file)

                    log_file = self.swarm_dir / f"{task.id}_{model}_{time.time_ns()}.log"
                    log_file.write_text(f"STDOUT:\n{stdout}\n\nSTDERR:\n{stderr}", encoding="utf-8")

                    # Check for partial work and commit status immediately
                    is_clean, dirty = check_git_clean(self.repo_root)
                    has_new_commit = run_git(["rev-parse", "HEAD"], self.repo_root).stdout.strip() != baseline_commit

                    # If a new commit was made, run independent validation even if model process errored/timed out
                    # to safely detect already completed task
                    if has_new_commit:
                        try:
                            validate_task_execution(task, self.repo_root, baseline_commit, current_tasks_content)
                            print(f"Task {task.id} successfully verified and validated (detected completed task commit)!")
                            task_succeeded = True
                            tasks_completed += 1
                            failure_count = 0
                            self.checkpoint_file.unlink(missing_ok=True)
                            break
                        except ValidationError as ve:
                            print(f"Validation failed after commit on {task.id} with model {model}: {ve}")
                            recovery_msg = (
                                f"FATAL: Invalid changes or partial work detected after validation failure on {task.id}.\n"
                                f"Validation error: {ve}\n"
                                "Safe recovery instructions:\n"
                                "1. Review invalid commit or state with `git log -1` and `git diff HEAD~1`.\n"
                                f"2. Revert or correct before restarting swarm runner.\n"
                            )
                            print(recovery_msg, file=sys.stderr)
                            raise PartialWorkHaltError(recovery_msg)

                    # Error detection
                    is_quota_empty = is_quota_or_empty_failure(code, stdout, stderr)
                    model_failed = timed_out or code != 0 or is_quota_empty

                    if model_failed:
                        print(f"Model {model} failed (code={code}, timed_out={timed_out}, quota_or_empty={is_quota_empty}).")
                        if not is_clean:
                            # Dirty partial work without clean completion -> HALT
                            recovery_msg = (
                                f"FATAL: Partial uncommitted work detected after failure of {model} on {task.id}.\n"
                                f"Modified/Untracked files:\n" + "\n".join(f"  {d}" for d in dirty) + "\n\n"
                                "Safe recovery instructions:\n"
                                "1. Review differences with `git status` and `git diff`.\n"
                                "2. If desired, commit manual progress or discard with `git reset --hard`.\n"
                                f"3. Resume runner with --task {task.id}.\n"
                            )
                            print(recovery_msg, file=sys.stderr)
                            raise PartialWorkHaltError(recovery_msg)
                        # Clean fallback
                        print(f"No partial dirty state. Falling back to next model...")
                        self.checkpoint_file.unlink(missing_ok=True)
                        continue

                    # Validate execution independently
                    try:
                        validate_task_execution(task, self.repo_root, baseline_commit, current_tasks_content)
                        print(f"Task {task.id} successfully verified and validated!")
                        task_succeeded = True
                        tasks_completed += 1
                        failure_count = 0
                        self.checkpoint_file.unlink(missing_ok=True)
                        break
                    except ValidationError as ve:
                        print(f"Validation failed for {task.id} with model {model}: {ve}")
                        is_clean_now, dirty_now = check_git_clean(self.repo_root)
                        if not is_clean_now:
                            recovery_msg = (
                                f"FATAL: Invalid changes or partial work detected after validation failure on {task.id}.\n"
                                f"Validation error: {ve}\n"
                                "Safe recovery instructions:\n"
                                "1. Review invalid state with `git status`.\n"
                                f"2. Revert or correct before restarting swarm runner.\n"
                            )
                            print(recovery_msg, file=sys.stderr)
                            raise PartialWorkHaltError(recovery_msg)
                        print("State is clean. Attempting fallback model...")
                        self.checkpoint_file.unlink(missing_ok=True)
                        continue

                if not task_succeeded:
                    failure_count += 1
                    print(f"All models failed for task {task.id}. Failure count: {failure_count}/{self.max_failures}")
                    if failure_count >= self.max_failures:
                        print(f"Max failures ({self.max_failures}) reached. Halting.")
                        return 1
                    print(f"Entering cooldown of {self.cooldown}s...")
                    deadline = time.monotonic() + self.cooldown
                    while time.monotonic() < deadline:
                        if self.should_stop():
                            return 0
                        time.sleep(min(1, max(0, deadline - time.monotonic())))
                    continue

                pending_tasks.pop(0)

                if self.once:
                    break

            return 0


def parse_args(args: Sequence[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Robust external swarm runner")
    parser.add_argument("--task", dest="task", default=None, help="Specific task ID to run (e.g. TASK-001)")
    parser.add_argument("--once", dest="once", action="store_true", help="Run at most one task")
    parser.add_argument("--max-tasks", dest="max_tasks", type=int, default=None, help="Maximum tasks to run")
    parser.add_argument("--dry-run", dest="dry_run", action="store_true", help="Dry run without running models")
    parser.add_argument("--timeout", dest="timeout", type=int, default=1800, help="Execution timeout in seconds")
    parser.add_argument("--cooldown", dest="cooldown", type=int, default=120, help="Cooldown between retries in seconds")
    parser.add_argument("--max-failures", dest="max_failures", type=int, default=3, help="Max consecutive failures before stopping")
    parser.add_argument("--repo-path", dest="repo_path", default=".", help="Path to repository root")
    return parser.parse_args(args)


def main(argv: Optional[Sequence[str]] = None) -> int:
    args = parse_args(argv if argv is not None else sys.argv[1:])
    repo_root = Path(args.repo_path).resolve()
    runner = SwarmRunner(
        repo_root=repo_root,
        task_target=args.task,
        once=args.once,
        max_tasks=args.max_tasks,
        dry_run=args.dry_run,
        timeout=args.timeout,
        cooldown=args.cooldown,
        max_failures=args.max_failures,
    )
    try:
        return runner.run()
    except SwarmError as e:
        print(f"Swarm runner error: {e}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
