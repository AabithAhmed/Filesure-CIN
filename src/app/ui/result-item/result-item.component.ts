import { Component, computed, input, signal } from '@angular/core';
import type { ValidationError, ValidationResult } from '../../core/models';

export interface DetailRow {
  label: string;
  value: string;
}

const NUMERIC_ERROR_CODES = new Set([
  'CIN_INVALID_INDUSTRY_CODE',
  'CIN_INVALID_YEAR',
  'CIN_INVALID_REGISTRATION_NUMBER',
]);

const ALPHA_ERROR_CODES = new Set([
  'CIN_INVALID_LISTING_STATUS',
  'CIN_UNKNOWN_STATE_CODE',
  'CIN_UNKNOWN_COMPANY_TYPE',
]);

function getConfusableHint(error: ValidationError): string | undefined {
  const actual = error.actual;
  if (!actual) {
    return undefined;
  }

  if (NUMERIC_ERROR_CODES.has(error.code)) {
    const hits: string[] = [];
    if (actual.includes('O')) {
      hits.push('letter O (not digit 0)');
    }
    if (actual.includes('I')) {
      hits.push('letter I (not digit 1)');
    }
    if (hits.length > 0) {
      return `Contains ${hits.join(' and ')} — not substituted automatically.`;
    }
  }

  if (ALPHA_ERROR_CODES.has(error.code)) {
    const hits: string[] = [];
    if (actual.includes('0')) {
      hits.push('digit 0 (not letter O)');
    }
    if (actual.includes('1')) {
      hits.push('digit 1 (not letter I)');
    }
    if (hits.length > 0) {
      return `Contains ${hits.join(' and ')} — not substituted automatically.`;
    }
  }

  return undefined;
}

@Component({
  selector: 'app-result-item',
  templateUrl: './result-item.component.html',
  styleUrl: './result-item.component.css',
})
export class ResultItem {
  readonly item = input.required<ValidationResult>();
  readonly rowId = input.required<string>();
  readonly expanded = signal(false);

  protected readonly panelId = computed(() => `details-${this.rowId()}`);

  protected readonly displayIdentifier = computed(() => {
    const result = this.item();
    if (result.cleanedInput) {
      return result.cleanedInput;
    }
    return result.originalInput.trim() || '(empty line)';
  });

  protected readonly showOriginalInput = computed(() => {
    const result = this.item();
    return result.originalInput !== result.cleanedInput;
  });

  protected readonly statusKind = computed<'valid' | 'invalid' | 'foreign'>(() => {
    const result = this.item();
    if (result.isFormatValid) {
      return 'valid';
    }
    if (result.type === 'FOREIGN_COMPANY') {
      return 'foreign';
    }
    return 'invalid';
  });

  protected readonly statusLabel = computed(() => {
    const kind = this.statusKind();
    if (kind === 'valid') {
      return 'Valid';
    }
    if (kind === 'foreign') {
      return 'Not checked';
    }
    return 'Invalid';
  });

  protected readonly typeLabel = computed(() => {
    switch (this.item().type) {
      case 'CIN':
        return 'CIN';
      case 'LLPIN':
        return 'LLPIN';
      case 'FOREIGN_COMPANY':
        return 'Foreign company';
      default:
        return 'Unrecognized';
    }
  });

  protected readonly summarySubtitle = computed(() => {
    const result = this.item();
    const parts: string[] = [this.typeLabel()];

    if (result.lineNumber !== undefined) {
      parts.push(`Line ${result.lineNumber}`);
    }

    if (result.type === 'CIN' && result.isFormatValid) {
      const state = result.details['State'];
      const year = result.details['Year of incorporation'];
      const companyType = result.details['Company type'];
      if (state) {
        parts.push(state);
      }
      if (year) {
        parts.push(year);
      }
      if (companyType) {
        parts.push(companyType);
      }
    } else if (result.type === 'LLPIN' && result.isFormatValid) {
      parts.push('Limited liability partnership');
    } else if (result.type === 'FOREIGN_COMPANY') {
      parts.push('Complete FCRN format not validated');
    } else if (result.errors.length === 1) {
      parts.push(result.errors[0].message);
    } else if (result.errors.length > 1) {
      parts.push(`${result.errors.length} issues found`);
    }

    return parts.join(' · ');
  });

  protected readonly errorViews = computed(() =>
    this.item().errors.map((error) => ({
      error,
      confusableHint: getConfusableHint(error),
    })),
  );

  protected readonly llpinRows = computed<DetailRow[]>(() => {
    const result = this.item();
    if (result.type !== 'LLPIN') {
      return [];
    }
    return Object.entries(result.details).map(([label, value]) => ({ label, value }));
  });

  protected readonly referenceNotes = computed(() => {
    const result = this.item();
    const notes: Array<{ label: string; raw: string; note: string; historical: boolean }> = [];
    for (const seg of result.segments) {
      if (
        seg.referenceNote &&
        (seg.verificationStatus === 'pending_verification' || seg.historical)
      ) {
        notes.push({
          label: seg.label,
          raw: seg.raw,
          note: seg.referenceNote,
          historical: seg.historical === true,
        });
      }
    }
    return notes;
  });

  protected toggle(): void {
    this.expanded.update((open) => !open);
  }
}
