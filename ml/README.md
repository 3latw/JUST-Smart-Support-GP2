# Dataset and machine learning experiments

The committed dataset has **960 synthetic records**, 120 per category and 480 per language. It has **zero actual student records**. It is a development corpus, not a completed field study. Sources and consent are explicit CSV columns; do not replace those labels with claims that examples came from students.

## Reproduce

Python 3.12 is used for the recorded experiment. Training is optional for running the app: the portable trained artifact ships with the repository and executes in Node.js without Python.

```sh
python -m venv .venv
# Windows PowerShell: .venv/Scripts/Activate.ps1
# Linux/macOS: source .venv/bin/activate
python -m pip install -r ml/requirements.txt
python -m unittest discover -s ml -p test_pipeline.py
python ml/generate_demo.py
python ml/train.py
python ml/plot_results.py
npm run check
```

The text pipeline applies Unicode normalization, Arabic diacritic/tatweel removal, Alef/Ya normalization, lowercasing and punctuation/whitespace normalization. Character TF-IDF uses 3–5 grams, sublinear term frequency, L2 normalization and at most 12,000 features. No external service receives training records.

Twenty bilingual scenario groups per category yield 160 groups. Each has Arabic/English variants. A fixed random seed assigns groups per category to 60% training, 20% validation and 20% test: 576/192/192 records. Translation and wording variants of one scenario stay together. TF-IDF is fit only on training. Validation Macro-F1 selects among Naive Bayes, Logistic Regression and linear SVM. The model is not refit after the final test evaluation.

The validation set also selects a score-margin threshold targeting at least 90% accepted-label accuracy while maximizing coverage. The confidence value is `1-exp(-top_score_margin)`, **not a calibrated probability**. Unknown vocabulary, a missing model or inadequate margin produces human review. A student-confirmed correction is recorded and may route to the selected category's department. Academic requests use the same category-to-department mapping as other categories.

- [Measured classifier comparison](artifacts/comparison.md)
- [All metrics, per-class precision/recall/F1 and confusion matrices](artifacts/evaluation.json)
- [Group and record split manifests](artifacts/split-manifest.json)
- [Comparison figure](artifacts/model-comparison.png)
- [Confusion matrices](artifacts/confusion-matrices.png)

The portable JSON includes vocabulary, IDF and linear classifier parameters. Node tests verify predicted labels and score margins against held-out scikit-learn fixtures. The artifact is trusted repository code; it is never accepted from students.

## Collect actual examples

Students can use **Research example / شارك بمثال بحثي** in the application. Contributions are voluntary and omit account links. They require explicit permission and reject obvious emails, phone/ID patterns, credentials and detected health/counseling topics. Detection is incomplete: administrators must review names and indirect identifiers, correct labels and assign a non-identifying scenario group before approval.

The administrator exports approved rows under **Research data / بيانات البحث**. The file matches [collection-template.csv](data/collection-template.csv). Do not commit raw contributions or upload them to a public repository. Local `ml/data` files are ignored except the synthetic corpus and empty template.

Suggested questionnaire wording:

> المشاركة اختيارية. اكتب مشكلة جامعية شائعة بصياغتك، دون اسم أو رقم جامعي أو هاتف أو بريد أو بيانات صحية أو نفسية. اختر الفئة والأولوية والقسم واللغة. بالموافقة تسمح باستخدام النص المنقح في بحث المشروع وتدريب النظام. لا تكتب مشكلة تتطلب مساعدة طارئة في هذا النموذج.

Have two team members review labels where possible; resolve disagreements, group near-duplicates and translations, then collect an independent student test set. The exact field-study protocol, number of respondents and approval are team/supervisor inputs, not fabricated results.

To train with reviewed examples in a local ignored file:

```sh
python ml/train.py --data ml/data/synthetic.csv ml/data/student-examples.csv
```

The validator requires eight general categories, ar/en, the four priorities, an explicit source, student permission and scenario groups. It rejects duplicate normalized descriptions assigned to different groups and groups with conflicting category labels. Current synthetic groups encode variants but cannot establish the diversity of real student wording. Treat the published benchmark as development evidence until a separate student evaluation is performed.

## Similarity thresholds

Incident suggestions use per-request character TF-IDF/cosine with a 0.4 threshold; FAQ retrieval uses 0.3. They are documented initial development settings, not validated production optima. Review positive and negative real examples with the supervisor before deployment. Linking incidents always requires a human; FAQ success always requires student confirmation.
