import csv
import tempfile
import unittest
from pathlib import Path
from train import read_dataset, split_rows, CATEGORIES, ROOT

class PipelineTests(unittest.TestCase):
    def test_translations_and_variants_never_cross_partitions(self):
        rows=read_dataset([ROOT/'data/synthetic.csv'])
        parts=split_rows(rows)
        groups={k:{rows[i]['group_id'] for i in v} for k,v in parts.items()}
        self.assertFalse(groups['train'] & groups['test'])
        self.assertFalse(groups['train'] & groups['validation'])
        self.assertFalse(groups['validation'] & groups['test'])
        self.assertEqual(sum(map(len,parts.values())),len(rows))
        for indexes in parts.values():
            self.assertEqual({rows[i]['category'] for i in indexes},set(CATEGORIES))

    def test_student_records_without_permission_or_with_identifiers_are_rejected(self):
        baseline=read_dataset([ROOT/'data/synthetic.csv'])
        for patch in [{'source':'student','consent':'no'},{'source':'student','consent':'yes','description':'My email is private@example.test'}]:
            rows=[dict(r) for r in baseline];rows[0].update(patch)
            with tempfile.TemporaryDirectory() as directory:
                path=Path(directory)/'records.csv'
                with path.open('w',newline='',encoding='utf-8') as stream:
                    writer=csv.DictWriter(stream,fieldnames=rows[0].keys());writer.writeheader();writer.writerows(rows)
                with self.assertRaises(ValueError):read_dataset([path])

    def test_duplicate_descriptions_in_different_groups_are_rejected(self):
        rows=read_dataset([ROOT/'data/synthetic.csv']);rows[1]['description']=rows[0]['description'];rows[1]['group_id']='other-group'
        with tempfile.TemporaryDirectory() as directory:
            path=Path(directory)/'records.csv'
            with path.open('w',newline='',encoding='utf-8') as stream:
                writer=csv.DictWriter(stream,fieldnames=rows[0].keys());writer.writeheader();writer.writerows(rows)
            with self.assertRaises(ValueError):read_dataset([path])

if __name__=='__main__':unittest.main()
