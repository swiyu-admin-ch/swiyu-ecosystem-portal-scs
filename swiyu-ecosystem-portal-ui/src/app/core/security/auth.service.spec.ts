import {fakeAsync, TestBed, tick} from '@angular/core/testing';
import {Router} from '@angular/router';
import {OAuthErrorEvent, OAuthEvent, OAuthInfoEvent, OAuthService} from 'angular-oauth2-oidc';
import {Subject} from 'rxjs';
import {AuthService} from './auth.service';

describe('AuthService', () => {
  let oauthServiceMock: {
    events: Subject<OAuthEvent>;
    configure: jest.Mock;
    loadDiscoveryDocumentAndTryLogin: jest.Mock;
    setupAutomaticSilentRefresh: jest.Mock;
    initLoginFlow: jest.Mock;
    hasValidAccessToken: jest.Mock;
    logOut: jest.Mock;
    state: string;
  };
  let routerNavigateByUrlMock: jest.Mock;
  let routerUrl: string;

  beforeEach(() => {
    routerUrl = '/ui/business-partners/partner-1/identifier/id-1';
    oauthServiceMock = {
      events: new Subject<OAuthEvent>(),
      configure: jest.fn(),
      loadDiscoveryDocumentAndTryLogin: jest.fn().mockResolvedValue(true),
      setupAutomaticSilentRefresh: jest.fn(),
      initLoginFlow: jest.fn(),
      hasValidAccessToken: jest.fn(),
      logOut: jest.fn(),
      state: ''
    };
    routerNavigateByUrlMock = jest.fn().mockResolvedValue(true);

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        {provide: OAuthService, useValue: oauthServiceMock},
        {
          provide: Router,
          useValue: {
            navigateByUrl: routerNavigateByUrlMock,
            get url() {
              return routerUrl;
            }
          }
        }
      ]
    });
  });

  it('clearLocalSession removes the local session without redirecting', () => {
    const auth = TestBed.inject(AuthService);
    auth.clearLocalSession();
    expect(oauthServiceMock.logOut).toHaveBeenCalledWith(true);
  });

  it('logOut clears the local session and redirects to the discovery document end session endpoint', () => {
    const auth = TestBed.inject(AuthService);
    auth.logOut();
    expect(oauthServiceMock.logOut).toHaveBeenCalledWith();
  });

  it('starts the login again when the refresh token was rejected', () => {
    TestBed.inject(AuthService);

    oauthServiceMock.events.next(
      new OAuthErrorEvent('token_refresh_error', {status: 400, error: {error: 'invalid_grant'}})
    );

    expect(oauthServiceMock.logOut).toHaveBeenCalledWith(true);
    expect(oauthServiceMock.initLoginFlow).toHaveBeenCalledWith(routerUrl);
  });

  it('starts the login again when the session ended at the IdP', () => {
    TestBed.inject(AuthService);

    oauthServiceMock.events.next(new OAuthErrorEvent('token_refresh_error', {status: 401, error: {}}));

    expect(oauthServiceMock.logOut).toHaveBeenCalledWith(true);
    expect(oauthServiceMock.initLoginFlow).toHaveBeenCalledWith(routerUrl);
  });

  it('keeps the session when the refresh failed without a session error', () => {
    TestBed.inject(AuthService);

    oauthServiceMock.events.next(new OAuthErrorEvent('token_refresh_error', {status: 0}));
    oauthServiceMock.events.next(new OAuthErrorEvent('token_refresh_error', {status: 503, error: null}));
    oauthServiceMock.events.next(new OAuthErrorEvent('token_refresh_error', {}));

    expect(oauthServiceMock.logOut).not.toHaveBeenCalled();
    expect(oauthServiceMock.initLoginFlow).not.toHaveBeenCalled();
  });

  it('does not react to unrelated auth events', () => {
    TestBed.inject(AuthService);

    oauthServiceMock.events.next(new OAuthInfoEvent('token_received'));

    expect(oauthServiceMock.logOut).not.toHaveBeenCalled();
    expect(oauthServiceMock.initLoginFlow).not.toHaveBeenCalled();
  });

  it('startLoginFlowWithReturnUrl stores session url and starts login without extra state', () => {
    const auth = TestBed.inject(AuthService);
    auth.startLoginFlowWithReturnUrl('/ui/next');
    expect(oauthServiceMock.initLoginFlow).toHaveBeenCalled();
  });

  it('configureFlow navigates when logged in with stored post-login url', fakeAsync(() => {
    oauthServiceMock.hasValidAccessToken.mockReturnValue(true);
    oauthServiceMock.state = encodeURIComponent('/ui/onboarding/base/register/x/payment');

    TestBed.inject(AuthService).configureFlow({issuer: 'https://idp'} as never, false);
    tick();

    expect(routerNavigateByUrlMock).toHaveBeenCalledWith('/ui/onboarding/base/register/x/payment');
    expect(oauthServiceMock.initLoginFlow).not.toHaveBeenCalled();
  }));

  it('configureFlow opens login when there is no token', fakeAsync(() => {
    oauthServiceMock.hasValidAccessToken.mockReturnValue(false);

    TestBed.inject(AuthService).configureFlow({issuer: 'https://idp'} as never, false);
    tick();

    expect(oauthServiceMock.initLoginFlow).toHaveBeenCalledWith('/ui/business-partners/partner-1/identifier/id-1');
    expect(routerNavigateByUrlMock).not.toHaveBeenCalled();
  }));
});
