import {Injectable, computed, inject, signal} from '@angular/core';
import {ObEPamsEnvironment} from '@oblique/oblique';
import {AuthConfig} from 'angular-oauth2-oidc';
import {catchError, firstValueFrom, of} from 'rxjs';
import {
  AppConfig,
  AppConfigApi,
  EnvironmentsConfig,
  EportalConfig,
  FeatureToggles,
  PamsEnvironment
} from '../../api/generated';
import {isPamsUnavailable, resolvePamsWidgetRootUrl} from './pams-widget.util';

@Injectable({
  providedIn: 'root'
})
export class AppConfigService {
  private readonly appConfigApi = inject(AppConfigApi);

  private readonly appConfig = signal<AppConfig | undefined>(undefined);

  authConfig = computed((): AuthConfig => {
    const config = this.appConfig();
    return {
      requireHttps: config?.authConfig.requireHttps,
      responseType: config?.authConfig.responseType,
      clientId: config?.authConfig.clientId,
      scope: config?.authConfig.scope,
      issuer: config?.authConfig.issuer,
      redirectUri: `${window.location.origin}/ui`,
      silentRefreshRedirectUri: `${window.location.origin}/assets/auth/silent-refresh.html`,
      redirectUriAsPostLogoutRedirectUriFallback: true,
      preserveRequestedRoute: true,
      strictDiscoveryDocumentValidation: false
    };
  });

  pamsEnvironment = computed((): ObEPamsEnvironment | undefined => {
    const config = this.appConfig()?.eportalConfig;
    switch (config?.pamsEnvironment) {
      case PamsEnvironment.Dev:
        return ObEPamsEnvironment.DEV;
      case PamsEnvironment.Test:
        return ObEPamsEnvironment.TEST;
      case PamsEnvironment.Ref:
        return ObEPamsEnvironment.REF;
      case PamsEnvironment.Abn:
        return ObEPamsEnvironment.ABN;
      case PamsEnvironment.Prod:
        return ObEPamsEnvironment.PROD;
    }
    throw new Error(`Unsupported PAMS environment: ${config?.pamsEnvironment}. Could not initialize header widget`);
  });

  async loadAppConfig() {
    const config = await firstValueFrom(this.fetchAppConfig());
    this.appConfig.set(config);
  }

  get banner(): string | undefined {
    return this.appConfig()?.banner;
  }

  get eportalConfig(): EportalConfig | undefined {
    return this.appConfig()?.eportalConfig;
  }

  get registriesContactEmail(): string {
    return this.eportalConfig?.registriesContactEmail ?? 'registries@swiyu.admin.ch';
  }

  /**
   * Whether the backend mocks the PAMS service-navigation widget API (local/DEV only);
   * when enabled, the widget is served by the backend itself and logout is done by the frontend.
   */
  get mockWidget(): boolean {
    return this.eportalConfig?.mockWidget ?? false;
  }

  /**
   * Whether the service navigation can reach a PAMS widget API at all (see isPamsUnavailable).
   * When false, no widget must be configured: it would only produce error notifications.
   */
  get pamsWidgetAvailable(): boolean {
    return !isPamsUnavailable(this.eportalConfig?.pamsEnvironment, this.mockWidget);
  }

  /**
   * Root URL for the service navigation: the frontend itself for the backend mock, the local PAMS
   * proxy on localhost, undefined for the environment's default (real PAMS).
   */
  get pamsWidgetRootUrl(): string | undefined {
    return resolvePamsWidgetRootUrl(globalThis.location.hostname, globalThis.location.origin, this.mockWidget);
  }

  get portalUrl(): string | undefined {
    return this.appConfig()?.portalUrl;
  }

  get trustApiUrl(): string | undefined {
    return this.appConfig()?.trustApiUrl;
  }

  get identifierRegistryApiUrl(): string | undefined {
    return this.appConfig()?.identifierRegistryApiUrl;
  }

  get statusRegistryApiUrl(): string | undefined {
    return this.appConfig()?.statusRegistryApiUrl;
  }

  get apiGatewayAuthUrl(): string | undefined {
    return this.appConfig()?.apiGatewayAuthUrl;
  }

  get identifierRegistryUrl(): string | undefined {
    return this.appConfig()?.identifierRegistryUrl;
  }

  get maxBusinessPartnerPerCustomer(): number | undefined {
    return this.appConfig()?.maxBusinessPartnerPerCustomer;
  }

  get productLabel(): string | undefined {
    return this.appConfig()?.productLabel;
  }

  get productLabelColor(): string | undefined {
    return this.appConfig()?.productLabelColor;
  }

  get eportalUrl(): string | undefined {
    return this.appConfig()?.eportalUrl;
  }

  get tokenRefreshEnabled(): boolean {
    return this.appConfig()?.tokenRefreshEnabled ?? false;
  }

  get featureToggles(): FeatureToggles {
    return {
      EIDARTFE_1822_PROTECTED_VERIFICATION:
        this.appConfig()?.featureToggles.EIDARTFE_1822_PROTECTED_VERIFICATION || false
    };
  }

  get environments(): EnvironmentsConfig | undefined {
    return this.appConfig()?.environments;
  }

  get isFunctionalityAutomaticApprovalEnabled(): boolean {
    return this.appConfig()?.functionalityConfig.automaticApprovalEnabled ?? false;
  }

  get isFunctionalityPaymentEnabled(): boolean {
    return this.appConfig()?.functionalityConfig.paymentEnabled ?? false;
  }

  get isFunctionalityAllowPartnerBaseOnboardingBusinessEnabled(): boolean {
    return this.appConfig()?.functionalityConfig.allowPartnerBaseOnboardingBusinessEnabled ?? false;
  }

  get isFunctionalityAllowPartnerBaseOnboardingIndividualEnabled(): boolean {
    return this.appConfig()?.functionalityConfig.allowPartnerBaseOnboardingIndividualEnabled ?? false;
  }

  get isFunctionalityAllowPartnerBaseOnboardingGovernmentalEnabled(): boolean {
    return this.appConfig()?.functionalityConfig.allowPartnerBaseOnboardingGovernmentalEnabled ?? false;
  }

  get isFunctionalityPrimaryEnvironmentEnabled(): boolean {
    return this.appConfig()?.functionalityConfig.primaryEnvironmentEnabled ?? true;
  }

  private fetchAppConfig() {
    return this.appConfigApi.getConfiguration().pipe(
      catchError(error => {
        console.error(`failed to load app config`, error);
        return of(undefined);
      })
    );
  }
}
