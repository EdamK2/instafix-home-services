/**
 * Client-facing data layer.
 *
 * Components import from here exactly as before, but nothing in this file talks to
 * Hygraph directly any more: every function is a Server Action (see
 * app/_actions/hygraph.js), so the endpoint, token and all queries stay on the server.
 */
import {
  getCategory,
  TopBusinessInCategory,
  getBusinessByCategory,
  getBusinessById,
  getFeedbackCount,
  BusinessBookedSlot,
  getFilteredBusinesses,
  GetUserBookingHistory,
  getMyReviewsCount,
  CreateOrUpdateUser,
  createNewBooking,
  createNewFeedback,
  createBusinessList,
} from '@/app/_actions/hygraph';

export {
  getFeedbackCount,
  createBusinessList,
  createNewFeedback,
  createNewBooking,
  getMyReviewsCount,
};

export default {
  getCategory,
  TopBusinessInCategory,
  getBusinessByCategory,
  getBusinessById,
  getFeedbackCount,
  BusinessBookedSlot,
  getFilteredBusinesses,
  GetUserBookingHistory,
  getMyReviewsCount,
  CreateOrUpdateUser,
  createNewBooking,
  createNewFeedback,
  createBusinessList,
};
