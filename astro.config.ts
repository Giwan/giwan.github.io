import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import { AstroPWAIntegration } from "@vite-pwa/astro";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import headersIntegration from "./src/integrations/headers";
import internalLinksIntegration from "./src/integrations/internalLinks";
import pwaValidationIntegration from "./src/integrations/pwaValidation";
import { SITE_CONFIG, PWA_CONFIG } from "./src/config";

// https://astro.build/config
// https://docs.astro.build/en/guides/server-side-rendering/#enabling-ssr-in-your-project
export default defineConfig({
    site: SITE_CONFIG.siteUrl,
    trailingSlash: 'always',
    vite: {
        plugins: [tailwindcss()],
        build: {
            // The Content-Security-Policy only allows fonts from this site, so an
            // inlined `data:` font would be blocked. Other assets keep the default.
            assetsInlineLimit: (filePath) => (/\.woff2?$/.test(filePath) ? false : undefined),
        },
    },
    integrations: [mdx(), react(), sitemap(), headersIntegration(), internalLinksIntegration(SITE_CONFIG.siteUrl), AstroPWAIntegration({
        scope: '/',
        registerType: 'prompt',
        manifestFilename: 'manifest.json',
        minify: false,
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024, // 3MB limit
        manifest: {
            name: PWA_CONFIG.name,
            short_name: PWA_CONFIG.shortName,
            description: PWA_CONFIG.description,
            lang: PWA_CONFIG.lang,
            dir: PWA_CONFIG.dir,
            icons: PWA_CONFIG.icons,
            start_url: PWA_CONFIG.startUrl,
            scope: PWA_CONFIG.scope,
            display: PWA_CONFIG.display,
            orientation: PWA_CONFIG.orientation,
            theme_color: PWA_CONFIG.themeColor,
            background_color: PWA_CONFIG.backgroundColor,
            categories: PWA_CONFIG.categories,
            prefer_related_applications: false
        },
        workbox: {
            disableDevLogs: true,
            navigateFallback: '/offline.html',
            globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff,woff2}'],
            // Cache cleanup and management policies
            cleanupOutdatedCaches: true, // Remove old caches automatically
            skipWaiting: true, // Activate new service worker immediately
            clientsClaim: true, // Take control of all clients immediately
            runtimeCaching: [
                // Blog posts - stale-while-revalidate, cache last 3 articles visited
                {
                    urlPattern: /\/blog\/.*/,
                    handler: 'StaleWhileRevalidate',
                    options: {
                        cacheName: 'blog-posts',
                        expiration: {
                            maxEntries: 3, // Store only last 3 articles visited
                            maxAgeSeconds: 30 * 24 * 60 * 60 // 30 days (1 month)
                        }
                    }
                },
                // Images - cache-first with 1-month expiration and size limits
                {
                    urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp|ico)$/,
                    handler: 'CacheFirst',
                    options: {
                        cacheName: 'images',
                        expiration: {
                            maxEntries: 50, // Reasonable limit for images
                            maxAgeSeconds: 30 * 24 * 60 * 60 // 30 days (1 month)
                        }
                    }
                },
                // Static assets - cache-first with optimized limits
                {
                    urlPattern: /\.(?:js|css|woff|woff2|ttf|eot)$/,
                    handler: 'CacheFirst',
                    options: {
                        cacheName: 'static-assets',
                        expiration: {
                            maxEntries: 30, // Reduced for better cache management
                            maxAgeSeconds: 30 * 24 * 60 * 60 // 30 days (1 month)
                        }
                    }
                },
                // Google Fonts stylesheets - stale while revalidate
                {
                    urlPattern: ({ url }) => url.origin === 'https://fonts.googleapis.com',
                    handler: 'StaleWhileRevalidate',
                    options: {
                        cacheName: 'google-fonts-stylesheets',
                        expiration: {
                            maxEntries: 10,
                            maxAgeSeconds: 30 * 24 * 60 * 60
                        }
                    }
                },
                // Google Fonts files - cache first
                {
                    urlPattern: ({ url }) => url.origin === 'https://fonts.gstatic.com',
                    handler: 'CacheFirst',
                    options: {
                        cacheName: 'google-fonts-webfonts',
                        expiration: {
                            maxEntries: 10,
                            maxAgeSeconds: 365 * 24 * 60 * 60
                        },
                        cacheableResponse: {
                            statuses: [0, 200]
                        }
                    }
                },
                // API calls - network-first
                {
                    urlPattern: /\/api\/.*/,
                    handler: 'NetworkFirst',
                    options: {
                        cacheName: 'api-cache',
                        expiration: {
                            maxEntries: 10,
                            maxAgeSeconds: 24 * 60 * 60 // 24 hours
                        }
                    }
                }
            ]
        }
    }), pwaValidationIntegration()],
    output: "static",
    outDir: "./docs",
    redirects: {
        // Legacy orphan page — the real search lives at /search/.
        "/search/results": "/search/",
        // Category pages that were merged into another page.
        "/tools/all": "/tools/",
        "/tools/Social": "/tools/Software/",
        "/tools/Data": "/tools/Software/",
        "/tools/Wireframe": "/tools/Design/",
        "/tools/Search": "/tools/Software/",
        // Split into /tools/agents-cli/ and /tools/ide/; most of its tools are agents.
        "/tools/IDE & Agents": "/tools/agents-cli/",
        // Category pages that moved to a clean URL.
        "/tools/Project Management": "/tools/project-management/",
    },
    markdown: {
        shikiConfig: {
            theme: 'github-dark',
            wrap: true
        }
    }
});
