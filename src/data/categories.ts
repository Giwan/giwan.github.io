export const subCategories = {
    DESIGN: "Design",
    WRITING: "Writing",
    READING: "Reading",
    DEVELOPER: "Developer",
    PROJECT_MANAGEMENT: "Project Management",
    SOFTWARE: "Software",
    IDE_AGENTS: "IDE & Agents",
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
};

export const categoriesList: readonly TCategoryFilter[] = ["all", ...Object.values(subCategories)];

export const toolsPage: TPageMeta = {
    title: "Tools for developers and designers",
    description:
        "A curated collection of tools for developers and designers, from AI coding agents and frameworks to hosting, testing, and design, with ratings and prices.",
};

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
            "Everyday developer tools: API clients, database managers, online code playgrounds, and editors, with prices and a note on which ones have a free plan.",
    },
    "Project Management": {
        slug: "project-management",
        title: "Project management and team chat tools",
        description:
            "Tools to plan work, track time, take notes, and talk to your team, from simple weekly planners to full project management suites, with prices for each.",
    },
    Software: {
        slug: "Software",
        title: "Handy web apps for sharing and publishing",
        description:
            "Useful web apps that fit no other category: send large files, publish API documentation, discover new products, and earn money from the work you share.",
    },
    "IDE & Agents": {
        slug: "ide-agents",
        title: "AI coding agents, IDEs and assistants",
        description:
            "AI coding agents for the terminal, AI code editors, app builders, and chat assistants compared, with star ratings, prices, and a short reason per rating.",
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
