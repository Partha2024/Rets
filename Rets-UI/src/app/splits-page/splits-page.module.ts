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
  IonRefresher, IonRefresherContent,
  IonList, IonActionSheet, IonAlert
} from '@ionic/angular/standalone';

import { SplitsPagePageRoutingModule } from './splits-page-routing.module';

import { SplitsPagePage } from './splits-page.page';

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
    IonRefresher, IonRefresherContent,
    IonList, IonActionSheet, IonAlert,
    SplitsPagePageRoutingModule
  ],
  declarations: [SplitsPagePage]
})
export class SplitsPagePageModule {}
