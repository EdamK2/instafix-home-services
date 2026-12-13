import { describe, it, expect } from 'vitest';
import { format } from 'date-fns';
import {
  requireString,
  optionalString,
  requireId,
  requireEmail,
  requirePhone,
  requireRating,
  requireBookingDate,
  requireTimeSlot,
  optionalRatingFilter,
} from '../app/_lib/validation';
import { TIME_SLOTS, BOOKING_DATE_FORMAT_DATE_FNS } from '../app/_lib/slots';

const daysFromNow = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return format(d, BOOKING_DATE_FORMAT_DATE_FNS);
};

describe('requireString', () => {
  it('trims and returns valid text', () => {
    expect(requireString('  hello ', 'Name')).toBe('hello');
  });
  it('rejects non-strings and empty text', () => {
    expect(() => requireString(42, 'Name')).toThrow('Name is required.');
    expect(() => requireString('   ', 'Name')).toThrow('Name is required.');
  });
  it('enforces the maximum length', () => {
    expect(() => requireString('abcdef', 'Name', { max: 5 })).toThrow('at most 5');
  });
});

describe('optionalString', () => {
  it('returns an empty string when missing', () => {
    expect(optionalString(undefined, 'About')).toBe('');
    expect(optionalString(null, 'About')).toBe('');
    expect(optionalString('', 'About')).toBe('');
  });
  it('validates length when provided', () => {
    expect(optionalString('ok', 'About')).toBe('ok');
    expect(() => optionalString('x'.repeat(11), 'About', { max: 10 })).toThrow();
  });
});

describe('requireId', () => {
  it('accepts safe identifiers', () => {
    expect(requireId('cm1abc_DEF-123')).toBe('cm1abc_DEF-123');
  });
  it('rejects injection-style input', () => {
    expect(() => requireId('abc" } mutation {')).toThrow('invalid');
    expect(() => requireId('')).toThrow('invalid');
    expect(() => requireId(123)).toThrow('invalid');
  });
});

describe('requireEmail', () => {
  it('accepts a normal address', () => {
    expect(requireEmail('a@b.co')).toBe('a@b.co');
  });
  it('rejects malformed addresses', () => {
    expect(() => requireEmail('not-an-email')).toThrow('invalid');
    expect(() => requireEmail('a@b')).toThrow('invalid');
  });
});

describe('requirePhone', () => {
  it('accepts common formats', () => {
    expect(requirePhone('+216 20 123 456')).toBe('+216 20 123 456');
    expect(requirePhone('(555) 123-4567')).toBe('(555) 123-4567');
  });
  it('rejects letters and too-short numbers', () => {
    expect(() => requirePhone('abc12345')).toThrow('invalid');
    expect(() => requirePhone('123')).toThrow('invalid');
  });
});

describe('requireRating', () => {
  it('accepts whole numbers 1-5, including numeric strings', () => {
    expect(requireRating(1)).toBe(1);
    expect(requireRating('5')).toBe(5);
  });
  it('rejects out-of-range and fractional values', () => {
    expect(() => requireRating(0)).toThrow();
    expect(() => requireRating(6)).toThrow();
    expect(() => requireRating(3.5)).toThrow();
    expect(() => requireRating('abc')).toThrow();
  });
});

describe('requireBookingDate', () => {
  it('accepts today and future dates', () => {
    const today = daysFromNow(0);
    const future = daysFromNow(10);
    expect(requireBookingDate(today)).toBe(today);
    expect(requireBookingDate(future)).toBe(future);
  });
  it('rejects past dates', () => {
    expect(() => requireBookingDate(daysFromNow(-5))).toThrow('past');
  });
  it('rejects malformed dates and non-strings', () => {
    expect(() => requireBookingDate('2030-01-01')).toThrow('invalid');
    expect(() => requireBookingDate('31-Feb-2030')).toThrow('invalid');
    expect(() => requireBookingDate('5-Dec-2030')).toThrow('invalid');
    expect(() => requireBookingDate(undefined)).toThrow('invalid');
  });
});

describe('requireTimeSlot', () => {
  it('accepts every slot the UI offers', () => {
    for (const slot of TIME_SLOTS) expect(requireTimeSlot(slot)).toBe(slot);
  });
  it('rejects unknown slots', () => {
    expect(() => requireTimeSlot('3:15 AM')).toThrow('invalid');
    expect(() => requireTimeSlot(undefined)).toThrow('invalid');
  });
});

describe('optionalRatingFilter', () => {
  it('returns null for empty or zero values', () => {
    expect(optionalRatingFilter(undefined)).toBeNull();
    expect(optionalRatingFilter('')).toBeNull();
    expect(optionalRatingFilter(0)).toBeNull();
  });
  it('returns the number for valid filters and null for invalid ones', () => {
    expect(optionalRatingFilter('4')).toBe(4);
    expect(optionalRatingFilter(9)).toBeNull();
    expect(optionalRatingFilter('abc')).toBeNull();
  });
});

describe('TIME_SLOTS', () => {
  it('has 18 unique half-hour slots', () => {
    expect(TIME_SLOTS).toHaveLength(18);
    expect(new Set(TIME_SLOTS).size).toBe(18);
  });
});
