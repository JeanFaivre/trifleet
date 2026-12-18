/** Barres horizontales : usure moyenne de la flotte par poste (part de l'intervalle). */
export default function CategoryHealth({ category }) {
  const sorted = [...category].sort((a, b) => b.avgRatio - a.avgRatio)

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-ink">Usure moyenne par poste</h3>
        <span className="text-[11px] text-subtle">part de l'intervalle</span>
      </div>

      <div className="mt-3 space-y-3">
        {sorted.map((c) => {
          const pct = Math.min(100, Math.round(c.avgRatio * 100))
          const tone = c.due > 0 ? 'bg-red-500' : c.soon > 0 ? 'bg-amber-500' : 'bg-emerald-500'
          return (
            <div key={c.id}>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-medium text-ink">{c.label}</span>
                <span className="shrink-0 font-mono text-[11px] text-subtle">
                  {pct}%
                  {c.due > 0 && <span className="ml-1.5 text-red-500 dark:text-red-400">{c.due} en retard</span>}
                </span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-2">
                <div className={`h-full rounded-full ${tone}`} style={{ width: `${Math.max(pct, 2)}%` }} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
