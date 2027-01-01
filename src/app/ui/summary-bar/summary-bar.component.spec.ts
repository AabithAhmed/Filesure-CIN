import { TestBed } from '@angular/core/testing';
import { SummaryBar } from './summary-bar.component';

describe('SummaryBar', () => {
  it('renders outcome and attribute counts including Not checked and emits selected filter', async () => {
    const fixture = TestBed.createComponent(SummaryBar);
    fixture.componentRef.setInput('counts', {
      total: 10,
      valid: 5,
      invalid: 3,
      notChecked: 2,
      fixed: 2,
      duplicates: 1,
    });
    fixture.componentRef.setInput('activeFilter', 'all');
    await fixture.whenStable();

    let emitted = '';
    fixture.componentInstance.filterChange.subscribe((f) => (emitted = f));

    const el = fixture.nativeElement as HTMLElement;
    const buttons = Array.from(el.querySelectorAll<HTMLButtonElement>('.filter-chip'));
    const notCheckedBtn = buttons.find((b) => b.textContent?.includes('Not checked'))!;
    expect(notCheckedBtn).toBeTruthy();

    notCheckedBtn.click();
    expect(emitted).toBe('not_checked');
    expect(buttons[0].getAttribute('aria-pressed')).toBe('true');
  });
});
