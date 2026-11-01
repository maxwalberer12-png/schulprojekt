import importlib.util
import os
import sys
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch

# Load scripts/swarm_runner.py
REPO_ROOT = Path(__file__).resolve().parents[1]
MODULE_PATH = REPO_ROOT / 'scripts' / 'swarm_runner.py'

spec = importlib.util.spec_from_file_location('swarm_runner', MODULE_PATH)
if spec and spec.loader and MODULE_PATH.exists():
    runner = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(runner)
else:
    runner = None


import importlib.util
import os
import shutil
import subprocess
import sys
import tempfile
import time
import unittest
from pathlib import Path
from unittest.mock import MagicMock, call, patch

REPO_ROOT = Path(__file__).resolve().parents[1]
MODULE_PATH = REPO_ROOT / "scripts" / "swarm_runner.py"

sys.path.insert(0, str(REPO_ROOT / "scripts"))
import swarm_runner as runner


class TestTaskParsing(unittest.TestCase):
    def test_parse_valid_tasks(self):
        content = """# Swarm Tasks

## TASK-001 [TODO] [STANDARD] Implement Math Helper
Files: `app/math.ts`, `tests/math.test.ts`, `SWARM_TASKS.md`
Verify: `npm test`

## TASK-002 [TODO] [COMPLEX] Complex Pipeline Service
Files: `lib/pipeline.ts`
Verify: `npm run verify`
"""
        tasks = runner.parse_tasks(content)
        self.assertEqual(len(tasks), 2)
        self.assertEqual(tasks[0].id, "TASK-001")
        self.assertEqual(tasks[0].status, "TODO")
        self.assertEqual(tasks[0].complexity, "STANDARD")
        self.assertEqual(tasks[0].title, "Implement Math Helper")
        self.assertEqual(tasks[0].files, ["app/math.ts", "tests/math.test.ts", "SWARM_TASKS.md"])
        self.assertEqual(tasks[0].verify, "npm test")

        self.assertEqual(tasks[1].id, "TASK-002")
        self.assertEqual(tasks[1].complexity, "COMPLEX")
        self.assertEqual(tasks[1].files, ["lib/pipeline.ts"])
        self.assertEqual(tasks[1].verify, "npm run verify")

    def test_parse_duplicate_task_ids_raises_error(self):
        content = """## TASK-001 [TODO] [STANDARD] Title One
Files: `app/a.ts`
Verify: `npm test`

## TASK-001 [TODO] [COMPLEX] Duplicate Task
Files: `app/b.ts`
Verify: `npm test`
"""
        with self.assertRaises(runner.TaskPlanError) as ctx:
            runner.parse_tasks(content)
        self.assertIn("Duplicate task ID found: TASK-001", str(ctx.exception))

    def test_parse_exceeds_max_implementation_files_raises_error(self):
        content = """## TASK-001 [TODO] [STANDARD] Too Many Files
Files: `a.ts`, `b.ts`, `c.ts`, `d.ts`, `SWARM_TASKS.md`
Verify: `npm test`
"""
        with self.assertRaises(runner.TaskPlanError) as ctx:
            runner.parse_tasks(content)
        self.assertIn("max allowed is 3", str(ctx.exception))


class TestModelPipeline(unittest.TestCase):
    def test_complex_model_routing(self):
        pipeline = runner.get_model_pipeline("COMPLEX")
        self.assertEqual(pipeline, [
            ("gemini-4-argon", "antigravity"),
            ("claude-opus-5-5-high", "antigravity"),
            ("claude-sonnet-5-5-high", "antigravity"),
        ])

    def test_standard_model_routing(self):
        pipeline = runner.get_model_pipeline("STANDARD")
        self.assertEqual(pipeline, [
            ("gemini-4-argon", "antigravity"),
            ("claude-sonnet-5-5-high", "antigravity"),
            ("claude-opus-5-5-high", "antigravity"),
        ])


class TestProcessLock(unittest.TestCase):
    def test_lock_acquire_and_release(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            lock_path = Path(tmpdir) / "test.lock"
            lock1 = runner.FileLock(lock_path)
            lock1.acquire()
            self.assertTrue(lock_path.exists())

            # Attempt second lock acquisition on same file
            lock2 = runner.FileLock(lock_path)
            with self.assertRaises(runner.SwarmLockError):
                lock2.acquire()

            lock1.release()

            # After release, lock2 can acquire successfully
            lock2.acquire()
            lock2.release()


class TestControlledParser(unittest.TestCase):
    def test_parse_verify_command(self):
        root = Path("/fake/repo")
        parts = runner.parse_verify_command("node scripts/test.js --flag", root)
        self.assertEqual(parts[0], shutil.which("node") or "node")
        self.assertTrue(parts[-1], "--flag")

    def test_parse_verify_command_empty(self):
        with self.assertRaises(runner.ValidationError):
            runner.parse_verify_command("   ", Path("/fake"))


class TestProcessTreeTimeout(unittest.TestCase):
    def test_process_tree_timeout_kills_process(self):
        cmd = [sys.executable, "-c", "import time; time.sleep(10)"]
        t0 = time.time()
        exit_code, stdout, stderr, timed_out = runner.run_process_tree(cmd, Path.cwd(), timeout_seconds=1)
        duration = time.time() - t0
        self.assertTrue(timed_out)
        self.assertLess(duration, 5.0)


class TestQuotaAndEmptyFallback(unittest.TestCase):
    def test_quota_detected_in_output_when_failed(self):
        self.assertTrue(runner.is_quota_or_empty_failure(1, "", "Resource has been exhausted (e.g. check quota)"))
        self.assertTrue(runner.is_quota_or_empty_failure(1, "Rate limit exceeded 429", ""))
        self.assertTrue(runner.is_quota_or_empty_failure(1, "insufficient capacity", ""))

    def test_empty_response_detected(self):
        self.assertTrue(runner.is_quota_or_empty_failure(0, "", ""))
        self.assertTrue(runner.is_quota_or_empty_failure(0, "   ", "   "))

    def test_normal_successful_report_mentioning_quota_not_failure(self):
        self.assertFalse(runner.is_quota_or_empty_failure(0, "Task completed: tested fallback on quota error condition", ""))
        self.assertFalse(runner.is_quota_or_empty_failure(0, "PASS: rate limit handler verified", ""))


class TestIndependentValidation(unittest.TestCase):
    def setUp(self):
        self.task = runner.Task(
            id="TASK-001",
            status="TODO",
            complexity="STANDARD",
            title="Test Task",
            files=["app/a.ts"],
            verify="npm test",
        )
        self.initial_content = """## TASK-001 [TODO] [STANDARD] Test Task
Files: `app/a.ts`
Verify: `npm test`

## TASK-002 [TODO] [STANDARD] Another Task
Files: `app/b.ts`
Verify: `npm test`
"""

    @patch.object(runner, "run_git")
    @patch.object(runner, "check_git_clean")
    @patch.object(runner, "run_process_tree")
    def test_validation_success(self, mock_proc, mock_clean, mock_git):
        with tempfile.TemporaryDirectory() as tmp:
            repo_root = Path(tmp)
            tasks_file = repo_root / "SWARM_TASKS.md"
            tasks_file.write_text(
                "## TASK-001 [DONE] [STANDARD] Test Task\nFiles: `app/a.ts`\nVerify: `npm test`\n\n## TASK-002 [TODO] [STANDARD] Another Task\nFiles: `app/b.ts`\nVerify: `npm test`\n",
                encoding="utf-8",
            )

            def fake_git(args, cwd):
                cmd = args[0]
                res = MagicMock()
                if cmd == "rev-parse":
                    res.stdout = "commit_new\n"
                elif cmd == "merge-base":
                    res.stdout = ""
                elif cmd == "log":
                    res.stdout = "feat: TASK-001 implemented\n"
                elif cmd == "diff":
                    res.stdout = "app/a.ts\nSWARM_TASKS.md\n"
                return res

            # Fake compiler fixture; subprocesses in these tests are mocked.
            compiler = repo_root / 'node_modules/typescript/bin/tsc'
            compiler.parent.mkdir(parents=True, exist_ok=True)
            compiler.write_text('// test fixture only', encoding='utf-8')
            mock_git.side_effect = fake_git
            mock_clean.return_value = (True, [])
            mock_proc.return_value = (0, "PASS", "", False)

            runner.validate_task_execution(self.task, repo_root, "commit_baseline", self.initial_content)

    def test_status_not_done_raises(self):
        with tempfile.TemporaryDirectory() as tmp:
            repo_root = Path(tmp)
            tasks_file = repo_root / "SWARM_TASKS.md"
            tasks_file.write_text(self.initial_content, encoding="utf-8")
            with self.assertRaises(runner.ValidationError) as ctx:
                runner.validate_task_execution(self.task, repo_root, "base", self.initial_content)
            self.assertIn("expected DONE", str(ctx.exception))

    def test_status_tampering_raises(self):
        with tempfile.TemporaryDirectory() as tmp:
            repo_root = Path(tmp)
            tasks_file = repo_root / "SWARM_TASKS.md"
            tasks_file.write_text(
                "## TASK-001 [DONE] [STANDARD] Test Task\nFiles: `app/a.ts`\nVerify: `npm test`\n\n## TASK-002 [DONE] [STANDARD] Another Task\nFiles: `app/b.ts`\nVerify: `npm test`\n",
                encoding="utf-8",
            )
            with self.assertRaises(runner.ValidationError) as ctx:
                runner.validate_task_execution(self.task, repo_root, "base", self.initial_content)
            self.assertIn("Status tampering detected", str(ctx.exception))

    @patch.object(runner, "run_git")
    def test_no_commit_made_raises(self, mock_git):
        with tempfile.TemporaryDirectory() as tmp:
            repo_root = Path(tmp)
            tasks_file = repo_root / "SWARM_TASKS.md"
            tasks_file.write_text(
                "## TASK-001 [DONE] [STANDARD] Test Task\nFiles: `app/a.ts`\nVerify: `npm test`\n\n## TASK-002 [TODO] [STANDARD] Another Task\nFiles: `app/b.ts`\nVerify: `npm test`\n",
                encoding="utf-8",
            )
            res = MagicMock()
            res.stdout = "base_commit\n"
            mock_git.return_value = res

            with self.assertRaises(runner.ValidationError) as ctx:
                runner.validate_task_execution(self.task, repo_root, "base_commit", self.initial_content)
            self.assertIn("No git commit made", str(ctx.exception))

    @patch.object(runner, "run_git")
    def test_scope_violation_raises(self, mock_git):
        with tempfile.TemporaryDirectory() as tmp:
            repo_root = Path(tmp)
            tasks_file = repo_root / "SWARM_TASKS.md"
            tasks_file.write_text(
                "## TASK-001 [DONE] [STANDARD] Test Task\nFiles: `app/a.ts`\nVerify: `npm test`\n\n## TASK-002 [TODO] [STANDARD] Another Task\nFiles: `app/b.ts`\nVerify: `npm test`\n",
                encoding="utf-8",
            )
            def fake_git(args, cwd):
                res = MagicMock()
                if args[0] == "rev-parse":
                    res.stdout = "commit_new\n"
                elif args[0] == "merge-base":
                    res.stdout = ""
                elif args[0] == "log":
                    res.stdout = "feat: TASK-001 commit\n"
                elif args[0] == "diff":
                    res.stdout = "app/a.ts\napp/unauthorized.ts\n"
                return res
            # Fake compiler fixture; subprocesses in these tests are mocked.
            compiler = repo_root / 'node_modules/typescript/bin/tsc'
            compiler.parent.mkdir(parents=True, exist_ok=True)
            compiler.write_text('// test fixture only', encoding='utf-8')
            mock_git.side_effect = fake_git

            with self.assertRaises(runner.ValidationError) as ctx:
                runner.validate_task_execution(self.task, repo_root, "base_commit", self.initial_content)
            self.assertIn("Scope violation", str(ctx.exception))

    @patch.object(runner, "run_git")
    def test_supabase_violation_raises(self, mock_git):
        with tempfile.TemporaryDirectory() as tmp:
            repo_root = Path(tmp)
            tasks_file = repo_root / "SWARM_TASKS.md"
            tasks_file.write_text(
                "## TASK-001 [DONE] [STANDARD] Test Task\nFiles: `app/a.ts`\nVerify: `npm test`\n\n## TASK-002 [TODO] [STANDARD] Another Task\nFiles: `app/b.ts`\nVerify: `npm test`\n",
                encoding="utf-8",
            )
            def fake_git(args, cwd):
                res = MagicMock()
                if args[0] == "rev-parse":
                    res.stdout = "commit_new\n"
                elif args[0] == "merge-base":
                    res.stdout = ""
                elif args[0] == "log":
                    res.stdout = "feat: TASK-001 commit\n"
                elif args[0] == "diff":
                    res.stdout = "app/supabase_client.ts\n"
                return res
            # Fake compiler fixture; subprocesses in these tests are mocked.
            compiler = repo_root / 'node_modules/typescript/bin/tsc'
            compiler.parent.mkdir(parents=True, exist_ok=True)
            compiler.write_text('// test fixture only', encoding='utf-8')
            mock_git.side_effect = fake_git

            with self.assertRaises(runner.ValidationError) as ctx:
                runner.validate_task_execution(self.task, repo_root, "base_commit", self.initial_content)
            self.assertIn("Scope violation", str(ctx.exception))

    @patch.object(runner, "run_git")
    @patch.object(runner, "check_git_clean")
    @patch.object(runner, "run_process_tree")
    def test_verification_command_failure_raises(self, mock_proc, mock_clean, mock_git):
        with tempfile.TemporaryDirectory() as tmp:
            repo_root = Path(tmp)
            tasks_file = repo_root / "SWARM_TASKS.md"
            tasks_file.write_text(
                "## TASK-001 [DONE] [STANDARD] Test Task\nFiles: `app/a.ts`\nVerify: `npm test`\n\n## TASK-002 [TODO] [STANDARD] Another Task\nFiles: `app/b.ts`\nVerify: `npm test`\n",
                encoding="utf-8",
            )
            def fake_git(args, cwd):
                res = MagicMock()
                if args[0] == "rev-parse":
                    res.stdout = "commit_new\n"
                elif args[0] == "merge-base":
                    res.stdout = ""
                elif args[0] == "log":
                    res.stdout = "feat: TASK-001 commit\n"
                elif args[0] == "diff":
                    res.stdout = "app/a.ts\n"
                return res
            # Fake compiler fixture; subprocesses in these tests are mocked.
            compiler = repo_root / 'node_modules/typescript/bin/tsc'
            compiler.parent.mkdir(parents=True, exist_ok=True)
            compiler.write_text('// test fixture only', encoding='utf-8')
            mock_git.side_effect = fake_git
            mock_clean.return_value = (True, [])
            mock_proc.side_effect = [(0, '', '', False), (1, '', 'Test suite failed', False)]

            with self.assertRaises(runner.ValidationError) as ctx:
                runner.validate_task_execution(self.task, repo_root, "base_commit", self.initial_content)
            self.assertIn("Task verification command failed", str(ctx.exception))


class TestSwarmRunnerIntegration(unittest.TestCase):
    """Integration tests using FAKE subprocess execution ONLY for testing (labeled)."""

    def setUp(self):
        self.tmpdir = tempfile.TemporaryDirectory()
        self.repo = Path(self.tmpdir.name)
        self.tasks_file = self.repo / "SWARM_TASKS.md"
        self.tasks_file.write_text(
            "## TASK-001 [TODO] [STANDARD] Sample Task\nFiles: `app/sample.ts`\nVerify: `npm test`\n",
            encoding="utf-8",
        )

    def tearDown(self):
        self.tmpdir.cleanup()

    @patch.object(runner, "run_git")
    def test_wrong_branch_fails(self, mock_git):
        res = MagicMock()
        res.stdout = "main\n"
        mock_git.return_value = res

        swarm = runner.SwarmRunner(self.repo)
        with self.assertRaises(runner.SwarmError) as ctx:
            swarm.run()
        self.assertIn("Expected 'swarm/auto-dev'", str(ctx.exception))

    @patch.object(runner, "run_git")
    @patch.object(runner, "check_git_clean")
    def test_dirty_repo_fails(self, mock_clean, mock_git):
        mock_git.return_value = MagicMock(stdout="swarm/auto-dev\n")
        mock_clean.return_value = (False, ["M app/dirty.ts"])

        swarm = runner.SwarmRunner(self.repo)
        with self.assertRaises(runner.SwarmError) as ctx:
            swarm.run()
        self.assertIn("Repository has uncommitted changes", str(ctx.exception))

    @patch.object(runner, "run_git")
    @patch.object(runner, "check_git_clean")
    def test_dry_run_does_not_start_models(self, mock_clean, mock_git):
        mock_git.return_value = MagicMock(stdout="swarm/auto-dev\n")
        mock_clean.return_value = (True, [])

        swarm = runner.SwarmRunner(self.repo, dry_run=True)
        with patch.object(swarm, "execute_hermes_run") as mock_exec:
            code = swarm.run()
            self.assertEqual(code, 0)
            mock_exec.assert_not_called()

    @patch.object(runner, "run_git")
    @patch.object(runner, "check_git_clean")
    def test_stop_file_halts_runner(self, mock_clean, mock_git):
        mock_git.return_value = MagicMock(stdout="swarm/auto-dev\n")
        mock_clean.return_value = (True, [])

        stop_file = self.repo / ".swarm" / "STOP"
        stop_file.parent.mkdir(parents=True, exist_ok=True)
        stop_file.touch()

        swarm = runner.SwarmRunner(self.repo)
        with patch.object(swarm, "execute_hermes_run") as mock_exec:
            code = swarm.run()
            self.assertEqual(code, 0)
            mock_exec.assert_not_called()

    @patch.object(runner, "run_git")
    @patch.object(runner, "check_git_clean")
    def test_nonzero_and_quota_zero_fallback(self, mock_clean, mock_git):
        mock_git.return_value = MagicMock(stdout="swarm/auto-dev\n")
        mock_clean.return_value = (True, [])

        swarm = runner.SwarmRunner(self.repo, cooldown=0, max_failures=2)

        call_count = 0
        def fake_hermes(task, model, provider, prompt_file):
            nonlocal call_count
            call_count += 1
            if call_count == 1:
                return 1, "", "Error 429: Resource quota exhausted", False
            else:
                self.tasks_file.write_text(
                    "## TASK-001 [DONE] [STANDARD] Sample Task\nFiles: `app/sample.ts`\nVerify: `npm test`\n",
                    encoding="utf-8",
                )
                return 0, "Success", "", False

        swarm.execute_hermes_run = fake_hermes

        with patch.object(runner, "validate_task_execution") as mock_val:
            mock_val.return_value = None
            code = swarm.run()
            self.assertEqual(code, 0)
            self.assertEqual(call_count, 2)

    @patch.object(runner, "run_git")
    def test_partial_work_halts_with_recovery_instructions(self, mock_git):
        """Verifies that partial uncommitted work triggers halt rather than unsafe reset."""
        mock_git.return_value = MagicMock(stdout="swarm/auto-dev\n")

        swarm = runner.SwarmRunner(self.repo, cooldown=0)

        clean_checks = 0
        def fake_clean(cwd):
            nonlocal clean_checks
            clean_checks += 1
            if clean_checks == 1:
                return True, []
            return False, ["M app/sample.ts"]

        with patch.object(runner, "check_git_clean", side_effect=fake_clean):
            swarm.execute_hermes_run = MagicMock(return_value=(1, "", "Syntax error", False))
            with self.assertRaises(runner.PartialWorkHaltError) as ctx:
                swarm.run()
            self.assertIn("Safe recovery instructions", str(ctx.exception))
            self.assertIn("git status", str(ctx.exception))

    @patch.object(runner, "run_git")
    def test_detect_completed_task_commit_even_if_model_fails_later(self, mock_git):
        """Verifies independent validation recovers completed task if commit already landed."""
        mock_git.return_value = MagicMock(stdout="swarm/auto-dev\n")
        swarm = runner.SwarmRunner(self.repo, cooldown=0)

        call_count = 0
        def fake_git(args, cwd):
            nonlocal call_count
            res = MagicMock()
            if args[0] == "branch":
                res.stdout = "swarm/auto-dev\n"
            elif args[0] == "rev-parse":
                call_count += 1
                res.stdout = "base_rev\n" if call_count <= 1 else "new_commit_rev\n"
            return res

        with patch.object(runner, "run_git", side_effect=fake_git):
            with patch.object(runner, "check_git_clean", return_value=(True, [])):
                swarm.execute_hermes_run = MagicMock(return_value=(-1, "", "Process timed out after commit", True))
                with patch.object(runner, "validate_task_execution") as mock_val:
                    mock_val.return_value = None
                    code = swarm.run()
                    self.assertEqual(code, 0)
                    mock_val.assert_called_once()


class TestSafetyRegressions(unittest.TestCase):
    """Regression tests for parent-review findings; model calls are FAKE."""

    def test_unverified_checkpoint_blocks_resume(self):
        import json
        with tempfile.TemporaryDirectory(dir=os.environ.get('TMPDIR')) as tmp:
            root = Path(tmp)
            old = '## TASK-001 [TODO] [STANDARD] First\nFiles: `a.ts`\nVerify: `node t.cjs`\n'
            (root / 'SWARM_TASKS.md').write_text(old.replace('[TODO]', '[DONE]'), encoding='utf-8')
            (root / '.swarm').mkdir()
            (root / '.swarm/inflight.json').write_text(json.dumps({'task_id': 'TASK-001', 'baseline': 'base', 'plan': old}), encoding='utf-8')
            swarm = runner.SwarmRunner(root)
            with patch.object(runner, 'run_git', return_value=MagicMock(stdout='swarm/auto-dev\n')), patch.object(runner, 'check_git_clean', return_value=(True, [])), patch.object(runner, 'validate_task_execution', side_effect=runner.ValidationError('invalid previous commit')), patch.object(swarm, 'execute_hermes_run') as execute:
                with self.assertRaises(runner.SwarmError):
                    swarm.run()
                execute.assert_not_called()

    def test_missing_compiler_fails_closed(self):
        with tempfile.TemporaryDirectory(dir=os.environ.get('TMPDIR')) as tmp:
            root = Path(tmp)
            old = '## TASK-001 [TODO] [STANDARD] First\nFiles: `a.ts`\nVerify: `node t.cjs`\n'
            (root / 'SWARM_TASKS.md').write_text(old.replace('[TODO]', '[DONE]', 1), encoding='utf-8')
            def git(args, cwd):
                out = {'rev-parse': 'new', 'log': 'TASK-001', 'diff': 'a.ts\nSWARM_TASKS.md\n'}.get(args[0], '')
                return MagicMock(stdout=out)
            with patch.object(runner, 'run_git', side_effect=git), patch.object(runner, 'check_git_clean', return_value=(True, [])), patch.object(runner, 'run_process_tree', return_value=(0, 'PASS', '', False)):
                with self.assertRaisesRegex(runner.ValidationError, 'TypeScript compiler missing'):
                    runner.validate_task_execution(runner.parse_tasks(old)[0], root, 'base', old)

    def test_prompt_includes_full_task_scope(self):
        with tempfile.TemporaryDirectory(dir=os.environ.get('TMPDIR')) as tmp:
            root = Path(tmp)
            content = '## TASK-001 [TODO] [STANDARD] Shell\nFiles: `a.ts`\nVerify: `node test.cjs`\nScope: Preserve A4 dimensions and mobile layout.\n'
            (root / 'SWARM_TASKS.md').write_text(content, encoding='utf-8')
            task = runner.parse_tasks(content)[0]
            prompt = runner.build_task_prompt(task, root)
            self.assertIn('Scope: Preserve A4 dimensions and mobile layout.', prompt)
            self.assertIn('delegate_task', prompt)
            self.assertIn('npx tsc --noEmit', prompt)

    def test_failed_task_is_retried_not_skipped_and_returns_failure(self):
        with tempfile.TemporaryDirectory(dir=os.environ.get('TMPDIR')) as tmp:
            root = Path(tmp)
            (root / 'SWARM_TASKS.md').write_text('## TASK-001 [TODO] [STANDARD] First\nFiles: `a.ts`\nVerify: `node t.cjs`\n\n## TASK-002 [TODO] [STANDARD] Second\nFiles: `b.ts`\nVerify: `node t.cjs`\n', encoding='utf-8')
            swarm = runner.SwarmRunner(root, cooldown=0, max_failures=2)
            with patch.object(runner, 'run_git', return_value=MagicMock(stdout='swarm/auto-dev\n')), patch.object(runner, 'check_git_clean', return_value=(True, [])), patch.object(swarm, 'execute_hermes_run', return_value=(1, '', 'quota exhausted', False)) as execute:
                self.assertEqual(swarm.run(), 1)
                self.assertEqual([c.args[0].id for c in execute.call_args_list], ['TASK-001'] * 6)

    def test_plan_deletion_is_rejected(self):
        with tempfile.TemporaryDirectory(dir=os.environ.get('TMPDIR')) as tmp:
            root = Path(tmp)
            old = '## TASK-001 [TODO] [STANDARD] First\nFiles: `a.ts`\nVerify: `node t.cjs`\n\n## TASK-002 [TODO] [STANDARD] Second\nFiles: `b.ts`\nVerify: `node t.cjs`\n'
            task = runner.parse_tasks(old)[0]
            (root / 'SWARM_TASKS.md').write_text(old.split('\n## TASK-002')[0].replace('[TODO]', '[DONE]', 1), encoding='utf-8')
            with patch.object(runner, 'run_git', return_value=MagicMock(stdout='new\n')), self.assertRaisesRegex(runner.ValidationError, 'Task plan altered'):
                runner.validate_task_execution(task, root, 'base', old)

    def test_invalid_plan_paths_and_missing_verifier_rejected(self):
        for body in ['Files: `../outside.ts`\nVerify: `node test.cjs`', 'Files: `a.ts`\n', 'Files: `lib/supabase/client.ts`\nVerify: `node t.cjs`']:
            with self.subTest(body=body), self.assertRaises(runner.TaskPlanError):
                runner.parse_tasks('## TASK-001 [TODO] [STANDARD] Invalid\n' + body)


if __name__ == "__main__":
    unittest.main()
