import React, { useState, useEffect } from 'react';
import { WifiOff, RefreshCw, BookOpen, Home, Search } from 'lucide-react';
import { getNetworkStatus, getOfflineFallbackSuggestions, isContentCached } from '../utils/pwa';

interface OfflineFallbackProps {
  requestedUrl?: string;
  fallbackType?: 'page' | 'content' | 'search';
  onRetry?: () => void;
}

const OfflineFallback: React.FC<OfflineFallbackProps> = ({
  requestedUrl,
  fallbackType = 'page',
  onRetry
}) => {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isRetrying, setIsRetrying] = useState(false);
  const [networkStatus, setNetworkStatus] = useState(getNetworkStatus());
  const [cachedContent, setCachedContent] = useState<boolean>(false);

  useEffect(() => {
    // Load offline suggestions
    const loadSuggestions = async () => {
      try {
        const offlineSuggestions = await getOfflineFallbackSuggestions();
        setSuggestions(offlineSuggestions);
      } catch (error) {
        if (import.meta.env.DEV) {
          console.warn('Failed to load offline suggestions:', error);
        }
      }
    };

    // Check if requested content is cached
    const checkCachedContent = async () => {
      if (requestedUrl) {
        try {
          const isCached = await isContentCached(requestedUrl);
          setCachedContent(isCached);
        } catch (error) {
          if (import.meta.env.DEV) {
            console.warn('Failed to check cached content:', error);
          }
        }
      }
    };

    loadSuggestions();
    checkCachedContent();

    // Listen for network status changes
    const handleOnline = () => setNetworkStatus(getNetworkStatus());
    const handleOffline = () => setNetworkStatus(getNetworkStatus());

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [requestedUrl]);

  const handleRetry = async () => {
    setIsRetrying(true);
    
    try {
      // Wait a moment to show loading state
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Update network status
      setNetworkStatus(getNetworkStatus());

      if (networkStatus.isOnline && onRetry) {
        onRetry();
      } else if (networkStatus.isOnline) {
        // Reload the page if no custom retry handler
        window.location.reload();
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.warn('Retry failed:', error);
      }
    } finally {
      setIsRetrying(false);
    }
  };

  const formatUrl = (url: string): string => {
    try {
      const urlObj = new URL(url);
      return urlObj.pathname.replace(/^\//, '').replace(/\/$/, '') || 'Home';
    } catch {
      return url;
    }
  };

  const getFallbackContent = () => {
    switch (fallbackType) {
      case 'search':
        return {
          title: 'Search Unavailable Offline',
          description: 'Search functionality requires an internet connection. You can browse cached articles below.',
          icon: <Search className="h-12 w-12 text-muted-foreground" />
        };
      case 'content':
        return {
          title: 'Content Not Available Offline',
          description: cachedContent
            ? 'This content is cached but failed to load. Try refreshing the page.'
            : 'This content hasn\'t been cached for offline viewing yet.',
          icon: <BookOpen className="h-12 w-12 text-muted-foreground" />
        };
      default:
        return {
          title: 'Page Not Available Offline',
          description: 'This page requires an internet connection or hasn\'t been cached yet.',
          icon: <WifiOff className="h-12 w-12 text-muted-foreground" />
        };
    }
  };

  const fallbackContent = getFallbackContent();

  return (
    <div role="alert" className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        {/* Status Icon */}
        <div className="mb-6" aria-hidden="true">
          {fallbackContent.icon}
        </div>

        {/* Main Message */}
        <h2 className="text-2xl font-bold text-foreground mb-4">
          {fallbackContent.title}
        </h2>
        
        <p className="text-muted-foreground mb-6">
          {fallbackContent.description}
        </p>

        {/* Network Status */}
        <div className="mb-6 p-3 bg-card rounded-lg border border-border">
          <div className="flex items-center justify-center">
            <div aria-hidden="true" className={`w-2 h-2 rounded-full mr-2 ${
              networkStatus.isOnline ? 'bg-green-500' : 'bg-red-500'
            }`} />
            <span className="text-sm text-muted-foreground">
              {networkStatus.isOnline ? 'Online' : 'Offline'}
              {networkStatus.effectiveType && (
                <span className="ml-1">({networkStatus.effectiveType})</span>
              )}
            </span>
          </div>
        </div>

        {/* Retry Button */}
        <button
          onClick={isRetrying ? undefined : handleRetry}
          aria-disabled={isRetrying}
          className="focus-editorial w-full mb-6 flex min-h-9 items-center justify-center px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg transition-colors"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isRetrying ? 'animate-spin' : ''}`} aria-hidden="true" />
          {isRetrying ? 'Retrying...' : 'Try Again'}
        </button>

        {/* Cached Content Suggestions */}
        {suggestions.length > 0 && (
          <div className="text-left">
            <h2 className="text-lg font-semibold text-foreground mb-3">
              Available Offline
            </h2>
            <div className="space-y-2">
              {suggestions.map((url, index) => (
                <a
                  key={index}
                  href={url}
                  className="block p-3 bg-card border border-border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className="flex items-center">
                    <BookOpen className="h-4 w-4 text-muted-foreground mr-2 flex-shrink-0" aria-hidden="true" />
                    <span className="text-sm text-foreground truncate">
                      {formatUrl(url)}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Navigation Fallback */}
        <div className="mt-6 pt-6 border-t border-border">
          <div className="flex justify-center space-x-4">
            <a
              href="/"
              className="flex items-center px-3 py-2 text-sm text-muted-foreground hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
            >
              <Home className="h-4 w-4 mr-1" aria-hidden="true" />
              Home
            </a>
          </div>
        </div>

        {/* Debug Info (only in development) */}
        {process.env.NODE_ENV === 'development' && requestedUrl && (
          <div className="mt-6 p-3 bg-muted rounded-lg text-left">
            <h3 className="text-xs font-semibold text-foreground mb-1">
              Debug Info
            </h3>
            <p className="text-xs text-muted-foreground font-mono break-all">
              Requested: {requestedUrl}
            </p>
            <p className="text-xs text-muted-foreground">
              Cached: {cachedContent ? 'Yes' : 'No'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OfflineFallback;