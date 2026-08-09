from typing import List, Dict, Any
import numpy as np
import pandas as pd
import shap

FEATURE_ORDER = [
    "room_type_cat",
    "day",
    "month_sin",
    "month_cos",
    "year",
    "day_of_week_sin",
    "day_of_week_cos",
    "week_of_year_sin",
    "week_of_year_cos",
    "lead_time_days",
    "season",
    "holiday_flag",
    "event_flag",
    "booking_counts",
    "cancellation_counts",
    "available_rooms",
    "occupancy_rate",
    "booking_velocity",
    "days_to_sellout",
    "previous_7d_avg_price",
    "previous_7d_avg_occupancy",
]

TREND_THRESHOLD = 0.05

SHAP_REASON_THRESHOLD = 1.0

SEASON_LABELS = {
    "low": "low season",
    "shoulder": "shoulder season",
    "shoulder_high": "high-shoulder season",
    "peak": "peak season",
}

GROUP_LABELS = {
    "month_sin": "time of year",
    "month_cos": "time of year",
    "day_of_week_sin": "day of week",
    "day_of_week_cos": "day of week",
    "week_of_year_sin": "week of year",
    "week_of_year_cos": "week of year",
}


def build_dataframe(instances: List[Any]) -> pd.DataFrame:
    rows = [inst.features.model_dump() for inst in instances]
    df = pd.DataFrame(rows)
    return df[FEATURE_ORDER]


def compute_change_and_trend(predicted: float, base_price: float):
    if base_price <= 0:
        return 0.0, "stable"
    change = (predicted - base_price) / base_price
    if change > TREND_THRESHOLD:
        return change, "increase"
    if change < -TREND_THRESHOLD:
        return change, "decrease"
    return change, "stable"


def _resolve_estimator(model):
    if hasattr(model, "named_steps"):
        steps = list(model.named_steps.values())
        return steps[-1], model[:-1]
    return model, None


def _transform_for_shap(pre, df: pd.DataFrame):
    if pre is None:
        return df.values
    return pre.transform(df)


def _effect_phrase(contribution: float, trend: str) -> str:
    pushes_up = contribution > 0
    if trend == "increase":
        return "supporting the price increase" if pushes_up else "limiting the price increase"
    if trend == "decrease":
        return "driving the price decrease" if not pushes_up else "softening the price decrease"
    return "adding upward pressure" if pushes_up else "adding downward pressure"


def describe_reason(feature: str, value, contribution: float, trend: str) -> str:
    effect = _effect_phrase(contribution, trend)

    if feature == "occupancy_rate":
        pct = round(float(value) * 100) if float(value) <= 1 else round(float(value))
        level = "High" if pct >= 70 else "Moderate" if pct >= 40 else "Low"
        return f"{level} occupancy ({pct}%) is {effect}"

    if feature == "previous_7d_avg_occupancy":
        pct = round(float(value) * 100) if float(value) <= 1 else round(float(value))
        if pct == 0:
            return f"No recent occupancy history yet is {effect}"
        return f"Recent occupancy trend ({pct}%) is {effect}"

    if feature == "previous_7d_avg_price":
        amount = round(float(value), 2)
        if amount == 0:
            return f"No recent price history yet is {effect}"
        return f"Recent average price (${amount}) is {effect}"

    if feature == "available_rooms":
        scarcity = "Limited" if int(value) <= 5 else "Ample"
        return f"{scarcity} availability ({int(value)} rooms left) is {effect}"

    if feature == "lead_time_days":
        timing = "Last-minute" if int(value) <= 7 else "Early"
        return f"{timing} booking window ({int(value)} days ahead) is {effect}"

    if feature == "booking_counts":
        demand = "Strong" if int(value) >= 5 else "Some" if int(value) > 0 else "No"
        return f"{demand} booking demand ({int(value)} bookings) is {effect}"

    if feature == "booking_velocity":
        pace = (
            "Fast" if float(value) >= 1 else "Slow" if float(value) > 0 else "No recent"
        )
        noun = "booking pace" if float(value) > 0 else "bookings"
        return f"{pace} {noun} ({round(float(value), 2)}/day) is {effect}"

    if feature == "cancellation_counts":
        level = "High" if int(value) >= 3 else "Some" if int(value) > 0 else "No"
        return f"{level} cancellations ({int(value)}) is {effect}"

    if feature == "days_to_sellout":
        return f"Projected days to sell out ({round(float(value))}) is {effect}"

    if feature == "season":
        label = SEASON_LABELS.get(str(value), str(value))
        return f"{label.capitalize()} is {effect}"

    if feature == "holiday_flag":
        if int(value) == 1:
            return f"Holiday period is {effect}"
        return f"Non-holiday timing is {effect}"

    if feature == "event_flag":
        if int(value) == 1:
            return f"A local event is {effect}"
        return f"No major local event is {effect}"

    if feature == "room_type_cat":
        return f"Room category ({value}) is {effect}"

    if feature in GROUP_LABELS:
        return f"The {GROUP_LABELS[feature]} is {effect}"

    if feature == "day":
        return f"The day of the month is {effect}"

    if feature == "year":
        return f"The booking year is {effect}"

    return f"{feature} is {effect}"


def build_reasons(
    shap_row: np.ndarray,
    feature_values: Dict[str, Any],
    feature_names: List[str],
    trend: str,
) -> List[str]:
    reasons: List[str] = []
    order = np.argsort(-np.abs(shap_row))

    seen_groups = set()
    for idx in order:
        contribution = float(shap_row[idx])
        if abs(contribution) < SHAP_REASON_THRESHOLD:
            break

        feature = feature_names[idx]
        group_key = GROUP_LABELS.get(feature, feature)
        if group_key in seen_groups:
            continue
        seen_groups.add(group_key)

        reasons.append(
            describe_reason(feature, feature_values.get(feature), contribution, trend)
        )

    if not reasons:
        if trend == "stable":
            reasons.append(
                "The price is forecast to stay stable under current market conditions"
            )
        else:
            reasons.append(
                f"The price is forecast to {trend} under current market conditions"
            )

    return reasons


def predict_prices(model, instances: List[Any]) -> List[Dict[str, Any]]:
    df = build_dataframe(instances)

    predicted = np.asarray(model.predict(df), dtype=float)

    estimator, pre = _resolve_estimator(model)
    transformed = _transform_for_shap(pre, df)

    explainer = shap.TreeExplainer(estimator)
    shap_values = explainer.shap_values(transformed)
    if isinstance(shap_values, list):
        shap_values = shap_values[0]
    shap_values = np.asarray(shap_values)

    results: List[Dict[str, Any]] = []
    for i, inst in enumerate(instances):
        price = round(float(predicted[i]), 2)
        change, trend = compute_change_and_trend(price, inst.base_price)
        percentage_change = round(max(-100.0, min(100.0, change * 100)), 2)
        feature_values = df.iloc[i].to_dict()
        reasons = build_reasons(shap_values[i], feature_values, FEATURE_ORDER, trend)

        results.append(
            {
                "roomType": inst.room_type_id,
                "predictionDate": inst.check_in_date,
                "predictedPrice": price,
                "percentageChange": percentage_change,
                "trend": trend,
                "reasons": reasons,
            }
        )

    return results
