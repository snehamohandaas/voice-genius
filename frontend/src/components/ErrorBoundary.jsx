import { Component } from 'react';

/**
 * Catches render-time errors so a single broken component does not leave the
 * visitor staring at a blank page.
 *
 * Must remain a class component: React exposes no hook equivalent of
 * componentDidCatch.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Replace with a reporting service if one is available in the deployment.
    console.error('Unhandled UI error', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-6">
        <div className="max-w-md text-center space-y-4">
          <h1 className="text-2xl font-bold text-gray-900">Something went wrong</h1>
          <p className="text-gray-600">
            The page ran into an unexpected error. Reloading usually clears it.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="px-6 py-2 rounded-full text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-colors"
          >
            Reload the page
          </button>
        </div>
      </div>
    );
  }
}
