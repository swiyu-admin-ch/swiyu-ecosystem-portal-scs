import {provideHttpClient} from '@angular/common/http';
import {provideHttpClientTesting} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {ActivatedRoute} from '@angular/router';
import {TranslateModule} from '@ngx-translate/core';
import {ObMasterLayoutHeaderService, WINDOW} from '@oblique/oblique';
import {DateTimeProvider, OAuthLogger, OAuthService, UrlHelperService} from 'angular-oauth2-oidc';
import {BehaviorSubject, of} from 'rxjs';
import {AppComponent} from './app.component';
import {AppConfigService} from './core/appconfig/app-config.service';
import {AuthService} from './core/security/auth.service';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [
        OAuthService,
        UrlHelperService,
        OAuthLogger,
        DateTimeProvider,
        provideHttpClient(),
        provideHttpClientTesting(),
        {provide: WINDOW, useValue: window},
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: () => null // mock param access
              }
            },
            params: of({}), // mock observable route params
            queryParams: of({})
          }
        } // if you're using these
      ]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });
});

describe('AppComponent logout handling', () => {
  let clearLocalSession: jest.Mock;
  let logOut: jest.Mock;
  let mockWidget: boolean;
  let hasLogoutUrl: boolean;
  let pamsWidgetAvailable: boolean;
  let windowStub: {location: {href: string; hostname: string; origin: string; reload: jest.Mock}};

  beforeEach(async () => {
    clearLocalSession = jest.fn();
    logOut = jest.fn();
    mockWidget = false;
    hasLogoutUrl = true;
    pamsWidgetAvailable = true;
    windowStub = {
      location: {href: '', hostname: 'portal.example.ch', origin: 'https://portal.example.ch', reload: jest.fn()}
    };
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [
        {
          provide: AuthService,
          useValue: {
            clearLocalSession,
            logOut,
            get hasLogoutUrl() {
              return hasLogoutUrl;
            },
            configureFlow: jest.fn(),
            isLoggedIn: false,
            loggedIn$: new BehaviorSubject(false)
          }
        },
        {
          provide: AppConfigService,
          useValue: {
            get mockWidget() {
              return mockWidget;
            },
            get pamsWidgetAvailable() {
              return pamsWidgetAvailable;
            },
            authConfig: () => ({issuer: 'https://idp'}),
            tokenRefreshEnabled: false,
            eportalConfig: {
              pamsAppId: '301346',
              infoContactEmail: 'ecosystem@example.ch',
              registriesContactEmail: 'registries@example.ch',
              pamsEnvironment: 'REF'
            }
          }
        },
        provideHttpClient(),
        provideHttpClientTesting(),
        {provide: WINDOW, useValue: windowStub},
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {paramMap: {get: () => null}},
            params: of({}),
            queryParams: of({})
          }
        }
      ]
    }).compileComponents();
  });

  it('clears the local session and navigates to the emitted logout url', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges(); // triggers ngOnInit and the logoutUrl$ subscription

    TestBed.inject(ObMasterLayoutHeaderService).emitLogoutUrl('https://pams.example.ch/logout?logout=true');

    expect(clearLocalSession).toHaveBeenCalled();
    expect(windowStub.location.href).toBe('https://pams.example.ch/logout?logout=true');
    expect(logOut).not.toHaveBeenCalled();
  });

  it('does not navigate to a javascript logout url', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    TestBed.inject(ObMasterLayoutHeaderService).emitLogoutUrl('javascript:alert(1)');

    expect(clearLocalSession).toHaveBeenCalled();
    // the sanitizer prefixes unsafe protocols, so the browser cannot execute the url
    expect(windowStub.location.href).toBe('unsafe:javascript:alert(1)');
  });

  it('clears the session without navigating when no logout url is emitted', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    TestBed.inject(ObMasterLayoutHeaderService).emitLogoutUrl('');

    expect(clearLocalSession).toHaveBeenCalled();
    expect(windowStub.location.href).toBe('');
  });

  it('performs the OIDC logout itself when the backend mocks the widget', () => {
    mockWidget = true;
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    TestBed.inject(ObMasterLayoutHeaderService).emitLogoutUrl('http://localhost:4501/ui');

    expect(logOut).toHaveBeenCalled();
    expect(clearLocalSession).not.toHaveBeenCalled();
    expect(windowStub.location.href).toBe('');
    expect(windowStub.location.reload).not.toHaveBeenCalled();
  });

  it('reloads the app when the discovery document has no end session endpoint', () => {
    mockWidget = true;
    hasLogoutUrl = false;
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    TestBed.inject(ObMasterLayoutHeaderService).emitLogoutUrl('http://localhost:4501/ui');

    expect(clearLocalSession).toHaveBeenCalled();
    expect(logOut).not.toHaveBeenCalled();
    expect(windowStub.location.reload).toHaveBeenCalled();
  });

  it('hides the authentication area when no PAMS widget is reachable', () => {
    pamsWidgetAvailable = false;
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    expect(TestBed.inject(ObMasterLayoutHeaderService).serviceNavigationConfiguration.displayAuthentication).toBe(
      false
    );
  });

  it('shows the authentication area when the PAMS widget is reachable', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    expect(TestBed.inject(ObMasterLayoutHeaderService).serviceNavigationConfiguration.displayAuthentication).toBe(true);
  });
});
