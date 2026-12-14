import {PamsEnvironment} from '../../api/generated';

/** The local PAMS proxy used for local development against a real PAMS (see README) */
export const LOCAL_PAMS_PROXY_URL = 'http://localhost:8207/';

export function isLocalHost(hostname: string | undefined): boolean {
  return hostname === 'localhost' || hostname === '127.0.0.1';
}

/**
 * Whether the service navigation can reach a PAMS widget API at all.
 * - the backend mock (app.frontend.eportal.mock-widget) makes the widget available everywhere
 * - DEV deployments have no widget API for the demo environment
 * - everywhere else a configured PAMS environment is required (on localhost that means the local
 *   PAMS proxy, see README)
 */
export function isPamsUnavailable(pamsEnvironment: string | undefined, mockWidget: boolean): boolean {
  if (mockWidget) {
    return false;
  }
  if (pamsEnvironment === PamsEnvironment.Dev) {
    return true;
  }
  return !pamsEnvironment;
}

/**
 * The widget root URL to use when the widget is available: the frontend's own origin for the backend
 * mock (same-origin, the widget requests use credentials), the local PAMS proxy on localhost and
 * nothing (the environment's default) everywhere else.
 */
export function resolvePamsWidgetRootUrl(
  hostname: string | undefined,
  origin: string,
  mockWidget: boolean
): string | undefined {
  if (mockWidget) {
    return `${origin}/`;
  }
  return isLocalHost(hostname) ? LOCAL_PAMS_PROXY_URL : undefined;
}
