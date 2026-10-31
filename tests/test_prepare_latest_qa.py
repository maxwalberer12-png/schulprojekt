import importlib.util
import os
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('prepare_latest_qa', ROOT / 'scripts/prepare_latest_qa.py')
prepare = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = prepare
spec.loader.exec_module(prepare)


class ExportSelectionTests(unittest.TestCase):
    def test_generated_folder_is_explicitly_passed_to_exporter(self):
        topic = prepare.AuditTopic('Mathematik', 4, 'Test', 'k4_test', ['schriftlich'], 'M4-03: Test')
        with patch.object(prepare.subprocess, 'run') as run:
            run.return_value.returncode = 0
            folder = prepare.generate_pdfs_for_topic(ROOT, topic)
        command = run.call_args.args[0]
        self.assertEqual(command[command.index('--outDir') + 1], str(folder))
        self.assertEqual(folder.parent, ROOT / 'scratch/überprüfungen')

    def test_new_pdf_wins_even_with_incorrect_pre_midnight_folder_date(self):
        with tempfile.TemporaryDirectory(dir=ROOT / 'scratch') as temp:
            root = Path(temp)
            base = root / 'scratch/überprüfungen'
            old = base / 'topic_2026-10-22_23-02'
            new = base / 'topic_2026-10-22_00-31'
            for folder, modified in [(old, 100), (new, 200)]:
                folder.mkdir(parents=True)
                pdf = folder / 'student.pdf'
                pdf.write_bytes(b'fixture')
                os.utime(pdf, (modified, modified))
            self.assertEqual(prepare.find_latest_qa_folder(root), new)


if __name__ == '__main__':
    unittest.main()
