from typing import Literal, Optional
from pydantic import BaseModel, Field


class SocraticHintRequest(BaseModel):
    problem_id: str
    problem_title: str
    pattern_tag: str
    language: Literal["cpp", "java", "python", "javascript"]
    student_code: str = Field(..., min_length=1)
    failing_test_case: Optional[str] = None
    error_output: Optional[str] = None


class SocraticHintResponse(BaseModel):
    guiding_question: str
    suspected_root_cause: Literal["wrong_pattern", "edge_case", "tle", "syntax_bug"]
    focus_line_hint: Optional[str] = None
    provider: Literal["llm-guarded", "heuristic-fallback"]


class SpeechEvaluateRequest(BaseModel):
    attempt_id: str
    user_id: str
    prompt_id: str
    audio_r2_url: str
    duration_sec: int = Field(..., ge=1, le=300)


class GrammarDiffSegment(BaseModel):
    original: str
    corrected: str
    reason: str


class SpeechEvaluateResponse(BaseModel):
    attempt_id: str
    transcript: str
    wpm: int
    filler_count: int
    pronunciation_score: float
    fluency_score: float
    grammar_score: float
    cefr_level: Literal["A2", "B1", "B2", "C1"]
    grammar_diffs: list[GrammarDiffSegment]
    provider: Literal["deepgram-azure-llm", "local-stub"]
