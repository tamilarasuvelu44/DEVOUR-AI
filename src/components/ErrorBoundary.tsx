import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('DEVOUR AI boundary caught error:', error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false, message: '' });
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    let friendlyText = this.state.message;
    try {
      const parsed = JSON.parse(this.state.message) as { error?: string; operationType?: string; path?: string };
      if (parsed.error && parsed.operationType) {
        friendlyText = `Data access error during ${parsed.operationType}${parsed.path ? ` (${parsed.path})` : ''}: ${parsed.error}`;
      }
    } catch {
      // keep raw message
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F8FA] dark:bg-[#0E0F12] text-[#111318] dark:text-[#EDEEF2] p-6">
        <div className="max-w-md w-full rounded-xl border border-[#E4E7EC] dark:border-[#23262F] bg-white dark:bg-[#15171C] p-6 space-y-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
            <h1 className="font-display text-lg font-semibold">Workspace interrupted</h1>
          </div>
          <p className="text-sm text-[#5A6070] dark:text-[#9CA3B4] leading-relaxed break-words">
            {friendlyText}
          </p>
          <button
            onClick={this.handleReload}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reload workspace
          </button>
        </div>
      </div>
    );
  }
}
