/** CSS-only backdrop. Sits behind the canvas and shows whenever 3D is unavailable. */
export function Fallback({ wordmark }: { wordmark: boolean }) {
  return (
    <div className="fallback" aria-hidden="true">
      {wordmark && (
        <p className="fallback__wordmark">
          <span>BABY</span>
          <span>MONSTER</span>
        </p>
      )}
    </div>
  )
}
