"""Generate labeled SYNTHETIC development records; not actual student responses."""
import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
FIELDS = ['id', 'description', 'category', 'priority', 'department', 'language', 'source', 'consent', 'group_id']
DEPARTMENTS = {'technical': 'it', 'financial': 'finance'}

def generate():
    scenarios = json.loads((ROOT / 'scenarios.json').read_text(encoding='utf-8'))
    rows = []
    for category, pairs in scenarios.items():
        for number, (arabic, english) in enumerate(pairs):
            for language, text in [('ar', arabic), ('en', english)]:
                variants = [text, f'يا جماعة {text} مين بقدر يساعدني؟', f'مرحبا، {text} وبحتاج مساعدة من الجامعة.'] if language == 'ar' else [text, f'Hey, {text[0].lower() + text[1:]}. Can someone help?', f'Hello support team. {text}. Please help me with this issue.']
                for variant, description in enumerate(variants):
                    priority = 'critical' if 'one hour' in text or 'بعد ساعة' in text else 'low' if any(k in text.lower() for k in ['when', 'where', 'what are', 'كيف', 'بدي اعرف', 'وين']) else 'medium'
                    rows.append(dict(zip(FIELDS, [f'syn-{category}-{number:02}-{language}-{variant}', description, category, priority, DEPARTMENTS.get(category, category), language, 'synthetic', 'not_applicable', f'{category}-scenario-{number:02}'])))
    destination = ROOT / 'data' / 'synthetic.csv'
    destination.parent.mkdir(parents=True, exist_ok=True)
    with destination.open('w', newline='', encoding='utf-8') as stream:
        writer = csv.DictWriter(stream, FIELDS)
        writer.writeheader()
        writer.writerows(rows)
    print(f'Generated {len(rows)} synthetic examples; actual student records: 0')

if __name__ == '__main__':
    generate()
