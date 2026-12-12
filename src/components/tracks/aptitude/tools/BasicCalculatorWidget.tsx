'use client';

import { useCallback, useEffect, useState } from 'react';
import { Calculator, Delete, X } from 'lucide-react';

interface BasicCalculatorWidgetProps {
  onClose: () => void;
  onUse?: () => void;
}

type Op = '+' | '-' | '*' | '/' | null;

export function BasicCalculatorWidget({ onClose, onUse }: BasicCalculatorWidgetProps) {
  const [display, setDisplay] = useState('0');
  const [accumulator, setAccumulator] = useState<number | null>(null);
  const [pendingOp, setPendingOp] = useState<Op>(null);
  const [resetNext, setResetNext] = useState(false);

  const compute = useCallback((a: number, b: number, op: Op): number => {
    if (op === '+') return a + b;
    if (op === '-') return a - b;
    if (op === '*') return a * b;
    if (op === '/') return b === 0 ? NaN : a / b;
    return b;
  }, []);

  const formatNum = (val: number): string => {
    if (!Number.isFinite(val)) return 'Error';
    return String(Number(val.toPrecision(10)));
  };

  const handleDigit = useCallback(
    (d: string) => {
      onUse?.();
      if (display === 'Error' || resetNext) {
        setDisplay(d === '.' ? '0.' : d);
        setResetNext(false);
        return;
      }
      if (d === '.' && display.includes('.')) return;
      setDisplay((prev) => (prev === '0' && d !== '.' ? d : `${prev}${d}`));
    },
    [display, onUse, resetNext]
  );

  const handleOperator = useCallback(
    (op: Exclude<Op, null>) => {
      onUse?.();
      const current = Number(display);
      if (!Number.isFinite(current)) return;
      if (accumulator !== null && pendingOp && !resetNext) {
        const res = compute(accumulator, current, pendingOp);
        setDisplay(formatNum(res));
        setAccumulator(Number.isFinite(res) ? res : null);
      } else {
        setAccumulator(current);
      }
      setPendingOp(op);
      setResetNext(true);
    },
    [accumulator, compute, display, onUse, pendingOp, resetNext]
  );

  const handleEquals = useCallback(() => {
    onUse?.();
    if (accumulator === null || !pendingOp) return;
    const current = Number(display);
    const res = compute(accumulator, current, pendingOp);
    setDisplay(formatNum(res));
    setAccumulator(null);
    setPendingOp(null);
    setResetNext(true);
  }, [accumulator, compute, display, onUse, pendingOp]);

  const handleSqrt = useCallback(() => {
    onUse?.();
    const val = Number(display);
    setDisplay(val < 0 || !Number.isFinite(val) ? 'Error' : formatNum(Math.sqrt(val)));
    setResetNext(true);
  }, [display, onUse]);

  const handlePercent = useCallback(() => {
    onUse?.();
    const val = Number(display);
    if (!Number.isFinite(val)) return;
    if (accumulator !== null && pendingOp) {
      setDisplay(formatNum((accumulator * val) / 100));
    } else {
      setDisplay(formatNum(val / 100));
    }
    setResetNext(true);
  }, [accumulator, display, onUse, pendingOp]);

  const handleNegate = useCallback(() => {
    onUse?.();
    if (display === '0' || display === 'Error') return;
    setDisplay((prev) => (prev.startsWith('-') ? prev.slice(1) : `-${prev}`));
  }, [display, onUse]);

  const handleClear = useCallback(() => {
    setDisplay('0');
    setAccumulator(null);
    setPendingOp(null);
    setResetNext(false);
  }, []);

  const handleBackspace = useCallback(() => {
    if (resetNext || display === 'Error') {
      setDisplay('0');
      setResetNext(false);
      return;
    }
    setDisplay((prev) => (prev.length <= 1 ? '0' : prev.slice(0, -1)));
  }, [display, resetNext]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (/^[0-9.]$/.test(e.key)) {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
        e.preventDefault();
        handleOperator(e.key);
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleEquals();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleBackspace, handleDigit, handleEquals, handleOperator, onClose]);

  const buttons: Array<{ label: string; action: () => void; tone?: 'op' | 'accent' | 'muted' }> = [
    { label: 'C', action: handleClear, tone: 'muted' },
    { label: '√x', action: handleSqrt, tone: 'muted' },
    { label: '%', action: handlePercent, tone: 'muted' },
    { label: '÷', action: () => handleOperator('/'), tone: 'op' },
    { label: '7', action: () => handleDigit('7') },
    { label: '8', action: () => handleDigit('8') },
    { label: '9', action: () => handleDigit('9') },
    { label: '×', action: () => handleOperator('*'), tone: 'op' },
    { label: '4', action: () => handleDigit('4') },
    { label: '5', action: () => handleDigit('5') },
    { label: '6', action: () => handleDigit('6') },
    { label: '−', action: () => handleOperator('-'), tone: 'op' },
    { label: '1', action: () => handleDigit('1') },
    { label: '2', action: () => handleDigit('2') },
    { label: '3', action: () => handleDigit('3') },
    { label: '+', action: () => handleOperator('+'), tone: 'op' },
    { label: '±', action: handleNegate, tone: 'muted' },
    { label: '0', action: () => handleDigit('0') },
    { label: '.', action: () => handleDigit('.') },
    { label: '=', action: handleEquals, tone: 'accent' },
  ];

  return (
    <div className="w-64 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
          <Calculator className="h-3.5 w-3.5 text-blue-600" />
          TCS iON / Mettl Calc
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleBackspace}
            title="Backspace"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <Delete className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close calculator"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mb-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-right font-mono tabular-nums">
        <div className="h-3.5 text-[10px] text-slate-400">
          {accumulator !== null && pendingOp ? `${accumulator} ${pendingOp}` : ''}
        </div>
        <div className="truncate text-lg font-bold text-slate-900">{display}</div>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {buttons.map((btn) => (
          <button
            key={btn.label}
            type="button"
            onClick={btn.action}
            className={`h-9 rounded-lg text-xs font-bold transition ${
              btn.tone === 'accent'
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : btn.tone === 'op'
                  ? 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                  : btn.tone === 'muted'
                    ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    : 'border border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>
    </div>
  );
}
