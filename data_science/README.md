# Data Science Model

This folder contains a starter supervised model for predicting interview AI-assistance review risk from transcripts and optional interview metadata.

The current web app uses deterministic rubric scoring. This model layer is designed to learn from labeled historical examples and eventually calibrate or replace parts of that rubric.

## Dataset Format

Create a CSV with one row per interview:

```csv
interview_id,transcript,label,video_duration_seconds,participant_count,notes
demo-001,"Interviewer: ... Candidate: ...",1,1800,2,"Confirmed AI assistance after review"
demo-002,"Interviewer: ... Candidate: ...",0,2100,2,"Cleared after live follow-up"
```

Required columns:

- `interview_id`: Unique row identifier.
- `transcript`: Full transcript text.
- `label`: `1` for confirmed/high-confidence AI-assisted or proxy-assisted case, `0` for cleared/low-risk case.

Optional columns:

- `video_duration_seconds`
- `participant_count`
- `notes`

## Train

Install dependencies:

```bash
pip install -r data_science/requirements.txt
```

Train a model:

```bash
python data_science/train_model.py --data data_science/examples/sample_labeled_interviews.csv --out data_science/artifacts/interview_risk_model.joblib
```

## Predict

Score a transcript:

```bash
python data_science/predict.py --model data_science/artifacts/interview_risk_model.joblib --text-file path/to/transcript.txt
```

The prediction output includes:

- `risk_probability`: Model probability from `0.0` to `1.0`.
- `risk_score`: Probability converted to a `0-100` score.
- `top_features`: Highest contributing extracted features.

## Recommended Labeling Policy

Use labels only after human verification. Do not label candidates as fraudulent solely because the app flagged them. Strong labels should come from confirmed evidence such as inconsistent identity verification, failed live artifact walkthroughs, confirmed proxy assistance, or clear post-interview review outcomes.

## Model Caveat

This is a review-prioritization model. It should not be used as an automated hiring decision system. Bias, accessibility, language background, interview anxiety, and audio/video quality must be considered during review.
