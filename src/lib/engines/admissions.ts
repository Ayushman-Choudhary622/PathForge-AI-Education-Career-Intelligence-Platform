export interface AdmissionProgram {
  id: string;
  title: string;
  institution: string;
  level: "Undergraduate" | "Postgraduate" | "Fellowship";
  streamFit: string[];
  minGpa: number;
  maxBacklogs: number;
  entranceExam: string;
  deadline: string;
  tuitionTier: string;
  highlights: string[];
}

export interface AdmissionEvaluation {
  program: AdmissionProgram;
  eligibilityStatus: "Eligible" | "Conditional" | "Needs Improvement";
  admissionProbability: number;
  scholarshipTier: "Merit 50% Waiver" | "Merit 25% Waiver" | "Standard Track";
  gaps: string[];
  checklist: { item: string; done: boolean }[];
}

export const ADMISSION_PROGRAMS: AdmissionProgram[] = [
  {
    id: "ms-aiml",
    title: "M.S. in Applied Artificial Intelligence & Machine Learning",
    institution: "National Institute of Computing & AI",
    level: "Postgraduate",
    streamFit: ["Computer Science", "Data Science", "Electronics"],
    minGpa: 8.0,
    maxBacklogs: 0,
    entranceExam: "GATE CS/DA or Institution Research Aptitude Test",
    deadline: "May 15, 2027",
    tuitionTier: "Public Research Grant + Stipend Eligible",
    highlights: ["Capstone ML deployment lab", "GPU cluster access", "Industry thesis track"],
  },
  {
    id: "btech-cs-honors",
    title: "B.Tech Honors in Computer Science & Systems Engineering",
    institution: "State Technological University",
    level: "Undergraduate",
    streamFit: ["Computer Science", "Data Science"],
    minGpa: 7.5,
    maxBacklogs: 0,
    entranceExam: "JEE / State CET + Coding Screening",
    deadline: "April 30, 2027",
    tuitionTier: "Subsidized State Merit",
    highlights: ["Distributed systems minor", "6-month paid co-op", "Open-source credit"],
  },
  {
    id: "pg-fintech",
    title: "PG Diploma in Quantitative FinTech & Product Analytics",
    institution: "Institute of Management & Quantitative Studies",
    level: "Postgraduate",
    streamFit: ["Commerce & FinTech", "Data Science", "Computer Science"],
    minGpa: 7.0,
    maxBacklogs: 1,
    entranceExam: "CAT / GMAT / Quantitative Case Interview",
    deadline: "June 10, 2027",
    tuitionTier: "Merit Scholarship Available",
    highlights: ["Algorithmic risk labs", "SQL & Python for finance", "Live trading simulation"],
  },
  {
    id: "ms-vlsi",
    title: "M.Tech in Embedded AI & VLSI Architecture",
    institution: "Center for Microelectronics & Robotics",
    level: "Postgraduate",
    streamFit: ["Electronics", "Computer Science"],
    minGpa: 7.8,
    maxBacklogs: 0,
    entranceExam: "GATE EC/EE + Hardware Design Test",
    deadline: "May 22, 2027",
    tuitionTier: "MHRD Teaching Assistantship",
    highlights: ["FPGA & Edge NPU design", "RTL verification lab", "Semiconductor partner placements"],
  },
  {
    id: "msc-bioinfo",
    title: "M.Sc. in Computational Biology & Health Informatics",
    institution: "BioMed Research & Genomics Institute",
    level: "Postgraduate",
    streamFit: ["Biotech & Health", "Data Science"],
    minGpa: 7.4,
    maxBacklogs: 0,
    entranceExam: "GAT-B / Bio-Computation Portfolio Review",
    deadline: "June 01, 2027",
    tuitionTier: "Fellowship Supported",
    highlights: ["Genomic pipeline engineering", "Clinical ML practicum", "Hospital data lab"],
  },
  {
    id: "ug-bridge",
    title: "Academic Recovery & Applied Engineering Bridge Track",
    institution: "PathForge Partner Polytechnic & Career Lab",
    level: "Fellowship",
    streamFit: ["Computer Science", "Data Science", "Electronics", "Commerce & FinTech", "Biotech & Health"],
    minGpa: 5.5,
    maxBacklogs: 3,
    entranceExam: "Diagnostic Placement Assessment (No Barrier)",
    deadline: "Rolling Monthly Intake",
    tuitionTier: "Zero-Fee Mentored Cohort",
    highlights: ["Backlog clearance sprints", "1:1 mentor check-ins", "Portfolio-first placement prep"],
  },
];

export function evaluateAdmissions(params: {
  stream: string;
  gpa: number;
  mockAvg: number;
  attendancePct: number;
  backlogs: number;
  hasResume: boolean;
}): AdmissionEvaluation[] {
  return ADMISSION_PROGRAMS.map((program) => {
    const gaps: string[] = [];
    const streamAligned = program.streamFit.includes(params.stream);

    if (!streamAligned) {
      gaps.push(`Bridge coursework recommended: target stream is ${program.streamFit.join(" / ")}.`);
    }
    if (params.gpa < program.minGpa) {
      gaps.push(`Raise GPA from ${params.gpa.toFixed(2)} toward minimum cutoff ${program.minGpa.toFixed(1)}.`);
    }
    if (params.backlogs > program.maxBacklogs) {
      gaps.push(`Clear ${params.backlogs - program.maxBacklogs} pending backlog(s) prior to counseling.`);
    }
    if (params.attendancePct < 75) {
      gaps.push(`Maintain >=75% attendance (currently ${params.attendancePct}%) for bonafide eligibility.`);
    }

    const gpaDelta = Math.min(18, (params.gpa - program.minGpa) * 10);
    const mockFactor = (params.mockAvg - 65) * 0.4;
    const streamBonus = streamAligned ? 16 : -12;
    const primaryStreamBonus = program.streamFit[0] === params.stream ? 8 : 0;
    const bridgePenalty = program.id === "ug-bridge" && params.gpa >= 7.2 && params.backlogs === 0 ? 28 : 0;
    const backlogPenalty = params.backlogs * 16;

    const rawProb = 54 + gpaDelta + mockFactor + streamBonus + primaryStreamBonus - backlogPenalty - bridgePenalty;
    const admissionProbability = Math.max(8, Math.min(97, Math.round(rawProb)));

    let eligibilityStatus: AdmissionEvaluation["eligibilityStatus"] = "Eligible";
    if (params.backlogs > program.maxBacklogs || params.gpa < program.minGpa - 0.8) {
      eligibilityStatus = "Needs Improvement";
    } else if (gaps.length > 0) {
      eligibilityStatus = "Conditional";
    }

    let scholarshipTier: AdmissionEvaluation["scholarshipTier"] = "Standard Track";
    if (params.gpa >= 8.7 && params.backlogs === 0 && params.mockAvg >= 80) {
      scholarshipTier = "Merit 50% Waiver";
    } else if (params.gpa >= 7.8 && params.backlogs === 0) {
      scholarshipTier = "Merit 25% Waiver";
    }

    const checklist = [
      { item: "Consolidated Transcript & GPA Verification", done: params.gpa >= 6.0 },
      { item: "Zero Active Backlogs Clearance", done: params.backlogs <= program.maxBacklogs },
      { item: "Statement of Purpose & Technical Resume", done: params.hasResume },
      { item: `Entrance / Diagnostic Benchmark (${program.entranceExam})`, done: params.mockAvg >= 70 },
    ];

    return {
      program,
      eligibilityStatus,
      admissionProbability,
      scholarshipTier,
      gaps,
      checklist,
    };
  }).sort((a, b) => b.admissionProbability - a.admissionProbability);
}

export function buildLocalAdmissionAdvice(params: {
  question: string;
  studentName: string;
  stream: string;
  gpa: number;
  backlogs: number;
  topMatch: AdmissionEvaluation;
}): string {
  const q = params.question.toLowerCase();
  if (q.includes("scholarship") || q.includes("fee") || q.includes("cost")) {
    return (
      `For ${params.studentName} (${params.stream}, GPA ${params.gpa.toFixed(2)}), your strongest funded option is "${params.topMatch.program.title}" ` +
      `(${params.topMatch.admissionProbability}% match, ${params.topMatch.scholarshipTier}). ` +
      `To maximize fee waiver eligibility, maintain 0 backlogs and push mock test scores above 80% before ${params.topMatch.program.deadline}.`
    );
  }
  if (q.includes("backlog") || q.includes("low") || q.includes("improve")) {
    return (
      `With ${params.backlogs} active backlog(s) and GPA ${params.gpa.toFixed(2)}, focus on clearing pending credits first so you unlock full postgraduate and honors cutoffs. ` +
      `In parallel, "${params.topMatch.program.title}" gives you a ${params.topMatch.admissionProbability}% admission readiness score once prerequisite gaps are closed.`
    );
  }
  return (
    `Based on ${params.studentName}'s profile (${params.stream}, GPA ${params.gpa.toFixed(2)}, ${params.backlogs} backlogs), ` +
    `the top-fit program is "${params.topMatch.program.title}" at ${params.topMatch.program.institution} (${params.topMatch.admissionProbability}% estimated fit). ` +
    `Key next step: ${params.topMatch.gaps[0] || "Finalize your Statement of Purpose and schedule mock entrance practice before " + params.topMatch.program.deadline}.`
  );
}
