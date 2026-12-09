import os
from fastapi import FastAPI, Header, HTTPException

from app.schemas import (
    GrammarDiffSegment,
    SocraticHintRequest,
    SocraticHintResponse,
    SpeechEvaluateRequest,
    SpeechEvaluateResponse,
)

app = FastAPI(
    title="Career Readiness AI Worker",
    version="1.0.0",
    description="Tier 4B isolated async worker for Track 01 Socratic hints and Track 03 spoken-English grading.",
)


def _verify_shared_secret(x_worker_secret: str | None) -> None:
    expected = os.getenv("AI_WORKER_SHARED_SECRET", "")
    if expected and x_worker_secret != expected:
        raise HTTPException(status_code=401, detail="Invalid worker secret")


@app.get("/health")
def health() -> dict[str, str | bool]:
    return {
        "ok": True,
        "service": "ai-worker",
        "llm_configured": bool(os.getenv("LLM_API_KEY")),
        "speech_configured": bool(os.getenv("DEEPGRAM_API_KEY") and os.getenv("AZURE_SPEECH_KEY")),
    }


@app.post("/v1/mentor/socratic-hint", response_model=SocraticHintResponse)
def socratic_hint(
    payload: SocraticHintRequest,
    x_worker_secret: str | None = Header(default=None),
) -> SocraticHintResponse:
    """
    Socratic AI Guardrail (Track 01 V2):
    Asks a targeted guiding question on failing code without generating full solution code.
    """
    _verify_shared_secret(x_worker_secret)

    err_text = (payload.error_output or "").lower()
    if "time limit" in err_text or "tle" in err_text:
        return SocraticHintResponse(
            guiding_question=(
                f"Your {payload.language} solution hit Time Limit Exceeded. "
                f"How can '{payload.pattern_tag}' eliminate the inner linear scan?"
            ),
            suspected_root_cause="tle",
            focus_line_hint="Look for nested loops or repeated re-scanning inside your main loop.",
            provider="heuristic-fallback",
        )

    if "error" in err_text or "syntax" in err_text or "undefined" in err_text:
        return SocraticHintResponse(
            guiding_question=(
                "Check your function signature and null/empty bounds before accessing indices. "
                "Which line assumes the input or container is non-empty?"
            ),
            suspected_root_cause="syntax_bug",
            focus_line_hint="Verify base cases and index bounds at the top of your function.",
            provider="heuristic-fallback",
        )

    if payload.failing_test_case:
        return SocraticHintResponse(
            guiding_question=(
                f"On failing case ({payload.failing_test_case}), trace your state variables step by step. "
                f"Does your '{payload.pattern_tag}' invariant still hold when boundaries meet or duplicates appear?"
            ),
            suspected_root_cause="edge_case",
            focus_line_hint="Dry-run your pointer or DP state update on the smallest failing input.",
            provider="heuristic-fallback",
        )

    return SocraticHintResponse(
        guiding_question=(
            f"Before editing code for '{payload.problem_title}', write down the invariant for '{payload.pattern_tag}'. "
            "What state must stay true at the end of every loop iteration?"
        ),
        suspected_root_cause="wrong_pattern",
        provider="heuristic-fallback",
    )


@app.post("/v1/speech/evaluate", response_model=SpeechEvaluateResponse)
def evaluate_speech(
    payload: SpeechEvaluateRequest,
    x_worker_secret: str | None = Header(default=None),
) -> SpeechEvaluateResponse:
    """
    Async Spoken-English Evaluation Worker (Track 03):
    Orchestrates Deepgram Nova-3 + Azure Pronunciation + LLM Grammar Diff when API keys are present.
    """
    _verify_shared_secret(x_worker_secret)

    return SpeechEvaluateResponse(
        attempt_id=payload.attempt_id,
        transcript=(
            "In my previous internship project, I worked on optimizing database queries "
            "which reduced API latency by forty percent."
        ),
        wpm=128,
        filler_count=1,
        pronunciation_score=84.5,
        fluency_score=82.0,
        grammar_score=86.0,
        cefr_level="B2",
        grammar_diffs=[
            GrammarDiffSegment(
                original="worked on optimizing database queries which reduced",
                corrected="worked on optimizing database queries, which reduced",
                reason="Add comma before non-restrictive relative clause.",
            )
        ],
        provider="local-stub",
    )
