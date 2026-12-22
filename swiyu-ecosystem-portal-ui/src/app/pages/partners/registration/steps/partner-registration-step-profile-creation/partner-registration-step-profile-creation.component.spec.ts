import {ComponentFixture, TestBed} from '@angular/core/testing';

import {provideHttpClient} from '@angular/common/http';
import {provideHttpClientTesting} from '@angular/common/http/testing';
import {MatIconTestingModule} from '@angular/material/icon/testing';
import {provideTranslateCompiler, provideTranslateService, TranslateService} from '@ngx-translate/core';
import {WINDOW} from '@oblique/oblique';
import {provideOAuthClient} from 'angular-oauth2-oidc';
import {TranslateMessageFormatCompiler} from 'ngx-translate-messageformat-compiler';
import {PartnerCreationRequest} from '../../../../../api/generated';
import {AppConfigService} from '../../../../../core/appconfig/app-config.service';
import {PartnerRegistrationWizardService} from '../../wizard/partner-registration-wizard.service';
import {PartnerRegistrationStepProfileCreationComponent} from './partner-registration-step-profile-creation.component';

describe('PartnerRegistrationStepProfileCreationComponent', () => {
  let component: PartnerRegistrationStepProfileCreationComponent;
  let fixture: ComponentFixture<PartnerRegistrationStepProfileCreationComponent>;

  const appConfigServiceMock = {
    isFunctionalityAllowPartnerBaseOnboardingBusinessEnabled: true,
    isFunctionalityAllowPartnerBaseOnboardingIndividualEnabled: true,
    isFunctionalityAllowPartnerBaseOnboardingGovernmentalEnabled: true,
    isFunctionalityPaymentEnabled: false,
    environments: {primaryBaseUrl: '', integrationBaseUrl: ''},
    registriesContactEmail: 'registries@example.ch'
  };

  beforeEach(async () => {
    const wizardServiceMock = {
      updatePartnerDetails: jest.fn(),
      saveAndNext: jest.fn(),
      navigateToPreviousStep: jest.fn(),
      onSaveAndContinueLater: jest.fn()
    };

    await TestBed.configureTestingModule({
      imports: [MatIconTestingModule, PartnerRegistrationStepProfileCreationComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslateService(),
        provideTranslateCompiler(TranslateMessageFormatCompiler),
        provideOAuthClient(),
        {provide: WINDOW, useValue: window},
        {provide: AppConfigService, useValue: appConfigServiceMock},
        {provide: PartnerRegistrationWizardService, useValue: wizardServiceMock}
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PartnerRegistrationStepProfileCreationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('passes the registries contact email to the governmental mailto link', () => {
    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('en', {
      eportal_GOV_onboarding_mailTemplate: 'mailto:{registriesEmail}?subject=request'
    });
    translateService.use('en');
    component.partnerSelectionForm.patchValue({
      partnerType: PartnerCreationRequest.BusinessPartnerTypeEnum.GovernmentalInstitution
    });
    component.firstStepCompleted.set(true);
    fixture.detectChanges();

    const mailtoLink: HTMLAnchorElement | null = fixture.nativeElement.querySelector('a[data-cy="btnAllowlistEmail"]');

    expect(mailtoLink?.getAttribute('href')).toBe('mailto:registries@example.ch?subject=request');
  });

  it('emits nested contact and address payload when the form is valid', () => {
    const wizardService = TestBed.inject(PartnerRegistrationWizardService);

    component.partnerSelectionForm.patchValue({
      partnerType: PartnerCreationRequest.BusinessPartnerTypeEnum.Business
    });

    component.partnerRegistrationForm.patchValue({
      name: 'Example Org',
      address: {street: 'Test Street 1', postalCode: '3000', city: 'Bern', country: 'CH'},
      contact: {
        firstName: 'John',
        lastName: 'Doe',
        email: 'contact@example.org',
        phone: '+41791234567',
        correspondingLanguage: 'DE'
      },
      confirmedCorrectness: true,
      readTermsAndConditions: true,
      readDataProtection: true
    });

    expect(wizardService.updatePartnerDetails).toHaveBeenCalledWith(
      expect.objectContaining({
        organizationName: 'Example Org',
        businessPartnerType: PartnerCreationRequest.BusinessPartnerTypeEnum.Business,
        address: expect.objectContaining({postalCode: '3000', city: 'Bern', country: 'CH'}),
        contact: expect.objectContaining({
          firstName: 'John',
          lastName: 'Doe',
          email: 'contact@example.org',
          phone: '+41791234567',
          correspondingLanguage: 'DE'
        })
      })
    );
  });
});
