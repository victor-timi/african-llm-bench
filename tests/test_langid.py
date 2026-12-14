import pytest

from albench.scoring.langid import build_profiles, identify, load_profiles, save_profiles
from albench.scoring.writing_checks import check_answer

SAMPLES = {
    "yo": ["Ọlọ́run fẹ́ràn ayé tó bẹ́ẹ̀ tí ó fi Ọmọ rẹ̀ fúnni. Àwọn ọmọ náà lọ sí ọjà ní òwúrọ̀."],
    "sw": ["Mungu aliupenda ulimwengu hata akamtoa Mwanawe pekee. Watoto walikwenda sokoni asubuhi."],
    "ha": ["Allah ya ƙaunaci duniya har ya ba da Ɗansa. Yaran sun tafi kasuwa da safe."],
    "en": ["God loved the world so much that he gave his only Son. The children went to the market in the morning."],
}


@pytest.fixture
def profiles():
    return build_profiles(SAMPLES)


@pytest.mark.parametrize("text, expected", [
    ("Àwọn ọmọ fẹ́ràn ọjà náà", "yo"),
    ("Watoto wanapenda soko hilo", "sw"),
    ("Yaran suna son kasuwa", "ha"),
    ("The children love that market", "en"),
])
def test_identifies_the_language(profiles, text, expected):
    assert identify(text, profiles)[0] == expected


def test_english_like_text_with_pidgin_markers_is_pidgin(profiles):
    assert identify("Abeg wetin dey happen for di market, di pikin dey cry", profiles)[0] == "pcm"


def test_empty_text_is_unknown(profiles):
    assert identify("", profiles)[0] == "unknown"


def test_profiles_round_trip_and_missing_file_fails(tmp_path, profiles):
    path = tmp_path / "p.json"
    save_profiles(profiles, path)
    assert load_profiles(path) == profiles
    with pytest.raises(FileNotFoundError):
        load_profiles(tmp_path / "missing.json")


def test_check_answer_flags_wrong_language_and_reports_tone(profiles):
    result = check_answer("The children love that market", "yo", profiles, books={})
    assert result["lang_match"] is False
    assert result["tone_ratio"] == 0.0


def test_check_answer_without_profiles_skips_language_check():
    assert "lang_match" not in check_answer("Watoto", "sw", None, books={})
