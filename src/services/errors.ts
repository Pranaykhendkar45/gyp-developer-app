const messages: Record<string, string> = {
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/invalid-credential': 'Incorrect email or password.',
  'auth/email-already-in-use': 'An account with this email already exists.',
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/too-many-requests': 'Too many attempts. Please try again later.',
  'auth/network-request-failed': 'No internet connection. Please try again.',
  'permission-denied': 'You do not have permission to do this.',
  unavailable: 'Could not reach the server. Check your internet.',
  timeout: 'The request timed out. Check your internet, then refresh to confirm.',
};

export function errorMessage(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  return messages[code] ?? 'Something went wrong. Please try again.';
}
