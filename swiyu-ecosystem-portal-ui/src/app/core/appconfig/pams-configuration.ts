export interface PamsWidgetConfigSource {
  pamsWidgetAvailable: boolean;
  pamsWidgetRootUrl: string | undefined;
  pamsEnvironment(): unknown;
}

/**
 * The PAMS configuration Oblique's service navigation needs, or null when no PAMS widget API is
 * reachable (the widget would only fail with an error notification and a disabled login button).
 */
export function pamsConfiguration(appConfigService: PamsWidgetConfigSource): {
  environment: unknown;
  rootUrl?: string;
} | null {
  if (!appConfigService.pamsWidgetAvailable) {
    return null;
  }
  const rootUrl = appConfigService.pamsWidgetRootUrl;
  return rootUrl
    ? {environment: appConfigService.pamsEnvironment(), rootUrl}
    : {environment: appConfigService.pamsEnvironment()};
}
