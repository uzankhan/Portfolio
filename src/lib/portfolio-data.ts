export interface PortfolioProject {
  slug: string;
  name: string;
  category: string;
  summary: string;
  language?: string;
  repoName?: string;
  repoUrl?: string;
  liveUrl?: string;
  note?: string;
  style: "language" | "local-ai" | "education" | "motion" | "commerce" | "data";
  features: string[];
  technologies: string[];
}

export const portfolioProfile = {
  name: "Uzan Khan",
  wordmark: "UZAN KHAN",
  tagline: "Build secure. Scale smart. Ship fast.",
  roles: ["Cloud Data Engineer", "AI Engineer", "Cyber Security Specialist", "Web Pentester"],
  bio: "I’m a multidisciplinary technologist working across cloud data engineering, AI engineering and cybersecurity. I combine practical engineering with a security-first mindset to build data platforms, intelligent tools and software. My current focus is growing in DevOps, CI/CD and cloud-native architecture.",
  intro: "Engineering intelligent systems. Building secure digital experiences.",
  github: "https://github.com/uzankhan",
};

export const socialLinks = [
  { label: "GitHub", href: "https://github.com/uzankhan", kind: "github" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/uzan-khan-2b9509427/", kind: "linkedin" },
  { label: "Instagram", href: "https://www.instagram.com/uzannkhan", kind: "instagram" },
  { label: "Medium", href: "https://medium.com/@azanawankhan222", kind: "medium" },
];

export const featuredProjects: PortfolioProject[] = [
  {
    slug: "axiom",
    name: "Axiom",
    category: "AI-native language / Research",
    summary:
      "An experimental AI-native programming language in Rust, exploring intent blocks, declared capabilities, built-in AI constructs and a hash-chained execution ledger.",
    language: "Rust",
    repoName: "Axiom",
    repoUrl: "https://github.com/uzankhan/Axiom",
    note: "Alpha software. Review its security limitations before running code.",
    style: "language",
    features: [
      "Intent-based program structure",
      "Declared capabilities",
      "Native AI constructs",
      "Hash-chained execution ledger",
    ],
    technologies: ["Rust", "AI", "Declared capabilities (alpha)"],
  },
  {
    slug: "numnumdock",
    name: "NumNumDock",
    category: "Local AI / Developer tool",
    summary:
      "A local-first workflow for running open-source language models in isolated Docker containers, with hardware-aware suggestions and a protected local API proxy.",
    language: "Python",
    repoName: "NumNumDock",
    repoUrl: "https://github.com/uzankhan/NumNumDock",
    liveUrl: "https://pypi.org/project/numnumdock/",
    style: "local-ai",
    features: [
      "Local model setup",
      "Hardware-aware model suggestions",
      "Isolated Docker networking",
      "Protected local API proxy",
    ],
    technologies: ["Python", "Docker", "Ollama"],
  },
  {
    slug: "cyber-knights",
    name: "Cyber Knights",
    category: "Cybersecurity education",
    summary:
      "A cybersecurity learning portal with a structured handbook, role-based learning spaces and an animated Three.js environment.",
    language: "JavaScript",
    repoName: "cyber-knights-portal",
    repoUrl: "https://github.com/uzankhan/cyber-knights-portal",
    liveUrl: "https://cyber-knights.pages.dev",
    style: "education",
    features: [
      "Structured learning handbook",
      "Student, teacher and administrator roles",
      "Three.js visual environment",
    ],
    technologies: ["JavaScript", "Three.js", "WebGL"],
  },
  {
    slug: "swordflow",
    name: "Swordflow",
    category: "Browser experiment / Motion control",
    summary:
      "A browser-based motion-control experience with sword-swarm and procedural dragon modes. Camera frames are processed locally and are not uploaded or stored.",
    language: "TypeScript",
    repoName: "Swordflow",
    repoUrl: "https://github.com/uzankhan/Swordflow",
    style: "motion",
    features: [
      "Two motion-control modes",
      "Local camera-frame processing",
      "Mouse fallback when a camera is unavailable",
      "Procedural dragon character",
    ],
    technologies: ["TypeScript", "Vite", "MediaPipe Vision"],
  },
  {
    slug: "tricon",
    name: "Tricon",
    category: "Commercial website",
    summary: "A website for container trading and portacabin trading.",
    liveUrl: "https://tricon-portacabin.com",
    style: "commerce",
    features: ["Container trading website", "Portacabin trading website"],
    technologies: ["Website"],
  },
  {
    slug: "hcm-real-time-data-platform",
    name: "HCM Real-Time Data Platform",
    category: "Cloud & data engineering",
    summary:
      "An AWS data-pipeline codebase that ingests USAJOBS, BLS and exchange-rate data into S3, routes benchmark and FX events through SNS/SQS FIFO processing, and loads job data from S3 through a separate Glue job.",
    language: "Python",
    repoName: "hcm-real-time-data-platform",
    repoUrl: "https://github.com/uzankhan/hcm-real-time-data-platform",
    style: "data",
    features: [
      "USAJOBS, BLS and exchange-rate ingestion",
      "SNS/SQS FIFO routing for benchmark and FX events",
      "A separate Glue job loads job data from S3",
    ],
    technologies: ["Python", "AWS", "SNS/SQS", "Snowflake", "SQL Server"],
  },
];

export const expertiseDomains = [
  {
    number: "01",
    title: "Cloud Data Engineering",
    description:
      "Designing data flows that connect collection, orchestration, processing, storage and analytics.",
    tags: ["AWS", "Kafka", "Airflow", "dbt", "Snowflake", "Redshift", "Microsoft Fabric", "SQL"],
  },
  {
    number: "02",
    title: "Artificial Intelligence",
    description:
      "Exploring local-first AI, open-source model ecosystems and practical AI-assisted software workflows.",
    tags: [
      "Open-source LLMs",
      "Local inference",
      "AI workflows",
      "Automation",
      "AI-integrated software",
    ],
  },
  {
    number: "03",
    title: "Cyber Security",
    description:
      "Security research and assessment through an educational, defensive and security-first lens.",
    tags: [
      "Web testing",
      "OSINT",
      "Reverse engineering",
      "Digital forensics",
      "Security assessments",
    ],
  },
];

export const skillGroups = [
  {
    title: "Programming",
    tags: ["Python", "JavaScript", "TypeScript", "Rust", "SQL", "KQL", "Bash", "HTML", "CSS"],
  },
  {
    title: "Cloud & Infrastructure",
    tags: [
      "AWS",
      "Azure",
      "Amazon S3",
      "Lambda",
      "EC2",
      "SQS",
      "SNS",
      "EventBridge",
      "VPC",
      "Docker",
      "Terraform",
      "Kubernetes",
    ],
  },
  {
    title: "Data Engineering",
    tags: [
      "Apache Kafka",
      "Apache Airflow",
      "dbt",
      "Snowflake",
      "Amazon Redshift",
      "Microsoft Fabric",
      "Supabase",
      "Web scraping",
    ],
  },
  {
    title: "AI & Machine Learning",
    tags: [
      "Local-first AI",
      "Open-source LLMs",
      "AI-assisted development",
      "Local inference",
      "AI-integrated software",
    ],
  },
  {
    title: "Cyber Security",
    tags: [
      "Kali Linux",
      "Burp Suite",
      "Metasploit",
      "Nmap",
      "Hydra",
      "SpiderFoot",
      "Wireshark",
      "Ghidra",
      "Maltego",
    ],
  },
  {
    title: "Development & DevOps",
    tags: ["Git", "CI/CD", "GitHub Actions", "VS Code", "Linux", "Cloud-native architecture"],
  },
];

export const architectureFlows = [
  {
    id: "data",
    label: "Data systems",
    title: "A secure path from source to insight",
    description:
      "An illustrative flow based on the technologies and pipeline interests described in Uzan’s public profile.",
    nodes: [
      "APIs",
      "Kafka / EventBridge",
      "SQS / SNS",
      "Lambda",
      "S3",
      "Snowflake / Redshift",
      "dbt",
      "Analytics / AI",
    ],
  },
  {
    id: "ai",
    label: "AI systems",
    title: "Local-first intelligence",
    description:
      "A practical view of how local models, data, tools and automation can be combined without inventing a deployed system.",
    nodes: ["Open models", "Local inference", "Private data", "Tools", "Agents", "Automation"],
  },
  {
    id: "security",
    label: "Security work",
    title: "A defensive assessment lifecycle",
    description:
      "An educational overview of a responsible assessment process; it does not execute scans or security operations.",
    nodes: ["Scope", "Reconnaissance", "Assessment", "Analysis", "Remediation", "Reporting"],
  },
];

export const certificateCategories = [
  "Cyber Security",
  "Cloud & Data Engineering",
  "Artificial Intelligence & Machine Learning",
  "Microsoft & Cloud Certifications",
  "Professional Courses",
  "Other Achievements",
] as const;

export type CertificateCategory = (typeof certificateCategories)[number];

export const terminalCommands = [
  "help",
  "whoami",
  "about",
  "skills",
  "projects",
  "github",
  "certificates",
  "contact",
  "date",
  "clear",
];
