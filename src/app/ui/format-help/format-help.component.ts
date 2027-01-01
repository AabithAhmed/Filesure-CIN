import { Component, HostListener, output } from '@angular/core';

interface ExampleSegment {
  chars: string;
  position: string;
  label: string;
  meaning: string;
}

@Component({
  selector: 'app-format-help',
  templateUrl: './format-help.component.html',
  styleUrl: './format-help.component.css',
})
export class FormatHelp {
  readonly closeRequested = output<void>();

  protected readonly exampleSegments: readonly ExampleSegment[] = [
    { chars: 'L', position: '1', label: 'Listing status', meaning: 'L (listed) or U (unlisted)' },
    { chars: '17110', position: '2–6', label: 'Industry code', meaning: '5 numeric digits' },
    { chars: 'MH', position: '7–8', label: 'State / RoC', meaning: '2-letter jurisdiction code' },
    { chars: '1973', position: '9–12', label: 'Year', meaning: '1850 to current year' },
    { chars: 'PLC', position: '13–15', label: 'Company type', meaning: 'e.g. PLC, PTC, OPC' },
    { chars: '019786', position: '16–21', label: 'Serial number', meaning: '6 numeric digits' },
  ];

  @HostListener('keydown.escape')
  protected onEscape(): void {
    this.closeRequested.emit();
  }
}

