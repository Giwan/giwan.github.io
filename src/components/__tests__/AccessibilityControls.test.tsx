/**
 * Tests for AccessibilityControls component
 */

import { jest } from '@jest/globals';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { AccessibilityControls } from '../AccessibilityControls';
import { useAccessibility } from '../../hooks/useAccessibility';

jest.mock('../../hooks/useAccessibility');

const mockUseAccessibility = useAccessibility as jest.MockedFunction<typeof useAccessibility>;

const mockAccessibilityHook = {
  preferences: {
    reducedMotion: false,
    screenReaderAnnouncements: true,
    focusManagement: true,
    keyboardNavigation: true,
  },
  updatePreferences: jest.fn(),
  announce: jest.fn(),
  isReducedMotion: false,
  toggleReducedMotion: jest.fn(),
  toggleScreenReaderAnnouncements: jest.fn(),
  toggleFocusManagement: jest.fn(),
  toggleKeyboardNavigation: jest.fn(),
};

beforeEach(() => {
  jest.clearAllMocks();
  mockUseAccessibility.mockReturnValue(mockAccessibilityHook);
});

const openPanel = () => {
  fireEvent.click(screen.getByRole('button', { name: 'Accessibility settings' }));
  return screen.getByRole('dialog');
};

describe('AccessibilityControls', () => {
  it('exposes a stable trigger name with expanded state', () => {
    render(<AccessibilityControls />);

    const trigger = screen.getByRole('button', { name: 'Accessibility settings' });
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    openPanel();
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('labels the dialog before its content opens and announces opening', () => {
    render(<AccessibilityControls />);
    const dialog = openPanel();

    expect(dialog).toHaveAttribute('aria-labelledby', 'accessibility-controls-title');
    expect(screen.getByText('Accessibility Settings')).toBeInTheDocument();
    expect(mockAccessibilityHook.announce).toHaveBeenCalledWith({
      message: 'Accessibility settings opened',
      priority: 'polite'
    });
  });

  it('uses stable toggle names with matching aria-pressed states', () => {
    render(<AccessibilityControls />);
    openPanel();

    expect(screen.getByRole('button', { name: 'Reduced motion' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'Screen reader announcements' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Focus management' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Keyboard navigation enhancements' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('toggles reduced motion and announces the new state', () => {
    render(<AccessibilityControls />);
    openPanel();

    fireEvent.click(screen.getByRole('button', { name: 'Reduced motion' }));
    expect(mockAccessibilityHook.toggleReducedMotion).toHaveBeenCalled();
    expect(mockAccessibilityHook.announce).toHaveBeenCalledWith({
      message: 'Reduced motion enabled',
      priority: 'polite'
    });
  });

  it('toggles screen reader announcements', () => {
    render(<AccessibilityControls />);
    openPanel();

    fireEvent.click(screen.getByRole('button', { name: 'Screen reader announcements' }));
    expect(mockAccessibilityHook.toggleScreenReaderAnnouncements).toHaveBeenCalled();
    expect(mockAccessibilityHook.announce).toHaveBeenCalledWith({
      message: 'Screen reader announcements disabled',
      priority: 'polite'
    });
  });

  it('toggles focus management', () => {
    render(<AccessibilityControls />);
    openPanel();

    fireEvent.click(screen.getByRole('button', { name: 'Focus management' }));
    expect(mockAccessibilityHook.toggleFocusManagement).toHaveBeenCalled();
    expect(mockAccessibilityHook.announce).toHaveBeenCalledWith({
      message: 'Focus management disabled',
      priority: 'polite'
    });
  });

  it('toggles keyboard navigation', () => {
    render(<AccessibilityControls />);
    openPanel();

    fireEvent.click(screen.getByRole('button', { name: 'Keyboard navigation enhancements' }));
    expect(mockAccessibilityHook.toggleKeyboardNavigation).toHaveBeenCalled();
    expect(mockAccessibilityHook.announce).toHaveBeenCalledWith({
      message: 'Keyboard navigation enhancements disabled',
      priority: 'polite'
    });
  });

  it('lists shortcuts and notes which ones respect the switch', () => {
    render(<AccessibilityControls />);
    openPanel();

    expect(screen.getByText('Keyboard Shortcuts:')).toBeInTheDocument();
    expect(screen.getByText(/Skip to main content/)).toBeInTheDocument();
    expect(screen.getByText(/Navigate back/)).toBeInTheDocument();
    expect(screen.getByText(/Navigate forward/)).toBeInTheDocument();
    expect(screen.getByText(/respect the Keyboard Navigation switch/)).toBeInTheDocument();
  });

  it('closes the panel when the close button is clicked', () => {
    render(<AccessibilityControls />);
    const dialog = openPanel();

    fireEvent.click(screen.getByRole('button', { name: 'Close accessibility settings' }));

    expect(dialog).not.toHaveAttribute('open');
    expect(mockAccessibilityHook.announce).toHaveBeenCalledWith({
      message: 'Accessibility settings closed',
      priority: 'polite'
    });
  });

  it('reflects current preference states in aria-pressed', () => {
    mockUseAccessibility.mockReturnValue({
      ...mockAccessibilityHook,
      preferences: {
        reducedMotion: true,
        screenReaderAnnouncements: false,
        focusManagement: true,
        keyboardNavigation: false,
      },
    });

    render(<AccessibilityControls />);
    openPanel();

    expect(screen.getByRole('button', { name: 'Reduced motion' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Screen reader announcements' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'Focus management' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Keyboard navigation enhancements' })).toHaveAttribute('aria-pressed', 'false');
  });
});
