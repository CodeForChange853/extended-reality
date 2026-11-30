/**
 * Framed grid area that centres a fixed 4:3 artboard. Children are positioned
 * against the artboard, so percentage coordinates match whatever it draws.
 */
export default function Stage({ children, toolbar, className = '' }) {
  return (
    <div className={`panel relative min-h-72 overflow-hidden max-lg:aspect-4/3 ${className}`}>
      <div
        className="absolute inset-0 bg-[linear-gradient(90deg,#d6c6af59_1px,transparent_1px),linear-gradient(#d6c6af59_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_75%)] bg-[size:36px_36px] bg-center"
        aria-hidden="true"
      />
      <div className={`absolute inset-x-3 top-3 sm:inset-x-12 [container-type:size] ${toolbar ? 'bottom-14' : 'bottom-3'}`}>
        <div className="absolute top-1/2 left-1/2 aspect-4/3 w-[min(100cqw,133.33cqh)] -translate-1/2">
          {children}
        </div>
      </div>
      {toolbar && <div className="absolute bottom-2 left-1/2 -translate-x-1/2">{toolbar}</div>}
    </div>
  )
}
