import {TestBed} from '@angular/core/testing';
import {provideTranslateService} from '@ngx-translate/core';
import {AppConfigService} from '../../../../../core/appconfig/app-config.service';
import {PartnerRegistrationWizardService} from '../../wizard/partner-registration-wizard.service';
import {PartnerRegistrationHandoverStepComponent} from './partner-registration-handover-step.component';

describe('PartnerRegistrationHandoverStepComponent', () => {
  const registriesContactEmail = 'registries@example.ch';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PartnerRegistrationHandoverStepComponent],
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
        {
          provide: PartnerRegistrationWizardService,
          useValue: {
            partner: () => ({id: 'partner-1'}),
            identifierEntryId: () => null
          }
        }
      ]
    }).compileComponents();
  });

  it('builds the handover mailto link with the registries contact email as recipient', () => {
    const component = TestBed.createComponent(PartnerRegistrationHandoverStepComponent).componentInstance;

    expect(component.mailtoLink().startsWith(`mailto:${registriesContactEmail}?subject=`)).toBe(true);
  });
});
