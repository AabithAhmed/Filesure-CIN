import { Component, input, output } from '@angular/core';
import type { ValidationResult } from '../../core/models';
import { ResultItem } from '../result-item/result-item.component';

export interface ResultEntry {
  id: string;
  result: ValidationResult;
}

@Component({
  selector: 'app-result-list',
  imports: [ResultItem],
  templateUrl: './result-list.component.html',
  styleUrl: './result-list.component.css',
})
export class ResultList {
  readonly entries = input.required<ResultEntry[]>();
  readonly totalMatching = input.required<number>();
  readonly remainingCount = input.required<number>();
  readonly showMoreRequested = output<void>();
  readonly resetFilterRequested = output<void>();
}

