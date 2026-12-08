export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-[var(--color-muted)]">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function Panel({ children, className = '' }) {
  return (
    <div
      className={`rounded-2xl border border-[var(--color-panel-border)] bg-[var(--color-panel)]/90 p-5 shadow-[0_8px_30px_rgba(0,0,0,0.25)] backdrop-blur ${className}`}
    >
      {children}
    </div>
  );
}

export function TextField({ label, hint, ...props }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-slate-200">{label}</span>
      <input
        className="w-full rounded-xl border border-[var(--color-panel-border)] bg-[#0c1117] px-3 py-2.5 text-sm text-white outline-none ring-brand-500 transition focus:ring-2"
        {...props}
      />
      {hint ? <span className="text-xs text-[var(--color-muted)]">{hint}</span> : null}
    </label>
  );
}

export function TextArea({ label, hint, rows = 4, ...props }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-slate-200">{label}</span>
      <textarea
        rows={rows}
        className="w-full rounded-xl border border-[var(--color-panel-border)] bg-[#0c1117] px-3 py-2.5 text-sm text-white outline-none ring-brand-500 transition focus:ring-2"
        {...props}
      />
      {hint ? <span className="text-xs text-[var(--color-muted)]">{hint}</span> : null}
    </label>
  );
}

export function SelectField({ label, hint, options = [], ...props }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-slate-200">{label}</span>
      <select
        className="w-full rounded-xl border border-[var(--color-panel-border)] bg-[#0c1117] px-3 py-2.5 text-sm text-white outline-none ring-brand-500 transition focus:ring-2"
        {...props}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {hint ? <span className="text-xs text-[var(--color-muted)]">{hint}</span> : null}
    </label>
  );
}

export function SliderField({ label, hint, value, onChange, min, max, step = 1, format }) {
  const display = format ? format(value) : value;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-slate-200">{label}</span>
        <span className="rounded-lg bg-brand-500/15 px-2 py-0.5 text-xs font-semibold text-brand-100">{display}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
      />
      {hint ? <p className="text-xs text-[var(--color-muted)]">{hint}</p> : null}
    </div>
  );
}

export function ToggleField({ label, hint, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[var(--color-panel-border)] bg-[#0c1117] px-3 py-3">
      <span>
        <span className="block text-sm font-medium text-slate-200">{label}</span>
        {hint ? <span className="mt-0.5 block text-xs text-[var(--color-muted)]">{hint}</span> : null}
      </span>
      <span className="relative inline-flex h-6 w-11 shrink-0 items-center">
        <input
          type="checkbox"
          className="peer sr-only"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="absolute inset-0 rounded-full bg-slate-700 transition peer-checked:bg-brand-500" />
        <span className="absolute left-0.5 h-5 w-5 rounded-full bg-white transition peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

export function Button({ children, variant = 'primary', className = '', ...props }) {
  const variants = {
    primary: 'bg-brand-500 text-white hover:bg-brand-600',
    secondary: 'border border-[var(--color-panel-border)] bg-[#0c1117] text-slate-100 hover:bg-[#151d27]',
    danger: 'bg-rose-600 text-white hover:bg-rose-700',
    ghost: 'text-slate-300 hover:bg-white/5',
  };
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function StatusBadge({ status }) {
  const s = String(status || 'unknown').toLowerCase();
  const tone =
    s.includes('complete') || s === 'processed'
      ? 'bg-emerald-500/15 text-emerald-300'
      : s.includes('fail') || s.includes('error')
        ? 'bg-rose-500/15 text-rose-300'
        : s.includes('queue') || s.includes('process') || s.includes('progress')
          ? 'bg-amber-500/15 text-amber-200'
          : 'bg-slate-500/20 text-slate-200';
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${tone}`}>{status || '—'}</span>;
}