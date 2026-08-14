import { Component, OnInit, ViewChild, Input } from '@angular/core';
import { IonModal, NavController, ModalController } from '@ionic/angular';
import { exercises, Exercise, WeightCalculationType } from '../../../assets/data/exercises.data';
import { OverlayEventDetail } from '@ionic/core';
import { FormsModule } from '@angular/forms';;

@Component({
  selector: 'app-exercise-details',
  templateUrl: './exercise-details.page.html',
  styleUrls: ['./exercise-details.page.scss'],
  standalone: false,
})
export class ExerciseDetailsPage implements OnInit {

  @ViewChild(IonModal) modal!: IonModal;
  @Input() exercise!: Exercise;

  exercises = exercises;
  results = [...exercises];
  editableExercise!: Exercise;

  constructor(
    private navCtrl: NavController,
    private modalCtrl: ModalController
  ) { }

  ngOnInit() {
    this.editableExercise = { ...this.exercise };
  }

  goBack() {
    this.navCtrl.back();
  }

  handleSearch(event: Event) {
    const target = event.target as HTMLIonSearchbarElement;
    const query = target.value?.toLowerCase() || '';
    this.results = this.exercises.filter((d) => d.exerciseName.toLowerCase().includes(query));
  }

  handleExerciseClick(id: string){
    console.log("clicked ", id);
  }

  cancel() {
    console.log("clicked back");
    return this.modalCtrl.dismiss(null, 'cancel');
  }
  
  confirm() {
    console.log("clicked confirm");
    return this.modalCtrl.dismiss(null, 'confirm');
    // this.modal.dismiss(null, 'confirm');
  }

  onWillDismiss(event: CustomEvent<OverlayEventDetail>) {
    if (event.detail.role === 'confirm') {
    }
  }
  
  onWillPresent(exercise: Exercise) {
    this.editableExercise = { ...exercise };
  }

  saveEditChanges() {
    const index = exercises.findIndex(e => e.exerciseId === this.editableExercise.exerciseId);
    console.log("saveEditChanges called", index);
    if (index !== -1) {
      exercises[index] = { ...this.editableExercise };
      this.results = this.results.map(e =>
        e.exerciseId === this.editableExercise.exerciseId ? { ...this.editableExercise } : e
      );
    }
    this.modalCtrl.dismiss(this.editableExercise, 'confirm');
  }
}
