'use client';

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  Mic,
  RotateCcw,
  Send,
  Square,
  Volume2,
} from 'lucide-react';
import { useAudioRecorder } from '@/hooks/useAudioRecorder';
import type { CommAttemptRecord, CommPrompt } from '@/modules/comm/types';

type PacerPhase =
  | 'IDLE'
  | 'PREP_COUNTDOWN'
  | 'RECORDING'
  | 'PREVIEW_CLIP'
  | 'ANALYZING'
  | 'SCORECARD_DIFF_VIEW';

interface Tab3TimedVoiceArenaProps {
  prompt: CommPrompt;
  latestAttempt?: CommAttemptRecord;
  onAttemptCompleted: (attempt: CommAttemptRecord) => void;
}

export function Tab3TimedVoiceArena({
  prompt,
  latestAttempt,
  onAttemptCompleted,
}: Tab3TimedVoiceArenaProps) {
  const recorder = useAudioRecorder();
  const [phase, setPhase] = useState<PacerPhase>(
    latestAttempt ? 'SCORECARD_DIFF_VIEW' : 'IDLE'
  );
  const [prepRemaining, setPrepRemaining] = useState(prompt.prep_time_sec);
  const [rerecordsUsed, setRerecordsUsed] = useState(0);
  const [capturedDurationSec, setCapturedDurationSec] = useState(0);
  const [capturedPauses, setCapturedPauses] = useState(0);
  const [transcriptInput, setTranscriptInput] = useState(
    latestAttempt?.raw_transcript ?? ''
  );
  const [scorecard, setScorecard] = useState<CommAttemptRecord | null>(
    latestAttempt ?? null
  );
  const [queuedRulesCount, setQueuedRulesCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPhase(latestAttempt ? 'SCORECARD_DIFF_VIEW' : 'IDLE');
    setPrepRemaining(prompt.prep_time_sec);
    setRerecordsUsed(0);
    setTranscriptInput(latestAttempt?.raw_transcript ?? '');
    setScorecard(latestAttempt ?? null);
    setError(null);
    recorder.resetClip();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prompt.id]);

  // Prep countdown -> auto-start recording
  useEffect(() => {
    if (phase !== 'PREP_COUNTDOWN') return;
    if (prepRemaining <= 0) {
      setPhase('RECORDING');
      void recorder.startRecording();
      return;
    }
    const id = window.setTimeout(() => setPrepRemaining((v) => v - 1), 1000);
    return () => window.clearTimeout(id);
  }, [phase, prepRemaining, recorder]);

  // Enforce max_speak_sec ceiling
  useEffect(() => {
    if (phase !== 'RECORDING') return;
    if (recorder.elapsedSec >= prompt.max_speak_sec) {
      const res = recorder.stopRecording();
      setCapturedDurationSec(res.durationSec);
      setCapturedPauses(res.silentPausesCount);
      setPhase('PREVIEW_CLIP');
    }
  }, [phase, prompt.max_speak_sec, recorder]);

  const handleStartPrep = () => {
    setError(null);
    setPrepRemaining(prompt.prep_time_sec);
    setPhase('PREP_COUNTDOWN');
  };

  const handleStopRecording = () => {
    const res = recorder.stopRecording();
    setCapturedDurationSec(Math.max(1, res.durationSec));
    setCapturedPauses(res.silentPausesCount);
    setPhase('PREVIEW_CLIP');
  };

  const handleRerecord = () => {
    if (!prompt.allow_rerecord || rerecordsUsed >= 1) return;
    setRerecordsUsed((c) => c + 1);
    recorder.resetClip();
    setPhase('RECORDING');
    void recorder.startRecording();
  };

  const handleSubmitClip = async () => {
    const textToGrade = transcriptInput.trim();
    if (!textToGrade) {
      setError('Enter or paste your spoken transcript (or click "Use Sample Speech" below) to run AI grammar + WPM analysis.');
      return;
    }
    setError(null);
    setPhase('ANALYZING');

    try {
      // 1. Pre-sign R2 upload (or Demo Mode token)
      const preRes = await fetch('/api/v1/comm/uploads/presign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ promptId: prompt.id, contentType: 'audio/webm' }),
      });
      const preData = await preRes.json();
      if (!preRes.ok) throw new Error(preData.error ?? 'Failed to initialize upload.');

      if (preData.mode === 'r2' && preData.uploadUrl && recorder.clipBlob) {
        await fetch(preData.uploadUrl as string, {
          method: 'PUT',
          headers: { 'Content-Type': 'audio/webm' },
          body: recorder.clipBlob,
        });
      }

      // 2. Submit for 4-pillar + CEFR/GSE + grammar diff grading
      const gradeRes = await fetch('/api/v1/comm/attempts/audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          attemptId: preData.attemptId,
          promptId: prompt.id,
          audioUrl: preData.audioUrl,
          rawTranscript: textToGrade,
          durationSec: Math.max(1, capturedDurationSec || 45),
          silentPausesCount: capturedPauses,
        }),
      });
      const gradeData = await gradeRes.json();
      if (!gradeRes.ok) throw new Error(gradeData.error ?? 'Audio grading failed.');

      const attempt = gradeData.attempt as CommAttemptRecord;
      setScorecard(attempt);
      setQueuedRulesCount(gradeData.queuedRulesCount ?? 0);
      setPhase('SCORECARD_DIFF_VIEW');
      onAttemptCompleted(attempt);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Grading failed.');
      setPhase('PREVIEW_CLIP');
    }
  };

  const canRerecord = prompt.allow_rerecord && rerecordsUsed < 1;

  return (
    <div className="mx-auto max-w-5xl space-y-5 p-6">
      {/* Unstop Interview Pacer State Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
            State: {phase}
          </span>
          <span className="text-xs font-semibold text-slate-600 tabular-nums">
            Prep: {prompt.prep_time_sec}s • Speak: {prompt.min_speak_sec}-{prompt.max_speak_sec}s
          </span>
          <span className="text-xs font-semibold text-slate-500">
            • {prompt.allow_rerecord ? `Re-records left: ${1 - rerecordsUsed}` : '0 Re-records (Versant Lock)'}
          </span>
        </div>

        {phase === 'SCORECARD_DIFF_VIEW' && (
          <button
            type="button"
            onClick={() => {
              setPhase('IDLE');
              setScorecard(null);
              recorder.resetClip();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New Paced Take
          </button>
        )}
      </div>

      {/* Prompt Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-sm font-bold text-slate-900">{prompt.title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{prompt.prompt_text}</p>
      </div>

      {/* State Machine Body */}
      {phase === 'IDLE' && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <Mic className="h-9 w-9 text-blue-600" />
          <h4 className="mt-3 text-base font-bold text-slate-900">
            Ready for Unstop-Style Timed Speaking?
          </h4>
          <p className="mt-1 max-w-md text-xs text-slate-500">
            Clicking Start begins a strict {prompt.prep_time_sec}s silent prep countdown, then automatically starts recording your microphone ({prompt.min_speak_sec}s-{prompt.max_speak_sec}s).
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleStartPrep}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
            >
              <Clock className="h-4 w-4" />
              Start {prompt.prep_time_sec}s Prep Countdown
            </button>
            <button
              type="button"
              onClick={() => {
                setPhase('RECORDING');
                void recorder.startRecording();
              }}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Skip Prep &amp; Record Now
            </button>
          </div>
        </div>
      )}

      {phase === 'PREP_COUNTDOWN' && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-amber-200 bg-amber-50/70 p-8 text-center">
          <span className="text-xs font-bold uppercase tracking-wide text-amber-800">
            Silent Prep Window — Organize Your {prompt.framework} Bullets
          </span>
          <div className="mt-2 text-5xl font-extrabold text-amber-900 tabular-nums">
            {prepRemaining}s
          </div>
          <button
            type="button"
            onClick={() => {
              setPhase('RECORDING');
              void recorder.startRecording();
            }}
            className="mt-5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Start Recording Early
          </button>
        </div>
      )}

      {phase === 'RECORDING' && (
        <div className="space-y-4 rounded-2xl border border-rose-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="h-3 w-3 animate-pulse rounded-full bg-rose-600" />
              <span className="text-sm font-bold text-rose-700 tabular-nums">
                Recording: {recorder.elapsedSec}s / {prompt.max_speak_sec}s
              </span>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                • Silent pauses (&gt;1.5s): {recorder.silentPausesCount}
              </span>
            </div>

            <button
              type="button"
              onClick={handleStopRecording}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Square className="h-3.5 w-3.5" />
              Finish Take
            </button>
          </div>

          {/* Live Volume Meter */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Volume2 className="h-3.5 w-3.5 text-blue-600" />
                Live Mic Input Level
              </span>
              <span>{recorder.volumeLevel}%</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-75"
                style={{ width: `${Math.max(4, recorder.volumeLevel)}%` }}
              />
            </div>
          </div>

          {recorder.micError && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-800">
              {recorder.micError}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Spoken Transcript (Speak aloud, then paste/verify transcript for instant WPM &amp; grammar scoring)
            </label>
            <textarea
              rows={4}
              value={transcriptInput}
              onChange={(e) => setTranscriptInput(e.target.value)}
              placeholder="Type or dictate what you spoke during this take..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
            />
          </div>
        </div>
      )}

      {phase === 'PREVIEW_CLIP' && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                Review Recording ({capturedDurationSec}s • {capturedPauses} silent pauses)
              </h4>
              <p className="text-xs text-slate-500">
                Verify your audio playback &amp; transcript before submitting to the AI Speech Grader.
              </p>
            </div>
            {canRerecord && (
              <button
                type="button"
                onClick={handleRerecord}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Re-Record Once
              </button>
            )}
          </div>

          {recorder.clipUrl && (
            <audio controls src={recorder.clipUrl} className="w-full" />
          )}

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Transcript for ASR / Grammar Diff
              </label>
              <button
                type="button"
                onClick={() => setTranscriptInput(prompt.weak_transcript)}
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Fill Demo Spoken Sample
              </button>
            </div>
            <textarea
              rows={4}
              value={transcriptInput}
              onChange={(e) => setTranscriptInput(e.target.value)}
              placeholder="Paste or type your spoken response..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleSubmitClip()}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
          >
            <Send className="h-3.5 w-3.5" />
            Analyze Fluency, Grammar &amp; GSE
          </button>
        </div>
      )}

      {phase === 'ANALYZING' && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="mt-3 text-sm font-bold text-slate-900">
            Analyzing WPM Pace, Filler Density, Grammar Diff &amp; GSE...
          </p>
        </div>
      )}

      {phase === 'SCORECARD_DIFF_VIEW' && scorecard && (
        <div className="space-y-4">
          {/* Top Telemetry Summary */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Speech &amp; Grammar Scorecard — CEFR {scorecard.estimated_cefr} (GSE {scorecard.estimated_gse}/90)
                  </h4>
                  <p className="text-xs text-slate-500 tabular-nums">
                    Pace: {scorecard.wpm_pace} WPM (target 125-150) • Pauses (&gt;1.5s):{' '}
                    {scorecard.silent_pauses_count}
                    {queuedRulesCount > 0 &&
                      ` • ${queuedRulesCount} grammar rule(s) queued for +3d/+7d review`}
                  </p>
                </div>
              </div>

              <span
                className={`rounded-lg px-3 py-1 text-xs font-bold ${
                  scorecard.estimated_gse >= 59
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {scorecard.estimated_gse >= 59 ? 'Clears B1+/B2 Cutoff' : 'Below GSE 59 Cutoff'}
              </span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-4">
              {[
                { label: 'Fluency & Pace', val: scorecard.four_pillar_scores.fluencyPace },
                { label: 'Grammar Precision', val: scorecard.four_pillar_scores.grammarPrecision },
                { label: 'Pronunciation', val: scorecard.four_pillar_scores.pronunciationClarity },
                { label: 'Corporate Vocab', val: scorecard.four_pillar_scores.corporateVocabulary },
              ].map((p) => (
                <div key={p.label} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex justify-between text-[11px] font-semibold text-slate-600 tabular-nums">
                    <span>{p.label}</span>
                    <span className="font-bold text-slate-900">{p.val}/100</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{ width: `${p.val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Red/Green Inline Transcript Diff */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-rose-700">
                Your Spoken Transcript
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-800">
                {scorecard.raw_transcript}
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                Polished Corporate Rewrite
              </p>
              <p className="mt-2 text-sm font-medium leading-relaxed text-slate-900">
                {scorecard.corrected_transcript}
              </p>
            </div>
          </div>

          {/* Itemized Fixes */}
          {scorecard.transcript_fixes.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Detected Grammar &amp; Filler Fixes
              </h4>
              <div className="mt-3 space-y-2">
                {scorecard.transcript_fixes.map((fix, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-rose-100 px-1.5 py-0.5 font-semibold text-rose-800 line-through">
                        {fix.original}
                      </span>
                      <span>-&gt;</span>
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-semibold text-emerald-800">
                        {fix.corrected}
                      </span>
                      <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                        {fix.ruleTag}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-600">{fix.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
