import { z } from 'zod';

export const PublicProfileSchema = z.object({
  label: z.string(),
  url: z.url().optional(),
  handle: z.string(),
  status: z.enum(['active', 'pending']),
});

export type PublicProfile = z.infer<typeof PublicProfileSchema>;

export const SITE_META = {
  displayName: 'RONALD REX C H',
  roleTitle: 'ECE Undergraduate · Aspiring Embedded Systems, Cloud/IoT & Edge AI Engineer',
  location: 'Chennai, Tamil Nadu, India',
  email: 'ronaldrexch@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/ron-rex',
  expectedGraduation: 'May 2028',
  domainTarget: 'ronaldrex-portfolio.pages.dev',
} as const;

export const PUBLIC_PROFILES: PublicProfile[] = [
  {
    label: 'LinkedIn',
    url: 'https://www.linkedin.com/in/ron-rex',
    handle: 'in/ron-rex',
    status: 'active',
  },
  {
    label: 'GitHub',
    url: 'https://github.com/RONALD-REX-7',
    handle: 'RONALD-REX-7',
    status: 'active',
  },
  {
    label: 'X',
    url: 'https://x.com/RONALDREXCH',
    handle: '@RONALDREXCH',
    status: 'active',
  },
  {
    label: 'Credly',
    url: 'https://www.credly.com/users/ronaldrex',
    handle: 'ronaldrex',
    status: 'active',
  },
  {
    label: 'SkillRack',
    url: 'http://www.skillrack.com/profile/540874/67b541ed6b50db634aa2f9e1d7a420fc284203a8',
    handle: 'Profile #540874',
    status: 'active',
  },
  {
    label: 'AWS Skill Builder',
    url: 'https://skillsprofile.skillbuilder.aws/user/ron',
    handle: 'user/ron',
    status: 'active',
  },
  {
    label: 'AWS Builder Center',
    url: 'https://builder.aws.com/community/ronaldrex',
    handle: 'community/ronaldrex',
    status: 'active',
  },
];

export const EDUCATION = {
  institution: 'S.A. Engineering College (Autonomous)',
  location: 'Chennai, Tamil Nadu, India',
  degree: 'Bachelor of Engineering (B.E.)',
  branch: 'Electronics and Communication Engineering',
  expectedGraduation: 'May 2028',
  statusNote: 'Ongoing undergraduate degree (Expected May 2028)',
  coursework: [
    'Embedded Systems & Microcontrollers',
    'IoT-Based System Design & IoT Processors',
    'Digital System Design & Digital Electronics',
    'Digital Signal Processing & Signals & Systems',
    'VLSI',
    'Prompt Engineering',
  ],
  schooling: {
    institution: "St. Bede's Anglo-Indian Boys Higher Secondary School, Chennai",
    years: '2017 - 2024',
    details: 'Class XII (2024): 85.17% · Class X (2022): 82.2% · TN State Board',
  },
  // CGPA and phone number intentionally omitted per privacy rules
} as const;

export const TECHNICAL_PROGRAMS = [
  {
    title: 'Smart India Hackathon (SIH) 2026 Internal Selection',
    detail:
      'Qualified through S.A. Engineering College internal selection for Ministry of Coal problem statement SIH26025 (MINE GUARD).',
    date: 'September 2026',
  },
  {
    title: 'NIELIT Calicut - VLSI for Beginners (C2S SMART Lab Project)',
    detail: 'Completed introductory structured VLSI & digital design training track.',
    date: '2026',
  },
  {
    title: 'Google Cloud Gen AI Academy (APAC Edition) & Hackathons',
    detail:
      'Completed Gen AI Academy coursework and participated in Bharatiya Antariksh Hackathon 2026, Adobe University Hackathon 2026, TechCircuit, Rush Hour (SIST), and Aakruti Innovation Competition 2026.',
    date: '2026',
  },
] as const;

export const INTERNSHIP = {
  organisation: 'Tamil Nadu Centre of Excellence for Advanced Manufacturing (TANCAM)',
  location: 'TANCAM Spoke Centre at S.A. Engineering College, Chennai, India',
  dates: '25 May 2026 - 25 June 2026',
  role: 'Engineering Intern: SOLIDWORKS CAD & Product Design (SAEC Industry Collaboration)',
  programClassification: 'Undergraduate Industry-Aligned Internship & Student Project Exhibition',
  softwareExposure: ['SOLIDWORKS'],
  teamContext: '4-member team (Team METRYPHOR)',
  teamProject:
    'ECHO VISION - AI assistive smart glasses concept combining multi-directional ToF sensors, smartphone AI camera assistance, bone conduction audio, and haptic alerts',
  verifiedContributions: [
    'Applied SOLIDWORKS mechanical modeling, design tolerances, and iterative product prototyping workflows during the 1-month internship',
    'Collaborated in Team METRYPHOR on system concept engineering, enclosure geometry planning, and technical documentation',
    'Presented ECHO VISION at the TANCAM June 2026 Student Project Exhibition alongside team coordination duties',
  ],
  evidenceNote: 'Verified internship completion and exhibition participation (non-downloadable proof reserved for Credentials).',
} as const;

export interface ProjectReference {
  title: string;
  href: string;
  usageNote: string;
}

export interface CapabilityGroup {
  number: string;
  id: string;
  domain: string;
  summary: string;
  currentCapabilities: string[];
  projectApplications: ProjectReference[];
  courseworkAndCredentials: string[];
  foundationalPractice: string[];
  exploring: string[];
}

export const TECHNICAL_CAPABILITIES: CapabilityGroup[] = [
  {
    number: '01',
    id: 'embedded-systems',
    domain: 'Embedded Systems',
    summary:
      'Microcontroller firmware, register-level peripheral logic, deterministic state machines, and laboratory bench interfacing.',
    currentCapabilities: [
      'C & Embedded C / C++',
      'ATmega328P (Arduino Nano / Uno)',
      'ESP32 & ESP32-S3',
      'PlatformIO & GitHub Actions CI',
      'GPIO, I2C, SPI, UART, PWM, SAR ADC',
    ],
    projectApplications: [
      {
        title: 'LumaGuard (Stage 4 Bench Tested)',
        href: '/projects/lumaguard',
        usageNote: 'ATmega328P non-blocking millis() scheduler, HC-SR04/IR flame hysteresis, I2C SSD1306 OLED, EEPROM counter.',
      },
      {
        title: 'EmbeddedLab OS (169+ Vitest)',
        href: '/projects/embeddedlab-os',
        usageNote: 'Deterministic register/timing models for GPIO pull-ups, Timer1 PWM, 8-16 bit SAR ADC, UART framing.',
      },
      {
        title: 'MINE GUARD (SIH26025)',
        href: '/projects/sih26025',
        usageNote: 'ESP32-S3 FreeRTOS firmware framework with BNO085/MPU6050 I2C and ADS1220 24-bit SPI drivers.',
      },
    ],
    courseworkAndCredentials: [
      'B.E. ECE Coursework: Embedded Systems & Microcontrollers, Digital System Design, VLSI',
      'C - Programming Course (Hands-On) - July 2026',
    ],
    foundationalPractice: [
      'Breadboard prototyping on ESP32-S3 (N16R8), Arduino Uno R3, and Arduino Nano V3.0 (rails, pull-ups, servos, relays, 16x2 LCD)',
    ],
    exploring: ['FreeRTOS multi-task determinism', 'Watchdog (WDT) & brownout recovery patterns'],
  },
  {
    number: '02',
    id: 'cloud-and-iot',
    domain: 'Cloud Computing & IoT',
    summary:
      'AWS cloud architecture and application development connected to sub-GHz telemetry pipelines and TypeScript web interfaces.',
    currentCapabilities: [
      'Amazon Web Services (AWS)',
      'TypeScript, React, Next.js & Astro',
      'REST APIs, Zod & Supabase PostgreSQL',
      'Git, GitHub Actions CI & Linux',
    ],
    projectApplications: [
      {
        title: 'MINE GUARD (SIH26025)',
        href: '/projects/sih26025',
        usageNote: 'SX1262 LoRa IN865 packet framing, Next.js `/api/telemetry/ingest` Zod validation, Supabase RLS schema.',
      },
      {
        title: 'QUARTZSENTRY (BIS Runner-up)',
        href: '/projects/quartzsentry',
        usageNote: 'React 19, TypeScript, Vite, and Recharts/SVG telemetry state dashboard with Oxlint CI.',
      },
      {
        title: 'EmbeddedLab OS',
        href: '/projects/embeddedlab-os',
        usageNote: 'Next.js 16, Zustand state persistence, and Supabase integration.',
      },
    ],
    courseworkAndCredentials: [
      'AWS Certified Solutions Architect - Associate & Developer - Associate (August 2026)',
      'AWS Certified Cloud Practitioner (August 2026) & NPTEL Cloud Computing: Elite + Silver (October 2026)',
      'B.E. ECE Coursework: IoT-Based System Design & IoT Processors',
    ],
    foundationalPractice: [
      'Schema-validated ingestion contracts, serverless/Workers deployment awareness, and static-first Astro architecture',
    ],
    exploring: ['Physical LoRa (SX1262 / IN865) field RF links', 'Cloudflare Workers telemetry APIs'],
  },
  {
    number: '03',
    id: 'edge-ai-tinyml',
    domain: 'Edge AI & TinyML',
    summary:
      'Signal processing foundations, lightweight statistical anomaly rules, and exporting deterministic thresholds for constrained MCUs.',
    currentCapabilities: [
      'Python & MATLAB Signal Processing',
      'AI/ML Fundamentals',
      'EWMA & MAD Z-Score Anomaly Pipelines',
    ],
    projectApplications: [
      {
        title: 'MINE GUARD (SIH26025)',
        href: '/projects/sih26025',
        usageNote: 'Python EWMA and robust MAD Z-score anomaly pipeline exporting static C headers for ESP32-S3.',
      },
      {
        title: 'QUARTZSENTRY',
        href: '/projects/quartzsentry',
        usageNote: 'Multimodal thermal (dT/dt), impedance, acoustic RMS, and off-gas precursor severity scoring model.',
      },
    ],
    courseworkAndCredentials: [
      'AWS Certified AI Practitioner (August 2026) & AI Fundamentals - IBM SkillsBuild (May 2026)',
      'Signal Processing Essentials in MATLAB - MathWorks (October 2026)',
      'B.E. ECE Coursework: Digital Signal Processing, Signals & Systems, Prompt Engineering',
    ],
    foundationalPractice: [
      'Threshold filtering, time-series smoothing (EMA/EWMA), and offline synthetic benchmarking before target deployment',
    ],
    exploring: ['Quantized TinyML inference on ESP32-S3', 'Multi-sensor temporal correlation'],
  },
];

export const ABOUT_NARRATIVE = {
  eyebrow: 'Engineering Profile',
  headline: 'Building connected engineering discipline from silicon registers upward.',
  paragraphs: [
    'I am an Electronics and Communication Engineering undergraduate at S.A. Engineering College (Autonomous), Chennai (expected graduation May 2028), developing foundational capability across Embedded Systems, Cloud Computing & IoT, and Edge AI / TinyML.',
    'My approach starts at the hardware-software boundary: understanding microcontroller timing, peripheral buses, and clean sensor filtering before moving telemetry upward into validated web APIs, cloud infrastructure, and constrained on-device anomaly models.',
    'Across every project, I keep a strict line between bench-tested breadboard circuits, deterministic software simulations, and incomplete hardware integration so engineering decisions stay grounded in measurable evidence.',
  ],
  languages: [
    'English (Professional)',
    'Telugu (Native)',
    'Tamil (Bilingual)',
    'Japanese (Elementary · JLPT N5)',
    'French (Beginner · DELF A2)',
  ],
} as const;

export const ProfessionalDocumentSchema = z.object({
  id: z.enum(['resume', 'cv']),
  title: z.string(),
  subtitle: z.string(),
  filename: z.string(),
  href: z.string(),
  sourcePath: z.string(),
  format: z.literal('PDF'),
  pageCount: z.number().int().positive(),
  bytes: z.number().int().positive(),
  sizeLabel: z.string(),
  sha256: z.string().regex(/^[0-9A-F]{64}$/),
  description: z.string(),
  ctaLabel: z.string(),
});

export type ProfessionalDocument = z.infer<typeof ProfessionalDocumentSchema>;

export const RESUME_DOCUMENT: ProfessionalDocument = {
  id: 'resume',
  title: 'Resume',
  subtitle: 'Concise 1-Page Engineering Profile',
  filename: 'RONALD REX RESUME.pdf',
  href: '/documents/RONALD%20REX%20RESUME.pdf',
  sourcePath: 'RONALD REX RESUME.pdf',
  format: 'PDF',
  pageCount: 1,
  bytes: 122094,
  sizeLabel: '1 page · 119 KB',
  sha256: '3C1503B9E134783A377EA36BC281C893915A3B323B45C580D1216F822FEF59B8',
  description:
    'Focused one-page summary for internship and graduate engineering applications covering Embedded Systems, AWS Global Certifications, principal projects, TANCAM internship, and B.E. ECE education.',
  ctaLabel: 'Download Resume',
};

export const CV_DOCUMENT: ProfessionalDocument = {
  id: 'cv',
  title: 'Curriculum Vitae',
  subtitle: 'Extended 3-Page Academic & Engineering Dossier',
  filename: 'RONALD REX CV.pdf',
  href: '/documents/RONALD%20REX%20CV.pdf',
  sourcePath: 'RONALD REX CV.pdf',
  format: 'PDF',
  pageCount: 3,
  bytes: 217455,
  sizeLabel: '3 pages · 212 KB',
  sha256: '699F5506AEB761322EDA2DCE50E1C3473B4C1B0B1511EDC669FA78C9292C0314',
  description:
    'Complete three-page curriculum vitae documenting laboratory hardware practice, register-level simulation work, relevant ECE coursework, technical competitions, recognitions, and community affiliations.',
  ctaLabel: 'Download CV',
};

export const PROFESSIONAL_DOCUMENTS: ProfessionalDocument[] = [RESUME_DOCUMENT, CV_DOCUMENT];
