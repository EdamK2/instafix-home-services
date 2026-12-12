'use server';

/**
 * Server Actions: the only place the app talks to Hygraph.
 *
 * - They run on the server, so the Hygraph endpoint/token never reach the browser.
 * - Anything that writes data or reads a user's private data derives the user from
 *   the Clerk session (see requireUser) instead of trusting client arguments.
 * - All inputs are validated, and every GraphQL value travels as a variable.
 *
 * Mutations resolve to `{ ok: true, ... }` or `{ ok: false, error }`.
 * Reads resolve to the same shape the UI used before, with safe empty fallbacks.
 */

import { hygraphRequest, logError } from '@/app/_lib/hygraph';
import { requireUser } from '@/app/_lib/auth';
import { ActionError } from '@/app/_lib/errors';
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
} from '@/app/_lib/validation';
import * as Q from '@/app/_lib/queries';

/* ------------------------------ helpers ------------------------------ */

async function safeRead(scope, fallback, fn) {
  try {
    return await fn();
  } catch (error) {
    if (!(error instanceof ActionError)) logError(scope, error);
    return fallback;
  }
}

async function safeMutation(scope, fn) {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof ActionError) return { ok: false, error: error.message };
    logError(scope, error);
    return { ok: false, error: 'Something went wrong. Please try again.' };
  }
}

async function findClientId(email) {
  const data = await hygraphRequest(Q.CLIENT_BY_EMAIL, { email });
  return data.clients?.[0]?.id ?? null;
}

async function ensureClient(user) {
  const existingId = await findClientId(user.email);
  if (existingId) return { id: existingId, created: false };

  const data = await hygraphRequest(Q.CREATE_CLIENT, {
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    fullName: `${user.firstName} ${user.lastName}`,
  });
  const id = data.createClient.id;
  await hygraphRequest(Q.PUBLISH_CLIENT, { id });
  return { id, created: true };
}

/* ------------------------------ public reads ------------------------------ */

export async function getCategory() {
  return safeRead('getCategory', { categories: [] }, () =>
    hygraphRequest(Q.CATEGORIES)
  );
}

export async function TopBusinessInCategory(categoryList) {
  return safeRead('TopBusinessInCategory', { businessLists: [] }, async () => {
    if (!Array.isArray(categoryList)) return { businessLists: [] };
    const names = categoryList
      .slice(0, 30)
      .map((c) => c?.name)
      .filter((name) => typeof name === 'string' && name.length > 0 && name.length <= 100);

    const results = await Promise.all(
      names.map((name) => hygraphRequest(Q.TOP_BUSINESS_IN_CATEGORY, { name }))
    );
    // Categories without a rated business are skipped instead of crashing the UI.
    const businessLists = results.map((r) => r.businessLists?.[0]).filter(Boolean);
    return { businessLists };
  });
}

export async function getBusinessByCategory(category) {
  return safeRead('getBusinessByCategory', { businessLists: [] }, async () => {
    const name = requireString(category, 'Category', { max: 100 });
    return hygraphRequest(Q.BUSINESSES_BY_CATEGORY, { category: name });
  });
}

export async function getBusinessById(id) {
  return safeRead('getBusinessById', { businessList: null }, async () => {
    return hygraphRequest(Q.BUSINESS_BY_ID, { id: requireId(id, 'Business id') });
  });
}

export async function getFeedbackCount(businessId) {
  return safeRead('getFeedbackCount', 0, async () => {
    const data = await hygraphRequest(Q.FEEDBACK_IDS_FOR_BUSINESS, {
      businessId: requireId(businessId, 'Business id'),
    });
    return data.feedbacks.length;
  });
}

export async function BusinessBookedSlot(businessId, date) {
  return safeRead('BusinessBookedSlot', { bookings: [] }, async () => {
    return hygraphRequest(Q.BOOKED_SLOTS, {
      businessId: requireId(businessId, 'Business id'),
      date: requireString(date, 'Date', { max: 20 }),
    });
  });
}

export async function getFilteredBusinesses(category, city, rating) {
  return safeRead('getFilteredBusinesses', { businessLists: [] }, async () => {
    const categoryName =
      typeof category === 'string' && category && category.toLowerCase() !== 'all'
        ? requireString(category, 'Category', { max: 100 })
        : null;
    const cityName =
      typeof city === 'string' && city.trim()
        ? requireString(city, 'City', { max: 100 })
        : null;

    const { query, variables } = Q.buildFilteredBusinessesQuery({
      category: categoryName,
      city: cityName,
      rating: optionalRatingFilter(rating),
    });
    return hygraphRequest(query, variables);
  });
}

/* ------------------------------ signed-in user reads ------------------------------ */

export async function GetUserBookingHistory() {
  return safeRead('GetUserBookingHistory', { bookings: [] }, async () => {
    const user = await requireUser();
    return hygraphRequest(Q.BOOKING_HISTORY, { userEmail: user.email });
  });
}

export async function getMyReviewsCount() {
  return safeRead('getMyReviewsCount', 0, async () => {
    const user = await requireUser();
    const clientId = await findClientId(user.email);
    if (!clientId) return 0;
    const data = await hygraphRequest(Q.FEEDBACK_COUNT_FOR_CLIENT, { clientId });
    return data.feedbacks.length;
  });
}

/* ------------------------------ mutations ------------------------------ */

/** Makes sure the signed-in Clerk user has a matching Hygraph `Client` record. */
export async function CreateOrUpdateUser() {
  return safeMutation('CreateOrUpdateUser', async () => {
    const user = await requireUser();
    const { created } = await ensureClient(user);
    return { ok: true, created };
  });
}

export async function createNewBooking(businessId, date, time) {
  return safeMutation('createNewBooking', async () => {
    const user = await requireUser();
    const id = requireId(businessId, 'Business id');
    const bookingDate = requireBookingDate(date);
    const bookingTime = requireTimeSlot(time);

    // Server-side availability check (the UI check alone can be bypassed).
    const taken = await hygraphRequest(Q.BOOKED_SLOTS, {
      businessId: id,
      date: bookingDate,
    });
    if (taken.bookings.some((b) => b.time === bookingTime)) {
      return { ok: false, error: 'This time slot has just been booked. Please pick another.' };
    }

    const created = await hygraphRequest(Q.CREATE_BOOKING, {
      businessId: id,
      date: bookingDate,
      time: bookingTime,
      userEmail: user.email,
      userName: user.fullName,
    });
    // Publish only this booking (not every draft in the project).
    await hygraphRequest(Q.PUBLISH_BOOKING, { id: created.createBooking.id });

    return { ok: true, id: created.createBooking.id };
  });
}

export async function createNewFeedback(businessId, rating, comment) {
  return safeMutation('createNewFeedback', async () => {
    const user = await requireUser();
    const id = requireId(businessId, 'Business id');
    const stars = requireRating(rating);
    const text = optionalString(comment, 'Comment', { max: 1000 });

    const { id: clientId } = await ensureClient(user);

    const existing = await hygraphRequest(Q.FEEDBACK_RATINGS_FOR_BUSINESS, {
      businessId: id,
    });
    if (!existing.businessList) throw new ActionError('Business not found.');

    const ratings = [...existing.businessList.feedback.map((f) => f.pRating), stars];
    const average = ratings.reduce((a, b) => a + b, 0) / ratings.length;

    const created = await hygraphRequest(Q.CREATE_FEEDBACK_AND_UPDATE_RATING, {
      rating: stars,
      comment: text,
      businessId: id,
      clientId,
      newAvgRating: parseFloat(average.toFixed(1)),
    });
    await hygraphRequest(Q.PUBLISH_FEEDBACK, { id: created.createFeedback.id });

    return { ok: true, id: created.createFeedback.id };
  });
}

export async function createBusinessList(businessData) {
  return safeMutation('createBusinessList', async () => {
    await requireUser();
    if (!businessData || typeof businessData !== 'object') {
      throw new ActionError('Invalid form data.');
    }

    const input = {
      name: requireString(businessData.name, 'Business name', { max: 100 }),
      contactPerson: requireString(businessData.contactPerson, 'Contact person', { max: 100 }),
      city: requireString(businessData.city, 'City', { max: 100 }),
      phoneNumber: requirePhone(businessData.phoneNumber),
      address: requireString(businessData.address, 'Address', { max: 200 }),
      about: optionalString(businessData.about, 'About', { max: 2000 }),
      email: requireEmail(businessData.email),
    };
    const categoryName = requireString(businessData.category, 'Category', { max: 100 });

    const categories = await hygraphRequest(Q.CATEGORY_ID_BY_NAME, { name: categoryName });
    const categoryId = categories.categories?.[0]?.id;
    if (!categoryId) throw new ActionError('Unknown category.');

    const created = await hygraphRequest(Q.CREATE_BUSINESS_LIST, { ...input, categoryId });
    await hygraphRequest(Q.PUBLISH_BUSINESS_LIST, { id: created.createBusinessList.id });

    return { ok: true, id: created.createBusinessList.id, name: created.createBusinessList.name };
  });
}
