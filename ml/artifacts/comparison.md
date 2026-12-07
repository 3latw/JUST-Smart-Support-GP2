# Classifier comparison

Records: 960. Sources: {'synthetic': 960}. Selected using validation Macro-F1: **linear_svm**.

**Synthetic development results do not establish real student performance.**

| Classifier | Validation accuracy | Validation Macro-F1 | Test accuracy | Test Macro-F1 |
|---|---:|---:|---:|---:|
| naive_bayes | 0.8385 | 0.8392 | 0.8802 | 0.8773 |
| logistic_regression | 0.8802 | 0.8799 | 0.8906 | 0.8882 |
| linear_svm | 0.9010 | 0.9011 | 0.8906 | 0.8883 |

Full per-class precision, recall, F1, confusion matrices, validation threshold selection and split metadata: `evaluation.json`.

TF-IDF is fit on training only. No scenario group, translation or variant crosses split boundaries. No model is refit after the final test evaluation.
