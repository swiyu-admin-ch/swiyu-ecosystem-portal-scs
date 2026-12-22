import {signal} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {provideTranslateService} from '@ngx-translate/core';
import {TrustOnboardingApi} from '../../../../../api/generated';
import {AppConfigService} from '../../../../../core/appconfig/app-config.service';
import {TrustOnboardingWizardService} from '../../wizard/trust-onboarding-wizard.service';
import {OnboardingStepTechnicalVerificationComponent} from './onboarding-step-technical-verification.component';

describe('OnboardingStepTechnicalVerificationComponent', () => {
  const registriesContactEmail = 'registries@example.ch';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OnboardingStepTechnicalVerificationComponent],
      providers: [
        provideTranslateService(),
        {
          provide: AppConfigService,
          useValue: {
            get registriesContactEmail() {
              return registriesContactEmail;
            }
          }
        },
        {provide: TrustOnboardingApi, useValue: {}},
        {
          provide: TrustOnboardingWizardService,
          useValue: {
            submission: signal(undefined),
            fieldState: () => ({visible: false, editable: false})
          }
        }
      ]
    }).compileComponents();
  });

  it('builds the handover mailto link with the registries contact email as recipient', () => {
    const component = TestBed.createComponent(OnboardingStepTechnicalVerificationComponent).componentInstance;

    expect(component.mailtoLink().startsWith(`mailto:${registriesContactEmail}?subject=`)).toBe(true);
  });
});
