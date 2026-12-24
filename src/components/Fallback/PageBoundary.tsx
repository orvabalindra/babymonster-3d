import { Component, type ReactNode } from 'react'

/** If a page fails to draw, say so and offer a way out instead of a blank screen. */
export class PageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="page-error" role="alert">
        <h1>Something went wrong</h1>
        <p>This section could not be shown.</p>
        <button type="button" className="button" onClick={() => window.location.reload()}>
          Reload the page
        </button>
      </div>
    )
  }
}
