export const subCategories = {
    DESIGN: "Design",
    WRITING: "Writing",
    READING: "Reading",
    DEVELOPER: "Developer",
    PROJECT_MANAGEMENT: "Project Management",
    SOFTWARE: "Software",
    AGENTS_CLI: "Agents (CLI)",
    IDE: "IDE",
    HOSTING: "Hosting",
    FRAMEWORKS: "Frameworks",
    TESTING: "Testing",
    MONITORING: "Monitoring",
} as const;

type TSubCategory = (typeof subCategories)[keyof typeof subCategories];

export type TCategoryFilter = "all" | TSubCategory;

export type TPageMeta = {
    title: string;
    description: string;
};

export type TCategoryPage = TPageMeta & {
    /** The path segment under `/tools/`. Changing it needs a redirect. */
    slug: string;
    /** Page heading, for names that read badly in front of "Tools". */
    heading?: string;
};

export const categoriesList: readonly TCategoryFilter[] = ["all", ...Object.values(subCategories)];

export const toolsPage: TPageMeta = {
    title: "Tools for developers and designers",
    description:
        "A curated collection of tools for developers and designers, from AI coding agents and frameworks to hosting, testing, and design, with ratings and prices.",
};

/** `src/pages/tools/european.astro`: tools from every category, grouped by country. */
export const europeanToolsPage: TPageMeta = {
    title: "European tools for developers and designers",
    description:
        "Developer and design tools made in Europe, grouped by country: hosting, AI assistants, analytics, and design apps from makers based in Europe.",
};

export const europeanToolsPath = "/tools/european/";

export const categoryPages: Readonly<Record<TSubCategory, TCategoryPage>> = {
    Design: {
        slug: "Design",
        title: "Design tools for colours, icons and mockups",
        description:
            "Design tools for interface mockups, diagrams, colour palettes, icons, and stock photos. See at a glance which are free and which have a free plan.",
    },
    Writing: {
        slug: "Writing",
        title: "Writing tools for docs, notes and blogs",
        description:
            "Writing tools for documentation sites, shared documents, handwritten notes, and blogs, including open-source options you can host on your own server.",
    },
    Reading: {
        slug: "Reading",
        title: "Reading tools for articles and tech news",
        description:
            "Places to find and save good reading: technology news, long-form articles, and a read-later app that keeps the pages you want to come back to in one list.",
    },
    Developer: {
        slug: "Developer",
        title: "Developer tools for APIs, databases and code",
        description:
            "Everyday developer tools: API clients, database managers, ORMs, and online code playgrounds, with prices and a note on which ones have a free plan.",
    },
    "Project Management": {
        slug: "project-management",
        title: "Project management and team chat tools",
        description:
            "Tools to plan work, track time, take notes, and talk to your team, from simple weekly planners to full project management suites, with prices for each.",
    },
    Software: {
        slug: "Software",
        title: "AI assistants and handy web apps",
        description:
            "AI chat assistants and other useful web apps: send large files, publish API documentation, discover new products, and earn money from work you share.",
    },
    "Agents (CLI)": {
        slug: "agents-cli",
        heading: "CLI Agents",
        title: "AI coding agents for the command line",
        description:
            "AI coding agents that work from your terminal, from open-source projects to commercial products, with star ratings, prices, and the reason per rating.",
    },
    IDE: {
        slug: "ide",
        heading: "IDEs and Code Editors",
        title: "IDEs, code editors and AI app builders",
        description:
            "Code editors, desktop apps for coding agents, and browser environments, including AI builders that turn a prompt into an app, with ratings and prices.",
    },
    Hosting: {
        slug: "Hosting",
        title: "Hosting platforms for web apps and sites",
        description:
            "Hosting platforms for static sites, full-stack web apps, and databases, showing which have a free plan and what the paid ones cost before you sign up.",
    },
    Frameworks: {
        slug: "Frameworks",
        title: "Web frameworks and front-end build tools",
        description:
            "JavaScript and TypeScript frameworks for building websites and apps, from React, Vue, and Angular to Astro, Next.js, and SvelteKit, plus build tools.",
    },
    Testing: {
        slug: "Testing",
        title: "Testing tools for web apps and components",
        description:
            "Testing tools for the web: unit test runners, browser automation, end-to-end tests, visual regression checks, and component workshops, with prices.",
    },
    Monitoring: {
        slug: "Monitoring",
        title: "Monitoring and web analytics tools",
        description:
            "Monitoring and analytics tools for errors, uptime, performance, and visitor behaviour, including privacy-friendly options that work without cookies.",
    },
};

export const categoryPath = (category: TCategoryFilter): string =>
    category === "all" ? "/tools/" : `/tools/${categoryPages[category].slug}/`;
