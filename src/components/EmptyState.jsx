export default function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="card flex flex-col items-center gap-2 px-6 py-10 text-center">
      {Icon && (
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/5 text-slate-500">
          <Icon size={22} />
        </div>
      )}
      <p className="text-sm font-semibold text-slate-300">{title}</p>
      {text && <p className="max-w-xs text-xs text-slate-500">{text}</p>}
      {action}
    </div>
  )
}
