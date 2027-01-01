import { TestBed } from '@angular/core/testing';
import { check } from '../../core/check';
import { ResultItem } from './result-item.component';

describe('ResultItem', () => {
  it('expands a valid CIN to show connected 6-segment ruler and provenance notes without repeating disclaimer', async () => {
    const fixture = TestBed.createComponent(ResultItem);
    const result = check('  l17110or1973flc019786, ', { referenceYear: 2026 });
    fixture.componentRef.setInput('item', result);
    fixture.componentRef.setInput('rowId', 'test-row-1');
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const trigger = el.querySelector<HTMLButtonElement>('.row-trigger')!;
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(el.querySelector('.fs-badge-valid')?.textContent).toContain('Valid');
    expect(el.querySelector('.fs-badge-warning')?.textContent).toContain('Fixed');

    trigger.click();
    fixture.detectChanges();

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(el.querySelectorAll('.cin-ruler .seg-cell').length).toBe(6);
    expect(el.textContent).toContain('Historical / alternate');
    expect(el.textContent).toContain('Pending verification');
    expect(el.querySelector('.registry-footnote')).toBeNull();
  });

  it('shows LLPIN-specific details when expanded', async () => {
    const fixture = TestBed.createComponent(ResultItem);
    fixture.componentRef.setInput('item', check('aaa1234'));
    fixture.componentRef.setInput('rowId', 'test-llp');
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    el.querySelector<HTMLButtonElement>('.row-trigger')?.click();
    fixture.detectChanges();

    expect(el.textContent).toContain('Not applicable (LLP)');
    expect(el.textContent).toContain('Not in an LLPIN');
    expect(el.textContent).toContain('Limited liability partnership');
  });

  it('shows human-readable errors, explicit O/0 confusable hint, and collapsible technical details', async () => {
    const fixture = TestBed.createComponent(ResultItem);
    fixture.componentRef.setInput('item', check('L1711OMH1973PLC019786', { referenceYear: 2026 }));
    fixture.componentRef.setInput('rowId', 'test-confusable');
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    el.querySelector<HTMLButtonElement>('.row-trigger')?.click();
    fixture.detectChanges();

    expect(el.querySelector('.confusable-hint')?.textContent).toContain('letter O (not digit 0)');
    expect(el.querySelector('.confusable-hint')?.textContent).toContain('not substituted automatically');
    expect(el.querySelector('details.tech-details')?.hasAttribute('open')).toBe(false);
    expect(el.textContent).toContain('CIN_INVALID_INDUSTRY_CODE');
  });

  it('marks foreign company identifiers as Not checked', async () => {
    const fixture = TestBed.createComponent(ResultItem);
    fixture.componentRef.setInput('item', check('F01234'));
    fixture.componentRef.setInput('rowId', 'test-foreign');
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.fs-badge-warning')?.textContent).toContain('Not checked');
  });
});
