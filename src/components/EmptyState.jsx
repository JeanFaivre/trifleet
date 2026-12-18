export default function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="card flex flex-col items-center gap-2 px-6 py-10 text-center">
      {Icon && (
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-surface-2 text-subtle">
          <Icon size={22} />
        </div>
      )}
      <p className="text-sm font-semibold text-ink">{title}</p>
      {text && <p className="max-w-xs text-xs text-muted">{text}</p>}
      {action}
    </div>
  )
}
