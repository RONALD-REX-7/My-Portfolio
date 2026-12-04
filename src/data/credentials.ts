import { z } from 'zod';

export const CredentialSchema = z.object({
  id: z.string(),
  title: z.string(),
  issuer: z.string(),
  date: z.string(),
  expiryDate: z.string().optional(),
  credentialId: z.string().optional(),
  distinction: z.string().optional(),
  category: z.enum(['aws', 'aws-badges', 'nptel', 'technical', 'award', 'participation', 'internship']),
  verificationUrl: z.url().optional(),
  secondaryVerificationUrl: z.url().optional(),
  secondaryVerificationLabel: z.string().optional(),
  pdfUrl: z.string(),
  previewImageUrl: z.string().optional(),
  previewImageAvailable: z.boolean(),
  note: z.string(),
});

export type Credential = z.infer<typeof CredentialSchema>;

/**
 * 1–4. AWS Global Certifications (Four-Pane Window Frame)
 * Exact filenames in public/certificates/aws/global/ preserved verbatim.
 */
export const AWS_CERTIFICATIONS: Credential[] = [
  {
    id: 'aws-aif',
    title: 'AWS Certified AI Practitioner',
    issuer: 'Amazon Web Services (AWS)',
    date: 'August 1, 2026',
    expiryDate: 'August 1, 2029',
    credentialId: '7a81f049c50e4ef59757b79527ed5641',
    distinction: 'Foundational',
    category: 'aws',
    verificationUrl: 'https://www.credly.com/badges/42dd44ed-6a82-4ee9-8733-e7bc202223b9',
    secondaryVerificationUrl: 'https://aws.amazon.com/verification',
    secondaryVerificationLabel: 'AWS Verification',
    pdfUrl: '/certificates/aws/global/AWS%20Certified%20AI%20Practitioner%20Certificate.png',
    previewImageUrl: '/images/certificates/aws-aif.webp',
    previewImageAvailable: true,
    note: 'Active AWS Foundational certification covering AI/ML and generative AI concepts.',
  },
  {
    id: 'aws-cp',
    title: 'AWS Certified Cloud Practitioner',
    issuer: 'Amazon Web Services (AWS)',
    date: 'August 9, 2026',
    expiryDate: 'August 14, 2029',
    credentialId: 'badc208565c047f792796cdfdb5607a5',
    distinction: 'Foundational',
    category: 'aws',
    verificationUrl: 'https://www.credly.com/badges/9176f0c6-a291-4072-a332-55abd5c9b6f8',
    secondaryVerificationUrl: 'https://aws.amazon.com/verification',
    secondaryVerificationLabel: 'AWS Verification',
    pdfUrl: '/certificates/aws/global/AWS%20Certified%20Cloud%20Practitioner%20Certificate.png',
    previewImageUrl: '/images/certificates/aws-cp.webp',
    previewImageAvailable: true,
    note: 'Active AWS Foundational certification across core cloud architecture, billing, and operations.',
  },
  {
    id: 'aws-dev-associate',
    title: 'AWS Certified Developer - Associate',
    issuer: 'Amazon Web Services (AWS)',
    date: 'August 14, 2026',
    expiryDate: 'August 14, 2029',
    credentialId: '48bbf4d7eb5d41cf82a11565604da471',
    distinction: 'Associate',
    category: 'aws',
    verificationUrl: 'https://www.credly.com/badges/5e338e11-1247-412a-926c-031eb4d5e2a4',
    secondaryVerificationUrl: 'https://aws.amazon.com/verification',
    secondaryVerificationLabel: 'AWS Verification',
    pdfUrl: '/certificates/aws/global/AWS%20Certified%20Developer%20-%20Associate%20Certificate.png',
    previewImageUrl: '/images/certificates/aws-dev-associate.webp',
    previewImageAvailable: true,
    note: 'Active AWS Associate certification for cloud application development, serverless, and APIs.',
  },
  {
    id: 'aws-saa',
    title: 'AWS Certified Solutions Architect - Associate',
    issuer: 'Amazon Web Services (AWS)',
    date: 'August 7, 2026',
    expiryDate: 'August 7, 2029',
    credentialId: '7f72318f80aa450aac9e1c1e2a44ff28',
    distinction: 'Associate',
    category: 'aws',
    verificationUrl: 'https://www.credly.com/badges/b662ec17-f239-48bd-b5d9-a7685d13be7a',
    secondaryVerificationUrl: 'https://aws.amazon.com/verification',
    secondaryVerificationLabel: 'AWS Verification',
    pdfUrl: '/certificates/aws/global/AWS%20Certified%20Solutions%20Architect%20-%20Associate%20Certificate.png',
    previewImageUrl: '/images/certificates/aws-saa.webp',
    previewImageAvailable: true,
    note: 'Active AWS Associate certification for resilient, scalable distributed AWS architectures.',
  },
];

/**
 * 5–6. NPTEL Courses (Opposing Diagonal Composition)
 * Preserves exact scores and Elite distinctions verified from each PDF.
 */
export const NPTEL_CREDENTIALS: Credential[] = [
  {
    id: 'nptel-cloud-computing',
    title: 'NPTEL Cloud Computing',
    issuer: 'Indian Institute of Technology Kharagpur · NPTEL / SWAYAM',
    date: 'Jul - Oct 2026 (12-week course)',
    credentialId: 'NPTEL26CS150S585127041',
    distinction: '85% · Elite + Silver',
    category: 'nptel',
    verificationUrl: 'https://nptel.ac.in/verify/NOC-P0SH-9DV4-1R8KS',
    pdfUrl: '/certificates/nptel/NPTEL%20Cloud%20Computing.png',
    previewImageUrl: '/images/certificates/nptel-cloud-computing.webp',
    previewImageAvailable: true,
    note: 'Consolidated score 85% (Online Assignments: 25/25, Proctored Exam: 60/75; 46,098 registered; 4 credits recommended).',
  },
  {
    id: 'nptel-intro-ml',
    title: 'NPTEL Introduction to Machine Learning',
    issuer: 'Indian Institute of Technology Madras · NPTEL / SWAYAM',
    date: 'Jul - Oct 2025 (12-week course)',
    credentialId: 'NPTEL25CS91S453906475',
    distinction: '62% · Elite',
    category: 'nptel',
    verificationUrl: 'https://nptel.ac.in/noc/E_Certificate/NPTEL25CS91S45390647510785692',
    pdfUrl: '/certificates/nptel/NPTEL%20Introduction%20to%20Machine%20Learning.png',
    previewImageUrl: '/images/certificates/nptel-intro-ml.webp',
    previewImageAvailable: true,
    note: 'Consolidated score 62% (Online Assignments: 23.44/25, Proctored Exam: 39/75; 6,928 certified; 3 or 4 credits recommended).',
  },
];

/**
 * 7. TANCAM Internship (Principal Editorial Feature)
 */
export const TANCAM_CREDENTIAL: Credential = {
  id: 'tancam-internship-cert',
  title: 'Internship Programme - Solidworks Design & Implementation',
  issuer: 'Tamil Nadu Centre of Excellence for Advanced Manufacturing (TANCAM) · Dassault Systèmes · TIDCO',
  date: '25 May 2026 - 25 June 2026 (Issued 15 July 2026)',
  credentialId: 'Reg. No. 111924EC01135',
  distinction: 'Internship Completion',
  category: 'internship',
  pdfUrl: '/certificates/internship/111924EC01135%20RONALD%20REX%20C%20H%20TANCAM%20Internship.png',
  previewImageUrl: '/images/certificates/tancam-internship-cert.webp',
  previewImageAvailable: true,
  note: 'Conducted at S.A. Engineering College (Spoke Centre of TANCAM). Presented as a historical undergraduate internship credential alongside Team METRYPHOR exhibition work on ECHO VISION.',
};

/**
 * 8–13. Six-Item Cylindrical 3D Carousel (Strict Exact Order)
 */
export const CAROUSEL_CREDENTIALS: Credential[] = [
  {
    id: 'bis-world-standards-day',
    title: 'BIS World Standards Day 2026 - Second Place / Runner-up',
    issuer: 'Dept. of ECE, S.A. Engineering College · Bureau of Indian Standards (BIS) & IIC',
    date: '12 October 2026',
    distinction: 'Second Place · Innovation Showcase',
    category: 'award',
    pdfUrl: '/certificates/recognitions/RONALD%20REX%20C%20H%20-%20BIS%20RUNNER.png',
    previewImageUrl: '/images/certificates/bis-world-standards-day.webp',
    previewImageAvailable: true,
    note: 'Secured Second Place / Runner-up in the Innovation Showcase for Project QUARTZSENTRY.',
  },
  {
    id: 'ai-jailbreak-winner',
    title: "AI Jailbreak - First Prize / Winner (TECHNOZAREE'26)",
    issuer: 'SRM Institute of Science and Technology (SRMIST), Vadapalani Campus, Chennai',
    date: '5-6 March 2026',
    distinction: 'First Prize · National Level Symposium',
    category: 'award',
    pdfUrl: '/certificates/recognitions/Winner%20-%20AI%20JailBreak.png',
    previewImageUrl: '/images/certificates/ai-jailbreak-winner.webp',
    previewImageAvailable: true,
    note: 'Won First Prize in AI Jailbreak organized by White Hat Hackers Club, Dept. of CSE (Emerging Technologies).',
  },
  {
    id: 'aws-badge-collection',
    title: 'AWS Badge Collection',
    issuer: 'Amazon Web Services Training and Certification',
    date: 'June - August 2026',
    distinction: '8 Digital Badges (4 Certs + 4 Cloud Quest)',
    category: 'aws-badges',
    verificationUrl: 'https://www.credly.com/users/ronaldrex',
    pdfUrl: '/certificates/aws/badges/AWS%20-%20Badges.png',
    previewImageUrl: '/images/certificates/aws-badge-collection.webp',
    previewImageAvailable: true,
    note: 'Digital badge collection comprising the 4 active AWS certification badges plus 4 AWS Cloud Quest Training Badges (Serverless Developer, Solutions Architect, Generative AI Practitioner, Cloud Practitioner).',
  },
  {
    id: 'aakruti-2026',
    title: 'AAKRUTI Innovation Competition 2026 - Certificate of Participation',
    issuer: 'Dassault Systèmes · SOLIDWORKS Corporation',
    date: '2026',
    distinction: 'Certificate of Participation',
    category: 'participation',
    pdfUrl: '/certificates/recognitions/RONALD%20REX%20-%20AAKRUTI%202026.png',
    previewImageUrl: '/images/certificates/aakruti-2026.webp',
    previewImageAvailable: true,
    note: 'Participated in the Dassault Systèmes SOLIDWORKS Worldwide Product Design Contest.',
  },
  {
    id: 'pearson-mepro-10',
    title: 'Pearson MePro Level 10 Expert',
    issuer: 'Pearson MePro',
    date: '13 September 2026',
    distinction: 'Level 10 Expert (GSE 85-90)',
    category: 'technical',
    verificationUrl: 'https://www.credly.com/badges/3a13f697-5015-4976-9931-21b28d6f741a',
    secondaryVerificationUrl: 'https://www.credly.com/go/62dpxQin',
    secondaryVerificationLabel: 'Credly Short Link',
    pdfUrl: '/certificates/additional-credentials/Pearson%20MePro%20Level%2010%20Expert.png',
    previewImageUrl: '/images/certificates/pearson-mepro-10.webp',
    previewImageAvailable: true,
    note: 'English proficiency certification issued by Pearson MePro and verified on Credly.',
  },
  {
    id: 'c-programming-hands-on',
    title: 'C - Programming Course (Hands-On)',
    issuer: 'SkillRack',
    date: '14 July 2026',
    credentialId: '630424/YRX',
    distinction: 'Certificate of Completion',
    category: 'technical',
    verificationUrl: 'https://www.skillrack.com/cert/630424/YRX',
    pdfUrl: '/certificates/additional-credentials/C%20Programming%20Course%20(Hands-On).png',
    previewImageUrl: '/images/certificates/c-programming-hands-on.webp',
    previewImageAvailable: true,
    note: 'Completed hands-on C programming track verified via SkillRack certificate portal.',
  },
];

// Preserved grouped exports for schema unit testing across all 13 shortlisted credentials
export const ENGINEERING_CREDENTIALS: Credential[] = [
  ...NPTEL_CREDENTIALS,
  CAROUSEL_CREDENTIALS[2],
  CAROUSEL_CREDENTIALS[4],
  CAROUSEL_CREDENTIALS[5],
];

export const RECOGNITION_AND_PROOFS: Credential[] = [
  TANCAM_CREDENTIAL,
  CAROUSEL_CREDENTIALS[0],
  CAROUSEL_CREDENTIALS[1],
  CAROUSEL_CREDENTIALS[3],
];

export const ALL_13_CREDENTIALS: Credential[] = [
  ...AWS_CERTIFICATIONS,
  ...NPTEL_CREDENTIALS,
  TANCAM_CREDENTIAL,
  ...CAROUSEL_CREDENTIALS,
];
