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

export const categoriesList = ["all", ...Object.values(subCategories)];
