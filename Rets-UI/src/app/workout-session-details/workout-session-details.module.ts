import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { 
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
} from '@ionic/angular/standalone';

import { WorkoutSessionDetailsPageRoutingModule } from './workout-session-details-routing.module';

import { WorkoutSessionDetailsPage } from './workout-session-details.page';
import { MuscleHeatmapComponent } from './components/muscle-heatmap/muscle-heatmap.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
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
    IonBadge,
    WorkoutSessionDetailsPageRoutingModule,
  ],
  declarations: [WorkoutSessionDetailsPage, MuscleHeatmapComponent],
})
export class WorkoutSessionDetailsPageModule {}
