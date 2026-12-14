import {PamsEnvironment} from '../../api/generated';
import {isPamsUnavailable, resolvePamsWidgetRootUrl} from './pams-widget.util';

describe('isPamsUnavailable', () => {
  it('returns false everywhere when the backend mock is enabled', () => {
    expect(isPamsUnavailable(PamsEnvironment.Ref, true)).toBe(false);
    expect(isPamsUnavailable(PamsEnvironment.Dev, true)).toBe(false);
    expect(isPamsUnavailable(undefined, true)).toBe(false);
  });

  it('returns true for the DEV PAMS environment without the mock', () => {
    expect(isPamsUnavailable(PamsEnvironment.Dev, false)).toBe(true);
  });

  it.each([PamsEnvironment.Test, PamsEnvironment.Ref, PamsEnvironment.Abn, PamsEnvironment.Prod])(
    'returns false for PAMS environment %s without the mock',
    environment => {
      expect(isPamsUnavailable(environment, false)).toBe(false);
    }
  );

  it('returns true without a PAMS environment and without the mock', () => {
    expect(isPamsUnavailable(undefined, false)).toBe(true);
    expect(isPamsUnavailable('', false)).toBe(true);
  });
});

describe('resolvePamsWidgetRootUrl', () => {
  it('uses the frontend origin for the backend mock', () => {
    expect(resolvePamsWidgetRootUrl('portal.example.ch', 'https://portal.example.ch', true)).toBe(
      'https://portal.example.ch/'
    );
  });

  it('uses the local PAMS proxy on localhost without the mock', () => {
    expect(resolvePamsWidgetRootUrl('localhost', 'http://localhost:4501', false)).toBe('http://localhost:8207/');
    expect(resolvePamsWidgetRootUrl('127.0.0.1', 'http://127.0.0.1:4501', false)).toBe('http://localhost:8207/');
  });

  it('uses the environment default elsewhere', () => {
    expect(
      resolvePamsWidgetRootUrl('portal.example.admin.ch', 'https://portal.example.admin.ch', false)
    ).toBeUndefined();
  });
});
