import React, { useEffect, useRef } from "react";
import { useStore } from "@nanostores/react";
import { $isMobileMenuOpen } from "../stores/mobileMenuStore";

interface ConditionalContentProps {
  children: React.ReactNode;
  hideWhenMenuOpen?: boolean;
}

/**
 * Hides the page body behind the mobile menu. Focus is moved to the menu
 * trigger first so hiding the subtree never drops keyboard focus.
 */
const wrapperClassName = (shouldHide: boolean): string => (shouldHide ? "hidden" : "contents");

const ConditionalContent = ({ children, hideWhenMenuOpen = true }: ConditionalContentProps) => {
  const isMobileMenuOpen = useStore($isMobileMenuOpen);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const shouldHide = isMobileMenuOpen && hideWhenMenuOpen;

  useEffect(() => {
    if (!shouldHide) return;
    if (wrapperRef.current?.contains(document.activeElement)) {
      document.querySelector<HTMLElement>(".menu-button")?.focus();
    }
  }, [shouldHide]);

  return (
    <div ref={wrapperRef} className={wrapperClassName(shouldHide)}>
      {children}
    </div>
  );
};

export default ConditionalContent;
