/**
 * Signature visuelle Yokler : logo officiel (pastille rouge + wordmark noir)
 * posé sur fond transparent, sans plaque ni contour.
 * En thème sombre, le wordmark noir devient blanc tout en conservant le rouge
 * de la pastille (invert + hue-rotate 180°).
 */
export default function BrandMark({ className = '' }) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}logo-yokler-triporteur.png`}
      alt="Yokler"
      className={`h-9 w-auto dark:invert dark:hue-rotate-180 ${className}`}
    />
  )
}
