/**
 * Accessibility Manager for View Transitions
 *
 * Announces navigation, manages focus across Astro swaps, honours reduced-motion
 * settings, and wires skip links. Global keyboard shortcuts live in
 * `src/scripts/keyboardShortcuts.ts` so every shortcut is handled in one place.
 */

import { ACCESSIBILITY_PREFERENCES_KEY, isReducedMotionEnabled } from "./accessibilityPreferences";

export interface AccessibilityPreferences {
    reducedMotion: boolean;
    screenReaderAnnouncements: boolean;
    focusManagement: boolean;
    keyboardNavigation: boolean;
}

export interface NavigationAnnouncement {
    message: string;
    priority: "polite" | "assertive";
    delay?: number;
}

const ANNOUNCER_STYLES = `
  position: absolute !important;
  width: 1px !important;
  height: 1px !important;
  padding: 0 !important;
  margin: -1px !important;
  overflow: hidden !important;
  clip: rect(0, 0, 0, 0) !important;
  white-space: nowrap !important;
  border: 0 !important;
`;

export class AccessibilityManager {
    private preferences: AccessibilityPreferences;
    private announcer: HTMLElement | null = null;
    private isTransitioning = false;
    private boundSkipLinks = new WeakSet<Element>();
    private clearAnnouncementTimer: ReturnType<typeof setTimeout> | null = null;

    constructor() {
        this.preferences = this.loadPreferences();
        this.init();
    }

    private init(): void {
        if (typeof document === "undefined") return;

        this.createScreenReaderAnnouncer();
        this.setupTransitionEventListeners();
        this.setupReducedMotionHandling();
        this.applyReducedMotionPreferences();
    }

    private loadPreferences(): AccessibilityPreferences {
        const stored =
            typeof localStorage !== "undefined" &&
                typeof localStorage.getItem === "function"
                ? localStorage.getItem(ACCESSIBILITY_PREFERENCES_KEY)
                : null;

        const defaults: AccessibilityPreferences = {
            reducedMotion: this.detectReducedMotionPreference(),
            screenReaderAnnouncements: true,
            focusManagement: true,
            keyboardNavigation: true,
        };

        if (stored) {
            try {
                return { ...defaults, ...JSON.parse(stored) };
            } catch {
                return defaults;
            }
        }

        return defaults;
    }

    private detectReducedMotionPreference(): boolean {
        if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
        return isReducedMotionEnabled(
            typeof localStorage !== "undefined" ? localStorage.getItem(ACCESSIBILITY_PREFERENCES_KEY) : null,
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
        );
    }

    /** Creates the live region on demand so enabling announcements mid-session works. */
    private createScreenReaderAnnouncer(): void {
        if (!this.preferences.screenReaderAnnouncements || this.announcer) return;

        this.announcer = document.createElement("div");
        this.announcer.setAttribute("aria-live", "polite");
        this.announcer.setAttribute("aria-atomic", "true");
        this.announcer.className = "sr-only";
        this.announcer.id = "accessibility-announcer";
        this.announcer.style.cssText = ANNOUNCER_STYLES;
        document.body.appendChild(this.announcer);
    }

    private setupTransitionEventListeners(): void {
        document.addEventListener("astro:before-preparation", this.handleTransitionStart.bind(this));
        document.addEventListener("astro:after-swap", this.handleTransitionComplete.bind(this));
        document.addEventListener("astro:page-load", this.handlePageLoad.bind(this));
    }

    private handleTransitionStart(event: Event): void {
        this.isTransitioning = true;

        if (this.preferences.screenReaderAnnouncements) {
            const customEvent = event as CustomEvent;
            const fromPath = customEvent.detail?.from?.pathname || "current page";
            const toPath = customEvent.detail?.to?.pathname || "new page";
            this.announce({
                message: `Navigating from ${this.getPageTitle(fromPath)} to ${this.getPageTitle(toPath)}`,
                priority: "polite",
            });
        }
    }

    private handleTransitionComplete(): void {
        this.isTransitioning = false;

        if (this.preferences.focusManagement) this.manageFocusAfterTransition();

        if (this.preferences.screenReaderAnnouncements) {
            this.announce({
                message: `${document.title || "New page"} loaded`,
                priority: "polite",
                delay: 100,
            });
        }
    }

    private handlePageLoad(): void {
        this.setupSkipLinks();
    }

    private setupReducedMotionHandling(): void {
        const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
        mediaQuery.addEventListener("change", (event) => {
            this.preferences.reducedMotion = isReducedMotionEnabled(
                typeof localStorage !== "undefined" ? localStorage.getItem(ACCESSIBILITY_PREFERENCES_KEY) : null,
                event.matches
            );
            this.applyReducedMotionPreferences();
        });
    }

    private applyReducedMotionPreferences(): void {
        const root = document.documentElement;

        if (this.preferences.reducedMotion) {
            root.setAttribute("data-reduced-motion", "true");
            root.style.setProperty("--transition-duration-fast", "0ms");
            root.style.setProperty("--transition-duration-normal", "0ms");
            root.style.setProperty("--transition-duration-slow", "0ms");
        } else {
            root.removeAttribute("data-reduced-motion");
            root.style.removeProperty("--transition-duration-fast");
            root.style.removeProperty("--transition-duration-normal");
            root.style.removeProperty("--transition-duration-slow");
        }
    }

    private manageFocusAfterTransition(): void {
        const mainContent = document.getElementById("main-content");
        if (mainContent) {
            mainContent.focus();
            return;
        }

        const firstFocusable = document.querySelector<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        firstFocusable?.focus();
    }

    /** One click handler per skip link, surviving view-transition swaps. */
    private setupSkipLinks(): void {
        document.querySelectorAll(".skip-link").forEach((link) => {
            if (this.boundSkipLinks.has(link)) return;
            this.boundSkipLinks.add(link);
            link.addEventListener("click", (event) => {
                const href = (link as HTMLAnchorElement).getAttribute("href");
                if (!href?.startsWith("#")) return;
                const target = document.querySelector<HTMLElement>(href);
                if (!target) return;

                event.preventDefault();
                target.focus();
                target.scrollIntoView({
                    behavior: this.preferences.reducedMotion ? "auto" : "smooth",
                    block: "start",
                });

                if (this.preferences.screenReaderAnnouncements) {
                    this.announce({
                        message: `Skipped to ${this.getSkipTargetName(href)}`,
                        priority: "polite",
                        delay: 100,
                    });
                }
            });
        });
    }

    private getSkipTargetName(href: string): string {
        const targetMap: Record<string, string> = {
            "#main-content": "main content",
            "#navigation": "navigation",
            "#footer": "footer",
            "#search": "search",
            "#sidebar": "sidebar",
        };
        return targetMap[href] || href.substring(1);
    }

    public announce(announcement: NavigationAnnouncement): void {
        if (!this.preferences.screenReaderAnnouncements) return;
        this.createScreenReaderAnnouncer();
        if (!this.announcer) return;

        const speak = () => {
            if (!this.announcer) return;
            this.announcer.setAttribute("aria-live", announcement.priority);
            this.announcer.textContent = announcement.message;
            if (this.clearAnnouncementTimer) clearTimeout(this.clearAnnouncementTimer);
            this.clearAnnouncementTimer = setTimeout(() => {
                if (this.announcer) this.announcer.textContent = "";
            }, 1000);
        };

        if (announcement.delay) setTimeout(speak, announcement.delay);
        else speak();
    }

    private skipToMainContent(): void {
        const mainContent = document.getElementById("main-content");
        if (!mainContent) return;
        mainContent.focus();
        mainContent.scrollIntoView({
            behavior: this.preferences.reducedMotion ? "auto" : "smooth",
        });
    }

    private getPageTitle(path: string): string {
        const pathMap: Record<string, string> = {
            "/": "Home",
            "/blog/": "Blog",
            "/tools/": "Tools",
            "/about/": "About",
            "/contact/": "Contact",
            "/search/": "Search",
            "/offline/": "Offline",
        };
        const exactMatch = pathMap[path.endsWith("/") ? path : `${path}/`];
        if (exactMatch) return exactMatch;
        if (path.startsWith("/blog/")) return "Blog Article";
        if (path.startsWith("/tools/")) return "Tools Category";
        return "Page";
    }

    public updatePreferences(newPreferences: Partial<AccessibilityPreferences>): void {
        this.preferences = { ...this.preferences, ...newPreferences };
        this.savePreferences();
        this.applyReducedMotionPreferences();
        if (this.preferences.screenReaderAnnouncements) this.createScreenReaderAnnouncer();
    }

    private savePreferences(): void {
        if (typeof localStorage !== "undefined" && typeof localStorage.setItem === "function") {
            localStorage.setItem(ACCESSIBILITY_PREFERENCES_KEY, JSON.stringify(this.preferences));
        }
    }

    public getPreferences(): AccessibilityPreferences {
        return { ...this.preferences };
    }

    public isTransitioningNow(): boolean {
        return this.isTransitioning;
    }

    public destroy(): void {
        if (this.clearAnnouncementTimer) clearTimeout(this.clearAnnouncementTimer);
        if (this.announcer) {
            document.body.removeChild(this.announcer);
            this.announcer = null;
        }
    }
}

export const accessibilityManager = new AccessibilityManager();
