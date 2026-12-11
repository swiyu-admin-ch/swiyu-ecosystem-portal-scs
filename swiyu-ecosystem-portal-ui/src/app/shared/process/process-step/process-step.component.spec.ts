import {ComponentFixture, TestBed} from '@angular/core/testing';
import {MatIconTestingModule} from '@angular/material/icon/testing';
import {provideTranslateCompiler, TranslateModule, TranslateService} from '@ngx-translate/core';
import {TranslateMessageFormatCompiler} from 'ngx-translate-messageformat-compiler';
import {ProcessStepComponent} from './process-step.component';

describe('ProcessStepComponent', () => {
  let component: ProcessStepComponent;
  let fixture: ComponentFixture<ProcessStepComponent>;

  const translations = {
    en: {eportal_accessibility_step_ariaLabel: 'Step {step} of {totalSteps}: {title}'},
    de: {eportal_accessibility_step_ariaLabel: 'Schritt {step} von {totalSteps}: {title}'}
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProcessStepComponent, TranslateModule.forRoot(), MatIconTestingModule],
      providers: [provideTranslateCompiler(TranslateMessageFormatCompiler)]
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('en', translations.en);
    translateService.setTranslation('de', translations.de);
    translateService.use('en');

    fixture = TestBed.createComponent(ProcessStepComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('step', 2);
    fixture.componentRef.setInput('totalSteps', 5);
    fixture.componentRef.setInput('title', 'Select your DID');

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the accessible title to "Step {step} of {totalSteps}: {title}"', () => {
    const titleElement = fixture.nativeElement.querySelector('.title') as HTMLElement;

    expect(titleElement.textContent?.trim()).toBe('Select your DID');
    expect(titleElement.getAttribute('aria-label')).toBe('Step 2 of 5: Select your DID');
  });

  it('should hide the decorative step number from assistive technologies', () => {
    const stepElement = fixture.nativeElement.querySelector('.step') as HTMLElement;

    expect(stepElement.textContent?.trim()).toBe('2');
    expect(stepElement.getAttribute('aria-hidden')).toBe('true');
  });

  it('should translate the accessible title', () => {
    TestBed.inject(TranslateService).use('de');
    fixture.detectChanges();

    const titleElement = fixture.nativeElement.querySelector('.title') as HTMLElement;

    expect(titleElement.getAttribute('aria-label')).toBe('Schritt 2 von 5: Select your DID');
  });
});
