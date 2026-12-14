import type { StudentRecord } from "@/lib/db/client";

export interface CareerTrack {
  id: string;
  title: string;
  category: string;
  preferredStreams: string[];
  requiredSkills: string[];
  minGpa: number;
  growthOutlook: string;
  entryCompensation: string;
  summary: string;
}

export interface CareerRecommendation {
  track: CareerTrack;
  matchScore: number;
  skillCoveragePct: number;
  matchedSkills: string[];
  skillGaps: string[];
  rationale: string;
}

export const CAREER_TRACKS: CareerTrack[] = [
  {
    id: "ai-ml-engineer",
    title: "AI / Machine Learning Engineer",
    category: "Artificial Intelligence",
    preferredStreams: ["Computer Science", "Data Science", "Electronics"],
    requiredSkills: ["Python", "Machine Learning", "SQL", "Data Structures", "Scikit-learn", "Docker"],
    minGpa: 7.4,
    growthOutlook: "+36% 5-Yr Demand",
    entryCompensation: "8-18 LPA / $95k-$135k",
    summary: "Designs, trains, evaluates, and deploys predictive and generative AI pipelines into production APIs.",
  },
  {
    id: "data-scientist",
    title: "Data Scientist & Quantitative Analyst",
    category: "Analytics & Modeling",
    preferredStreams: ["Data Science", "Commerce & FinTech", "Computer Science", "Biotech & Health"],
    requiredSkills: ["Python", "SQL", "Statistics", "Pandas", "Scikit-learn", "Power BI"],
    minGpa: 7.0,
    growthOutlook: "+31% 5-Yr Demand",
    entryCompensation: "7-15 LPA / $90k-$125k",
    summary: "Transforms messy behavioral and operational datasets into calibrated forecasting models and executive insights.",
  },
  {
    id: "fullstack-engineer",
    title: "Full-Stack Product Engineer",
    category: "Software Engineering",
    preferredStreams: ["Computer Science", "Data Science"],
    requiredSkills: ["TypeScript", "JavaScript", "React", "SQL", "Git", "Docker"],
    minGpa: 6.5,
    growthOutlook: "+24% 5-Yr Demand",
    entryCompensation: "6-16 LPA / $85k-$130k",
    summary: "Builds end-to-end web platforms spanning accessible UI systems, REST/RPC backends, and relational databases.",
  },
  {
    id: "embedded-ai-vlsi",
    title: "Embedded AI & Systems Architect",
    category: "Hardware & Edge Systems",
    preferredStreams: ["Electronics", "Computer Science"],
    requiredSkills: ["C", "C++", "Verilog", "Embedded Linux", "Python", "Signal Processing"],
    minGpa: 7.5,
    growthOutlook: "+27% 5-Yr Demand",
    entryCompensation: "8-17 LPA / $95k-$140k",
    summary: "Optimizes real-time firmware, FPGA/SoC accelerators, and low-power edge inference pipelines.",
  },
  {
    id: "product-business-analyst",
    title: "FinTech Product & Business Analyst",
    category: "Product & Strategy",
    preferredStreams: ["Commerce & FinTech", "Data Science", "Computer Science"],
    requiredSkills: ["SQL", "Excel", "Financial Modeling", "Python", "Communication", "Power BI"],
    minGpa: 6.8,
    growthOutlook: "+22% 5-Yr Demand",
    entryCompensation: "6-14 LPA / $80k-$115k",
    summary: "Bridges product telemetry, unit economics, and cohort forecasting to guide growth and roadmap bets.",
  },
  {
    id: "bioinformatics-analyst",
    title: "Bioinformatics & Clinical Data Scientist",
    category: "Healthcare & Biotech AI",
    preferredStreams: ["Biotech & Health", "Data Science"],
    requiredSkills: ["Python", "R", "Biostatistics", "Genomics", "SQL", "Lab Protocols"],
    minGpa: 7.2,
    growthOutlook: "+29% 5-Yr Demand",
    entryCompensation: "7-14 LPA / $85k-$125k",
    summary: "Applies statistical pipelines and machine learning to genomic sequencing, clinical trials, and diagnostics.",
  },
  {
    id: "cloud-security-architect",
    title: "Cloud & Security Platform Engineer",
    category: "Infrastructure & Security",
    preferredStreams: ["Computer Science", "Electronics", "Data Science"],
    requiredSkills: ["Linux", "Docker", "Networking", "Cloud Security", "Python", "Git"],
    minGpa: 7.0,
    growthOutlook: "+32% 5-Yr Demand",
    entryCompensation: "8-16 LPA / $95k-$135k",
    summary: "Automates zero-trust cloud deployments, observability pipelines, and container security hardening.",
  },
];

export function recommendCareersForStudent(student: StudentRecord): CareerRecommendation[] {
  const studentSkillsLower = student.skills.map((s) => s.toLowerCase());
  const interestsLower = student.interests.join(" ").toLowerCase();

  return CAREER_TRACKS.map((track) => {
    const matchedSkills = track.requiredSkills.filter((req) =>
      studentSkillsLower.some((owned) => owned.includes(req.toLowerCase()) || req.toLowerCase().includes(owned))
    );
    const skillGaps = track.requiredSkills.filter((req) => !matchedSkills.includes(req));
    const skillCoveragePct = Math.round((matchedSkills.length / track.requiredSkills.length) * 100);

    const streamScore = track.preferredStreams.includes(student.stream) ? 100 : 52;
    const gpaScore = Math.min(100, Math.max(35, (student.prev_semester_gpa / Math.max(track.minGpa, 6)) * 88));
    const labScore = Math.min(100, 0.55 * student.lab_engagement_score + 0.45 * student.mock_test_avg);
    const interestBoost = track.title
      .toLowerCase()
      .split(/\W+/)
      .some((tok) => tok.length > 3 && interestsLower.includes(tok))
      ? 10
      : 0;

    const rawScore =
      0.42 * skillCoveragePct +
      0.24 * gpaScore +
      0.20 * streamScore +
      0.14 * labScore +
      interestBoost -
      student.backlogs_count * 6;

    const matchScore = Math.max(24, Math.min(98, Math.round(rawScore)));

    const rationale =
      matchedSkills.length >= 3
        ? `Strong overlap on ${matchedSkills.slice(0, 3).join(", ")} with ${student.stream} coursework alignment.`
        : `Viable growth track for ${student.stream}; closing ${skillGaps.slice(0, 2).join(" & ")} unlocks immediate placement readiness.`;

    return {
      track,
      matchScore,
      skillCoveragePct,
      matchedSkills,
      skillGaps,
      rationale,
    };
  }).sort((a, b) => b.matchScore - a.matchScore);
}
