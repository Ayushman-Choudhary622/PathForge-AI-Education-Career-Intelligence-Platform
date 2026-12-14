"""
Trains PathForge's student performance Ridge Regression model and
at-risk Logistic Regression classifier using 5-fold cross-validation in NumPy.
Exports model weights and validation metrics as JSON for TypeScript inference.
"""

import csv
import json
from pathlib import Path
import numpy as np

FEATURE_COLUMNS = [
    "attendance_pct",
    "weekly_study_hours",
    "assignment_completion_pct",
    "prev_semester_gpa",
    "mock_test_avg",
    "practice_problems_weekly",
    "lab_engagement_score",
    "sleep_hours_avg",
    "extracurricular_hours",
    "backlogs_count",
]

FEATURE_LABELS = {
    "attendance_pct": "Attendance (%)",
    "weekly_study_hours": "Weekly Study Hours",
    "assignment_completion_pct": "Assignment Completion (%)",
    "prev_semester_gpa": "Previous GPA (0-10)",
    "mock_test_avg": "Mock Test Average (%)",
    "practice_problems_weekly": "Weekly Practice Problems",
    "lab_engagement_score": "Lab / Project Engagement",
    "sleep_hours_avg": "Average Sleep (hrs/night)",
    "extracurricular_hours": "Extracurricular Hours",
    "backlogs_count": "Pending Backlogs",
}


def load_dataset(csv_path: Path):
    rows_x = []
    y_score = []
    y_risk = []
    streams = {}

    with csv_path.open("r", encoding="utf-8") as handle:
        reader = csv.DictReader(handle)
        for row in reader:
            rows_x.append([float(row[col]) for col in FEATURE_COLUMNS])
            y_score.append(float(row["final_exam_score"]))
            y_risk.append(int(row["at_risk_flag"]))
            stream = row["stream"]
            streams[stream] = streams.get(stream, 0) + 1

    return (
        np.array(rows_x, dtype=np.float64),
        np.array(y_score, dtype=np.float64),
        np.array(y_risk, dtype=np.float64),
        streams,
    )


def fit_ridge(X_train: np.ndarray, y_train: np.ndarray, alpha: float = 1.5):
    mean = X_train.mean(axis=0)
    std = np.where(X_train.std(axis=0) == 0, 1.0, X_train.std(axis=0))
    Xs = (X_train - mean) / std
    Xb = np.hstack([np.ones((Xs.shape[0], 1)), Xs])

    reg = alpha * np.eye(Xb.shape[1])
    reg[0, 0] = 0.0  # Do not regularize bias term
    weights = np.linalg.solve(Xb.T @ Xb + reg, Xb.T @ y_train)
    return mean, std, weights[0], weights[1:]


def predict_ridge(X: np.ndarray, mean: np.ndarray, std: np.ndarray, bias: float, coef: np.ndarray):
    Xs = (X - mean) / std
    return bias + Xs @ coef


def fit_logistic(X_train: np.ndarray, y_train: np.ndarray, lr: float = 0.12, epochs: int = 900, l2: float = 0.01):
    mean = X_train.mean(axis=0)
    std = np.where(X_train.std(axis=0) == 0, 1.0, X_train.std(axis=0))
    Xs = (X_train - mean) / std

    w = np.zeros(Xs.shape[1], dtype=np.float64)
    b = 0.0
    n = Xs.shape[0]

    for _ in range(epochs):
        logits = Xs @ w + b
        probs = 1.0 / (1.0 + np.exp(-np.clip(logits, -30, 30)))
        error = probs - y_train
        grad_w = (Xs.T @ error) / n + l2 * w
        grad_b = float(error.mean())
        w -= lr * grad_w
        b -= lr * grad_b

    return mean, std, b, w


def predict_logistic(X: np.ndarray, mean: np.ndarray, std: np.ndarray, bias: float, coef: np.ndarray):
    Xs = (X - mean) / std
    logits = Xs @ coef + bias
    return 1.0 / (1.0 + np.exp(-np.clip(logits, -30, 30)))


def evaluate_models(X: np.ndarray, y_score: np.ndarray, y_risk: np.ndarray, folds: int = 5):
    rng = np.random.default_rng(42)
    indices = rng.permutation(len(X))
    fold_slices = np.array_split(indices, folds)

    r2_list, rmse_list, mae_list = [], [], []
    acc_list, prec_list, rec_list, f1_list = [], [], [], []

    for i in range(folds):
        val_idx = fold_slices[i]
        train_idx = np.concatenate([fold_slices[j] for j in range(folds) if j != i])

        X_tr, X_va = X[train_idx], X[val_idx]
        ys_tr, ys_va = y_score[train_idx], y_score[val_idx]
        yr_tr, yr_va = y_risk[train_idx], y_risk[val_idx]

        m_r, s_r, b_r, w_r = fit_ridge(X_tr, ys_tr)
        preds_s = predict_ridge(X_va, m_r, s_r, b_r, w_r)
        ss_res = np.sum((ys_va - preds_s) ** 2)
        ss_tot = np.sum((ys_va - ys_va.mean()) ** 2)
        r2_list.append(1.0 - ss_res / ss_tot)
        rmse_list.append(float(np.sqrt(np.mean((ys_va - preds_s) ** 2))))
        mae_list.append(float(np.mean(np.abs(ys_va - preds_s))))

        m_l, s_l, b_l, w_l = fit_logistic(X_tr, yr_tr)
        probs = predict_logistic(X_va, m_l, s_l, b_l, w_l)
        preds_r = (probs >= 0.5).astype(np.float64)

        tp = float(np.sum((preds_r == 1) & (yr_va == 1)))
        fp = float(np.sum((preds_r == 1) & (yr_va == 0)))
        fn = float(np.sum((preds_r == 0) & (yr_va == 1)))
        tn = float(np.sum((preds_r == 0) & (yr_va == 0)))

        acc = (tp + tn) / len(yr_va)
        prec = tp / (tp + fp) if (tp + fp) > 0 else 0.0
        rec = tp / (tp + fn) if (tp + fn) > 0 else 0.0
        f1 = 2 * prec * rec / (prec + rec) if (prec + rec) > 0 else 0.0

        acc_list.append(acc)
        prec_list.append(prec)
        rec_list.append(rec)
        f1_list.append(f1)

    return {
        "cv_folds": folds,
        "regression": {
            "algorithm": "Standardized Ridge Regression (L2 alpha=1.5)",
            "r2_mean": round(float(np.mean(r2_list)), 4),
            "rmse_mean": round(float(np.mean(rmse_list)), 4),
            "mae_mean": round(float(np.mean(mae_list)), 4),
        },
        "classification": {
            "algorithm": "L2-Regularized Logistic Risk Classifier",
            "accuracy_mean": round(float(np.mean(acc_list)), 4),
            "precision_mean": round(float(np.mean(prec_list)), 4),
            "recall_mean": round(float(np.mean(rec_list)), 4),
            "f1_mean": round(float(np.mean(f1_list)), 4),
        },
    }


def main():
    base = Path(__file__).resolve().parent
    csv_path = base / "student_career_dataset.csv"
    artifacts_dir = base / "artifacts"
    artifacts_dir.mkdir(parents=True, exist_ok=True)

    X, y_score, y_risk, stream_counts = load_dataset(csv_path)
    cv_metrics = evaluate_models(X, y_score, y_risk, folds=5)

    # Fit final production weights on full dataset after CV validation
    r_mean, r_std, r_bias, r_coef = fit_ridge(X, y_score)
    l_mean, l_std, l_bias, l_coef = fit_logistic(X, y_risk)

    # Compute normalized feature importance from standardized Ridge coefficients
    abs_coef = np.abs(r_coef)
    norm_importance = abs_coef / np.sum(abs_coef)

    weights_payload = {
        "version": "1.0.0",
        "feature_columns": FEATURE_COLUMNS,
        "feature_labels": FEATURE_LABELS,
        "ridge_regression": {
            "mean": [round(float(v), 6) for v in r_mean],
            "std": [round(float(v), 6) for v in r_std],
            "bias": round(float(r_bias), 6),
            "coefficients": [round(float(v), 6) for v in r_coef],
            "feature_importance": {
                col: round(float(imp), 4) for col, imp in zip(FEATURE_COLUMNS, norm_importance)
            },
        },
        "logistic_risk": {
            "mean": [round(float(v), 6) for v in l_mean],
            "std": [round(float(v), 6) for v in l_std],
            "bias": round(float(l_bias), 6),
            "coefficients": [round(float(v), 6) for v in l_coef],
        },
    }

    metrics_payload = {
        "dataset": {
            "rows": int(len(X)),
            "features": len(FEATURE_COLUMNS),
            "at_risk_positive_rate": round(float(np.mean(y_risk)), 4),
            "score_mean": round(float(np.mean(y_score)), 2),
            "score_std": round(float(np.std(y_score)), 2),
            "stream_distribution": stream_counts,
        },
        **cv_metrics,
    }

    (artifacts_dir / "model_weights.json").write_text(
        json.dumps(weights_payload, indent=2), encoding="utf-8"
    )
    (artifacts_dir / "evaluation_metrics.json").write_text(
        json.dumps(metrics_payload, indent=2), encoding="utf-8"
    )
    print("Training complete:")
    print(json.dumps(metrics_payload, indent=2))


if __name__ == "__main__":
    main()
