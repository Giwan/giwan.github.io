/**
 * React hook for managing accessibility preferences and features
 */

import { useState, useEffect, useCallback } from 'react';
import { accessibilityManager } from '../utils/accessibilityManager';
import type { AccessibilityPreferences, NavigationAnnouncement } from '../utils/accessibilityManager';

export interface UseAccessibilityReturn {
  preferences: AccessibilityPreferences;
  updatePreferences: (newPreferences: Partial<AccessibilityPreferences>) => void;
  announce: (announcement: NavigationAnnouncement) => void;
  isReducedMotion: boolean;
  toggleReducedMotion: () => void;
  toggleScreenReaderAnnouncements: () => void;
  toggleFocusManagement: () => void;
  toggleKeyboardNavigation: () => void;
}

export const useAccessibility = (): UseAccessibilityReturn => {
  const [preferences, setPreferences] = useState<AccessibilityPreferences>(
    accessibilityManager.getPreferences()
  );

  // Keep local state in sync with system and cross-tab preference changes
  useEffect(() => {
    const syncPreferences = () => {
      setPreferences(accessibilityManager.getPreferences());
    };

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    mediaQuery.addEventListener('change', syncPreferences);
    window.addEventListener('storage', syncPreferences);

    return () => {
      mediaQuery.removeEventListener('change', syncPreferences);
      window.removeEventListener('storage', syncPreferences);
    };
  }, []);

  /**
   * Update accessibility preferences
   */
  const updatePreferences = useCallback((newPreferences: Partial<AccessibilityPreferences>) => {
    accessibilityManager.updatePreferences(newPreferences);
    setPreferences(accessibilityManager.getPreferences());
  }, []);

  /**
   * Announce message to screen readers
   */
  const announce = useCallback((announcement: NavigationAnnouncement) => {
    accessibilityManager.announce(announcement);
  }, []);

  /**
   * Toggle reduced motion preference
   */
  const toggleReducedMotion = useCallback(() => {
    updatePreferences({ reducedMotion: !preferences.reducedMotion });
  }, [preferences.reducedMotion, updatePreferences]);

  /**
   * Toggle screen reader announcements
   */
  const toggleScreenReaderAnnouncements = useCallback(() => {
    updatePreferences({ screenReaderAnnouncements: !preferences.screenReaderAnnouncements });
  }, [preferences.screenReaderAnnouncements, updatePreferences]);

  /**
   * Toggle focus management
   */
  const toggleFocusManagement = useCallback(() => {
    updatePreferences({ focusManagement: !preferences.focusManagement });
  }, [preferences.focusManagement, updatePreferences]);

  /**
   * Toggle keyboard navigation enhancements
   */
  const toggleKeyboardNavigation = useCallback(() => {
    updatePreferences({ keyboardNavigation: !preferences.keyboardNavigation });
  }, [preferences.keyboardNavigation, updatePreferences]);

  return {
    preferences,
    updatePreferences,
    announce,
    isReducedMotion: preferences.reducedMotion,
    toggleReducedMotion,
    toggleScreenReaderAnnouncements,
    toggleFocusManagement,
    toggleKeyboardNavigation,
  };
};
