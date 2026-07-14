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
  IonCheckbox,
  IonSelectOption,
} from '@ionic/angular/standalone';

import { CreateSplitPageRoutingModule } from './create-split-routing.module';

import { CreateSplitPage } from './create-split.page';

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
    IonList,
    IonCheckbox,
    IonSelectOption,
    CreateSplitPageRoutingModule
  ],
  declarations: [CreateSplitPage]
})
export class CreateSplitPageModule {}
