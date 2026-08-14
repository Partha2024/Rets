import {
  Component,
  OnInit,
  AfterViewInit,
  ViewChild,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Input,
  ElementRef,
} from '@angular/core';
import {
  NavController,
  ToastController,
  RefresherCustomEvent,
  LoadingController,
  AlertController,
  Platform,
  IonRouterOutlet,
} from '@ionic/angular';
import { Subscription } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { SplitExercise, SplitService } from '../../services/split.service';
import {
  WorkoutService,
  lastWorkoutSession,
} from '../../services/workoutSession.service';
import { IonModal, ModalController } from '@ionic/angular';
// import { ReplaceExerciseModal } from './components/replace-exercise.component';
import type { OverlayEventDetail } from '@ionic/core';
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Filler,
  Tooltip,
} from 'chart.js';
import {
  workoutSession,
  EditWorkoutSession,
} from '../../services/workoutSession.service';
import { exercises, Exercise } from '../../../assets/data/exercises.data';

type ExerciseWithOrder = Exercise & { sortOrder: number };
Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Filler,
  Tooltip,
);

interface ExerciseSessionPoint {
  session: workoutSession;
  volume: number;
  maxWeight: number;
  totalReps: number;
}

type MetricType = 'volume' | 'maxWeight' | 'totalReps';

@Component({
  selector: 'app-edit-workout-session',
  templateUrl: './edit-workout-session.page.html',
  styleUrls: ['./edit-workout-session.page.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditWorkoutSessionPage implements OnInit {
  @ViewChild('addExerciseModal') modal!: IonModal;

  setInputs: {
    [exerciseId: string]: {
      logId?: number | null;
      weight?: number;
      reps?: number;
      time?: string;
      completed?: boolean;
    }[];
  } = {};

  lastSessionData: {
    [exerciseId: string]: {
      weight?: number;
      reps?: number;
      time?: string;
    }[];
  } = {};

  exercises: Exercise[] = exercises;
  isLoading: boolean = false;

  private chart?: Chart;
  @ViewChild('volumeCanvas', { static: false }) volumeCanvas!: ElementRef;
  private workoutSessionsData: workoutSession[] = [];
  private viewInitialized = false;
  data: ExerciseSessionPoint[] = [];
  chronologicalData: ExerciseSessionPoint[] = [];
  selectedMetric: MetricType = 'volume';

  private metricConfig: Record<
    MetricType,
    {
      label: string;
      color: string;
      bgColor: string;
      getValue: (d: ExerciseSessionPoint) => number;
    }
  > = {
    volume: {
      label: 'Volume',
      color: '#3880ff',
      bgColor: 'rgba(56,128,255,0.15)',
      getValue: (d) => d.volume,
    },
    maxWeight: {
      label: 'Max Weight',
      color: '#3880ff',
      bgColor: 'rgba(56,128,255,0.15)',
      // color: '#2dd36f',
      // bgColor: 'rgba(45,211,111,0.15)',
      getValue: (d) => d.maxWeight,
    },
    totalReps: {
      label: 'Total Reps',
      color: '#3880ff',
      bgColor: 'rgba(56,128,255,0.15)',
      // color: '#ffc409',
      // bgColor: 'rgba(255,196,9,0.15)',
      getValue: (d) => d.totalReps,
    },
  };

  constructor(
    private navCtrl: NavController,
    private route: ActivatedRoute,
    private splitService: SplitService,
    private toastController: ToastController,
    private workoutService: WorkoutService,
    private modalCtrl: ModalController,
    private cdr: ChangeDetectorRef,
    private loadingController: LoadingController,
    private alertController: AlertController,
    private platform: Platform,
    private routerOutlet: IonRouterOutlet,
  ) {}

  groupedSessions: any[] = [];
  splitId!: number;
  sessionId!: number;
  splitName: string = '';
  selectedExerciseIds: Set<SplitExercise> = new Set();
  defaultDay!: string;
  lastWorkoutSession?: lastWorkoutSession;
  isRefreshing: boolean = false;
  searchQuery = '';
  selectionTimestamps: Map<string, number> = new Map();
  editSelectedExerciseIds: Set<string> = new Set();
  private backButtonSubscription?: Subscription;

  // Cached derived data to avoid getter recomputation
  selectedExercises: ExerciseWithOrder[] = [];

  // getActionSheetButtons(exerciseId: string) {
  //   return [
  //     {
  //       text: 'Replace Exercise',
  //       role: 'replace',
  //       icon: 'sync-outline',
  //       handler: () => {
  //         // this.isModalOpen = true;
  //         // this.openModal(exerciseId);
  //       },
  //       data: {
  //         action: 'replace',
  //       },
  //     },
  //     {
  //       text: 'Delete Exercise\u00A0\u00A0',
  //       role: 'destructive',
  //       icon: 'trash-outline',
  //       data: {
  //         action: 'delete',
  //       },
  //     },
  //     {
  //       text: 'Cancel',
  //       role: 'cancel',
  //       data: {
  //         action: 'cancel',
  //       },
  //     },
  //   ];
  // }

  ngOnInit() {
    this.route.queryParams.subscribe((params) => {
      this.sessionId = params['session_id'];
      if (this.sessionId) {
        this.isLoading = true;
        this.loadWorkoutSession();
      }
    });
  }

  private loadWorkoutSession(): void {
    this.workoutService.getWorkoutSession(this.sessionId).subscribe({
      next: (session) => {
        this.splitId = session.splitId;
        this.populateWorkoutData(session);
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Failed to fetch workout session:', error);
        this.isLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  private populateWorkoutData(session: EditWorkoutSession): void {
    const logs = session.exerciseLogs;

    // Get unique exercises from the session
    const exerciseIds = [...new Set(logs.map((log) => log.exerciseId))];

    // Build selected exercises using the existing exercise master data
    this.selectedExerciseIds = new Set();

    exerciseIds.forEach((exerciseId, index) => {
      const exercise = this.exercises.find(
        (ex) => ex.exerciseId === exerciseId,
      );

      if (exercise) {
        this.selectedExerciseIds.add({
          exerciseId: exercise.exerciseId,
          sortOrder: index + 1,
        });
      }
    });

    // Build sets for each exercise
    this.lastSessionData = {};
    this.setInputs = {};

    exerciseIds.forEach((exerciseId) => {
      const exerciseLogs = logs
        .filter((log) => log.exerciseId === exerciseId)
        .sort((a, b) => a.setNumber - b.setNumber);

      this.lastSessionData[exerciseId] = exerciseLogs.map((log) => ({
        weight: log.weight ?? undefined,
        reps: log.reps ?? undefined,
        time: log.timeInSeconds != null ? String(log.timeInSeconds) : undefined,
      }));

      this.setInputs[exerciseId] = exerciseLogs.map((log) => ({
        logId: log.logId,
        weight: log.weight ?? undefined,
        reps: log.reps ?? undefined,
        time: log.timeInSeconds != null ? String(log.timeInSeconds) : undefined,
        completed: true,
      }));
    });

    this.recomputeSelectedExercises();

    // console.log('selectedExercises:', this.selectedExercises);
    // console.log('lastSessionData:', this.lastSessionData);
    // console.log('setInputs:', this.setInputs);
  }

  // Build selectedExercises once per relevant change
  private recomputeSelectedExercises(): void {
    const orderMap = new Map<string, number>();
    for (const e of this.selectedExerciseIds) {
      orderMap.set(e.exerciseId, e.sortOrder ?? 0);
    }

    this.selectedExercises = this.exercises
      .filter((ex) => orderMap.has(ex.exerciseId))
      .map((ex) => ({
        ...ex,
        sortOrder: orderMap.get(ex.exerciseId) ?? 0,
      }))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  // trackBy for ngFor
  trackByExerciseId = (_: number, ex: Exercise) => ex.exerciseId;

  limitLength(event: any, maxLength: number) {
    const input = event.target;
    if (input.value && input.value.length > maxLength) {
      input.value = input.value.slice(0, maxLength);
    }
  }

  // async saveWorkout() {
  //   const logs: any[] = [];
  //   const loading = await this.loadingController.create({
  //     message: 'Saving Session',
  //     spinner: 'crescent',
  //   });

  //   this.selectedExercises.forEach((ex) => {
  //     const sets = this.setInputs[ex.exerciseId] || [];
  //     sets.forEach((set, index) => {
  //       const log = {
  //         ExerciseId: ex.exerciseId,
  //         SetNumber: index + 1,
  //         Reps: set.reps ?? null,
  //         Weight: set.weight ?? null,
  //         TimeInSeconds: set.time ?? null,
  //       };
  //       logs.push(log);
  //     });
  //   });

  //   const isSessionValid = logs.every((log) => {
  //     const logExerciseType = this.exercises.find(
  //       (ex) => ex.exerciseId === log.ExerciseId,
  //     )?.exerciseType;

  //     if (logExerciseType === 'Weighted Reps') {
  //       return log.Reps > 0 && log.Weight > 0;
  //     } else if (logExerciseType === 'Bodyweight Reps') {
  //       return log.Reps != null;
  //     } else if (logExerciseType === 'Bodyweight Timed') {
  //       return log.TimeInSeconds != null;
  //     }
  //     return false;
  //   });

  //   if (!isSessionValid) {
  //     const toast = await this.toastController.create({
  //       message: 'Your workout has no valid sets',
  //       duration: 3000,
  //       color: 'danger',
  //       position: 'bottom',
  //       swipeGesture: 'vertical',
  //     });
  //     await toast.present();
  //     await loading.dismiss();
  //   } else {
  //     await loading.present();
  //     const workoutPayload = {
  //       SplitId: this.splitId,
  //       StartTime: new Date().toISOString(),
  //       ExerciseLogs: logs,
  //     };
  //     this.workoutService.createWorkoutSession(workoutPayload).subscribe({
  //       next: async () => {
  //         this.navCtrl.back();
  //         const toast = await this.toastController.create({
  //           message: 'Session Saved Successfully.',
  //           duration: 3000,
  //           color: 'success',
  //           position: 'bottom',
  //           swipeGesture: 'vertical',
  //         });
  //         await toast.present();
  //       },
  //       error: async (err) => {
  //         const toast = await this.toastController.create({
  //           message:
  //             'Error Saving Session. [' +
  //             (err?.error?.message ?? 'Unknown error') +
  //             ']',
  //           duration: 3000,
  //           color: 'danger',
  //           position: 'bottom',
  //           swipeGesture: 'vertical',
  //         });
  //         await toast.present();
  //         await loading.dismiss();
  //       },
  //       complete: async () => {
  //         await loading.dismiss();
  //       },
  //     });
  //   }
  // }

  async updateWorkout() {
    const logs: any[] = [];

    const loading = await this.loadingController.create({
      message: 'Updating Session',
      spinner: 'crescent',
    });

    this.selectedExercises.forEach((ex) => {
      const sets = this.setInputs[ex.exerciseId] || [];

      sets.forEach((set, index) => {
        logs.push({
          LogId: set.logId ?? null,
          ExerciseId: ex.exerciseId,
          SetNumber: index + 1,
          Reps: set.reps ?? null,
          Weight: set.weight ?? null,
          TimeInSeconds: set.time ? Number(set.time) : null,
        });
      });
    });

    console.log('PATCH payload:', {
      ExerciseLogs: logs,
    });

    await loading.present();

    this.workoutService
      .updateWorkoutSession(this.sessionId, {
        exerciseLogs: logs,
      })
      .subscribe({
        next: async () => {
          await loading.dismiss();

          const toast = await this.toastController.create({
            message: 'Session Updated Successfully.',
            duration: 3000,
            color: 'success',
            position: 'bottom',
            swipeGesture: 'vertical',
          });

          await toast.present();
          this.navCtrl.back();
          setTimeout(() => {
            window.location.reload();
          }, 500);
        },

        error: async (err) => {
          await loading.dismiss();

          console.error('Error updating session:', err);

          const toast = await this.toastController.create({
            message:
              'Error Updating Session. [' +
              (err?.error?.message ?? 'Unknown error') +
              ']',
            duration: 3000,
            color: 'danger',
            position: 'bottom',
            swipeGesture: 'vertical',
          });

          await toast.present();
        },
      });
  }

  async doRefresh(event: RefresherCustomEvent) {
    this.isRefreshing = true;
    const alert = await this.alertController.create({
      header: 'Are You Sure?',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          handler: () => {
            this.isRefreshing = false;
            event.target.complete();
          },
        },
        {
          text: 'Yes',
          cssClass: 'alert-button-confirm',
          handler: () => {
            setTimeout(() => {
              window.location.reload();
              this.isRefreshing = false;
              event.target.complete();
            }, 500);
          },
        },
      ],
    });
    await alert.present();
  }

  addMoreSets(exerciseId: string) {
    const emptySet: any = { weight: 0, reps: 0, time: '0' };
    if (!this.lastSessionData[exerciseId]) {
      this.lastSessionData[exerciseId] = [];
      this.setInputs[exerciseId] = [];
    }
    this.lastSessionData[exerciseId].push({ ...emptySet });
    this.setInputs[exerciseId].push({ ...emptySet });
  }

  deleteSet(setNumber: number, exerciseId: string) {
    this.lastSessionData[exerciseId].splice(setNumber, 1);
    this.setInputs[exerciseId].splice(setNumber, 1);
  }

  // editActionHandler(
  //   event: CustomEvent<OverlayEventDetail>,
  //   exerciseId: string,
  // ) {
  //   if (event.detail.role === 'destructive') {
  //     const toDelete = Array.from(this.selectedExerciseIds).find(
  //       (e: any) => e.exerciseId === exerciseId,
  //     );
  //     if (toDelete) {
  //       const newSet = new Set(this.selectedExerciseIds);
  //       newSet.delete(toDelete);
  //       this.selectedExerciseIds = newSet;
  //       this.selectionTimestamps.delete(exerciseId);

  //       // Recompute after deletion
  //       this.recomputeSelectedExercises();
  //       this.cdr.markForCheck();
  //     }
  //   }
  // }

  //used in add exercise modal
  onModalWillPresent(): void {
    this.editSelectedExerciseIds = new Set(
      Array.from(this.selectedExerciseIds).map((e: any) => e.exerciseId),
    );
  }

  cancel() {
    this.modal.dismiss(null, 'cancel');
  }

  confirm(): void {
    const newSet = new Set(this.selectedExerciseIds);
    let changed = false;

    // Additions — staged ids not yet committed
    this.editSelectedExerciseIds.forEach((id) => {
      const exists = Array.from(newSet).some((e: any) => e.exerciseId === id);
      if (!exists) {
        if (this.lastSessionData[id]) {
          this.setInputs[id] = this.lastSessionData[id].map((set) => ({
            weight: set.weight,
            reps: set.reps,
            time: set.time,
          }));
        } else {
          const emptySet = { weight: 0, reps: 0, time: '0' };
          this.lastSessionData[id] = [];
          this.setInputs[id] = [];
          Array.from({ length: 3 }).forEach(() => {
            this.lastSessionData[id].push({ ...emptySet });
            this.setInputs[id].push({ ...emptySet });
          });
        }

        newSet.add({ exerciseId: id, sortOrder: newSet.size + 1 });
        this.selectionTimestamps.set(id, Date.now());
        changed = true;
      }
    });

    // Removals — committed ids that got unchecked in the modal
    Array.from(newSet).forEach((e: any) => {
      if (!this.editSelectedExerciseIds.has(e.exerciseId)) {
        newSet.delete(e);
        this.selectionTimestamps.delete(e.exerciseId);
        changed = true;
      }
    });

    if (changed) {
      this.selectedExerciseIds = newSet;
      this.recomputeSelectedExercises();
      this.cdr.markForCheck();
    }

    this.modal.dismiss(null, 'confirm');
  }

  onWillDismiss(event: CustomEvent<OverlayEventDetail>) {
    if (event.detail.role === 'confirm') {
      // console.log('confirm clicked T-T');
    }
  }

  toggleExerciseSelection(id: string): void {
    if (this.editSelectedExerciseIds.has(id)) {
      this.editSelectedExerciseIds.delete(id);
    } else {
      this.editSelectedExerciseIds.add(id);
    }
  }

  isSelected(id: string): boolean {
    return this.editSelectedExerciseIds.has(id);
  }

  get filteredExercises() {
    const q = this.searchQuery.toLowerCase();
    return this.exercises
      .filter((e) => e.exerciseName.toLowerCase().includes(q))
      .sort((a, b) => {
        const aTime = this.selectionTimestamps.get(a.exerciseId);
        const bTime = this.selectionTimestamps.get(b.exerciseId);
        if (aTime && bTime) {
          return aTime - bTime;
        } else if (aTime) {
          return -1;
        } else if (bTime) {
          return 1;
        } else {
          return 0;
        }
      });
  }

  async goBack() {
    const alert = await this.alertController.create({
      header: 'Are You Sure?',
      message: 'Do you really want to exit the workout session?',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Yes',
          cssClass: 'alert-button-confirm',
          handler: () => {
            this.navCtrl.back();
          },
        },
      ],
    });
    await alert.present();
  }

  checkSetCompletion(exerciseId: string, index: number, type: string) {
    setTimeout(() => {
      const set = this.setInputs[exerciseId][index];
      if (!set) return;

      let isCompleted = false;

      if (type === 'Weighted Reps') {
        const w = Number(set.weight);
        const r = Number(set.reps);
        isCompleted = w > 0 && r > 0;
      } else if (type === 'Bodyweight Reps') {
        const r = Number(set.reps);
        isCompleted = r > 0;
      } else if (type === 'Bodyweight Timed') {
        const t = Number(set.time);
        isCompleted = t > 0;
      }

      set.completed = isCompleted;
      this.cdr.detectChanges();
    }, 0);
  }

  isChipSelected(metric: MetricType): boolean {
    return this.selectedMetric === metric;
  }
}
