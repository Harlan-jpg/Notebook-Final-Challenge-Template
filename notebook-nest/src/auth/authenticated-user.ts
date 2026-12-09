/** The user attached to a request by FirebaseAuthGuard. */
export interface AuthenticatedUser {
  uid: string;
  email?: string;
}
