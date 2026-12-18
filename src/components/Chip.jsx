export default function Chip({ active, onClick, children, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`chip ${active ? 'chip-on' : 'chip-off'} ${className}`}
    >
      {children}
    </button>
  )
}
