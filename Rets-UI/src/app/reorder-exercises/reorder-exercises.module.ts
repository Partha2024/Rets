import { NgModule } from '@angular/core';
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
  IonBadge,
  IonList, IonReorder, IonReorderGroup, IonRippleEffect
} from '@ionic/angular/standalone';

import { ReorderExercisesPageRoutingModule } from './reorder-exercises-routing.module';

import { ReorderExercisesPage } from './reorder-exercises.page';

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
    IonList, IonReorder, IonReorderGroup, IonRippleEffect,
    ReorderExercisesPageRoutingModule
  ],
  declarations: [ReorderExercisesPage]
})
export class ReorderExercisesPageModule {}
