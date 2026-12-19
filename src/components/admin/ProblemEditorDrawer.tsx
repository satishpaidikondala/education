'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import type { DsaComparatorMode, WeekCurriculum } from '@/shared/types';
import type { AdminCurriculumProblemRow } from './AdminCurriculumClient';

interface ProblemEditorDrawerProps {
  weeks: WeekCurriculum[];
  initialProblem: AdminCurriculumProblemRow | null;
  onClose: () => void;
  onSaved: (problem: AdminCurriculumProblemRow) => void;
}

export function ProblemEditorDrawer({
  weeks,
  initialProblem,
  onClose,
  onSaved,
}: ProblemEditorDrawerProps) {
  const [tab, setTab] = useState<'meta' | 'content' | 'code'>('meta');
  const [id, setId] = useState(initialProblem?.id ?? '');
  const [weekNumber, setWeekNumber] = useState(initialProblem?.week_number ?? 1);
  const [title, setTitle] = useState(initialProblem?.title ?? '');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>(
    initialProblem?.difficulty ?? 'Medium'
  );
  const [isCore120, setIsCore120] = useState(initialProblem?.is_core_120 ?? true);
  const [isTop100, setIsTop100] = useState(initialProblem?.is_top_100 ?? false);
  const [patternTag, setPatternTag] = useState(initialProblem?.pattern_tag ?? '');
  const [patternTrigger, setPatternTrigger] = useState(initialProblem?.pattern_trigger ?? '');
  const [companyTagsText, setCompanyTagsText] = useState(
    (initialProblem?.company_tags ?? ['TCS Digital', 'Amazon']).join(', ')
  );
  const [interviewFollowup, setInterviewFollowup] = useState(
    initialProblem?.interview_followup ?? ''
  );
  const [sheetSources, setSheetSources] = useState<string[]>(
    initialProblem?.sheet_sources ?? ['striver-a2z']
  );
  const [comparatorMode, setComparatorMode] = useState<DsaComparatorMode>(
    initialProblem?.comparator_mode ?? 'exact'
  );

  const [statementMd, setStatementMd] = useState(initialProblem?.statement_md ?? '');
  const [constraintsMd, setConstraintsMd] = useState(initialProblem?.constraints_md ?? '1 <= N <= 10^5');
  const [hint1, setHint1] = useState(initialProblem?.hints?.[0] ?? 'Identify core pattern');
  const [hint2, setHint2] = useState(initialProblem?.hints?.[1] ?? 'Choose optimal data structure');
  const [hint3, setHint3] = useState(initialProblem?.hints?.[2] ?? 'Trace boundary cases');

  const [codeLang, setCodeLang] = useState<'python' | 'cpp' | 'java'>('python');
  const [starterPython, setStarterPython] = useState(
    initialProblem?.starter_code?.python ?? 'def solve(nums):\n    pass'
  );
  const [starterCpp, setStarterCpp] = useState(
    initialProblem?.starter_code?.cpp ?? 'class Solution {\npublic:\n    int solve() { return 0; }\n};'
  );
  const [starterJava, setStarterJava] = useState(
    initialProblem?.starter_code?.java ?? 'class Solution {\n    public int solve() { return 0; }\n}'
  );

  const [harnessPython, setHarnessPython] = useState(
    initialProblem?.driver_harness?.python ?? 'solve'
  );
  const [harnessCpp, setHarnessCpp] = useState(initialProblem?.driver_harness?.cpp ?? 'solve');
  const [harnessJava, setHarnessJava] = useState(initialProblem?.driver_harness?.java ?? 'solve');

  const [sampleInput, setSampleInput] = useState(
    initialProblem?.test_cases?.[0]?.inputDisplay ?? '[2, 7, 11, 15], 9'
  );
  const [sampleExpected, setSampleExpected] = useState(
    JSON.stringify(initialProblem?.test_cases?.[0]?.expected ?? [0, 1])
  );

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      const weekTheme =
        weeks.find((w) => w.week_number === weekNumber)?.theme ?? `Week ${weekNumber}`;
      let parsedExpected: unknown = sampleExpected;
      try {
        parsedExpected = JSON.parse(sampleExpected);
      } catch {
        parsedExpected = sampleExpected;
      }

      const payload = {
        id: id.trim(),
        week_number: weekNumber,
        topic_title: weekTheme,
        title: title.trim(),
        difficulty,
        is_core_120: isCore120,
        is_top_100: isTop100,
        pattern_tag: patternTag.trim(),
        pattern_trigger: patternTrigger.trim(),
        statement_md: statementMd.trim(),
        constraints_md: constraintsMd,
        hints: [hint1, hint2, hint3] as [string, string, string],
        starter_code: {
          python: starterPython,
          cpp: starterCpp,
          java: starterJava,
        },
        driver_harness: {
          python: harnessPython,
          cpp: harnessCpp,
          java: harnessJava,
        },
        test_cases: initialProblem?.test_cases?.length
          ? initialProblem.test_cases
          : [
              {
                id: 't1',
                label: 'Sample 1',
                inputDisplay: sampleInput,
                args: [],
                expected: parsedExpected,
                isHidden: false,
              },
            ],
        company_tags: companyTagsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        interview_followup: interviewFollowup,
        sheet_sources: sheetSources,
        comparator_mode: comparatorMode,
        function_name: harnessPython.trim() || 'solve',
        is_active: true,
      };

      const res = await fetch('/api/admin/curriculum', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        error?: string;
        problem?: AdminCurriculumProblemRow;
      };
      if (!res.ok || !data.problem) {
        throw new Error(data.error ?? 'Failed to save DSA problem.');
      }
      onSaved(data.problem);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save problem.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]">
      <form
        onSubmit={handleSave}
        className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {initialProblem ? `Edit Problem: ${initialProblem.title}` : 'New DSA Problem'}
            </h2>
            <p className="text-xs text-slate-500">
              Validates starter code, driver harnesses, and non-hidden sample test cases.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-1 border-b border-slate-200 bg-slate-50 px-6 py-2 text-xs">
          {[
            { id: 'meta' as const, label: '1. Metadata & Pattern' },
            { id: 'content' as const, label: '2. Statement & Hints' },
            { id: 'code' as const, label: '3. Starter, Harness & Tests' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                tab === t.id ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-6 text-xs">
          {errorMsg && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-rose-700">
              {errorMsg}
            </div>
          )}

          {tab === 'meta' && (
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Problem ID</label>
                <input
                  type="text"
                  required
                  value={id}
                  onChange={(e) => setId(e.target.value)}
                  placeholder="dsa-fnd-16"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Longest Consecutive Sequence"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Week / Topic</label>
                <select
                  value={weekNumber}
                  onChange={(e) => setWeekNumber(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                >
                  {weeks.map((w) => (
                    <option key={w.week_number} value={w.week_number}>
                      Week {w.week_number}: {w.theme}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as 'Easy' | 'Medium' | 'Hard')}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Pattern Tag</label>
                <input
                  type="text"
                  required
                  value={patternTag}
                  onChange={(e) => setPatternTag(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Company Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={companyTagsText}
                  onChange={(e) => setCompanyTagsText(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block font-semibold text-slate-700">Pattern Trigger</label>
                <input
                  type="text"
                  required
                  value={patternTrigger}
                  onChange={(e) => setPatternTrigger(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block font-semibold text-slate-700">
                  Interview Follow-up Question
                </label>
                <input
                  type="text"
                  value={interviewFollowup}
                  onChange={(e) => setInterviewFollowup(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div className="flex flex-wrap gap-5 sm:col-span-2">
                <label className="inline-flex items-center gap-2 font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={isCore120}
                    onChange={(e) => setIsCore120(e.target.checked)}
                  />
                  Core 120 Baseline
                </label>
                <label className="inline-flex items-center gap-2 font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={isTop100}
                    onChange={(e) => setIsTop100(e.target.checked)}
                  />
                  Top 100 Revision
                </label>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Reference Sheets
                </label>
                <div className="flex flex-wrap gap-3 pt-1">
                  {[
                    { id: 'striver-a2z', label: 'Striver' },
                    { id: 'neetcode-150', label: 'NeetCode' },
                    { id: 'risingbrain-100', label: 'RisingBrain' },
                  ].map((s) => (
                    <label key={s.id} className="inline-flex items-center gap-1.5 text-slate-700">
                      <input
                        type="checkbox"
                        checked={sheetSources.includes(s.id)}
                        onChange={(e) =>
                          setSheetSources((prev) =>
                            e.target.checked
                              ? [...prev, s.id]
                              : prev.filter((item) => item !== s.id)
                          )
                        }
                      />
                      {s.label}
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Output Comparator Mode
                </label>
                <select
                  value={comparatorMode}
                  onChange={(e) => setComparatorMode(e.target.value as DsaComparatorMode)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                >
                  <option value="exact">Exact Match</option>
                  <option value="unordered_array">Unordered Array (pairs / groups)</option>
                  <option value="float_tolerance">Float Tolerance (1e-5)</option>
                </select>
              </div>
            </div>
          )}

          {tab === 'content' && (
            <div className="space-y-3.5">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Statement Markdown
                </label>
                <textarea
                  rows={5}
                  required
                  value={statementMd}
                  onChange={(e) => setStatementMd(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Constraints</label>
                <textarea
                  rows={2}
                  value={constraintsMd}
                  onChange={(e) => setConstraintsMd(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 font-mono"
                />
              </div>
              <div className="space-y-2">
                <label className="block font-semibold text-slate-700">
                  3-Level Hint Ladder
                </label>
                <input
                  type="text"
                  required
                  value={hint1}
                  onChange={(e) => setHint1(e.target.value)}
                  placeholder="Hint 1: Pattern Name"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
                <input
                  type="text"
                  required
                  value={hint2}
                  onChange={(e) => setHint2(e.target.value)}
                  placeholder="Hint 2: Data Structure"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
                <input
                  type="text"
                  required
                  value={hint3}
                  onChange={(e) => setHint3(e.target.value)}
                  placeholder="Hint 3: Steps"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
            </div>
          )}

          {tab === 'code' && (
            <div className="space-y-3.5">
              <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 w-fit">
                {(['python', 'cpp', 'java'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setCodeLang(l)}
                    className={`rounded-md px-3 py-1 font-semibold uppercase ${
                      codeLang === l ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-500'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Starter Code ({codeLang})
                </label>
                <textarea
                  rows={6}
                  value={
                    codeLang === 'python'
                      ? starterPython
                      : codeLang === 'cpp'
                        ? starterCpp
                        : starterJava
                  }
                  onChange={(e) => {
                    if (codeLang === 'python') setStarterPython(e.target.value);
                    else if (codeLang === 'cpp') setStarterCpp(e.target.value);
                    else setStarterJava(e.target.value);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-slate-950 p-3 font-mono text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Driver Harness / Function Symbol ({codeLang})
                </label>
                <input
                  type="text"
                  value={
                    codeLang === 'python'
                      ? harnessPython
                      : codeLang === 'cpp'
                        ? harnessCpp
                        : harnessJava
                  }
                  onChange={(e) => {
                    if (codeLang === 'python') setHarnessPython(e.target.value);
                    else if (codeLang === 'cpp') setHarnessCpp(e.target.value);
                    else setHarnessJava(e.target.value);
                  }}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Sample Case Input Display
                  </label>
                  <input
                    type="text"
                    value={sampleInput}
                    onChange={(e) => setSampleInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Sample Expected Output (JSON)
                  </label>
                  <input
                    type="text"
                    value={sampleExpected}
                    onChange={(e) => setSampleExpected(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {saving ? 'Saving Problem...' : 'Save Problem'}
          </button>
        </div>
      </form>
    </div>
  );
}
