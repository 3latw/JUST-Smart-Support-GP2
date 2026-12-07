"""Reproducible grouped TF-IDF experiment and portable JSON inference export."""
import argparse
import csv
import hashlib
import json
import math
import random
import re
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path
import numpy as np
import sklearn
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import MultinomialNB
from sklearn.svm import LinearSVC
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, f1_score

ROOT = Path(__file__).resolve().parent
CATEGORIES = ['registration', 'academic', 'technical', 'financial', 'scheduling', 'student_affairs', 'facilities', 'general']

def normalize(text):
    text = unicodedata.normalize('NFKC', text).lower()
    text = re.sub('[\u064b-\u065f\u0670\u0640]', '', text)
    text = re.sub('[أإآ]', 'ا', text).replace('ى', 'ي')
    text = ''.join(ch if ch.isalpha() or ch.isdigit() or ch.isspace() else ' ' for ch in text)
    return ' '.join(text.split())

def read_dataset(paths):
    rows = []
    seen_ids = set()
    text_groups = {}
    group_categories = {}
    for path in paths:
        with Path(path).open(encoding='utf-8-sig', newline='') as stream:
            for row in csv.DictReader(stream):
                if row.get('category') not in CATEGORIES or row.get('language') not in ['ar', 'en'] or row.get('priority') not in ['critical', 'high', 'medium', 'low']:
                    raise ValueError('Invalid category, language or priority')
                if row.get('department') not in ['registration','academic','it','finance','scheduling','student_affairs','facilities','general'] and not re.fullmatch(r'academic-[a-z0-9-]+',row.get('department','')):
                    raise ValueError('Invalid department')
                if row.get('source') not in ['synthetic', 'student', 'manual']:
                    raise ValueError('Source must be explicit')
                if row['source'] == 'student' and row.get('consent') != 'yes':
                    raise ValueError('Student records require recorded permission')
                if not row.get('id') or row['id'] in seen_ids or not row.get('group_id') or len(row.get('description', '').strip()) < 8:
                    raise ValueError('Invalid ID, group or description')
                text = normalize(row['description'])
                if re.search(r'[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|\b\d{7,}\b', row['description']):
                    raise ValueError('Remove personal identifiers before training')
                if text in text_groups and text_groups[text] != row['group_id']:
                    raise ValueError('Duplicate descriptions must share a group_id')
                if row['group_id'] in group_categories and group_categories[row['group_id']] != row['category']:
                    raise ValueError('Resolve conflicting labels within a scenario group')
                seen_ids.add(row['id']); text_groups[text] = row['group_id']; group_categories[row['group_id']] = row['category']
                rows.append(row)
    if set(r['category'] for r in rows) != set(CATEGORIES):
        raise ValueError('Every category needs examples')
    return rows

def split_rows(rows, seed=42):
    # Stratify by class at GROUP level; translations and template variants stay together.
    rng = random.Random(seed)
    partitions = {'train': [], 'validation': [], 'test': []}
    for category in sorted(CATEGORIES):
        groups = sorted(set(r['group_id'] for r in rows if r['category'] == category))
        if len(groups) < 5:
            raise ValueError('At least five independent scenario groups per category are required')
        rng.shuffle(groups)
        n_holdout = max(1, round(len(groups) * .2))
        assignment = {g: 'test' if i < n_holdout else 'validation' if i < n_holdout*2 else 'train' for i, g in enumerate(groups)}
        for i, row in enumerate(rows):
            if row['category'] == category:
                partitions[assignment[row['group_id']]].append(i)
    return partitions

def evaluate(y, predictions, labels):
    return {'accuracy': float(accuracy_score(y, predictions)), 'macro_f1': float(f1_score(y, predictions, average='macro', zero_division=0)), 'classification_report': classification_report(y, predictions, labels=labels, target_names=labels, output_dict=True, zero_division=0), 'confusion_matrix': confusion_matrix(y, predictions, labels=labels).tolist(), 'labels': labels}

def scores(classifier, matrix):
    return matrix @ classifier.feature_log_prob_.T + classifier.class_log_prior_ if isinstance(classifier, MultinomialNB) else classifier.decision_function(matrix)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--data', nargs='+', default=[str(ROOT / 'data' / 'synthetic.csv')])
    parser.add_argument('--output', default=str(ROOT / 'artifacts'))
    args = parser.parse_args()
    rows = read_dataset(args.data)
    split = split_rows(rows)
    texts = np.array([normalize(r['description']) for r in rows])
    y = np.array([r['category'] for r in rows])
    vectorizer = TfidfVectorizer(analyzer='char', ngram_range=(3, 5), lowercase=False, sublinear_tf=True, max_features=12000, norm='l2')
    x_train = vectorizer.fit_transform(texts[split['train']])
    x_valid = vectorizer.transform(texts[split['validation']])
    x_test = vectorizer.transform(texts[split['test']])
    models = {'naive_bayes': MultinomialNB(alpha=.5), 'logistic_regression': LogisticRegression(C=4, max_iter=2000, random_state=42), 'linear_svm': LinearSVC(C=1, random_state=42)}
    results = {}
    for name, classifier in models.items():
        classifier.fit(x_train, y[split['train']])
        labels = classifier.classes_.tolist()
        results[name] = {'validation': evaluate(y[split['validation']], classifier.predict(x_valid), labels), 'test': evaluate(y[split['test']], classifier.predict(x_test), labels)}
    # Model selection uses validation only; test results do not influence selection.
    name = max(models, key=lambda k: (results[k]['validation']['macro_f1'], k))
    selected = models[name]
    valid_scores = np.asarray(scores(selected, x_valid))
    sorted_scores = np.sort(valid_scores, axis=1)
    confidence = 1 - np.exp(-np.maximum(0, sorted_scores[:, -1] - sorted_scores[:, -2]))
    correct = selected.predict(x_valid) == y[split['validation']]
    thresholds = []
    for threshold in [.05, .1, .15, .2, .3, .4, .5, .6, .7, .8, .9]:
        accepted = confidence >= threshold
        thresholds.append({'threshold': threshold, 'coverage': float(accepted.mean()), 'accuracy': float(correct[accepted].mean()) if accepted.any() else None})
    eligible = [r for r in thresholds if r['accuracy'] is not None and r['accuracy'] >= .90]
    threshold = max(eligible, key=lambda r: (r['coverage'], -r['threshold']))['threshold'] if eligible else .99
    weights = selected.feature_log_prob_ if isinstance(selected, MultinomialNB) else selected.coef_
    bias = selected.class_log_prior_ if isinstance(selected, MultinomialNB) else selected.intercept_
    source_counts = dict(Counter(r['source'] for r in rows))
    provenance = 'synthetic-only-development' if source_counts.get('synthetic', 0) == len(rows) else 'mixed-provenance-see-evaluation'
    export = {'schema': 1, 'name': name, 'trainingSource': provenance, 'classes': selected.classes_.tolist(), 'vocabulary': {k: int(v) for k, v in vectorizer.vocabulary_.items()}, 'idf': vectorizer.idf_.tolist(), 'weights': weights.tolist(), 'bias': bias.tolist(), 'threshold': threshold, 'confidenceDefinition': '1-exp(-top_score_margin), not calibrated probability'}
    output = Path(args.output); output.mkdir(parents=True, exist_ok=True)
    (output / 'model.json').write_text(json.dumps(export, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    manifests = {key: [rows[i]['id'] for i in indexes] for key, indexes in split.items()}
    report = {'selected_model': name, 'selection_metric': 'validation macro F1', 'seed': 42, 'sklearn_version': sklearn.__version__, 'records': len(rows), 'sources': source_counts, 'by_category': dict(Counter(r['category'] for r in rows)), 'by_language': dict(Counter(r['language'] for r in rows)), 'split_sizes': {k: len(v) for k,v in split.items()}, 'split_groups': {k: sorted(set(rows[i]['group_id'] for i in v)) for k,v in split.items()}, 'input_sha256': {str(Path(p).name): hashlib.sha256(Path(p).read_bytes().replace(b'\r\n',b'\n')).hexdigest() for p in args.data}, 'hash_normalization': 'UTF-8 bytes with CRLF normalized to LF', 'confidence_selection': thresholds, 'threshold': threshold, 'results': results, 'limitation': 'Synthetic development benchmark is not evidence of real student generalization. Collect consented anonymous student examples and run independent evaluation.'}
    (output / 'evaluation.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    (output / 'split-manifest.json').write_text(json.dumps(manifests, indent=2), encoding='utf-8')
    fixtures = []
    for i in split['test'][::6]:
        matrix = vectorizer.transform([texts[i]])
        sc = np.asarray(scores(selected, matrix))[0]
        fixtures.append({'text': rows[i]['description'], 'predicted': str(selected.predict(matrix)[0]), 'scores': sc.tolist()})
    (output / 'parity-fixtures.json').write_text(json.dumps(fixtures, ensure_ascii=False, indent=2), encoding='utf-8')
    lines = ['# Classifier comparison', '', f'Records: {len(rows)}. Sources: {source_counts}. Selected using validation Macro-F1: **{name}**.', '', '**Synthetic development results do not establish real student performance.**', '', '| Classifier | Validation accuracy | Validation Macro-F1 | Test accuracy | Test Macro-F1 |', '|---|---:|---:|---:|---:|']
    for key, result in results.items():
        lines.append(f"| {key} | {result['validation']['accuracy']:.4f} | {result['validation']['macro_f1']:.4f} | {result['test']['accuracy']:.4f} | {result['test']['macro_f1']:.4f} |")
    lines += ['', 'Full per-class precision, recall, F1, confusion matrices, validation threshold selection and split metadata: `evaluation.json`.', '', 'TF-IDF is fit on training only. No scenario group, translation or variant crosses split boundaries. No model is refit after the final test evaluation.']
    (output / 'comparison.md').write_text('\n'.join(lines)+'\n', encoding='utf-8')
    print(f'Trained {len(models)} models. Selected {name}; held-out Macro-F1 {results[name]["test"]["macro_f1"]:.4f}; source: {provenance}')

if __name__ == '__main__':
    main()
