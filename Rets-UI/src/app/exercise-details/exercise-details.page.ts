import { Component, OnInit, ViewChild } from '@angular/core';
import { IonModal, NavController } from '@ionic/angular';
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

  constructor(
    private navCtrl: NavController,
  ) { }

  ngOnInit() {
    console.log("Exercise details initialized");
  }

  goBack() {
    this.navCtrl.back();
  }

}
