import { Component, type ReactNode } from 'react';

type Props = { children: ReactNode };
type State = { error: Error | null };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <main className="container">
          <div className="card">
            <h1>Что-то пошло не так</h1>
            <p className="muted">{this.state.error.message}</p>
            <button className="btn" type="button" onClick={() => this.setState({ error: null })}>
              Попробовать снова
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
