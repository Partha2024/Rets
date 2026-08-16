import { Component, Input, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { ExerciseService, Exercise } from '../../../services/exercise.service'; 

@Component({
  selector: 'app-replace-exercise',
  templateUrl: './replace-exercise.component.html',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./replace-exercise.scss']
})

export class ReplaceExerciseModal {

  exercises: Exercise[] = [];

  @Input() exerciseId?: string;

  name!: string;
  searchQuery = '';

  constructor(private modalCtrl: ModalController, private exerciseService: ExerciseService, private cdr: ChangeDetectorRef,) {}

  ngOnInit() {
    this.removeExerciseById(this.exerciseId);
      this.exerciseService.getExercises().subscribe({
      next: (data) => {
        this.exercises = data;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Error loading Exercises:', err);
      },
    });
  }

  cancel() {
    return this.modalCtrl.dismiss(null, 'cancel');
  }

  confirm(exerciseId: string) {
    return this.modalCtrl.dismiss(exerciseId, 'confirm');
  }

  get filteredExercises() {
    return this.exercises.filter(e => e.exerciseName.toLowerCase().includes(this.searchQuery.toLowerCase()));
  }

  removeExerciseById(idToRemove: string | undefined) {
    this.exercises = this.exercises.filter(ex => ex.exerciseId !== idToRemove);
  }
}