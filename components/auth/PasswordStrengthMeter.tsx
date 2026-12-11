'use client';

interface PasswordStrengthMeterProps {
  password: string;
}

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const checks = [
    { label: '8+ chars', ok: password.length >= 8 },
    { label: 'Uppercase', ok: /[A-Z]/.test(password) },
    { label: 'Number', ok: /[0-9]/.test(password) },
  ];

  const score = checks.filter((c) => c.ok).length;

  return (
    <div className="mt-2 space-y-1.5">
      <div className="grid grid-cols-3 gap-1.5">
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className={`h-1 rounded-full transition-colors ${
              score > idx
                ? score === 3
                  ? 'bg-emerald-500'
                  : score === 2
                    ? 'bg-amber-500'
                    : 'bg-rose-500'
                : 'bg-slate-200'
            }`}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-3 text-[11px]">
        {checks.map((c) => (
          <span
            key={c.label}
            className={c.ok ? 'font-semibold text-emerald-700' : 'text-slate-400'}
          >
            {c.ok ? '✓' : '○'} {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}
