import importlib.util
from pathlib import Path
import unittest
import tempfile
import os
import json
import subprocess
from unittest.mock import patch

spec = importlib.util.spec_from_file_location('qa_auto', Path(__file__).resolve().parents[1] / 'scripts/qa_auto.py')
qa = importlib.util.module_from_spec(spec)
spec.loader.exec_module(qa)


class PromptRelayTests(unittest.TestCase):
    def test_next_receives_acceptance_without_searching_runner_history(self):
        with tempfile.TemporaryDirectory(dir=qa.ROOT / 'scratch') as temp:
            folder = Path(temp)
            def execute(args, stdin, log):
                prompt = (folder / '001_next.prompt.txt').read_text(encoding='utf-8')
                self.assertIn('Suche keine früheren Promptdateien', prompt)
                self.assertIn('Finale Codex-Abnahme', prompt)
                log.write_text(json.dumps({'event': 'result', 'result': {'status': 'SUCCESS', 'structured_output': {'next': 'qa', 'batch': 'batch_01', 'message': 'test'}}}), encoding='utf-8')
            with patch.object(qa, 'execute', side_effect=execute):
                self.assertEqual(qa.call_agent('next', 'batch_01', {'antigravity': 'agy.exe'}, folder, 1, {})['next'], 'qa')

    def test_latest_report_can_be_appended_below_older_topic(self):
        notes = '## Auftrag 20261022_191241/007 M3-06\nAlt\n## Auftrag 20261022_191241/008 M3-07\n### [ ] M3-07 Aufgabe\n'
        current = qa.current_fix_notes(notes)
        self.assertIn('### [ ] M3-07 Aufgabe', current)
        self.assertNotIn('M3-06', current)

    def test_antigravity_uses_prompt_file_instead_of_long_command_line(self):
        with tempfile.TemporaryDirectory(dir=qa.ROOT / 'scratch') as temp:
            folder = Path(temp)
            def execute(args, stdin, log):
                self.assertLess(len(subprocess.list2cmdline(args)), 4096)
                instruction = args[args.index('-p') + 1]
                prompt_path = folder / '001_fix.prompt.txt'
                self.assertIn(str(prompt_path), instruction)
                self.assertIn('Bearbeite die offenen', prompt_path.read_text(encoding='utf-8'))
                log.write_text(json.dumps({'event': 'result', 'result': {'status': 'SUCCESS', 'structured_output': {'next': 'final', 'batch': 'batch_01', 'message': 'test'}}}), encoding='utf-8')
            with patch.object(qa, 'execute', side_effect=execute):
                result = qa.call_agent('fix', 'batch_01', {'antigravity': 'agy.exe'}, folder, 1, {})
                self.assertEqual(result['next'], 'final')

    def test_fix_context_keeps_current_rounds_but_excludes_previous_topic(self):
        notes = '## Auftrag /7 M3-05\nAktueller Befund\n## Auftrag /6 M3-05\nOffene Fixes\n## Auftrag /5 M3-04\nAlte Aufgaben'
        current = qa.current_fix_notes(notes)
        self.assertIn('Offene Fixes', current)
        self.assertNotIn('Alte Aufgaben', current)

    def simulate(self, answers):
        calls = []
        replies = iter(answers)
        def send(step, batch):
            calls.append((step, batch))
            reply = next(replies)
            return dict(next=reply[0], batch=reply[1] if len(reply) > 1 else batch, message='test')
        qa.relay('export', 'batch_01', send)
        return calls

    def test_clean_topic_skips_flash_fixes(self):
        self.assertEqual(self.simulate([('qa',), ('next',), ('done',)]),
                         [('export', 'batch_01'), ('qa', 'batch_01'), ('next', 'batch_01')])

    def test_flash_fixes_require_codex_final_review(self):
        calls = self.simulate([('qa',), ('fix',), ('final',), ('next',), ('done',)])
        self.assertEqual([step for step, _ in calls], ['export', 'qa', 'fix', 'final', 'next'])

    def test_argon_and_flash_both_require_independent_review(self):
        calls = self.simulate([('qa',), ('argon',), ('final',), ('fix',), ('final',), ('next',), ('done',)])
        self.assertEqual([step for step, _ in calls], ['export', 'qa', 'argon', 'final', 'fix', 'final', 'next'])
        with self.assertRaises(RuntimeError):
            qa.transition('argon', {'next': 'next'}, 'batch_01')

    def test_difficult_fix_uses_replacement_and_requires_independent_review(self):
        with tempfile.TemporaryDirectory(dir=qa.ROOT / 'scratch') as temp:
            folder = Path(temp)
            def execute(args, stdin, log):
                self.assertEqual(args[args.index('--model') + 1], qa.DIFFICULT_MODEL)
                prompt = (folder / '001_argon.prompt.txt').read_text(encoding='utf-8')
                self.assertIn('Andere Kategorien bleiben offen', prompt)
                self.assertIn('Keine Selbstabnahme', prompt)
                self.assertIn('Keine Subagenten/invoke_subagent starten', prompt)
                self.assertIn(qa.DIFFICULT_MODEL, prompt)
                log.write_text(json.dumps({'event': 'result', 'result': {'status': 'SUCCESS', 'structured_output': {'next': 'final', 'batch': 'batch_01', 'message': 'test'}}}), encoding='utf-8')
            with patch.object(qa, 'execute', side_effect=execute):
                self.assertEqual(qa.call_agent('argon', 'batch_01', {'antigravity': 'agy.exe'}, folder, 1, {})['next'], 'final')

    def test_next_batch_is_reviewed_before_next_topic(self):
        calls = self.simulate([('qa',), ('batch', 'batch_02'), ('next',), ('qa',), ('next',), ('done',)])
        self.assertEqual(calls[2], ('qa', 'batch_02'))
        self.assertEqual(calls[4], ('qa', 'batch_01'))

    def test_codex_own_fixes_can_be_rechecked_without_flash(self):
        calls = self.simulate([('qa',), ('qa',), ('next',), ('done',)])
        self.assertEqual([step for step, _ in calls], ['export', 'qa', 'qa', 'next'])

    def test_blocked_agent_stops_the_chain(self):
        with self.assertRaisesRegex(RuntimeError, 'test'):
            self.simulate([('qa',), ('blocked',)])

    def test_flash_cannot_approve_a_topic(self):
        with self.assertRaises(RuntimeError):
            qa.transition('fix', {'next': 'next'}, 'batch_01')

    def test_repeated_batch_does_not_advance(self):
        with self.assertRaises(RuntimeError):
            qa.transition('qa', {'next': 'batch', 'batch': 'batch_01'}, 'batch_01')

    def test_review_rejects_old_export_even_if_helper_reports_success(self):
        with tempfile.TemporaryDirectory(dir=qa.ROOT / 'scratch') as temp:
            root = Path(temp)
            batch = root / 'scratch/überprüfungen/topic/_batches/batch_01'
            batch.mkdir(parents=True)
            (root / 'CURRENT_QA_PATH.txt').write_text(str(batch.parent), encoding='utf-8')
            artifacts = [batch.parent.parent / 'student.pdf', batch.parent.parent / 'solution.pdf', batch / 'page.png']
            for path in artifacts:
                path.write_bytes(b'old')
                os.utime(path, (1, 1))
            with patch.object(qa, 'ROOT', root), patch.object(qa, 'execute'):
                with self.assertRaisesRegex(RuntimeError, 'frischer'):
                    qa.prepare_review(root, 1, 'batch_01')

    def test_failed_export_never_starts_codex(self):
        with tempfile.TemporaryDirectory(dir=qa.ROOT / 'scratch') as temp:
            with patch.object(qa, 'prepare_review', side_effect=RuntimeError('export failed')), patch.object(qa, 'execute') as execute:
                with self.assertRaisesRegex(RuntimeError, 'export failed'):
                    qa.call_agent('final', 'batch_01', {}, Path(temp), 1, {})
                execute.assert_not_called()

    def test_dead_controller_is_reported_as_blocked(self):
        with tempfile.TemporaryDirectory(dir=qa.ROOT / 'scratch') as temp:
            logs = Path(temp)
            run = logs / 'run'
            run.mkdir()
            state = run / 'state.json'
            state.write_text(json.dumps(dict(status='running', step='final', batch='batch_01', pid=123)), encoding='utf-8')
            with patch.object(qa, 'LOGS', logs), patch.object(qa, 'process_alive', return_value=False):
                self.assertEqual(qa.inspect_status()['status'], 'blocked')
                self.assertEqual(json.loads(state.read_text())['status'], 'blocked')


if __name__ == '__main__':
    unittest.main()
