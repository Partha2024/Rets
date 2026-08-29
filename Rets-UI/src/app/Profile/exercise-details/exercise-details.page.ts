import { Component, OnInit, ViewChild, Input, ChangeDetectorRef } from '@angular/core';
import { IonModal, NavController, ModalController,ToastController, LoadingController, AlertController, } from '@ionic/angular';
import { ExerciseService, Exercise, WeightCalculationType, CreateExerciseRequest } from '../../services/exercise.service'; 
import { OverlayEventDetail } from '@ionic/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-exercise-details',
  templateUrl: './exercise-details.page.html',
  styleUrls: ['./exercise-details.page.scss'],
  standalone: false,
})
export class ExerciseDetailsPage implements OnInit {

  @ViewChild(IonModal) modal!: IonModal;
  @Input() exercise!: Exercise;

  exercises: Exercise[] = [];
  results: Exercise[] = [];
  editableExercise!: Exercise;
  newExercise: CreateExerciseRequest = {
    exerciseName: '',
    exerciseImage: '',
    exerciseType: '',
    muscleGroup: '',
    primaryMuscle: '',
    weightCalculationType: WeightCalculationType.PER_SIDE_BARBELL
  };

  constructor(
    private navCtrl: NavController,
    private modalCtrl: ModalController,
    private exerciseService: ExerciseService,
    private cdr: ChangeDetectorRef,
    private toastController: ToastController,
    private loadingController: LoadingController,
    private alertController: AlertController,
  ) { }

  ngOnInit() {
    this.exerciseService.getExercises().subscribe({
      next: (data) => {
        this.exercises = data.sort((a, b) => Number(a.exerciseId) - Number(b.exerciseId));
        this.results = [...this.exercises];
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Error loading Exercises:', err);
      },
    });
    this.editableExercise = { ...this.exercise };
  }

  goBack() {
    this.navCtrl.back();
  }

    async presentDeleteAlert(sessionId: string) {
      const alert = await this.alertController.create({
        header: 'Are you sure?',
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel',
          },
          {
            text: 'Delete',
            cssClass: 'alert-button-confirm',
            handler: () => {
              this.deleteExercise(sessionId);
            },
          },
        ],
      });
      await alert.present();
  }

  handleSearch(event: Event) {
    const target = event.target as HTMLIonSearchbarElement;
    const query = target.value?.toLowerCase() || '';
    this.results = this.exercises.filter((d) => d.exerciseName.toLowerCase().includes(query));
  }

  handleExerciseClick(id: string){
    // console.log("clicked ", id);
  }

  cancel() {
    // console.log("clicked back");
    return this.modalCtrl.dismiss(null, 'cancel');
  }
  
  confirm() {
    // console.log("clicked confirm");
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

  async saveEditChanges() {
    const loading = await this.loadingController.create({
      message: 'Updating Exercise',
      spinner: 'crescent',
    });
    await loading.present();
    this.exerciseService.updateExercise(this.editableExercise.exerciseId, this.editableExercise).subscribe({
      next: async () => {
        await loading.dismiss();
        const toast = await this.toastController.create({
          message: 'Exercise Updated Successfully.',
          duration: 3000,
          color: 'success',
          position: 'bottom',
          swipeGesture: 'vertical',
        });
        await toast.present();
        this.modalCtrl.dismiss(this.editableExercise, 'confirm');
        setTimeout(() => {
          window.location.reload();
        }, 500);
      },
      error: async (err) => {
        await loading.dismiss();
        const toast = await this.toastController.create({
          message: 'Unable to Updated Exercise.',
          duration: 3000,
          color: 'danger',
          position: 'bottom',
          swipeGesture: 'vertical',
        });
        await toast.present();
        console.error('Error Updating Exercise:', err);
      },
    });
  }

  async addNewExercise() {
    const loading = await this.loadingController.create({
      message: 'Creating Exercise',
      spinner: 'crescent',
    });
    await loading.present();
    this.exerciseService.createExercise(this.newExercise).subscribe({
      next: async () => {
        await loading.dismiss();
        const toast = await this.toastController.create({
          message: 'Exercise Created Successfully.',
          duration: 3000,
          color: 'success',
          position: 'bottom',
          swipeGesture: 'vertical',
        });
        await toast.present();
        this.modalCtrl.dismiss(this.newExercise, 'confirm');
        setTimeout(() => {
          window.location.reload();
        }, 500);
      },
      error: async (err) => {
        await loading.dismiss();
        const toast = await this.toastController.create({
          message: 'Unable to Create Exercise.',
          duration: 3000,
          color: 'danger',
          position: 'bottom',
          swipeGesture: 'vertical',
        });
        await toast.present();
        console.error('Error Creating Exercise:', err);
      },
    });
  }

  async deleteExercise(exerciseId: string) {
    const loading = await this.loadingController.create({
      message: 'Deleting Exercise',
      spinner: 'crescent',
    });
    await loading.present();
    this.exerciseService.deleteExercise(exerciseId).subscribe({
      next: async () => {
        await loading.dismiss();
        const toast = await this.toastController.create({
          message: 'Exercise Deleted Successfully.',
          duration: 3000,
          color: 'success',
          position: 'bottom',
          swipeGesture: 'vertical',
        });
        await toast.present();
        this.modalCtrl.dismiss(this.newExercise, 'confirm');
        setTimeout(() => {
          window.location.reload();
        }, 500);
      },
      error: async (err) => {
        await loading.dismiss();
        const toast = await this.toastController.create({
          message: 'Unable to Delete Exercise.',
          duration: 3000,
          color: 'danger',
          position: 'bottom',
          swipeGesture: 'vertical',
        });
        await toast.present();
        console.error('Error Deleting Exercise:', err);
      },
    });
  }
  
}
