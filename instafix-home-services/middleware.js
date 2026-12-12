import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

// Pages that require a signed-in user. Server Actions re-check the session
// themselves, so this is a UX/redirect layer, not the only line of defence.
const isProtectedRoute = createRouteMatcher([
  '/mybooking(.*)',
  '/profile(.*)',
  '/add-service(.*)',
  '/details(.*)',
]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and static files
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
