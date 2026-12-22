import {provideHttpClient} from '@angular/common/http';
import {provideHttpClientTesting} from '@angular/common/http/testing';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {MatIconTestingModule} from '@angular/material/icon/testing';
import {Router} from '@angular/router';
import {provideTranslateCompiler, provideTranslateService, TranslateService} from '@ngx-translate/core';
import {WINDOW} from '@oblique/oblique';
import {provideOAuthClient} from 'angular-oauth2-oidc';
import {TranslateMessageFormatCompiler} from 'ngx-translate-messageformat-compiler';
import {AppRoutes} from '../../../../../app/app.routes';
import {ProcessStepComponent} from '../../../../../app/shared/process/process-step/process-step.component';
import {AppConfigService} from '../../../../core/appconfig/app-config.service';
import {ProcessComponent} from '../../../../shared/process/process.component';
import {PartnerRegistrationIntroductionComponent} from './partner-registration-introduction.component';

describe('PartnerRegistrationIntroductionComponent', () => {
  let fixture: ComponentFixture<PartnerRegistrationIntroductionComponent>;
  let component: PartnerRegistrationIntroductionComponent;
  let routerNavigateMock: jest.Mock;
  let paymentEnabled = false;
  const registriesContactEmail = 'registries@example.ch';

  beforeEach(async () => {
    routerNavigateMock = jest.fn();
    paymentEnabled = false;

    await TestBed.configureTestingModule({
      imports: [MatIconTestingModule, PartnerRegistrationIntroductionComponent, ProcessComponent, ProcessStepComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslateService(),
        provideTranslateCompiler(TranslateMessageFormatCompiler),
        provideOAuthClient(),
        {provide: WINDOW, useValue: window},
        {
          provide: Router,
          useValue: {
            navigate: routerNavigateMock
          }
        },
        {
          provide: AppConfigService,
          useValue: {
            get isFunctionalityPaymentEnabled() {
              return paymentEnabled;
            },
            get registriesContactEmail() {
              return registriesContactEmail;
            }
          }
        }
      ]
    }).compileComponents();
  });

  it('includes payment step when payment functionality is enabled', () => {
    paymentEnabled = true;
    fixture = TestBed.createComponent(PartnerRegistrationIntroductionComponent);
    component = fixture.componentInstance;

    const steps = component['registrationSteps'];
    expect(steps).toHaveLength(4);
    expect(steps.some(step => step.title === 'eportal_onboarding_start_cardTitle_paymentOptions')).toBe(true);
  });

  it('omits payment step when payment functionality is disabled', () => {
    paymentEnabled = false;
    fixture = TestBed.createComponent(PartnerRegistrationIntroductionComponent);
    component = fixture.componentInstance;

    const steps = component['registrationSteps'];
    expect(steps).toHaveLength(3);
    expect(steps.some(step => step.title === 'eportal_onboarding_start_cardTitle_paymentOptions')).toBe(false);
  });

  it('navigates to onboarding wizard when registration starts', () => {
    paymentEnabled = false;
    fixture = TestBed.createComponent(PartnerRegistrationIntroductionComponent);
    component = fixture.componentInstance;

    component.startRegistration();

    expect(routerNavigateMock).toHaveBeenCalledWith(AppRoutes.baseOnboardingWizard());
  });

  it('passes the registries contact email to the governmental mailto link', () => {
    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('en', {
      eportal_GOV_onboarding_mailTemplate: 'mailto:{registriesEmail}?subject=access'
    });
    translateService.use('en');
    fixture = TestBed.createComponent(PartnerRegistrationIntroductionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const mailtoLink: HTMLAnchorElement | null = fixture.nativeElement.querySelector('a[href^="mailto:"]');

    expect(mailtoLink?.getAttribute('href')).toBe(`mailto:${registriesContactEmail}?subject=access`);
  });
});
