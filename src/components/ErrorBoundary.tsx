import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected rendering issue occurred.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Application ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#07070c] text-[#f4f4f8] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#101018] border border-[#232334] rounded-xl p-8">
            <h1 className="font-display text-3xl font-bold tracking-tight mb-3">
              Something went wrong
            </h1>
            <p className="text-sm text-zinc-400 mb-6 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="px-5 py-2.5 bg-[#e11d48] hover:bg-[#f43f5e] text-white text-sm font-medium rounded-lg transition-colors"
            >
              Reload ComicX-Manga
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
