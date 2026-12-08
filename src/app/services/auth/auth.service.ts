import { Injectable, signal } from '@angular/core';
import { z } from 'zod';
import {
  Permission,
  permissionEnum,
  Role,
  roleEnum,
} from '../../../db/schema/user';

type AuthUser = z.infer<typeof authUserSchema>;

const authUserSchema = z.object({
  id: z.string(),
  wcaApiId: z.number(),
  wcaId: z.string().nullable(),
  name: z.string(),
  roles: z.enum(roleEnum.enumValues).array(),
  effectivePermissions: z.enum(permissionEnum.enumValues).array(),
});

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly readyPromise;

  constructor() {
    this.readyPromise = this.getSession();
  }

  /**
   * Returns a promise that resolves when the authentication service is ready.
   */
  ready() {
    return this.readyPromise;
  }

  /**
   * Updates the authentication state by retrieving the current user's information.
   *
   * @returns A promise containing the current user's authentication details.
   */
  update() {
    return this.getSession();
  }

  readonly authenticated = signal(false);
  readonly userId = signal<string | undefined>(undefined);
  readonly wcaApiId = signal<number | undefined>(undefined);
  readonly wcaId = signal<string | null | undefined>(undefined);
  readonly name = signal<string | undefined>(undefined);
  readonly roles = signal(new Set<Role>());
  /**
   * Contains all of the user's permissions, meaning those explicitly given, as well as
   * those provided by the user's roles.
   *
   * The result is a `Set` containing all unique permissions granted to the user.
   */
  readonly effectivePermissions = signal(new Set<Permission>());

  private resetAuthState() {
    this.authenticated.set(false);
    this.userId.set(undefined);
    this.wcaApiId.set(undefined);
    this.wcaId.set(undefined);
    this.name.set(undefined);
    this.roles.set(new Set());
    this.effectivePermissions.set(new Set());
  }

  private setUser(user: AuthUser) {
    this.authenticated.set(true);
    this.userId.set(user.id);
    this.wcaApiId.set(user.wcaApiId);
    this.wcaId.set(user.wcaId);
    this.name.set(user.name);
    this.roles.set(new Set(user.roles));
    this.effectivePermissions.set(new Set(user.effectivePermissions));
  }

  /**
   * Redirects the user to the login page.
   * Method is both static and an object method to account for
   * both functional use and template use
   *
   * @param nextUri - (Optional) The URI to redirect to after login.
   */
  static login(nextUri?: string): Promise<void> {
    const queryParam =
      nextUri && nextUri !== '/'
        ? `?next_uri=${encodeURIComponent(nextUri)}`
        : '';
    window.location.href = `/auth/login${queryParam}`;
    return new Promise(() => {
      console.log('redirecting to login');
    });
  }
  /**
   * Redirects the user to the login page.
   * Method is both static and an object method to account for
   * both functional use and template use
   *
   * @param nextUri - (Optional) The URI to redirect to after login.
   */
  login(nextUri?: string): Promise<void> {
    return AuthService.login(nextUri);
  }

  /**
   * Logs the user out by resetting the authentication state and redirecting to the logout page.
   */
  logout() {
    this.resetAuthState();
    window.location.href = '/auth/logout';
    return new Promise(() => {
      console.log('redirecting to logout');
    });
  }

  /**
   * Retrieves information about the currently authenticated user.
   *
   * @returns A promise that resolves to a `Session` object
   * representing the current user, or `null` if not authenticated or on error.
   */
  private async getSession(): Promise<AuthUser | null> {
    try {
      const res = await fetch('/auth/session');
      const user = authUserSchema.nullable().parse(await res.json());
      if (!user) {
        this.resetAuthState();
        return null;
      }
      this.setUser(user);
      return user;
    } catch {
      this.resetAuthState();
      return null;
    }
  }
}
