import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonSpinner, 
  IonText, 
  IonButton, 
  IonButtons, 
  IonBackButton,
  IonIcon,
  IonChip,
  IonLabel,
  IonCard,
  IonItem,
  IonThumbnail,
  IonBadge 
} from '@ionic/angular/standalone';
import { ProfilePagePageRoutingModule } from './profile-page-routing.module';
import { ProfilePagePage } from './profile-page.page';
import { LiveDurationComponent } from './components/live-duration.component';
import { VolumeChartComponent } from './analytics/volume-chart/volume-chart.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ProfilePagePageRoutingModule,
    VolumeChartComponent,
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar, 
    IonSpinner, 
    IonText, 
    IonButton, 
    IonButtons, 
    IonBackButton,
    IonIcon,
    IonChip,
    IonLabel,
    IonCard,
    IonItem,
    IonThumbnail,
    IonBadge
  ],
  declarations: [ProfilePagePage, LiveDurationComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class ProfilePagePageModule {}
