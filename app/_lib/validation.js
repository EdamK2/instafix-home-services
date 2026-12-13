import { parse, format, isValid, isBefore } from 'date-fns';
import { ActionError } from './errors';
import { TIME_SLOTS, BOOKING_DATE_FORMAT_DATE_FNS } from './slots';

const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9+()\-.\s]{6,20}$/;

export function requireString(value, label, { min = 1, max = 200 } = {}) {
  if (typeof value !== 'string') throw new ActionError(`${label} is required.`);
  const trimmed = value.trim();
  if (trimmed.length < min) throw new ActionError(`${label} is required.`);
  if (trimmed.length > max) throw new ActionError(`${label} must be at most ${max} characters.`);
  return trimmed;
}

export function optionalString(value, label, { max = 1000 } = {}) {
  if (value === undefined || value === null || value === '') return '';
  return requireString(value, label, { min: 0, max });
}

export function requireId(value, label = 'Id') {
  if (typeof value !== 'string' || !ID_RE.test(value)) {
    throw new ActionError(`${label} is invalid.`);
  }
  return value;
}

export function requireEmail(value, label = 'Email') {
  const email = requireString(value, label, { max: 254 });
  if (!EMAIL_RE.test(email)) throw new ActionError(`${label} is invalid.`);
  return email;
}

export function requirePhone(value, label = 'Phone number') {
  const phone = requireString(value, label, { max: 20 });
  if (!PHONE_RE.test(phone)) throw new ActionError(`${label} is invalid.`);
  return phone;
}

export function requireRating(value) {
  const rating = Number(value);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new ActionError('Rating must be a whole number between 1 and 5.');
  }
  return rating;
}

export function requireBookingDate(value) {
  if (typeof value !== 'string') throw new ActionError('Booking date is invalid.');
  const parsed = parse(value, BOOKING_DATE_FORMAT_DATE_FNS, new Date(0));
  // Re-formatting must give back the same text, which rejects loose input such as "5-Dec-2026".
  if (!isValid(parsed) || format(parsed, BOOKING_DATE_FORMAT_DATE_FNS) !== value) {
    throw new ActionError('Booking date is invalid.');
  }
  // One day of slack so users west of UTC are not rejected near midnight.
  const now = new Date();
  const earliest = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 1)
  );
  if (isBefore(parsed, earliest)) {
    throw new ActionError('Booking date cannot be in the past.');
  }
  return value;
}

export function requireTimeSlot(value) {
  if (typeof value !== 'string' || !TIME_SLOTS.includes(value)) {
    throw new ActionError('Selected time slot is invalid.');
  }
  return value;
}

export function optionalRatingFilter(value) {
  if (value === undefined || value === null || value === '') return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || n > 5) return null;
  return n > 0 ? n : null;
}
