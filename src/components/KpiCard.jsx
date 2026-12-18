export default function KpiCard({ label, value, sub, accent = 'text-ink', icon: Icon }) {
  return (
    <div className="card p-3">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
        {Icon && <Icon size={13} />}
        <span className="truncate">{label}</span>
      </div>
      <div className={`mt-1.5 truncate font-mono text-2xl font-bold leading-none ${accent}`}>{value}</div>
      {sub && <div className="mt-1 truncate text-[11px] text-subtle">{sub}</div>}
    </div>
  )
}
