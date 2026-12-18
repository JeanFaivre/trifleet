export default function KpiCard({ label, value, sub, accent = 'text-slate-100', icon: Icon }) {
  return (
    <div className="card p-3">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
        {Icon && <Icon size={13} />}
        <span className="truncate">{label}</span>
      </div>
      <div className={`mt-1.5 truncate font-mono text-2xl font-bold leading-none ${accent}`}>{value}</div>
      {sub && <div className="mt-1 truncate text-[11px] text-slate-500">{sub}</div>}
    </div>
  )
}
