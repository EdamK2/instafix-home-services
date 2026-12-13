/**
 * Client-facing data layer.
 *
 * Components import from here exactly as before, but nothing in this file talks to
 * Hygraph directly any more: every function is a Server Action (see
 * app/_actions/hygraph.js), so the endpoint, token and all queries stay on the server.
 */
import {
  getCategory,
  getTopBusinessesByCategory,
  getBusinessByCategory,
  getBusinessById,
  getFeedbackCount,
  getBookedSlots,
  getFilteredBusinesses,
  getUserBookingHistory,
  getMyReviewsCount,
  syncUser,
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

const GlobalApi = {
  getCategory,
  getTopBusinessesByCategory,
  getBusinessByCategory,
  getBusinessById,
  getFeedbackCount,
  getBookedSlots,
  getFilteredBusinesses,
  getUserBookingHistory,
  getMyReviewsCount,
  syncUser,
  createNewBooking,
  createNewFeedback,
  createBusinessList,
};

export default GlobalApi;
