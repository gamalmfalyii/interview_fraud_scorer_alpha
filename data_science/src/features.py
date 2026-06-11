import math
import re
from collections import Counter


BUZZWORD_PATTERNS = [
    r"\bcross-functional alignment\b",
    r"\bleverag(?:e|ing|ed)\b",
    r"\bsynerg(?:y|ies)\b",
    r"\bend-to-end ownership\b",
    r"\bstakeholder trust\b",
    r"\bbusiness impact\b",
    r"\boperational excellence\b",
    r"\bstrategic alignment\b",
]

TECHNICAL_ANCHOR_PATTERNS = [
    r"\bairflow\b",
    r"\bdbt\b",
    r"\bsnowflake\b",
    r"\bpostgres\b",
    r"\bredis\b",
    r"\bkafka\b",
    r"\bkubernetes\b",
    r"\bdocker\b",
    r"\bci/cd\b",
    r"\blog(?:s|ging)?\b",
    r"\bquery history\b",
    r"\bdeployment\b",
    r"\brollback\b",
    r"\bincident\b",
    r"\brunbook\b",
    r"\bdashboard\b",
    r"\bjira\b",
    r"\bslack\b",
]

CHRONOLOGY_PATTERNS = [
    r"\bfirst\b",
    r"\bthen\b",
    r"\bafter\b",
    r"\bbefore\b",
    r"\bnext\b",
    r"\bmonth\b",
    r"\bquarter\b",
    r"\bweek\b",
    r"\byesterday\b",
    r"\blast year\b",
]

QUESTION_REFRAME_PATTERNS = [
    r"\bthat's a great question\b",
    r"\bgreat question\b",
    r"\bto answer your question\b",
    r"\bthe question is\b",
    r"\bwhat you're asking\b",
]

COACHING_OR_LATENCY_PATTERNS = [
    r"\blong pause\b",
    r"\b\d+\s*(?:second|sec)\s*pause\b",
    r"\btyping sounds?\b",
    r"\bread(?:ing)? off[- ]screen\b",
    r"\boff[- ]camera\b",
    r"\bearpiece\b",
    r"\bmuted before answer\b",
]

TRANSCRIPT_ARTIFACT_PATTERNS = [
    r"\bair force schedule\b",
    r"\bnetwork speed zones\b",
    r"\bbusiness really use\b",
    r"\bvery full cycle collaborative way\b",
    r"\bdelphi code\b",
]


def words(text):
    return re.findall(r"[a-zA-Z][a-zA-Z0-9'_-]*", text.lower())


def sentences(text):
    return [part.strip() for part in re.split(r"[.!?]+", text) if part.strip()]


def count_matches(text, patterns):
    lowered = text.lower()
    return sum(len(re.findall(pattern, lowered, flags=re.IGNORECASE)) for pattern in patterns)


def safe_divide(numerator, denominator):
    return numerator / denominator if denominator else 0.0


def sentence_length_stats(text):
    lengths = [len(words(sentence)) for sentence in sentences(text)]
    if not lengths:
        return 0.0, 0.0

    mean = sum(lengths) / len(lengths)
    variance = sum((length - mean) ** 2 for length in lengths) / len(lengths)
    return mean, math.sqrt(variance)


def speaker_counts(text):
    labels = re.findall(r"^\s*([A-Za-z][A-Za-z0-9 _-]{0,40}):", text, flags=re.MULTILINE)
    normalized = {label.strip().lower() for label in labels}
    return len(normalized)


def extract_features(text, metadata=None):
    metadata = metadata or {}
    token_list = words(text)
    token_count = len(token_list)
    unique_count = len(set(token_list))
    sentence_mean, sentence_std = sentence_length_stats(text)
    counts = Counter(token_list)
    repeated_terms = sum(1 for _, count in counts.items() if count >= 5)

    buzzword_count = count_matches(text, BUZZWORD_PATTERNS)
    anchor_count = count_matches(text, TECHNICAL_ANCHOR_PATTERNS)
    chronology_count = count_matches(text, CHRONOLOGY_PATTERNS)
    reframe_count = count_matches(text, QUESTION_REFRAME_PATTERNS)
    coaching_count = count_matches(text, COACHING_OR_LATENCY_PATTERNS)
    artifact_count = count_matches(text, TRANSCRIPT_ARTIFACT_PATTERNS)

    return {
        "word_count": token_count,
        "unique_word_ratio": safe_divide(unique_count, token_count),
        "sentence_count": len(sentences(text)),
        "avg_sentence_words": sentence_mean,
        "sentence_word_std": sentence_std,
        "repeated_term_count": repeated_terms,
        "buzzword_count": buzzword_count,
        "buzzwords_per_1k": safe_divide(buzzword_count * 1000, token_count),
        "technical_anchor_count": anchor_count,
        "technical_anchors_per_1k": safe_divide(anchor_count * 1000, token_count),
        "chronology_count": chronology_count,
        "chronology_per_1k": safe_divide(chronology_count * 1000, token_count),
        "question_reframe_count": reframe_count,
        "coaching_or_latency_count": coaching_count,
        "transcript_artifact_count": artifact_count,
        "speaker_count": speaker_counts(text),
        "video_duration_seconds": float(metadata.get("video_duration_seconds") or 0),
        "participant_count": float(metadata.get("participant_count") or 0),
        "polish_consistency_index": safe_divide(sentence_mean, sentence_std + 1.0),
        "specificity_gap": max(0.0, buzzword_count - anchor_count),
    }


def feature_names():
    return list(extract_features("").keys())
