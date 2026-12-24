/** `quiet` keeps the page readable and only notes that the 3D view is still coming. */
export function LoadingScreen({ quiet }: { quiet: boolean }) {
  return (
    <div className={quiet ? 'loading loading--quiet' : 'loading'} role="status">
      <span className="loading__mark" aria-hidden="true" />
      <span className="label">{quiet ? 'Loading 3D view' : 'Opening the dimension'}</span>
    </div>
  )
}
