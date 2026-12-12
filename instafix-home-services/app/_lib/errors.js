/** Errors whose message is safe to show to the end user. */
export class ActionError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ActionError';
  }
}

export class AuthError extends ActionError {
  constructor(message = 'Please sign in to continue.') {
    super(message);
    this.name = 'AuthError';
  }
}
