import { Component, ChangeDetectionStrategy } from '@angular/core';
import { addIcons } from 'ionicons';
import { homeOutline, home, settingsOutline, personOutline, barbell, personCircleOutline } from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TabsPage {

  constructor() {
    addIcons({ homeOutline, home, settingsOutline, personCircleOutline, barbell });
  }

}
