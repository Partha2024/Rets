import { Component, ChangeDetectionStrategy } from '@angular/core';
import { WaterReminder } from './services/water-reminder';
import { WarmupService } from './services/warmup.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AppComponent {
  constructor(private WaterReminder: WaterReminder, private warmup: WarmupService) {
    this.warmup.start();
  }
}