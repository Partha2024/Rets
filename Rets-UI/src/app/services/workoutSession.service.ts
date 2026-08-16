import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, pipe, shareReplay, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ExerciseLog {
  exerciseLogId: number;
  exerciseId: string;
  exerciseName: string;
  setNumber: number;
  reps: number;
  weight: number;
  timeInSeconds?: number;
}

export interface workoutSession {
  sessionId?: number;
  split: {
    splitId: number;
    splitName: string;
    defaultDay: string;
  };
  startTime: string;
  exerciseLogs: ExerciseLog[];
}

export interface EditWorkoutSession {
  sessionId: number;
  splitId: number;
  startTime: string;
  exerciseLogs: WorkoutExerciseLog[];
}

export interface lastWorkoutSession {
  sessionId?: number;
  splitId: number;
  exerciseLogs: ExerciseLog[];
  startTime: string;
}

export interface WorkoutExerciseLog {
  logId: number;
  exerciseId: string;
  exerciseName: string;
  setNumber: number;
  reps?: number | null;
  weight?: number | null;
  timeInSeconds?: number | null;
}

export interface UpdateWorkoutSessionDto {
  exerciseLogs: UpdateExerciseLogDto[];
}

export interface UpdateExerciseLogDto {
  logId?: number | null;
  exerciseId: string;
  setNumber: number;
  reps?: number | null;
  weight?: number | null;
  timeInSeconds?: number | null;
}

@Injectable({
  providedIn: 'root'
})
export class WorkoutService {
  private apiUrl = `${environment.apiUrl}/api/WorkoutSession`;
  private workoutSessions$?: Observable<workoutSession[]>;

  constructor(private http: HttpClient) {}

  createWorkoutSession(workoutPayload: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/createSession`, workoutPayload).pipe(
      tap(() => { this.refreshWorkoutSessions(); })
    );
  }

  getWorkoutSessions(): Observable<workoutSession[]> {
    if (!this.workoutSessions$) {
      console.log('🔥 Calling API');
      this.workoutSessions$ = this.http
        .get<workoutSession[]>(`${this.apiUrl}/getAllWorkoutSessions`)
        .pipe(
          shareReplay({
            bufferSize: 1,
            refCount: false
          })
        );
    }
    return this.workoutSessions$;
  }

  refreshWorkoutSessions(): void {
    this.workoutSessions$ = undefined;
  }

  getLastSessionBySplitId(splitId: number): Observable<lastWorkoutSession> {
    return this.http.get<lastWorkoutSession>(`${this.apiUrl}/getLastWorkoutSession/${splitId}`);
  }

  deleteWorkoutSession(sessionId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/deleteWorkoutSession/${sessionId}`).pipe(
      tap(() => { this.refreshWorkoutSessions(); })
    );
  }

  getWorkoutSession(sessionId: number): Observable<EditWorkoutSession> {
    return this.http.get<EditWorkoutSession>(
      `${this.apiUrl}/getWorkoutSession/${sessionId}`
    );
  }

  updateWorkoutSession(sessionId: number, payload: UpdateWorkoutSessionDto): Observable<any> {
    return this.http.patch(`${this.apiUrl}/updateWorkoutSession/${sessionId}`,payload).pipe(
      tap(() => { this.refreshWorkoutSessions(); })
    );
  }
}