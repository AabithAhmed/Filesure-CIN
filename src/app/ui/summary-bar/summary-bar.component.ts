import { Component, input, output } from '@angular/core';

export type ResultFilter =
  | 'all'
  | 'valid'
  | 'invalid'
  | 'not_checked'
  | 'fixed'
  | 'duplicates';

export interface SummaryCounts {
  total: number;
  valid: number;
  invalid: number;
  notChecked: number;
  fixed: number;
  duplicates: number;
}

@Component({
  selector: 'app-summary-bar',
  templateUrl: './summary-bar.component.html',
  styleUrl: './summary-bar.component.css',
})
export class SummaryBar {
  readonly counts = input.required<SummaryCounts>();
  readonly activeFilter = input.required<ResultFilter>();
  readonly filterChange = output<ResultFilter>();

  protected selectFilter(filter: ResultFilter): void {
    this.filterChange.emit(filter);
  }
}
