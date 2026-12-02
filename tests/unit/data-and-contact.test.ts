import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ContactPayloadSchema,
  checkInMemoryRateLimit,
  sanitizePlainText,
} from '../../src/lib/contact';
import { parseServerEnv } from '../../src/lib/env';
import { PROJECTS, ProjectSchema } from '../../src/data/projects';
import {
  AWS_CERTIFICATIONS,
  ENGINEERING_CREDENTIALS,
  RECOGNITION_AND_PROOFS,
  ALL_13_CREDENTIALS,
  CredentialSchema,
} from '../../src/data/credentials';
import {
  PUBLIC_PROFILES,
  PublicProfileSchema,
  PROFESSIONAL_DOCUMENTS,
  ProfessionalDocumentSchema,
} from '../../src/data/profile';

describe('Portfolio Data Integrity', () => {
  it('validates all 4 shortlisted projects against ProjectSchema', () => {
    expect(PROJECTS).toHaveLength(4);
    for (const project of PROJECTS) {
      expect(() => ProjectSchema.parse(project)).not.toThrow();
    }
  });

  it('validates all 13 credentials and maps each to a readable PDF in public/', () => {
    expect(AWS_CERTIFICATIONS).toHaveLength(4);
    expect(ALL_13_CREDENTIALS).toHaveLength(13);
    const seenPdfUrls = new Set<string>();
    for (const item of [
      ...AWS_CERTIFICATIONS,
      ...ENGINEERING_CREDENTIALS,
      ...RECOGNITION_AND_PROOFS,
    ]) {
      expect(() => CredentialSchema.parse(item)).not.toThrow();
    }
    for (const item of ALL_13_CREDENTIALS) {
      expect(() => CredentialSchema.parse(item)).not.toThrow();
      expect(seenPdfUrls.has(item.pdfUrl)).toBe(false);
      seenPdfUrls.add(item.pdfUrl);
      const diskPath = path.resolve(process.cwd(), 'public', decodeURIComponent(item.pdfUrl).replace(/^\//, ''));
      expect(fs.existsSync(diskPath), `Missing certificate PDF on disk: ${diskPath}`).toBe(true);
      expect(fs.statSync(diskPath).size).toBeGreaterThan(1024);

      expect(item.previewImageUrl, `Missing previewImageUrl for ${item.id}`).toBeTruthy();
      const previewDiskPath = path.resolve(
        process.cwd(),
        'public',
        decodeURIComponent(item.previewImageUrl!).replace(/^\//, ''),
      );
      expect(fs.existsSync(previewDiskPath), `Missing certificate preview image: ${previewDiskPath}`).toBe(true);
      expect(fs.statSync(previewDiskPath).size).toBeGreaterThan(4096);
    }
  });

  it('validates all public profiles against PublicProfileSchema', () => {
    for (const profile of PUBLIC_PROFILES) {
      expect(() => PublicProfileSchema.parse(profile)).not.toThrow();
    }
  });

  it('validates unmodified Resume and CV PDFs against source originals via SHA-256', () => {
    expect(PROFESSIONAL_DOCUMENTS).toHaveLength(2);
    expect(PROFESSIONAL_DOCUMENTS[0]?.id).toBe('resume');
    expect(PROFESSIONAL_DOCUMENTS[1]?.id).toBe('cv');

    for (const doc of PROFESSIONAL_DOCUMENTS) {
      expect(() => ProfessionalDocumentSchema.parse(doc)).not.toThrow();

      const sourceFile = path.resolve(process.cwd(), doc.sourcePath);
      const publicFile = path.resolve(process.cwd(), 'public', decodeURIComponent(doc.href).replace(/^\//, ''));

      expect(fs.existsSync(sourceFile), `Missing source PDF: ${sourceFile}`).toBe(true);
      expect(fs.existsSync(publicFile), `Missing public PDF: ${publicFile}`).toBe(true);

      const sourceBuf = fs.readFileSync(sourceFile);
      const publicBuf = fs.readFileSync(publicFile);

      expect(publicBuf.subarray(0, 5).toString('ascii')).toBe('%PDF-');
      expect(publicBuf.byteLength).toBe(doc.bytes);
      expect(sourceBuf.byteLength).toBe(doc.bytes);

      const sourceSha = crypto.createHash('sha256').update(sourceBuf).digest('hex').toUpperCase();
      const publicSha = crypto.createHash('sha256').update(publicBuf).digest('hex').toUpperCase();

      expect(sourceSha).toBe(doc.sha256);
      expect(publicSha).toBe(doc.sha256);
    }
  });
});

describe('Contact Form Validation & Security', () => {
  it('accepts a valid contact payload', () => {
    const result = ContactPayloadSchema.safeParse({
      name: 'Recruiter Name',
      email: 'recruiter@example.com',
      subject: 'Embedded Systems Internship',
      message: 'We would like to discuss an internship opportunity in Chennai.',
      turnstileToken: 'test-token-123',
      honeypot: '',
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid email and short messages', () => {
    const result = ContactPayloadSchema.safeParse({
      name: 'A',
      email: 'not-an-email',
      subject: 'Hi',
      message: 'Short',
      turnstileToken: '',
    });
    expect(result.success).toBe(false);
  });

  it('sanitizes ASCII control characters from plain text', () => {
    expect(sanitizePlainText('Hello\u0000World\u0007!')).toBe('HelloWorld!');
  });

  it('enforces per-IP rate limiting within a window', () => {
    const key = 'test-ip-1';
    for (let i = 0; i < 5; i += 1) {
      expect(checkInMemoryRateLimit(key, 5, 60_000, 1000).allowed).toBe(true);
    }
    expect(checkInMemoryRateLimit(key, 5, 60_000, 1000).allowed).toBe(false);
    expect(checkInMemoryRateLimit(key, 5, 60_000, 62_000).allowed).toBe(true);
  });

  it('parses server environment variables with safe defaults', () => {
    const env = parseServerEnv(undefined, {});
    expect(env.CONTACT_FROM_EMAIL).toBe('onboarding@resend.dev');
    expect(env.CONTACT_TO_EMAIL).toBe('ronaldrexch@gmail.com');
    expect(env.RESEND_API_KEY).toBe('');
  });
});
