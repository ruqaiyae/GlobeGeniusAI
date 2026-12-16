/** Turns a Firebase sign-up or sign-in problem into a sentence for the page. */
export function describeAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? "";
  switch (code) {
    case "auth/email-already-in-use":
      return "There's already an account with this email. Please log in instead.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      // Firebase doesn't say which one is wrong, so strangers can't test emails.
      return "That email and password don't match. Please check them and try again.";
    case "auth/user-disabled":
      return "This account has been turned off. Please contact us for help.";
    case "auth/invalid-email":
      return "That email address doesn't look right. Please check it.";
    case "auth/weak-password":
    case "auth/password-does-not-meet-requirements":
      return "That password is too easy to guess. Please try a longer one.";
    case "auth/network-request-failed":
      return "You seem to be offline. Check your connection and try again.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a few minutes and try again.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "The Google window was closed before you finished. Please try again.";
    case "auth/popup-blocked":
      return "Your browser blocked the Google window. Please allow pop-ups for this site and try again.";
    case "auth/operation-not-allowed":
    case "auth/unauthorized-domain":
      return "This way of signing in isn't set up for this site yet.";
    default:
      return "Something went wrong. Please try again.";
  }
}
