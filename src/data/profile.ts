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
      'Qualified in S.A. Engineering College internal selection for Ministry of Coal SIH26025 (MINE GUARD).',
    date: 'September 2026',
  },
  {
    title: 'NIELIT Calicut - VLSI for Beginners (C2S SMART Lab Project)',
    detail: 'Completed introductory VLSI & digital design training.',
    date: '2026',
  },
  {
    title: 'Google Cloud Gen AI Academy (APAC Edition) & Hackathons',
    detail:
      'Completed Gen AI Academy coursework and competed in Bharatiya Antariksh, Adobe University, TechCircuit, Rush Hour, and Aakruti 2026.',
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
    'ECHO VISION - Assistive smart glasses concept with ToF sensors, AI camera, bone conduction audio, and haptic alerts',
  verifiedContributions: [
    'Applied SOLIDWORKS modeling, tolerances, and iterative prototyping during the 1-month internship',
    'Collaborated in Team METRYPHOR on enclosure geometry planning and technical documentation',
    'Presented ECHO VISION at the TANCAM June 2026 Student Project Exhibition',
  ],
  evidenceNote: 'Verified internship completion and exhibition proof in Credentials.',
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
    number: '1',
    id: 'embedded-systems',
    domain: 'Embedded Systems',
    summary:
      'Register-level firmware, peripheral interfacing, and deterministic state machines validated on lab breadboards.',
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
      'Breadboard prototyping on ESP32-S3 (N16R8), Arduino Uno R3, and Nano V3.0 (rails, pull-ups, relays, 16x2 LCD)',
    ],
    exploring: ['FreeRTOS multi-task determinism', 'Watchdog (WDT) & brownout recovery patterns'],
  },
  {
    number: '2',
    id: 'cloud-and-iot',
    domain: 'Cloud Computing & IoT',
    summary:
      'AWS cloud services paired with sub-GHz telemetry pipelines and schema-validated TypeScript APIs.',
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
      'Schema-validated ingestion contracts, serverless APIs, and static-first Astro architecture',
    ],
    exploring: ['Physical LoRa (SX1262 / IN865) field RF links', 'Cloudflare Workers telemetry APIs'],
  },
  {
    number: '3',
    id: 'edge-ai-tinyml',
    domain: 'Edge AI & TinyML',
    summary:
      'Digital signal processing, lightweight anomaly detection, and static thresholds exported for microcontrollers.',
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
      'Threshold filtering, EMA/EWMA smoothing, and offline synthetic benchmarking before hardware deployment',
    ],
    exploring: ['Quantized TinyML inference on ESP32-S3', 'Multi-sensor temporal correlation'],
  },
];

export const ABOUT_NARRATIVE = {
  eyebrow: 'Engineering Profile',
  headline: 'Engineering connected systems from silicon registers to the cloud.',
  paragraphs: [
    'As an Electronics and Communication Engineering undergraduate at S.A. Engineering College, Chennai (expected May 2028), I build integrated pipelines across Embedded Systems, Cloud/IoT, and Edge AI.',
    'My work connects low-level microcontroller timing and sensor acquisition with validated telemetry APIs, cloud architecture, and lightweight anomaly models.',
    'Every project separates bench-tested hardware, software simulation, and planned integration so outcomes remain strictly factual.',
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
  subtitle: 'Resume',
  filename: 'RONALD REX RESUME.pdf',
  href: '/documents/RONALD%20REX%20RESUME.pdf',
  sourcePath: 'public/documents/RONALD REX RESUME.pdf',
  format: 'PDF',
  pageCount: 1,
  bytes: 110936,
  sizeLabel: '1 page · 108 KB',
  sha256: '8A50C45655421352B3604C5A7F7E0FCB142209A8E9245D997ADDBD06556524B8',
  description:
    'One-page summary covering Embedded Systems, AWS certifications, key builds, TANCAM internship, and ECE coursework.',
  ctaLabel: 'Download Resume',
};

export const CV_DOCUMENT: ProfessionalDocument = {
  id: 'cv',
  title: 'Curriculum Vitae',
  subtitle: 'Curriculum Vitae',
  filename: 'RONALD REX CV.pdf',
  href: '/documents/RONALD%20REX%20CV.pdf',
  sourcePath: 'public/documents/RONALD REX CV.pdf',
  format: 'PDF',
  pageCount: 3,
  bytes: 190145,
  sizeLabel: '3 pages · 186 KB',
  sha256: '0861080FCBE1512BB1588171E4C16322F54CB13AC04E937BB4EB09B9CF361132',
  description:
    'Three-page academic dossier detailing hardware bench tests, software simulations, coursework, awards, and recognitions.',
  ctaLabel: 'Download CV',
};

export const PROFESSIONAL_DOCUMENTS: ProfessionalDocument[] = [RESUME_DOCUMENT, CV_DOCUMENT];
