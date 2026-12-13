// Shared by the booking UI and the server-side validation so they never drift apart.
export const TIME_SLOTS = (() => {
  const slots = [];
  for (let i = 10; i <= 12; i++) {
    slots.push(`${i}:00 AM`, `${i}:30 AM`);
  }
  for (let i = 1; i <= 6; i++) {
    slots.push(`${i}:00 PM`, `${i}:30 PM`);
  }
  return slots;
})();

// Booking dates are stored as e.g. "05-Dec-2026".
export const BOOKING_DATE_FORMAT_DATE_FNS = 'dd-MMM-yyyy';
