import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PanelShellComponent } from './panel-shell.component';

@Component({
  imports: [RouterOutlet, PanelShellComponent],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
