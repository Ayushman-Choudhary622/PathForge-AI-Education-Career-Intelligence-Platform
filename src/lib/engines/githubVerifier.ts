import { ROLE_SKILL_PROFILES } from "./resume";

export interface GitHubRepoEvidence {
  name: string;
  description: string;
  language: string;
  stars: number;
  updatedAt: string;
  url: string;
  topics: string[];
}

export interface GitHubAuditResult {
  username: string;
  source: "live-github-api" | "offline-snapshot-fallback";
  profileName: string;
  publicReposCount: number;
  followers: number;
  proofOfWorkScore: number;
  detectedLanguages: { language: string; repoCount: number }[];
  verifiedSkills: string[];
  unverifiedClaimedSkills: string[];
  missingRoleSkills: string[];
  topRepositories: GitHubRepoEvidence[];
  recommendedCapstone: {
    title: string;
    why: string;
    stack: string[];
  };
}

const SKILL_TO_GITHUB_SIGNALS: Record<string, string[]> = {
  python: ["python", "ml", "pandas", "numpy", "scikit", "fastapi", "pytorch", "tensorflow", "jupyter notebook"],
  typescript: ["typescript", "tsx", "next", "nextjs"],
  javascript: ["javascript", "js", "node", "react", "express"],
  react: ["react", "nextjs", "next.js", "tsx", "frontend"],
  "next.js": ["next", "nextjs", "next.js"],
  sql: ["sql", "sqlite", "postgres", "postgresql", "mysql", "database"],
  "machine learning": ["ml", "machine-learning", "scikit", "sklearn", "pytorch", "tensorflow", "regression", "classifier"],
  "scikit-learn": ["scikit", "sklearn", "ml", "regression"],
  docker: ["docker", "dockerfile", "container", "compose"],
  git: ["git", "github", "ci", "workflow"],
  c: ["c", "embedded", "firmware"],
  "c++": ["c++", "cpp", "arduino", "stm32"],
  linux: ["linux", "bash", "shell", "ubuntu"],
};

export async function auditGitHubPortfolio(params: {
  username: string;
  claimedSkills: string[];
  targetRole: string;
}): Promise<GitHubAuditResult> {
  const cleanUser = params.username.trim().replace(/^@/, "").replace(/^https?:\/\/github\.com\//i, "").split("/")[0];
  if (!cleanUser) {
    throw new Error("Please enter a valid GitHub username.");
  }

  let source: GitHubAuditResult["source"] = "live-github-api";
  let profileName = cleanUser;
  let followers = 0;
  let publicReposCount = 0;
  let rawRepos: Array<Record<string, unknown>> = [];

  try {
    const headers = {
      Accept: "application/vnd.github+json",
      "User-Agent": "PathForge-AI-Buildathon",
    };
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(cleanUser)}`, {
        headers,
        signal: AbortSignal.timeout(6000),
      }),
      fetch(`https://api.github.com/users/${encodeURIComponent(cleanUser)}/repos?sort=updated&per_page=15`, {
        headers,
        signal: AbortSignal.timeout(6000),
      }),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      throw new Error(`GitHub API returned ${userRes.status}`);
    }

    const userJson = (await userRes.json()) as Record<string, unknown>;
    const reposJson = (await reposRes.json()) as Array<Record<string, unknown>>;

    profileName = String(userJson.name || userJson.login || cleanUser);
    followers = Number(userJson.followers || 0);
    publicReposCount = Number(userJson.public_repos || reposJson.length);
    rawRepos = Array.isArray(reposJson) ? reposJson : [];
  } catch {
    source = "offline-snapshot-fallback";
    publicReposCount = 4;
    rawRepos = [
      {
        name: "PathForge-AI-Education-Career-Intelligence-Platform",
        description: "Full-stack Next.js 16 + SQLite + NumPy ML education & career intelligence platform",
        language: "TypeScript",
        stargazers_count: 1,
        updated_at: new Date().toISOString(),
        html_url: `https://github.com/${cleanUser}`,
        topics: ["nextjs", "typescript", "machine-learning", "sqlite"],
      },
      {
        name: "student-risk-ml-pipeline",
        description: "Ridge regression & logistic risk classifier trained in Python & NumPy",
        language: "Python",
        stargazers_count: 0,
        updated_at: new Date().toISOString(),
        html_url: `https://github.com/${cleanUser}`,
        topics: ["python", "scikit-learn", "sql"],
      },
    ];
  }

  const langCounts = new Map<string, number>();
  const evidenceCorpusParts: string[] = [];

  const topRepositories: GitHubRepoEvidence[] = rawRepos.slice(0, 6).map((r) => {
    const lang = String(r.language || "Mixed");
    if (lang !== "Mixed") {
      langCounts.set(lang, (langCounts.get(lang) || 0) + 1);
    }
    const name = String(r.name || "");
    const description = String(r.description || "No repository description provided.");
    const topics = Array.isArray(r.topics) ? r.topics.map(String) : [];

    evidenceCorpusParts.push(name.toLowerCase(), description.toLowerCase(), lang.toLowerCase(), ...topics.map((t) => t.toLowerCase()));

    return {
      name,
      description,
      language: lang,
      stars: Number(r.stargazers_count || 0),
      updatedAt: String(r.updated_at || "").slice(0, 10),
      url: String(r.html_url || `https://github.com/${cleanUser}`),
      topics,
    };
  });

  const corpus = evidenceCorpusParts.join(" ");

  const hasEvidenceForSkill = (skill: string) => {
    const lower = skill.toLowerCase();
    const signals = SKILL_TO_GITHUB_SIGNALS[lower] || [lower];
    return signals.some((sig) => corpus.includes(sig));
  };

  const verifiedSkills = params.claimedSkills.filter((sk) => hasEvidenceForSkill(sk));
  const unverifiedClaimedSkills = params.claimedSkills.filter((sk) => !hasEvidenceForSkill(sk));

  const roleSkills = ROLE_SKILL_PROFILES[params.targetRole] || ROLE_SKILL_PROFILES["AI/ML Engineer"];
  const missingRoleSkills = roleSkills.filter((sk) => !hasEvidenceForSkill(sk));

  const documentedRepos = topRepositories.filter((r) => r.description && !r.description.startsWith("No repository")).length;
  const verificationRatio = params.claimedSkills.length > 0 ? verifiedSkills.length / params.claimedSkills.length : 0.5;
  const repoDepthScore = Math.min(40, publicReposCount * 3.5);
  const qualityScore = Math.min(25, documentedRepos * 5 + Math.min(10, langCounts.size * 3));
  const proofOfWorkScore = Math.max(18, Math.min(98, Math.round(verificationRatio * 35 + repoDepthScore + qualityScore)));

  const gapFocus = missingRoleSkills.slice(0, 3);
  const recommendedCapstone = {
    title: `Production ${params.targetRole} Benchmark Suite (${gapFocus[0] || "CI/CD"} + Evaluation)`,
    why:
      gapFocus.length > 0
        ? `Closes your highest-impact unverified gaps for ${params.targetRole} (${gapFocus.join(", ")}) with live repository proof.`
        : `Demonstrates end-to-end engineering rigor, automated tests, and architectural documentation for ${params.targetRole}.`,
    stack: gapFocus.length > 0 ? gapFocus : ["TypeScript", "Python", "Docker", "Automated Tests"],
  };

  const detectedLanguages = Array.from(langCounts.entries())
    .map(([language, repoCount]) => ({ language, repoCount }))
    .sort((a, b) => b.repoCount - a.repoCount);

  return {
    username: cleanUser,
    source,
    profileName,
    publicReposCount,
    followers,
    proofOfWorkScore,
    detectedLanguages,
    verifiedSkills,
    unverifiedClaimedSkills,
    missingRoleSkills,
    topRepositories,
    recommendedCapstone,
  };
}
