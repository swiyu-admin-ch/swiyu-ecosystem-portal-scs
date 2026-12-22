import {TestBed} from '@angular/core/testing';
import {of} from 'rxjs';
import {AppConfig, AppConfigApi, PamsEnvironment} from '../../api/generated';
import {AppConfigService} from './app-config.service';

describe('AppConfigService', () => {
  let config: AppConfig;

  beforeEach(() => {
    config = appConfig();
    TestBed.configureTestingModule({
      providers: [AppConfigService, {provide: AppConfigApi, useValue: {getConfiguration: () => of(config)}}]
    });
  });

  it('exposes the mock widget flag from the eportal config', async () => {
    const service = TestBed.inject(AppConfigService);
    await service.loadAppConfig();
    expect(service.mockWidget).toBe(true);
  });

  it('defaults the mock widget flag to false without a config', () => {
    expect(TestBed.inject(AppConfigService).mockWidget).toBe(false);
  });

  it('reports the widget unavailable in DEV without the mock', async () => {
    config = appConfig({mockWidget: false, pamsEnvironment: PamsEnvironment.Dev});
    const service = TestBed.inject(AppConfigService);
    await service.loadAppConfig();
    expect(service.pamsWidgetAvailable).toBe(false);
  });

  it('reports the widget available on localhost with the mock', async () => {
    const service = TestBed.inject(AppConfigService);
    await service.loadAppConfig();
    expect(service.pamsWidgetAvailable).toBe(true);
  });

  it('uses the current origin as widget root URL when the mock is enabled', async () => {
    const service = TestBed.inject(AppConfigService);
    await service.loadAppConfig();
    expect(service.pamsWidgetRootUrl).toBe(`${globalThis.location.origin}/`);
  });

  it('uses the local PAMS proxy as widget root URL on localhost without the mock', async () => {
    config = appConfig({mockWidget: false});
    const service = TestBed.inject(AppConfigService);
    await service.loadAppConfig();
    expect(service.pamsWidgetRootUrl).toBe('http://localhost:8207/');
  });

  it('exposes the registries contact email from the eportal config', async () => {
    const service = TestBed.inject(AppConfigService);
    await service.loadAppConfig();
    expect(service.registriesContactEmail).toBe('registries@example.ch');
  });

  it('falls back to the default registries contact email without a config', () => {
    expect(TestBed.inject(AppConfigService).registriesContactEmail).toBe('registries@swiyu.admin.ch');
  });
});

function appConfig(overrides: {mockWidget?: boolean; pamsEnvironment?: PamsEnvironment} = {}): AppConfig {
  return {
    banner: 'Local',
    portalUrl: 'https://eportal.example.ch',
    productLabel: '',
    trustApiUrl: 'https://trust.example.ch',
    identifierRegistryApiUrl: 'https://identifier.example.ch',
    statusRegistryApiUrl: 'https://status.example.ch',
    apiGatewayAuthUrl: 'https://gateway.example.ch',
    identifierRegistryUrl: 'https://identifier-registry.example.ch',
    productLabelColor: '#005b5b',
    eportalUrl: 'https://eportal.example.ch',
    tokenRefreshEnabled: false,
    maxBusinessPartnerPerCustomer: 50,
    authConfig: {
      issuer: 'https://idp.example.ch',
      clientId: 'client',
      scope: 'openid profile',
      responseType: 'code',
      requireHttps: false
    },
    eportalConfig: {
      pamsAppId: '301346',
      infoContactEmail: 'ecosystem@example.ch',
      registriesContactEmail: 'registries@example.ch',
      pamsEnvironment: overrides.pamsEnvironment ?? PamsEnvironment.Ref,
      mockWidget: overrides.mockWidget ?? true
    },
    featureToggles: {EIDARTFE_1822_PROTECTED_VERIFICATION: false},
    environments: {primaryBaseUrl: 'localhost:4501', integrationBaseUrl: ''},
    functionalityConfig: {
      automaticApprovalEnabled: true,
      paymentEnabled: true,
      allowPartnerBaseOnboardingBusinessEnabled: true,
      allowPartnerBaseOnboardingIndividualEnabled: true,
      allowPartnerBaseOnboardingGovernmentalEnabled: true,
      primaryEnvironmentEnabled: true
    }
  };
}
