import 'server-only';
import { auth, currentUser } from '@clerk/nextjs/server';
import { AuthError } from './errors';

/**
 * Resolves the signed-in user from the Clerk session on the server.
 * Identity (email, name) must always come from here, never from client arguments.
 */
export async function requireUser() {
  const { userId } = await auth();
  if (!userId) throw new AuthError();

  const user = await currentUser();
  const email =
    user?.primaryEmailAddress?.emailAddress ??
    user?.emailAddresses?.[0]?.emailAddress;
  if (!user || !email) throw new AuthError('Your account has no email address.');

  const firstName = user.firstName || 'Anonymous';
  const lastName = user.lastName || 'User';

  return {
    userId,
    email,
    firstName,
    lastName,
    fullName: user.fullName || `${firstName} ${lastName}`,
  };
}
