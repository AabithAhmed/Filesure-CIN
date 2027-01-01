import { Component, computed, signal } from '@angular/core';
import { checkList } from './core/check';
import type { ValidationResult } from './core/models';
import { FormatHelp } from './ui/format-help/format-help.component';
import { InputPanel } from './ui/input-panel/input-panel.component';
import { ResultList } from './ui/result-list/result-list.component';
import type { ResultEntry } from './ui/result-list/result-list.component';
import { SummaryBar } from './ui/summary-bar/summary-bar.component';
import type { ResultFilter, SummaryCounts } from './ui/summary-bar/summary-bar.component';

const PAGE_SIZE = 100;

const SAMPLE_IDENTIFIERS = [
  'L17110MH1973PLC019786',
  '  l17110 mh1973plc019786, ',
  'aaa1234',
  'U74999OR2012PTC015123',
  'U74999PN2020PTC123456',
  'X17110ZZ2099PLC019786',
  'L1711OMH1973PLC019786',
  'F01234',
  'L17110MH1973PLC019786 U74999DL2019PTC123456',
].join('\n');

@Component({
  selector: 'app-root',
  imports: [InputPanel, SummaryBar, ResultList, FormatHelp],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class App {
  private batchSequence = 0;

  protected readonly rawInput = signal('');
  protected readonly entries = signal<ResultEntry[]>([]);
  protected readonly hasChecked = signal(false);
  protected readonly emptySubmitAttempted = signal(false);
  protected readonly activeFilter = signal<ResultFilter>('all');
  protected readonly visibleLimit = signal(PAGE_SIZE);
  protected readonly helpOpen = signal(false);

  protected readonly summaryCounts = computed<SummaryCounts>(() => {
    let valid = 0;
    let invalid = 0;
    let notChecked = 0;
    let fixed = 0;
    let duplicates = 0;

    for (const { result } of this.entries()) {
      if (result.isFormatValid) {
        valid += 1;
      } else if (result.type === 'FOREIGN_COMPANY') {
        notChecked += 1;
      } else {
        invalid += 1;
      }
      if (result.fixes.length > 0) {
        fixed += 1;
      }
      if (result.isDuplicate) {
        duplicates += 1;
      }
    }

    return {
      total: this.entries().length,
      valid,
      invalid,
      notChecked,
      fixed,
      duplicates,
    };
  });

  protected readonly filteredEntries = computed<ResultEntry[]>(() => {
    const filter = this.activeFilter();
    const all = this.entries();

    if (filter === 'all') {
      return all;
    }

    return all.filter(({ result }) => this.matchesFilter(result, filter));
  });

  protected readonly visibleEntries = computed<ResultEntry[]>(() =>
    this.filteredEntries().slice(0, this.visibleLimit()),
  );

  protected readonly remainingCount = computed<number>(() =>
    Math.max(0, this.filteredEntries().length - this.visibleEntries().length),
  );

  protected onInputChange(value: string): void {
    this.rawInput.set(value);
    if (this.emptySubmitAttempted() && value.trim().length > 0) {
      this.emptySubmitAttempted.set(false);
    }
  }

  protected runCheck(): void {
    const text = this.rawInput();
    if (!text.trim()) {
      this.emptySubmitAttempted.set(true);
      this.entries.set([]);
      this.hasChecked.set(false);
      return;
    }

    this.emptySubmitAttempted.set(false);
    this.batchSequence += 1;
    const batchId = this.batchSequence;

    const checked = checkList(text);
    const wrapped: ResultEntry[] = checked.map((result, index) => ({
      id: `b${batchId}-l${result.lineNumber ?? index + 1}`,
      result,
    }));

    this.entries.set(wrapped);
    this.hasChecked.set(true);
    this.activeFilter.set('all');
    this.visibleLimit.set(PAGE_SIZE);
  }

  protected loadExamples(): void {
    this.rawInput.set(SAMPLE_IDENTIFIERS);
    this.runCheck();
  }

  protected clearAll(): void {
    this.rawInput.set('');
    this.entries.set([]);
    this.hasChecked.set(false);
    this.emptySubmitAttempted.set(false);
    this.activeFilter.set('all');
    this.visibleLimit.set(PAGE_SIZE);
  }

  protected setFilter(filter: ResultFilter): void {
    this.activeFilter.set(filter);
    this.visibleLimit.set(PAGE_SIZE);
  }

  protected showMore(): void {
    this.visibleLimit.update((current) => current + PAGE_SIZE);
  }

  protected toggleHelp(): void {
    this.helpOpen.update((open) => !open);
  }

  protected closeHelp(): void {
    this.helpOpen.set(false);
  }

  private matchesFilter(result: ValidationResult, filter: ResultFilter): boolean {
    switch (filter) {
      case 'valid':
        return result.isFormatValid;
      case 'not_checked':
        return !result.isFormatValid && result.type === 'FOREIGN_COMPANY';
      case 'invalid':
        return !result.isFormatValid && result.type !== 'FOREIGN_COMPANY';
      case 'fixed':
        return result.fixes.length > 0;
      case 'duplicates':
        return result.isDuplicate;
      default:
        return true;
    }
  }
}
