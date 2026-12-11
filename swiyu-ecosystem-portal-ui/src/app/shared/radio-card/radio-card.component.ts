import {Component, ElementRef, EventEmitter, input, Output, viewChild} from '@angular/core';
import {MatCard, MatCardContent} from '@angular/material/card';

@Component({
  selector: 'app-radio-card',
  imports: [MatCard, MatCardContent],
  templateUrl: './radio-card.component.html',
  styleUrl: './radio-card.component.scss'
})
export class RadioCardComponent {
  dataCy = input.required();
  value = input.required();
  id = input<string>('');
  checked = input<boolean>(false);
  hasError = input<boolean>(false);
  disabled = input<boolean>(false);
  @Output() cardSelect = new EventEmitter<void>();

  readonly matCard = viewChild('root', {
    read: ElementRef<HTMLElement>
  });

  onCardInteraction() {
    if (this.disabled() || this.checked()) {
      return;
    }
    this.cardSelect.emit();
  }

  onKeyBoardInteraction(event: KeyboardEvent) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.onCardInteraction();
    }
  }

  focus() {
    this.matCard()!.nativeElement.focus();
  }
}
