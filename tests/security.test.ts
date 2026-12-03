import { describe, expect, it } from 'vitest';
import {
  escapeCsvCell,
  sanitizeDisplayName,
  signToken,
  verifyPasscodeConstantTime,
  verifySignedToken,
} from '../server/security.js';

describe('Security Utilities', () => {
  it('signs and verifies HMAC tokens and rejects tampered tokens', () => {
    const token = signToken({ sub: 'user-1', role: 'participant', sessionCode: 'OPZ-2026' }, 300);
    const verified = verifySignedToken(token);
    expect(verified?.sub).toBe('user-1');

    const tampered = `${token.slice(0, -2)}AA`;
    expect(verifySignedToken(tampered)).toBeNull();
  });

  it('verifies passcodes in constant time', () => {
    expect(verifyPasscodeConstantTime('secret-123', 'secret-123')).toBe(true);
    expect(verifyPasscodeConstantTime('secret-124', 'secret-123')).toBe(false);
    expect(verifyPasscodeConstantTime('', 'secret-123')).toBe(false);
  });

  it('neutralizes CSV spreadsheet formula injection and sanitizes names', () => {
    expect(escapeCsvCell('=1+1')).toBe("'=1+1");
    expect(escapeCsvCell('+cmd|calc')).toBe("'+cmd|calc");
    expect(escapeCsvCell('Hello, World')).toBe('"Hello, World"');
    expect(sanitizeDisplayName('  <script>Sara\u0000  ')).toBe('scriptSara');
  });
});
