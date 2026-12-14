"""Item-level and aggregate scores for auto-scored tasks."""
from albench.scoring.parse import parse_choice, parse_number


def choice_correct(output: str, reference: str, letters: str = "ABCD") -> bool:
    return parse_choice(output, letters) == reference.strip().upper()


def number_correct(output: str, reference: str, tolerance: float = 1e-6) -> bool:
    predicted = parse_number(output)
    try:
        expected = float(str(reference).replace(",", ""))
    except ValueError:
        return False
    return predicted is not None and abs(predicted - expected) <= tolerance


def mean(values: list[float]) -> float:
    return sum(values) / len(values) if values else 0.0
