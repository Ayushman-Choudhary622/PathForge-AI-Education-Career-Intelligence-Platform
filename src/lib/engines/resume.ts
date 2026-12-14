export interface ResumeAnalysisResult {
  targetRole: string;
  overallScore: number;
  atsScore: number;
  impactScore: number;
  structureScore: number;
  wordCount: number;
  detectedSections: string[];
  missingSections: string[];
  matchedSkills: string[];
  missingSkills: string[];
  actionVerbsFound: string[];
  quantifiedMetricsCount: number;
  strengths: string[];
  improvements: string[];
  rewrittenBullets: { original: string; improved: string }[];
}

export const ROLE_SKILL_PROFILES: Record<string, string[]> = {
  "AI/ML Engineer": [
    "python",
    "pytorch",
    "tensorflow",
    "scikit-learn",
    "machine learning",
    "deep learning",
    "sql",
    "fastapi",
    "docker",
    "git",
    "nlp",
    "evaluation",
  ],
  "Full-Stack Developer": [
    "typescript",
    "javascript",
    "react",
    "next.js",
    "node.js",
    "sql",
    "postgresql",
    "rest api",
    "tailwind",
    "git",
    "docker",
    "testing",
  ],
  "Data Scientist": [
    "python",
    "pandas",
    "numpy",
    "sql",
    "statistics",
    "scikit-learn",
    "regression",
    "visualization",
    "power bi",
    "tableau",
    "a/b testing",
    "feature engineering",
  ],
  "Embedded Systems Engineer": [
    "c",
    "c++",
    "embedded linux",
    "rtos",
    "verilog",
    "microcontroller",
    "spi",
    "i2c",
    "uart",
    "python",
    "debugging",
    "git",
  ],
  "Product & Business Analyst": [
    "sql",
    "excel",
    "python",
    "financial modeling",
    "kpi",
    "tableau",
    "power bi",
    "a/b testing",
    "stakeholder",
    "roadmap",
    "cohort analysis",
    "communication",
  ],
  "Bioinformatics Analyst": [
    "python",
    "r",
    "biostatistics",
    "genomics",
    "sql",
    "pandas",
    "rna-seq",
    "machine learning",
    "linux",
    "git",
    "pipeline",
    "clinical data",
  ],
};

const STRONG_VERBS = [
  "engineered",
  "built",
  "designed",
  "developed",
  "implemented",
  "optimized",
  "reduced",
  "increased",
  "automated",
  "deployed",
  "trained",
  "architected",
  "led",
  "analyzed",
  "launched",
  "improved",
  "evaluated",
  "refactored",
];

const EXPECTED_SECTIONS = [
  { key: "summary", label: "Summary / Objective", patterns: ["summary", "objective", "profile", "about"] },
  { key: "education", label: "Education", patterns: ["education", "university", "b.tech", "b.sc", "cgpa", "gpa"] },
  { key: "skills", label: "Technical Skills", patterns: ["skills", "technologies", "tools", "stack"] },
  { key: "experience", label: "Experience / Internships", patterns: ["experience", "internship", "employment", "work"] },
  { key: "projects", label: "Projects", patterns: ["projects", "capstone", "portfolio", "research"] },
];

export function analyzeResumeText(resumeText: string, targetRole: string): ResumeAnalysisResult {
  const cleanText = resumeText.trim();
  const lower = cleanText.toLowerCase();
  const words = cleanText.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const detectedSections: string[] = [];
  const missingSections: string[] = [];
  for (const sec of EXPECTED_SECTIONS) {
    if (sec.patterns.some((p) => lower.includes(p))) {
      detectedSections.push(sec.label);
    } else {
      missingSections.push(sec.label);
    }
  }

  const requiredSkills = ROLE_SKILL_PROFILES[targetRole] ?? ROLE_SKILL_PROFILES["AI/ML Engineer"];
  const matchedSkills = requiredSkills.filter((skill) => lower.includes(skill));
  const missingSkills = requiredSkills.filter((skill) => !lower.includes(skill));

  const actionVerbsFound = STRONG_VERBS.filter((verb) => new RegExp(`\\b${verb}\\b`, "i").test(cleanText));
  const metricMatches =
    cleanText.match(/\b\d+(?:\.\d+)?(?:\s*(?:%|x|ms|s|k|m|hrs|hours|users|records|accuracy)|\+)(?=\s|[.,;)]|$)/gi) ||
    [];
  const quantifiedMetricsCount = metricMatches.length;

  const atsScore = Math.min(
    100,
    Math.round((matchedSkills.length / requiredSkills.length) * 78 + (detectedSections.length / EXPECTED_SECTIONS.length) * 22)
  );
  const impactScore = Math.min(
    100,
    Math.round(Math.min(actionVerbsFound.length, 6) * 8 + Math.min(quantifiedMetricsCount, 5) * 10 + 4)
  );
  const lengthBonus = wordCount >= 180 && wordCount <= 750 ? 25 : wordCount >= 90 ? 15 : 6;
  const structureScore = Math.min(100, Math.round((detectedSections.length / EXPECTED_SECTIONS.length) * 75 + lengthBonus));

  const overallScore = Math.round(0.42 * atsScore + 0.34 * impactScore + 0.24 * structureScore);

  const strengths: string[] = [];
  if (matchedSkills.length >= 5) {
    strengths.push(`Strong keyword alignment (${matchedSkills.length}/${requiredSkills.length} core skills matched for ${targetRole}).`);
  }
  if (quantifiedMetricsCount >= 2) {
    strengths.push(`Includes ${quantifiedMetricsCount} quantified outcome metrics, improving recruiter scanability.`);
  }
  if (actionVerbsFound.length >= 3) {
    strengths.push(`Uses concrete engineering action verbs (${actionVerbsFound.slice(0, 4).join(", ")}).`);
  }
  if (detectedSections.length >= 4) {
    strengths.push("Clean standard resume structure with clearly identifiable ATS sections.");
  }
  if (strengths.length === 0) {
    strengths.push("Provides a baseline academic and project summary ready for targeted skill enrichment.");
  }

  const improvements: string[] = [];
  if (missingSkills.length > 0) {
    improvements.push(`Add demonstrated project evidence for missing ${targetRole} keywords: ${missingSkills.slice(0, 4).join(", ")}.`);
  }
  if (quantifiedMetricsCount < 3) {
    improvements.push("Quantify project results using latency, accuracy, time saved, or scale (e.g., 'reduced query latency by 38%').");
  }
  if (actionVerbsFound.length < 4) {
    improvements.push("Replace passive phrasing ('worked on', 'helped with') with ownership verbs ('Engineered', 'Automated', 'Deployed').");
  }
  if (missingSections.length > 0) {
    improvements.push(`Add missing ATS section(s): ${missingSections.join(", ")}.`);
  }
  if (wordCount < 160) {
    improvements.push("Expand bullet points with tech stack choices, evaluation methodology, and measurable impact (target 250-550 words).");
  }

  const rawLines = cleanText.split(/\r?\n/).map((l) => l.trim());
  const bulletLines = rawLines
    .filter((l) => /^[\-\*\u2022]\s+/.test(l))
    .map((l) => l.replace(/^[\-\*\u2022]\s+/, "").trim())
    .filter((l) => l.length > 20 && l.length < 200);
  const fallbackLines = rawLines
    .map((l) => l.replace(/^[\-\*\u2022\s]+/, "").trim())
    .filter((l) => l.length > 28 && l.length < 180 && !/^[A-Z\s&]+$/.test(l));

  const candidateBullets = (bulletLines.length > 0 ? bulletLines : fallbackLines).slice(-2);
  const rewrittenBullets = candidateBullets.map((orig) => ({
    original: orig,
    improved: rewriteWeakBullet(orig, targetRole, missingSkills[0] || "automated testing"),
  }));

  return {
    targetRole,
    overallScore,
    atsScore,
    impactScore,
    structureScore,
    wordCount,
    detectedSections,
    missingSections,
    matchedSkills,
    missingSkills,
    actionVerbsFound,
    quantifiedMetricsCount,
    strengths,
    improvements,
    rewrittenBullets,
  };
}

function rewriteWeakBullet(original: string, role: string, targetSkill: string): string {
  const weakPrefix = /^(worked on|helped with|did|made|created)\s+/i;
  if (weakPrefix.test(original)) {
    const trimmed = original.replace(weakPrefix, "").trim();
    const base = trimmed.charAt(0).toLowerCase() + trimmed.slice(1);
    return `Engineered ${base.replace(/\.$/, "")} using ${targetSkill} best practices for ${role} workflows, improving reliability and evaluation throughput by 25%+.`;
  }
  const clean = original.replace(/\.$/, "").trim();
  return `${clean}, aligned with ${role} standards (${targetSkill}) with automated regression benchmarks.`;
}
