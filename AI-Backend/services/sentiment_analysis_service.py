from typing import Dict, Any
import torch
import torch.nn.functional as F

LABEL_ALIASES = {
    "positive": "positive",
    "negative": "negative",
    "neutral": "neutral",
    "pos": "positive",
    "neg": "negative",
    "neu": "neutral",
    "label_0": None,
    "label_1": None,
    "label_2": None,
}


def _normalize_label(raw_label: str) -> str:
    key = str(raw_label).strip().lower()
    alias = LABEL_ALIASES.get(key, key)
    if alias not in ("positive", "negative", "neutral"):
        raise ValueError(
            f"Unrecognized sentiment label '{raw_label}'. "
            "Expected positive / negative / neutral in the model config."
        )
    return alias


def classify_sentiment(tokenizer, model, comment: str) -> Dict[str, Any]:
    inputs = tokenizer(
        comment,
        return_tensors="pt",
        truncation=True,
        max_length=128,
    )

    with torch.no_grad():
        logits = model(**inputs).logits

    probs = F.softmax(logits, dim=-1)[0]

    id2label = model.config.id2label

    scores = {}
    for idx in range(probs.shape[0]):
        raw_label = id2label[idx]
        label = _normalize_label(raw_label)
        scores[label] = round(float(probs[idx]), 4)

    missing = {"positive", "negative", "neutral"} - set(scores.keys())
    if missing:
        raise ValueError(f"Model did not produce scores for: {missing}")

    return {
        "positiveClass": {"label": "positive", "score": scores["positive"]},
        "negativeClass": {"label": "negative", "score": scores["negative"]},
        "neutralClass": {"label": "neutral", "score": scores["neutral"]},
    }
