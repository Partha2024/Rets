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
  IonRefresher,
  IonRefresherContent,
  IonList,
  IonCardHeader,
  IonCardContent,
  IonActionSheet,
  IonInput,
  IonCheckbox,
  IonModal,
  IonItemOptions,
  IonItemOption,
  IonItemSliding,
} from '@ionic/angular/standalone';

import { StartWorkoutPageRoutingModule } from './start-workout-routing.module';

import { StartWorkoutPage } from './start-workout.page';
import { ReplaceExerciseModule } from './components/replace-exercise.module';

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
    IonRefresher,
    IonRefresherContent,
    IonList,
    IonCardHeader,
    IonCardContent,
    IonActionSheet,
    IonInput,
    IonCheckbox,
    IonModal,
    IonItemOption,
    IonItemOptions,
    IonItemSliding,
    StartWorkoutPageRoutingModule,
    ReplaceExerciseModule
  ],
  declarations: [StartWorkoutPage]
})
export class StartWorkoutPageModule {}
