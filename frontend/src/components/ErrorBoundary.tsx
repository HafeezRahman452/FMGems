import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let friendly = 'An unexpected error occurred while loading the atelier.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed?.error) {
        friendly = parsed.error.includes('Quota exceeded')
          ? 'Daily database quota has been reached. Please try again tomorrow.'
          : 'A database permission or connection check interrupted this action. Please sign in and retry.';
      }
    } catch {
      if (error?.message) {
        friendly = error.message;
      }
    }
    return { hasError: true, message: friendly };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF9FD] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#DEDCE2] p-8 text-center">
            <h1 className="font-serif text-3xl text-[#00271E] mb-3">Gemstone Atelier</h1>
            <p className="text-sm text-[#717975] leading-relaxed mb-6">{this.state.message}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="px-6 py-2.5 bg-[#00271E] text-white text-xs font-bold tracking-[0.08em] uppercase hover:bg-[#143D33] transition-colors cursor-pointer"
            >
              Reload Atelier
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
