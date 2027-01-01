import { TestBed } from '@angular/core/testing';
import { App } from './app.component';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('renders the FileSure heading and hides empty summary cards initially', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('h1')?.textContent).toContain('Check CINs and LLPINs');
    expect(el.querySelector('.btn-primary')?.textContent?.trim()).toBe('Check identifiers');
    expect(el.querySelector('app-summary-bar')).toBeNull();
    expect(el.querySelector('app-result-list')).toBeNull();
    expect(el.textContent).toContain('does not query the Ministry of Corporate Affairs');
  });

  it('shows empty guidance when checking with no input', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    const checkBtn = el.querySelector<HTMLButtonElement>('.btn-primary');
    checkBtn?.click();
    fixture.detectChanges();

    expect(el.querySelector('.empty-notice')?.textContent).toContain(
      'Paste at least one identifier',
    );
    expect(el.querySelector('app-summary-bar')).toBeNull();
  });

  it('separates not checked foreign identifiers from invalid counts and filters accurately', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    const loadBtn = el.querySelector<HTMLButtonElement>('.btn-secondary');
    loadBtn?.click();
    fixture.detectChanges();

    expect(el.querySelector('app-summary-bar')).not.toBeNull();
    expect(el.querySelectorAll('app-result-item').length).toBe(9);
    expect(el.querySelector('.results-disclaimer')?.textContent).toContain(
      'does not confirm actual MCA registration',
    );

    const filterButtons = Array.from(el.querySelectorAll<HTMLButtonElement>('.filter-chip'));
    const byLabel = (label: string) =>
      filterButtons.find((btn) => btn.textContent?.trim().startsWith(label));

    byLabel('Valid')?.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('app-result-item').length).toBe(5);

    byLabel('Invalid')?.click();
    fixture.detectChanges();
    expect(byLabel('Invalid')?.getAttribute('aria-pressed')).toBe('true');
    expect(el.querySelectorAll('app-result-item').length).toBe(3);

    byLabel('Not checked')?.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('app-result-item').length).toBe(1);

    byLabel('Fixed')?.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('app-result-item').length).toBe(2);

    byLabel('Duplicates')?.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('app-result-item').length).toBe(1);

    const clearBtn = el.querySelector<HTMLButtonElement>('.btn-ghost');
    clearBtn?.click();
    fixture.detectChanges();

    expect(el.querySelector('app-summary-bar')).toBeNull();
    expect(el.querySelector<HTMLTextAreaElement>('#identifier-input')?.value).toBe('');
  });

  it('toggles format help panel from the header button', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    const helpBtn = el.querySelector<HTMLButtonElement>('.help-toggle');
    expect(helpBtn?.getAttribute('aria-expanded')).toBe('false');
    expect(el.querySelector('app-format-help')).toBeNull();

    helpBtn?.click();
    fixture.detectChanges();
    expect(helpBtn?.getAttribute('aria-expanded')).toBe('true');
    expect(el.querySelector('app-format-help')).not.toBeNull();

    const closeBtn = el.querySelector<HTMLButtonElement>('.close-btn');
    closeBtn?.click();
    fixture.detectChanges();
    expect(el.querySelector('app-format-help')).toBeNull();
  });

  it('paginates large batches to 100 initial rows and loads more on demand', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    const textarea = el.querySelector<HTMLTextAreaElement>('#identifier-input')!;
    textarea.value = Array.from({ length: 150 }, () => 'L17110MH1973PLC019786').join('\n');
    textarea.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    el.querySelector<HTMLButtonElement>('.btn-primary')?.click();
    fixture.detectChanges();

    expect(el.querySelectorAll('app-result-item').length).toBe(100);
    const showMoreBtn = el.querySelector<HTMLButtonElement>('.btn-show-more');
    expect(showMoreBtn?.textContent).toContain('50 remaining');

    showMoreBtn?.click();
    fixture.detectChanges();

    expect(el.querySelectorAll('app-result-item').length).toBe(150);
    expect(el.querySelector('.btn-show-more')).toBeNull();
  });
});
