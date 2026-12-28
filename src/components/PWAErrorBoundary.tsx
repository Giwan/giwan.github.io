import React, { Component } from 'react';
import { AlertTriangle, RefreshCw, X } from 'lucide-react';
import { clearCorruptedCaches, clearPWAErrors } from '../utils/pwa';

interface PWAErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
  showDetails: boolean;
  isRecovering: boolean;
  recoveryAttempts: number;
}

interface PWAErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

/**
 * Error boundary specifically designed for PWA components
 * Provides graceful degradation when PWA features fail
 */
class PWAErrorBoundary extends Component<PWAErrorBoundaryProps, PWAErrorBoundaryState> {
  constructor(props: PWAErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
      isRecovering: false,
      recoveryAttempts: 0
    };
  }

  static getDerivedStateFromError(error: Error): Partial<PWAErrorBoundaryState> {
    // Update state so the next render will show the fallback UI
    return {
      hasError: true,
      error
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Store error info for debugging
    this.setState({
      error,
      errorInfo
    });

    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Log error for debugging
    if (import.meta.env.DEV) {
      console.error('PWA Error Boundary caught an error:', error, errorInfo);
    }

    // Store error in localStorage for debugging
    try {
      const errorData = {
        error: {
          name: error.name,
          message: error.message,
          stack: error.stack
        },
        errorInfo,
        timestamp: Date.now(),
        userAgent: navigator.userAgent,
        url: window.location.href
      };

      const errorLog = JSON.parse(localStorage.getItem('pwa-component-errors') || '[]');
      errorLog.push(errorData);

      // Keep only last 5 errors
      if (errorLog.length > 5) {
        errorLog.splice(0, errorLog.length - 5);
      }

      localStorage.setItem('pwa-component-errors', JSON.stringify(errorLog));
    } catch (storageError) {
      if (import.meta.env.DEV) {
        console.warn('Failed to store component error:', storageError);
      }
    }
  }

  handleRetry = async () => {
    this.setState({
      isRecovering: true,
      recoveryAttempts: this.state.recoveryAttempts + 1
    });

    try {
      // Attempt to clear corrupted caches if this is a cache-related error
      if (this.state.error?.message.includes('cache') || this.state.error?.message.includes('storage')) {
        await clearCorruptedCaches();
      }

      // Wait a moment to show recovery state
      await new Promise(resolve => setTimeout(resolve, 1000));

      this.setState({
        hasError: false,
        error: null,
        errorInfo: null,
        showDetails: false,
        isRecovering: false
      });
    } catch (recoveryError) {
      if (import.meta.env.DEV) {
        console.warn('Recovery attempt failed:', recoveryError);
      }
      this.setState({
        isRecovering: false
      });
    }
  };

  handleAdvancedRecovery = async () => {
    this.setState({ isRecovering: true });

    try {
      // Clear all PWA-related storage
      await clearCorruptedCaches();
      clearPWAErrors();

      // Clear component error log
      localStorage.removeItem('pwa-component-errors');

      // Unregister service worker if possible
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        for (const registration of registrations) {
          await registration.unregister();
        }
      }

      // Wait a moment then reload
      await new Promise(resolve => setTimeout(resolve, 1500));
      window.location.reload();
    } catch (error) {
      if (import.meta.env.DEV) {
        console.warn('Advanced recovery failed:', error);
      }
      this.setState({ isRecovering: false });
    }
  };

  handleDismiss = () => {
    document.getElementById("main-content")?.focus();
    this.setState({ hasError: false, error: null, errorInfo: null, showDetails: false });
  };

  toggleDetails = () => {
    this.setState(prevState => ({
      showDetails: !prevState.showDetails
    }));
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <div className="fixed bottom-20 left-4 right-4 z-50 md:left-auto md:right-4 md:max-w-md">
          <div
            role="alert"
            className="bg-background border border-control-border rounded-lg p-4 shadow-lg text-foreground"
          >
            <div className="flex items-start">
              <AlertTriangle className="h-5 w-5 text-destructive mt-0.5 mr-3 flex-shrink-0" aria-hidden="true" />
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-destructive mb-1">
                  PWA Feature Unavailable
                </h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Some advanced features may not be working properly. The site will continue to function normally.
                </p>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={this.handleRetry}
                    className="focus-editorial inline-flex min-h-8 items-center px-3 py-1.5 bg-muted hover:bg-accent text-foreground text-xs font-medium rounded-md transition-colors"
                  >
                    <RefreshCw className="h-3 w-3 mr-1" aria-hidden="true" />
                    Retry
                  </button>

                  <button
                    type="button"
                    onClick={this.toggleDetails}
                    aria-expanded={this.state.showDetails}
                    aria-controls="pwa-error-details"
                    className="focus-editorial inline-flex min-h-8 items-center px-3 py-1.5 bg-muted hover:bg-accent text-foreground text-xs font-medium rounded-md transition-colors"
                  >
                    {this.state.showDetails ? 'Hide' : 'Show'} Details
                  </button>
                </div>

                {this.state.showDetails && this.state.error && (
                  <div
                    id="pwa-error-details"
                    className="mt-3 p-2 bg-muted rounded text-xs font-mono text-foreground overflow-auto max-h-32"
                  >
                    <div className="font-semibold mb-1">{this.state.error.name}</div>
                    <div className="mb-2">{this.state.error.message}</div>
                    {this.state.error.stack && (
                      <div className="text-muted-foreground whitespace-pre-wrap">
                        {this.state.error.stack.split('\n').slice(0, 5).join('\n')}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={this.handleDismiss}
                className="focus-editorial ml-2 inline-flex h-8 w-8 items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
                aria-label="Dismiss error"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default PWAErrorBoundary;