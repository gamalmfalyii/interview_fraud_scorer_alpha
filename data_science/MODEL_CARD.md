# Model Card: Interview AI Risk Classifier

## Intended Use

This model estimates whether an interview transcript contains patterns that warrant deeper human review for possible AI assistance, proxy interviewing, or transcript reconstruction artifacts.

It is not intended to make employment decisions automatically.

## Inputs

- Interview transcript text.
- Optional metadata such as duration and participant count.

## Output

- Probability from `0.0` to `1.0`.
- Risk score from `0` to `100`.
- Feature explanation list for review.

## Signal Families

- Over-polished response structure.
- Generic business language.
- Lack of implementation detail.
- Chronology and identity inconsistency cues.
- Coaching, latency, or proxy notes.
- Video/audio artifact notes when available in transcript or reviewer notes.
- Transcript corruption and semantic repair patterns.

## Training Data Guidance

The model should be trained on verified outcomes:

- Positive examples: confirmed AI-assisted, proxy-assisted, or materially misrepresented interviews.
- Negative examples: interviews cleared after follow-up, live coding, artifact walkthrough, or identity verification.

Avoid training only on synthetic examples. Synthetic data can help smoke-test the pipeline, but production calibration requires real review outcomes.

## Risks

- False positives may harm legitimate candidates.
- False negatives may miss sophisticated assistance.
- Communication differences, accessibility tools, nervousness, poor audio, and English-as-a-second-language patterns may resemble weak fraud signals.

## Human Review Requirement

Use the model to prioritize investigation. Require corroborating evidence before taking action.
