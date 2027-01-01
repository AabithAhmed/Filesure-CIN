import { Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-input-panel',
  templateUrl: './input-panel.component.html',
  styleUrl: './input-panel.component.css',
})
export class InputPanel {
  readonly value = input.required<string>();
  readonly showEmptyHint = input(false);
  readonly lineCount = computed(() => {
    const text = this.value();
    if (!text.trim()) {
      return 0;
    }
    return text.split(/\r?\n/).filter((line) => line.trim().length > 0).length;
  });

  readonly valueChange = output<string>();
  readonly checkRequested = output<void>();
  readonly loadExamplesRequested = output<void>();
  readonly clearRequested = output<void>();

  protected onInput(event: Event): void {
    const textarea = event.target as HTMLTextAreaElement;
    this.valueChange.emit(textarea.value);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      this.checkRequested.emit();
    }
  }
}

