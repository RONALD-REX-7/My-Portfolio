import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const DATA_DIR = path.resolve(process.cwd(), 'src/data');
const PHONE_PATTERN = /(?<!\d)(?:\+?91[\s.-]?)?[6-9]\d{4}[\s.-]?\d{5}(?!\d)/;

describe('Portfolio Content Hygiene & Zero-Leak Guards', () => {
  it('contains zero long dashes (em-dash or en-dash) in src/data files', () => {
    const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.ts'));
    for (const file of files) {
      const content = fs.readFileSync(path.join(DATA_DIR, file), 'utf8');
      expect(content.includes('\u2014'), `${file} contains em-dash`).toBe(false);
      expect(content.includes('\u2013'), `${file} contains en-dash`).toBe(false);
    }
  });

  it('contains zero Indian mobile phone numbers in src/data files', () => {
    const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.ts'));
    for (const file of files) {
      const content = fs.readFileSync(path.join(DATA_DIR, file), 'utf8');
      expect(PHONE_PATTERN.test(content), `${file} matched phone pattern`).toBe(false);
    }
  });
});
