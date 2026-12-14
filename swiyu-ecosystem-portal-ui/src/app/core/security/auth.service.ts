import {inject, Injectable} from '@angular/core';
import {Router} from '@angular/router';
import {UntilDestroy, untilDestroyed} from '@ngneat/until-destroy';
import {AuthConfig, OAuthErrorEvent, OAuthService} from 'angular-oauth2-oidc';
import {BehaviorSubject, from, Observable, tap} from 'rxjs';

@UntilDestroy()
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private static readonly REFRESH_ERROR_EVENTS = ['token_refresh_error', 'silent_refresh_error'];

  private readonly oauthService = inject(OAuthService);
  private readonly router = inject(Router);
  private readonly useDiscoveryDocument = true;
  public readonly loggedIn$ = new BehaviorSubject<boolean>(false);

  constructor() {
    this.oauthService.events.pipe(untilDestroyed(this)).subscribe(event => {
      if (event instanceof OAuthErrorEvent && AuthService.REFRESH_ERROR_EVENTS.includes(event.type)) {
        // only a session that is actually gone (refresh token rejected, session ended at the IdP) justifies
        // a new login; a transient failure (offline, 5xx) must not log the user out
        if (AuthService.isSessionEnded(event)) {
          this.recoverFromFailedRefresh();
        } else {
          console.warn(`Background token refresh failed without ending the session (${event.type})`);
        }
        return;
      }

      const loggedInOld = this.loggedIn$.getValue();
      const loggedIn = this.oauthService.hasValidAccessToken();
      if (loggedIn !== loggedInOld) {
        this.loggedIn$.next(loggedIn);
      }
    });
  }

  configureFlow(authConfig: AuthConfig, tokenRefreshEnabled: boolean) {
    return this.configureOidc(authConfig, tokenRefreshEnabled)
      .pipe(untilDestroyed(this))
      .subscribe(() => {
        if (!this.oauthService.hasValidAccessToken()) {
          this.startLoginFlowWithReturnUrl(this.router.url);
          return;
        }

        const targetUrl = this.oauthService.state;
        if (targetUrl) {
          void this.router.navigateByUrl(decodeURIComponent(targetUrl));
        }
      });
  }

  startLoginFlowWithReturnUrl(returnUrl: string): void {
    this.oauthService.initLoginFlow(returnUrl);
  }

  /**
   * Removes the local OIDC session (tokens and related state) without redirecting anywhere.
   * Used together with the service navigation logout redirect so the PAMS/Keycloak session
   * is terminated by Oblique's logout flow while the portal's local tokens are wiped as well.
   */
  clearLocalSession(): void {
    this.oauthService.logOut(true);
  }

  /**
   * Clears the local session and redirects to the end-session endpoint from the discovery document.
   * Used where no PAMS is involved (backend widget mock): the app's own IdP session is terminated.
   */
  logOut(): void {
    this.oauthService.logOut();
  }

  /**
   * Whether the discovery document provides an end-session endpoint: `logOut()` only redirects when
   * it does, otherwise the caller has to fall back to reloading the application.
   */
  get hasLogoutUrl(): boolean {
    return !!this.oauthService.logoutUrl;
  }

  private recoverFromFailedRefresh(): void {
    this.clearLocalSession();
    this.startLoginFlowWithReturnUrl(this.router.url);
  }

  private static isSessionEnded(event: OAuthErrorEvent): boolean {
    const reason: unknown = event.reason;
    if (typeof reason !== 'object' || reason === null) {
      return false;
    }
    const status = 'status' in reason ? reason.status : undefined;
    if (typeof status === 'number' && (status === 400 || status === 401)) {
      return true;
    }
    return 'error' in reason && isInvalidGrant(reason.error);
  }

  refreshToken(): Observable<object> {
    return from(this.oauthService.silentRefresh());
  }

  get isLoggedIn() {
    return this.oauthService.hasValidAccessToken();
  }

  private configureOidc(authConfig: AuthConfig | undefined, tokenRefreshEnabled: boolean): Observable<boolean> {
    if (!authConfig) {
      throw new Error(
        'Failed to configure authentication due to missing authConfig. Did the backend return a valid config?'
      );
    }
    this.oauthService.configure(authConfig);
    const configurationResult: Observable<boolean> = this.useDiscoveryDocument
      ? from(this.oauthService.loadDiscoveryDocumentAndTryLogin())
      : from(this.oauthService.tryLogin());

    return configurationResult.pipe(tap(() => this.setupAutomaticSilentRefreshIfConfigured(tokenRefreshEnabled)));
  }

  private setupAutomaticSilentRefreshIfConfigured(tokenRefreshEnabled: boolean): void {
    if (tokenRefreshEnabled) {
      this.oauthService.setupAutomaticSilentRefresh();
    }
  }
}

function isInvalidGrant(body: unknown): boolean {
  if (typeof body === 'string') {
    return body === 'invalid_grant';
  }
  if (typeof body === 'object' && body !== null && 'error' in body) {
    return body.error === 'invalid_grant';
  }
  return false;
}
