# Interview AI Risk Scanner

A local web app that reviews interview transcripts and uploaded video files for clustered signals that may warrant follow-up review for AI-assisted or proxy-assisted interviewing.

The score is not proof of misconduct. It is meant to help reviewers prioritize deeper verification when multiple signals appear together across specificity, chronology, technical depth, conversational adaptability, and audiovisual behavior.

## Features

- Paste or upload transcript text.
- Upload video files for local metadata, motion, and audio-energy checks.
- Optionally transcribe uploaded videos when `OPENAI_API_KEY` is configured.
- Shows a 0-100 risk score anchored to transcript sections with risk evidence.
- Highlights only sections that have associated risk.
- Explains specific signals that influenced the score.
- Shows video stats such as duration, resolution, transcript word count, and estimated participants.
- Includes caveats for nervousness, accessibility tooling, language differences, camera discomfort, and poor audio setups.
- Includes a starter supervised data science model pipeline for future labeled training data.

## Run Locally

Install Node.js 20 or newer, then run:

```bash
npm start
```

Open:

```text
http://localhost:4173
```

No package install is required because the app uses only built-in Node.js modules and browser APIs.

## Optional Video Transcription

Video transcription is optional. The app can analyze video metadata locally without an API key, but transcript generation from video requires an OpenAI API key.

Create a `.env` file or set the environment variable before starting the server:

```bash
OPENAI_API_KEY=your_api_key_here npm start
```

On Windows PowerShell:

```powershell
$env:OPENAI_API_KEY="your_api_key_here"
npm start
```

Uploaded videos for transcription are limited to 25 MB by the local server.

## Project Structure

```text
.
|-- app.js              # Scoring logic, transcript analysis, video checks, UI rendering
|-- index.html          # App shell and dashboard markup
|-- server.js           # Local static server and optional transcription endpoint
|-- styles.css          # App styling
|-- package.json        # Local run/check scripts
|-- .env.example        # Optional environment variable template
|-- .gitignore
`-- data_science/       # Supervised ML model pipeline, feature extraction, examples
```

## Scoring Approach

The app looks for clusters of risk signals rather than relying on one isolated indicator. Signals include:

- Identity and background inconsistencies.
- Polished or verbose response patterns.
- Generic business language without operational detail.
- Weak technical deep-dive behavior.
- Chronology and memory reconstruction problems.
- Real-time coaching or proxy indicators when explicitly present.
- Video and audio artifacts when directly observed or detected by local checks.

The overall score is anchored to section-level evidence, with transcript-wide context adding only a capped adjustment.

## Data Science Model

The `data_science/` folder contains a starter machine learning pipeline for training on verified interview outcomes.

Install Python dependencies:

```bash
pip install -r data_science/requirements.txt
```

Train the sample model:

```bash
python data_science/train_model.py --data data_science/examples/sample_labeled_interviews.csv --out data_science/artifacts/interview_risk_model.joblib
```

Score a transcript:

```bash
python data_science/predict.py --model data_science/artifacts/interview_risk_model.joblib --text-file path/to/transcript.txt
```

The model pipeline includes feature extraction for polish consistency, buzzword density, technical specificity, chronology cues, coaching/latency notes, and transcript artifact patterns.

## Important Caveat

Legitimate candidates may show some signals due to anxiety, neurodivergence, poor internet, language differences, accessibility tools, camera discomfort, or interview coaching. Use this tool as a review aid, not an automated decision-maker.
