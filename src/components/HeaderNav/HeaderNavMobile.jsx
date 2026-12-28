import React, { useCallback } from "react";
import { useStore } from "@nanostores/react";
import { useClickOutside } from "../../hooks/useClickOutside";
import { useBodyOverflow } from "../../hooks/useBodyOverflow";
import { $isMobileMenuOpen, closeMobileMenu, toggleMobileMenu } from "../../stores/mobileMenuStore";
import HamburgerButton from "./HamburgerButton";
import MobileMenu from "./MobileMenu";

const EXCLUDE_SELECTORS = [".mobile-menu-container", ".menu-button"];

const HeaderNav = () => {
  const isOpen = useStore($isMobileMenuOpen);

  const handleClose = useCallback(() => closeMobileMenu(), []);
  const handleToggle = useCallback(() => toggleMobileMenu(), []);

  useClickOutside(isOpen, handleClose, EXCLUDE_SELECTORS);
  useBodyOverflow(isOpen);

  return (
    <div className="">
      <HamburgerButton isOpen={isOpen} onClick={handleToggle} />
      <MobileMenu isOpen={isOpen} onClose={handleClose} />
    </div>
  );
};

export default HeaderNav;
