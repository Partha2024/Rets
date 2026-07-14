import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HomePagePageRoutingModule } from './home-page-routing.module';
import { HomePagePage } from './home-page.page';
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
  IonMenu,IonMenuButton,
  IonRefresher, IonRefresherContent,
  IonActionSheet, IonInput, IonCheckbox, IonModal, IonItemOptions, IonItemOption, IonItemSliding,
  IonListHeader, IonList, IonCardHeader, IonCardContent,
  IonRadioGroup, IonRadio, IonSelect, IonSelectOption,
  IonItemGroup
} from '@ionic/angular/standalone';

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
    IonMenu,IonMenuButton,
    IonRefresher, IonRefresherContent,
    IonActionSheet, IonInput, IonCheckbox, IonModal, IonItemOptions, IonItemOption, IonItemSliding,
    IonListHeader, IonList, IonCardHeader, IonCardContent,
    IonRadioGroup, IonRadio, IonSelect, IonSelectOption,
    IonItemGroup,
    HomePagePageRoutingModule
  ],
  declarations: [HomePagePage]
})
export class HomePagePageModule {}
