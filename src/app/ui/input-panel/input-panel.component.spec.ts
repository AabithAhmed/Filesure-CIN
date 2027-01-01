import { TestBed } from '@angular/core/testing';
import { InputPanel } from './input-panel.component';

describe('InputPanel', () => {
  it('displays non-empty line count and emits actions', async () => {
    const fixture = TestBed.createComponent(InputPanel);
    fixture.componentRef.setInput('value', 'L17110MH1973PLC019786\n\nAAA-1234');
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.line-count')?.textContent?.trim()).toBe('2 lines');
    expect(el.querySelector('label[for="identifier-input"]')).not.toBeNull();

    let checked = false;
    fixture.componentInstance.checkRequested.subscribe(() => (checked = true));
    el.querySelector<HTMLButtonElement>('.btn-primary')?.click();
    expect(checked).toBe(true);
  });
});

