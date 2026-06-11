import argparse
import json
from pathlib import Path

import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

from src.features import extract_features


def build_feature_frame(rows):
    feature_rows = []
    for _, row in rows.iterrows():
      metadata = {
          "video_duration_seconds": row.get("video_duration_seconds", 0),
          "participant_count": row.get("participant_count", 0),
      }
      feature_rows.append(extract_features(str(row["transcript"]), metadata))
    return pd.DataFrame(feature_rows)


def choose_model(model_type):
    if model_type == "logistic":
        return LogisticRegression(max_iter=2000, class_weight="balanced")

    return HistGradientBoostingClassifier(
        learning_rate=0.06,
        max_iter=200,
        l2_regularization=0.05,
        random_state=42,
    )


def train(data_path, output_path, model_type):
    data = pd.read_csv(data_path)
    required = {"interview_id", "transcript", "label"}
    missing = required - set(data.columns)
    if missing:
        raise ValueError(f"Missing required columns: {', '.join(sorted(missing))}")

    x = build_feature_frame(data)
    y = data["label"].astype(int)

    if y.nunique() < 2:
        raise ValueError("Training data must include both positive and negative labels.")

    preprocessor = ColumnTransformer(
        transformers=[
            (
                "numeric",
                Pipeline(
                    steps=[
                        ("imputer", SimpleImputer(strategy="median")),
                        ("scaler", StandardScaler()),
                    ]
                ),
                list(x.columns),
            )
        ]
    )

    pipeline = Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            ("classifier", choose_model(model_type)),
        ]
    )

    stratify = y if len(data) >= 10 else None
    x_train, x_test, y_train, y_test = train_test_split(
        x,
        y,
        test_size=0.25 if len(data) >= 8 else 0.5,
        random_state=42,
        stratify=stratify,
    )

    pipeline.fit(x_train, y_train)

    probabilities = pipeline.predict_proba(x_test)[:, 1]
    predictions = (probabilities >= 0.5).astype(int)
    metrics = {
        "rows": int(len(data)),
        "train_rows": int(len(x_train)),
        "test_rows": int(len(x_test)),
        "positive_rate": float(y.mean()),
        "classification_report": classification_report(y_test, predictions, output_dict=True, zero_division=0),
    }

    if len(set(y_test)) > 1:
        metrics["roc_auc"] = float(roc_auc_score(y_test, probabilities))

    artifact = {
        "pipeline": pipeline,
        "feature_columns": list(x.columns),
        "model_type": model_type,
        "metrics": metrics,
    }

    output_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(artifact, output_path)
    output_path.with_suffix(".metrics.json").write_text(json.dumps(metrics, indent=2), encoding="utf-8")

    return metrics


def main():
    parser = argparse.ArgumentParser(description="Train the interview AI risk classifier.")
    parser.add_argument("--data", required=True, help="Path to labeled CSV.")
    parser.add_argument("--out", required=True, help="Path for model artifact.")
    parser.add_argument("--model-type", choices=["gradient_boosting", "logistic"], default="gradient_boosting")
    args = parser.parse_args()

    metrics = train(Path(args.data), Path(args.out), args.model_type)
    print(json.dumps(metrics, indent=2))


if __name__ == "__main__":
    main()
