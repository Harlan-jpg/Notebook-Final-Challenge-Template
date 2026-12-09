import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { FirebaseAdminService } from '../firebase/firebase-admin.service.js';
import type { AuthenticatedUser } from './authenticated-user.js';

/**
 * Reusable guard: put @UseGuards(FirebaseAuthGuard) on any controller or route.
 *
 * Reads "Authorization: Bearer <Firebase ID token>", verifies the token with
 * Firebase Admin and attaches { uid, email } to request.user. Missing, invalid
 * and expired tokens are rejected with 401 Unauthorized.
 */
@Injectable()
export class FirebaseAuthGuard implements CanActivate {
  private readonly logger = new Logger(FirebaseAuthGuard.name);

  constructor(private readonly firebase: FirebaseAdminService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthenticatedUser }>();

    const token = this.extractBearerToken(request);
    if (!token) {
      throw new UnauthorizedException('Missing Firebase ID token');
    }

    try {
      const decoded = await this.firebase.verifyIdToken(token);
      request.user = { uid: decoded.uid, email: decoded.email };
      return true;
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code === 'auth/id-token-expired') {
        throw new UnauthorizedException('Firebase ID token has expired');
      }
      if (code?.startsWith('auth/')) {
        throw new UnauthorizedException('Invalid Firebase ID token');
      }
      // Not a token problem (e.g. Firebase Admin not configured): log it, but
      // still refuse the request rather than letting it through.
      this.logger.error((error as Error).message);
      throw new UnauthorizedException('Could not verify Firebase ID token');
    }
  }

  private extractBearerToken(request: Request): string | undefined {
    const header = request.headers.authorization;
    if (!header) return undefined;
    const [scheme, token] = header.split(' ');
    return scheme === 'Bearer' && token ? token : undefined;
  }
}
