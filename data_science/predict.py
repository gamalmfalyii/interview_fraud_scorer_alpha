import argparse
import json
from pathlib import Path

import joblib
import pandas as pd

from src.features import extract_features


def score_text(model_path, text, metadata=None):
    artifact = joblib.load(model_path)
    features = extract_features(text, metadata)
    frame = pd.DataFrame([features])[artifact["feature_columns"]]
    probability = float(artifact["pipeline"].predict_proba(frame)[0, 1])
    ranked_features = sorted(features.items(), key=lambda item: abs(float(item[1])), reverse=True)

    return {
        "risk_probability": probability,
        "risk_score": round(probability * 100),
        "top_features": [
            {"name": name, "value": value}
            for name, value in ranked_features[:10]
        ],
    }


def main():
    parser = argparse.ArgumentParser(description="Predict interview AI risk from transcript text.")
    parser.add_argument("--model", required=True, help="Path to trained model artifact.")
    parser.add_argument("--text-file", required=True, help="Path to transcript text file.")
    parser.add_argument("--video-duration-seconds", type=float, default=0)
    parser.add_argument("--participant-count", type=float, default=0)
    args = parser.parse_args()

    text = Path(args.text_file).read_text(encoding="utf-8")
    result = score_text(
        Path(args.model),
        text,
        {
            "video_duration_seconds": args.video_duration_seconds,
            "participant_count": args.participant_count,
        },
    )
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
