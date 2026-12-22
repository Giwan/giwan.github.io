import type { IssueSyncDependencies } from "../src/utils/tools/auditIssue";

type Issue = { number: number; title: string; pull_request?: unknown };

const requireEnv = (env: NodeJS.ProcessEnv, name: string): string => {
    const value = env[name];
    if (!value) throw new Error(`${name} is required to report to a GitHub issue`);
    return value;
};

/** Connects the issue sync to the GitHub API, with the variables a workflow provides. */
export const createGitHubIssues = (env: NodeJS.ProcessEnv): IssueSyncDependencies => {
    const token = requireEnv(env, "GITHUB_TOKEN");
    const issuesUrl = `https://api.github.com/repos/${requireEnv(env, "GITHUB_REPOSITORY")}/issues`;

    const request = async (method: string, url: string, body?: object): Promise<unknown> => {
        const response = await fetch(url, {
            method,
            headers: {
                Accept: "application/vnd.github+json",
                Authorization: `Bearer ${token}`,
                "X-GitHub-Api-Version": "2022-11-28",
            },
            body: body && JSON.stringify(body),
        });
        if (!response.ok) throw new Error(`GitHub API ${method} ${url} failed: ${response.status}`);
        return response.json();
    };

    return {
        findOpenIssue: async (title) => {
            // Anyone can open an issue on a public repository, so match the author too.
            const query = new URLSearchParams({
                state: "open",
                creator: "github-actions[bot]",
                per_page: "100",
            });
            const issues = (await request("GET", `${issuesUrl}?${query}`)) as Issue[];
            return issues.find((issue) => issue.title === title && !issue.pull_request)?.number;
        },
        createIssue: async (title, body) => {
            await request("POST", issuesUrl, { title, body });
        },
        updateIssue: async (issueNumber, body) => {
            await request("PATCH", `${issuesUrl}/${issueNumber}`, { body });
        },
        closeIssue: async (issueNumber, body) => {
            await request("PATCH", `${issuesUrl}/${issueNumber}`, {
                body,
                state: "closed",
                state_reason: "completed",
            });
        },
    };
};
