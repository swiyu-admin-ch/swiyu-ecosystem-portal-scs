import {pamsConfiguration, PamsWidgetConfigSource} from './pams-configuration';

describe('pamsConfiguration', () => {
  function source(available: boolean, rootUrl?: string): PamsWidgetConfigSource {
    return {
      pamsWidgetAvailable: available,
      pamsWidgetRootUrl: rootUrl,
      pamsEnvironment: () => 'REF'
    };
  }

  it('returns null when no PAMS widget API is reachable', () => {
    expect(pamsConfiguration(source(false))).toBeNull();
  });

  it('configures the widget with the resolved root URL', () => {
    expect(pamsConfiguration(source(true, 'https://portal.example.ch/'))).toEqual({
      environment: 'REF',
      rootUrl: 'https://portal.example.ch/'
    });
  });

  it('configures the widget with the environment default without a root URL', () => {
    expect(pamsConfiguration(source(true))).toEqual({environment: 'REF'});
  });
});
