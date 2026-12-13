import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'
import { FlowerMark } from './FlowerMark'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Vida Açaí menu error', error, info)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <main className="fatal-error">
        <FlowerMark variant="purple" size={44} />
        <h1>Algo salió mal</h1>
        <p>No pudimos mostrar el menú. Vuelve a cargar la página para intentarlo de nuevo.</p>
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => window.location.reload()}
        >
          Recargar el menú
        </button>
      </main>
    )
  }
}
