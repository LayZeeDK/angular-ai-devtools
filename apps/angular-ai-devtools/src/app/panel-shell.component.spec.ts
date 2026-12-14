import { TestBed } from '@angular/core/testing';
import { PanelShellComponent } from './panel-shell.component';

describe('PanelShellComponent', () => {
  it('renders the confirm control', async () => {
    await TestBed.configureTestingModule({
      imports: [PanelShellComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(PanelShellComponent);
    fixture.detectChanges();

    const buttons = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('button'),
    ).map((button) => button.textContent?.trim());
    expect(buttons).toContain('Confirm action');
  });
});
