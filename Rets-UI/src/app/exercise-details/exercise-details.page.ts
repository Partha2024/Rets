import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef, ViewChild } from '@angular/core';
import { IonModal, ToastController, NavController } from '@ionic/angular';
import { OverlayEventDetail } from '@ionic/core/components';
import { ActivatedRoute, Router } from '@angular/router';
import { exercises } from '../data/exercises.data';


@Component({
  selector: 'app-exercise-details',
  templateUrl: './exercise-details.page.html',
  styleUrls: ['./exercise-details.page.scss'],
  standalone: false,
})
export class ExerciseDetailsPage implements OnInit {

  @ViewChild(IonModal) modal!: IonModal;
  exercises = exercises;


  constructor() { }

  ngOnInit() {
    console.log("eanflknfknaskl")
  }

  cancel() {
    this.modal.dismiss(null, 'cancel');
  }


  confirm() {
    this.modal.dismiss( 'confirm');
  }

  onWillDismiss(event: CustomEvent<OverlayEventDetail>) {
    if (event.detail.role === 'confirm') {
    }
  }

}
