import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export enum WeightCalculationType {
  PER_SIDE_BARBELL = 'PER_SIDE_BARBELL',
  PER_HAND_DUMBBELL = 'PER_HAND_DUMBBELL',
  MACHINE_STACK = 'MACHINE_STACK',
  REPS_ONLY = 'REPS_ONLY',
  TIME_HOLD = 'TIME_HOLD',
}

export interface Exercise {
  exerciseId: string;
  exerciseImage: string;
  exerciseName: string;
  exerciseType: string;
  muscleGroup: string;
  primaryMuscle: string;
  weightCalculationType: WeightCalculationType;
}

export interface CreateExerciseRequest {
  exerciseName: string;
  exerciseImage: string;
  exerciseType: string;
  muscleGroup: string;
  primaryMuscle: string;
  weightCalculationType: WeightCalculationType;
}

@Injectable({
  providedIn: 'root'
})
export class ExerciseService {

  private apiUrl = `${environment.apiUrl}/api/Exercise`;
  private exercises$?: Observable<Exercise[]>;
  
  constructor(private http: HttpClient) { }

  getExercises(): Observable<Exercise[]> {
    if (!this.exercises$) {
      this.exercises$ = this.http
        .get<Exercise[]>(this.apiUrl)
        .pipe(
          shareReplay({
            bufferSize: 1,
            refCount: false
          })
        );
    }
    return this.exercises$;
  }

  createExercise(exercise: CreateExerciseRequest): Observable<Exercise> {
    return this.http.post<Exercise>(this.apiUrl, exercise).pipe(
      tap(() => { this.refreshExercises(); })
    );
  }

  updateExercise( exerciseId: string, exercise: Exercise): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${exerciseId}`, exercise).pipe(
      tap(() => { this.refreshExercises(); })
    );
  }

  deleteExercise(exerciseId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${exerciseId}`).pipe(
      tap(() => { this.refreshExercises(); })
    );
  }

  refreshExercises(): void {
    this.exercises$ = undefined;
  }
}
