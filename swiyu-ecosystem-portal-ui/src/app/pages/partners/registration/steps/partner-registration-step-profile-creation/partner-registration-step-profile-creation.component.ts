import {DOCUMENT} from '@angular/common';
import {Component, computed, DestroyRef, effect, ElementRef, inject, signal, viewChild} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatButton} from '@angular/material/button';
import {MatCheckbox} from '@angular/material/checkbox';
import {MatFormField, MatLabel} from '@angular/material/form-field';
import {MatIcon} from '@angular/material/icon';
import {MatError, MatHint, MatInput} from '@angular/material/input';
import {MatOption, MatSelect} from '@angular/material/select';
import {MatTooltip} from '@angular/material/tooltip';
import {TranslatePipe, TranslateService} from '@ngx-translate/core';
import {
  ObButtonDirective,
  ObMatErrorDirective,
  ObNotificationModule,
  ObSelectableGroupDirective,
  ObUnsavedChangesDirective
} from '@oblique/oblique';
import {getFormErrors} from 'src/app/shared/error-summary/error-summary-configuration.helper';
import {PartnerCreationRequest, TrustOnboardingSubmission} from '../../../../../api/generated';
import {AppConfigService} from '../../../../../core/appconfig/app-config.service';
import {UserProfileService} from '../../../../../core/user/user-profile.service';
import {CountryService} from '../../../../../core/util/country.service';
import {isIntegrationEnvironment} from '../../../../../core/util/environment-utils';
import {CheckboxA11yDirective} from '../../../../../shared/checkbox-a11y/checkbox-a11y.directive';
import {FullLangPipe} from '../../../../../shared/full-lang/full-lang.pipe';
import {SWISS_LANGUAGES} from '../../../../../shared/i18n/swiss-languages.util';
import {InfoIconComponent} from '../../../../../shared/info-icon/info-icon.component';
import {ProcessStepComponent} from '../../../../../shared/process/process-step/process-step.component';
import {ProcessComponent} from '../../../../../shared/process/process.component';
import {RadioCardComponent} from '../../../../../shared/radio-card/radio-card.component';
import {StatefulAlertComponent} from '../../../../../shared/stateful-alert/stateful-alert.component';
import {CustomValidators} from '../../../../../shared/validators/custom-validators';
import {AbstractOnboardingStepComponent} from '../../../../onboarding/trust/steps/abstract-onboarding-step-component';
import {PartnerRegistrationWizardService} from '../../wizard/partner-registration-wizard.service';
import PartnerTypeEnum = PartnerCreationRequest.BusinessPartnerTypeEnum;
import CorrespondingLanguageEnum = TrustOnboardingSubmission.CorrespondingLanguageEnum;

export interface PartnerRegistration {
  partnerType: PartnerTypeEnum | null | undefined;
  uid: string | null | undefined;
  name: string | null | undefined;
  street: string | null | undefined;
  zipCode: string | null | undefined;
  city: string | null | undefined;
  region: string | null | undefined;
  country: string | null | undefined;
  email: string | null | undefined;
  phone: string | null | undefined;
  confirmedCorrectness: boolean | null | undefined;
  readTermsAndConditions: boolean | null | undefined;
  readDataProtection: boolean | null | undefined;
}

@Component({
  selector: 'app-partner-registration-step-profile-creation',
  imports: [
    TranslatePipe,
    MatIcon,
    ObNotificationModule,
    ReactiveFormsModule,
    MatFormField,
    MatLabel,
    MatOption,
    MatSelect,
    MatInput,
    ObSelectableGroupDirective,
    MatHint,
    MatCheckbox,
    CheckboxA11yDirective,
    MatButton,
    MatError,
    ObButtonDirective,
    ObMatErrorDirective,
    StatefulAlertComponent,
    RadioCardComponent,
    ProcessComponent,
    ProcessStepComponent,
    ObUnsavedChangesDirective,
    MatTooltip,
    InfoIconComponent,
    FullLangPipe
  ],
  templateUrl: './partner-registration-step-profile-creation.component.html',
  styleUrls: ['./partner-registration-step-profile-creation.component.scss'],
  providers: [{provide: AbstractOnboardingStepComponent, useExisting: PartnerRegistrationStepProfileCreationComponent}]
})
export class PartnerRegistrationStepProfileCreationComponent extends AbstractOnboardingStepComponent {
  protected readonly wizardService = inject(PartnerRegistrationWizardService);
  createPartnerNotificationShown = signal<boolean>(true);
  firstStepCompleted = signal<boolean>(false);
  protected readonly PartnerTypeSelection = PartnerTypeEnum;
  protected readonly languages = SWISS_LANGUAGES;
  protected readonly countryService = inject(CountryService);
  private readonly fb = inject(FormBuilder);
  private readonly translateService = inject(TranslateService);
  private readonly userProfileService = inject(UserProfileService);
  protected readonly appConfigService = inject(AppConfigService);
  private readonly document = inject<Document>(DOCUMENT);

  readonly firstPartnerTypeRadio = viewChild<RadioCardComponent>('firstPartnerTypeRadio');
  readonly firstPartnerTypeInput = viewChild('firstPartnerTypeInput', {
    read: ElementRef<HTMLInputElement>
  });

  readonly partnerTypeBusinessDisabled = computed(
    () => !this.appConfigService.isFunctionalityAllowPartnerBaseOnboardingBusinessEnabled
  );

  readonly partnerTypeIndividualDisabled = computed(
    () => !this.appConfigService.isFunctionalityAllowPartnerBaseOnboardingIndividualEnabled
  );

  readonly partnerTypeGovDisabled = computed(
    () => !this.appConfigService.isFunctionalityAllowPartnerBaseOnboardingGovernmentalEnabled
  );

  readonly isGovernmentalAllowlistUser = computed(
    () => this.userProfileService.userProfile$?.value?.isGovernmental ?? false
  );

  readonly isPreview = computed(() =>
    isIntegrationEnvironment(this.appConfigService.environments?.integrationBaseUrl, this.document.location)
  );
  readonly isPaymentEnabled = computed(() => this.appConfigService.isFunctionalityPaymentEnabled);
  private readonly destroyRef = inject(DestroyRef);
  showAllowlistProcess(): boolean {
    return (
      this.partnerSelectionForm.controls.partnerType.value === PartnerTypeEnum.GovernmentalInstitution &&
      !this.isGovernmentalAllowlistUser()
    );
  }

  /*
   * Small for that encapsulates the parter selection from the partner registration as it is handled in a seperate step with seperate validation
   */
  readonly partnerSelectionForm = this.fb.group({
    partnerType: this.fb.control<PartnerTypeEnum | undefined>(undefined, Validators.required)
  });

  readonly partnerRegistrationForm = this.fb.group({
    uid: this.fb.control<string | undefined>(undefined, CustomValidators.swissUid()),
    name: this.fb.control<string>('', [Validators.required, CustomValidators.notBlank()]),
    address: this.fb.group({
      street: this.fb.control<string>('', CustomValidators.emptyOrNotBlank()),
      postalCode: this.fb.control<string>('', [Validators.required, CustomValidators.swissZipCode()]),
      city: this.fb.control<string>('', [Validators.required, CustomValidators.notBlank()]),
      country: this.fb.control<string>('CH', Validators.required)
    }),
    contact: this.fb.group({
      firstName: this.fb.control<string>('', [Validators.required, CustomValidators.notBlank()]),
      lastName: this.fb.control<string>('', [Validators.required, CustomValidators.notBlank()]),
      email: this.fb.control<string>('', [Validators.required, Validators.email]),
      phone: this.fb.control<string>('', [Validators.required, CustomValidators.internationalPhoneNumber()]),
      correspondingLanguage: this.fb.control<CorrespondingLanguageEnum | null>(null, Validators.required)
    }),
    confirmedCorrectness: this.fb.control<boolean>(false, Validators.requiredTrue),
    readTermsAndConditions: this.fb.control<boolean>(false, Validators.requiredTrue),
    readDataProtection: this.fb.control<boolean>(false, Validators.requiredTrue)
  });

  constructor() {
    super();
    this.translateSetup();

    effect(() => {
      if (this.firstStepCompleted()) {
        const isPartnerTypeFormValid = this.partnerSelectionForm.controls.partnerType.valid;
        if (isPartnerTypeFormValid) {
          this.firstPartnerTypeInput()?.nativeElement.focus();
        }
      }
    });

    this.partnerRegistrationForm.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      if (this.partnerRegistrationForm.valid) {
        const value = this.partnerRegistrationForm.getRawValue();

        this.wizardService.updatePartnerDetails({
          organizationName: value.name!,
          businessPartnerType: this.partnerSelectionForm.controls.partnerType.value!,
          uid: value.uid ?? undefined,
          address: {
            street: value.address.street ?? undefined,
            postalCode: value.address.postalCode!,
            city: value.address.city!,
            country: value.address.country ?? 'CH',
            region: undefined // to be removed with EID-6270
          },
          contact: {
            firstName: value.contact.firstName!,
            lastName: value.contact.lastName!,
            email: value.contact.email!,
            phone: value.contact.phone!,
            correspondingLanguage: value.contact.correspondingLanguage ?? undefined
          }
        });
      }
    });

    this.partnerSelectionForm.controls.partnerType.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(partnerType => {
        const uid = this.partnerRegistrationForm.controls.uid;
        if (partnerType == PartnerTypeEnum.GovernmentalInstitution) {
          uid.setValidators([Validators.required, CustomValidators.swissUid()]);
        } else {
          uid.setValidators([CustomValidators.swissUid()]);
        }
        uid.updateValueAndValidity();
      });
  }

  override async validate(): Promise<boolean> {
    const isValid = this.partnerRegistrationForm.valid;

    if (this.firstStepCompleted()) {
      if (!isValid) {
        this.partnerRegistrationForm.markAllAsTouched();
        const ignored = ['confirmedCorrectness', 'readTermsAndConditions', 'readDataProtection'];
        console.log('errors', getFormErrors(this.partnerRegistrationForm, this.getPathTranslationKey, ignored));
        this.onStepError?.(getFormErrors(this.partnerRegistrationForm, this.getPathTranslationKey, ignored));
      } else {
        this.onStepError?.([]);
      }

      return isValid;
    } else {
      this.partnerSelectionForm.controls.partnerType.markAsTouched();

      const errors = getFormErrors(this.partnerSelectionForm, this.getPartnerTranslationKey);
      console.log('errors', errors);
      const isPartnerStepValid = this.partnerSelectionForm.controls.partnerType.valid;
      this.onStepError?.(errors);

      if (!isPartnerStepValid) {
        this.firstPartnerTypeRadio()!.focus();
      }
      this.firstStepCompleted.set(isPartnerStepValid);
      return false;
    }
  }

  override isValid(): boolean {
    return this.partnerRegistrationForm.valid;
  }

  private translateSetup() {
    // Required for translate service auto collection of i18n keys
    this.translateService.get('eportal_global_country_CH');
    this.translateService.get('eportal_onboarding_profile_infoText_organisation');
    this.translateService.get('eportal_onboarding_profile_infoText_organisation_preview');
  }

  getPartnerTranslationKey = (part: string): string => {
    return `eportal_global_${part}`;
  };

  private readonly getPathTranslationKey = (part: string): string => {
    switch (part) {
      // ignore
      case 'environment':
      case 'trustLevel':
      case 'name':
      case 'address':
      case 'contact':
        return `eportal_onboarding_${part}`;
      default:
        return `eportal_global_${part}`;
    }
  };
}
