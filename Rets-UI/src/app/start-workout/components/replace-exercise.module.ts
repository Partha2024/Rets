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
  IonBadge,
  IonList,
  IonRippleEffect
} from '@ionic/angular/standalone';

import { ReplaceExerciseModal } from './replace-exercise.component';

@NgModule({
  declarations: [ReplaceExerciseModal],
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
    IonList,
    IonRippleEffect
  ],
  exports: [ReplaceExerciseModal]
})
export class ReplaceExerciseModule {}
