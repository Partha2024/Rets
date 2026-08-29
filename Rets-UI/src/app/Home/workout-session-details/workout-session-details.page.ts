import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { AlertController, LoadingController, ToastController } from '@ionic/angular';
import { ExerciseLog, WorkoutService, workoutSession } from '../../services/workoutSession.service';
import { ExerciseService, Exercise } from '../../services/exercise.service'; 
import { MuscleRegion } from './components/muscle-heatmap/muscle-heatmap.component';
import { OverlayEventDetail } from '@ionic/core/dist/types/utils/overlays-interface';

interface ExerciseSetView {
  setNumber: number;
  primary: string;
  secondary: string;
  volume: string;
}

interface ExerciseGroupView {
  exerciseId: string;
  exerciseName: string;
  exerciseImage: string;
  muscleGroup: string;
  primaryMuscle: string;
  exerciseType: string;
  totalSets: number;
  totalReps: number;
  totalVolume: number;
  bestWeight: number;
  sets: ExerciseSetView[];
  order: number;
}

interface TopSetView {
  exerciseName: string;
  weight: number;
  reps: number;
}

interface SummaryView {
  totalVolume: number;
  totalSets: number;
  totalReps: number;
  totalExercises: number;
  avgLoad: number;
  totalTimeSeconds: number;
  topSet?: TopSetView;
}

const ASSUMED_BODYWEIGHT_KG = 75;
const BODYWEIGHT_LOAD_COEFFICIENT = 0.5;
const SECONDS_PER_EQUIVALENT_REP = 3;

@Component({
  selector: 'app-workout-session-details',
  templateUrl: './workout-session-details.page.html',
  styleUrls: ['./workout-session-details.page.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [DatePipe],
})
export class WorkoutSessionDetailsPage implements OnInit {
  sessionId?: number;
  session?: workoutSession;
  exerciseGroups: ExerciseGroupView[] = [];
  muscleHeatmap: Record<MuscleRegion, number> = this.emptyHeatmap();
  summary: SummaryView = {
    totalVolume: 0,
    totalSets: 0,
    totalReps: 0,
    totalExercises: 0,
    avgLoad: 0,
    totalTimeSeconds: 0,
  };
  dayLabel = '';
  isLoading = true;
  loadError = '';
  currentSessionSplitId?: number;
  exercises: Exercise[] = []; // Assuming you have a predefined list of exercises

  private exerciseLookup = new Map<string, Exercise>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private workoutService: WorkoutService,
    private datePipe: DatePipe,
    private toastController: ToastController,
    private loadingController: LoadingController,
    private alertController: AlertController,
    private exerciseService: ExerciseService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    const paramId = this.route.snapshot.paramMap.get('sessionId');
    this.sessionId = paramId ? Number(paramId) : undefined;

    if (!this.sessionId || Number.isNaN(this.sessionId)) {
      this.isLoading = false;
      this.loadError = 'Invalid session id.';
      return;
    }

    this.exerciseService.getExercises().subscribe({
      next: (data) => {
        this.exercises = data;
        this.exerciseLookup = new Map(
          data.map((exercise) => [exercise.exerciseId, exercise])
        );
        this.loadSession(this.sessionId!);
        // console.log('Exercises loaded:', this.exercises);
      },
      error: (err) => {
        console.error('Error loading Exercises:', err);
        this.isLoading = false;
      },
    });

    
  }

  goBack() {
    this.router.navigateByUrl('/tabs/homepage');
  }

  private loadSession(sessionId: number) {
    this.isLoading = true;
    this.workoutService.getWorkoutSessions().subscribe({
      next: (sessions) => {
        const session = sessions.find((item) => item.sessionId === sessionId);
        this.currentSessionSplitId = session?.split.splitId;
        if (!session) {
          this.loadError = 'Session not found.';
          this.session = undefined;
          return;
        }

        this.session = session;
        this.buildViewModel(session);
        this.cdr.markForCheck();
      },
      error: async () => {
        this.loadError = 'Unable to load this session right now.';
        this.session = undefined;

        const toast = await this.toastController.create({
          message: 'Unable to load workout details.',
          duration: 2500,
          color: 'danger',
          position: 'bottom',
        });
        await toast.present();
      },
      complete: () => {
        this.isLoading = false;
      },
    });
  }

  private buildViewModel(session: workoutSession) {
    const groupMap = new Map<string, ExerciseGroupView>();
    let totalVolume = 0;
    let totalSets = 0;
    let totalReps = 0;
    let totalTimeSeconds = 0;
    let topSet: TopSetView | undefined;
    this.muscleHeatmap = this.emptyHeatmap();

    session.exerciseLogs.forEach((log: ExerciseLog, index: number) => {
      const exerciseId = log.exerciseId?.toString() || 'unknown';
      const exerciseInfo = this.exerciseLookup.get(exerciseId);

      if (!groupMap.has(exerciseId)) {
        groupMap.set(exerciseId, {
          exerciseId,
          exerciseName: exerciseInfo?.exerciseName || log.exerciseName || 'Unknown Exercise',
          exerciseImage: exerciseInfo?.exerciseImage || '',
          muscleGroup: exerciseInfo?.muscleGroup || '',
          primaryMuscle: exerciseInfo?.primaryMuscle || '',
          exerciseType: exerciseInfo?.exerciseType || '',
          totalSets: 0,
          totalReps: 0,
          totalVolume: 0,
          bestWeight: 0,
          sets: [],
          order: index,
        });
      }

      const group = groupMap.get(exerciseId)!;
      const reps = log.reps ?? 0;
      const weight = log.weight ?? 0;
      const timeSeconds = log.timeInSeconds ?? 0;
      const hasWeight = weight > 0;
      const hasTimed = timeSeconds > 0;

      const displayVolume = reps > 0 && hasWeight ? reps * weight : 0;

      const heatmapVolume = this.estimateHeatmapVolume(reps, weight, timeSeconds);

      const region = this.resolveMuscleRegion(
        exerciseInfo?.muscleGroup || '',
        exerciseInfo?.primaryMuscle || ''
      );

      group.totalSets += 1;
      group.totalReps += reps;
      group.totalVolume += displayVolume;
      group.bestWeight = Math.max(group.bestWeight, weight);

      totalSets += 1;
      totalReps += reps;
      totalVolume += displayVolume;
      totalTimeSeconds += timeSeconds;

      if (region && heatmapVolume > 0) {
        this.muscleHeatmap[region] += heatmapVolume;
      }

      if (hasWeight && reps > 0) {
        if (!topSet || weight > topSet.weight) {
          topSet = {
            exerciseName: group.exerciseName,
            weight,
            reps,
          };
        }
      }

      const primary = hasTimed ? this.formatDuration(timeSeconds) : `${reps} reps`;
      const secondary = hasTimed ? 'Timed' : hasWeight ? `${weight} kg` : 'Bodyweight';
      const volumeLabel = displayVolume > 0 ? `${Math.round(displayVolume)} kg` : '-';

      group.sets.push({
        setNumber: log.setNumber,
        primary,
        secondary,
        volume: volumeLabel,
      });
    });

    groupMap.forEach((group) => {
      group.sets.sort((a, b) => a.setNumber - b.setNumber);
    });

    this.exerciseGroups = Array.from(groupMap.values()).sort(
      (a, b) => a.order - b.order
    );

    this.summary = {
      totalVolume,
      totalSets,
      totalReps,
      totalExercises: this.exerciseGroups.length,
      avgLoad: totalReps > 0 ? totalVolume / totalReps : 0,
      totalTimeSeconds,
      topSet,
    };

    this.dayLabel = this.datePipe.transform(session.startTime, 'EEEE') || '';
  }

  private estimateHeatmapVolume(reps: number, weight: number, timeSeconds: number): number {
    if (weight > 0 && reps > 0) {
      return reps * weight;
    }
    if (timeSeconds > 0) {
      const equivalentReps = timeSeconds / SECONDS_PER_EQUIVALENT_REP;
      return equivalentReps * ASSUMED_BODYWEIGHT_KG * BODYWEIGHT_LOAD_COEFFICIENT;
    }
    if (reps > 0) {
      return reps * ASSUMED_BODYWEIGHT_KG * BODYWEIGHT_LOAD_COEFFICIENT;
    }
    return 0;
  }

    private emptyHeatmap(): Record<MuscleRegion, number> {
    return {
      chest: 0,
      shoulders: 0,
      biceps: 0,
      triceps: 0,
      forearms: 0,
      core: 0,
      quads: 0,
      hamstrings: 0,
      calves: 0,
      back: 0,
    };
  }

  private resolveMuscleRegion(muscleGroup: string, primaryMuscle: string): MuscleRegion | null {
    const group = muscleGroup.toLowerCase();
    const primary = primaryMuscle.toLowerCase();

    const fromPrimary = this.mapMuscleText(primary);
    if (fromPrimary) {
      return fromPrimary;
    }

    return this.mapMuscleText(group);
  }

  private mapMuscleText(value: string): MuscleRegion | null {
  if (!value) {
    return null;
  }
  if (value.includes('chest') || value.includes('pectoral')) {
    return 'chest';
  }
  if (value.includes('back') || value.includes('lats') || value.includes('latissimus') || value.includes('rhomboid') || value.includes('trapezius')) {
    return 'back';
  }
  if (value.includes('shoulder') || value.includes('deltoid')) {
    return 'shoulders';
  }
  if (value.includes('forearm')  || value.includes('forearms') || value.includes('arms') || value.includes('arm')) {
    return 'forearms';
  }
  if (value.includes('bicep') || value.includes('biceps')) {
    return 'biceps';
  }
  if (value.includes('tricep') || value.includes('triceps')) {
    return 'triceps';
  }
  if (value.includes('core') || value.includes('ab') || value.includes('abdominal')) {
    return 'core';
  }
  if (value.includes('quad') || value.includes('quads')) {
    return 'quads';
  }
  if (value.includes('hamstring') || value.includes('hamstrings')) {
    return 'hamstrings';
  }
  if (value.includes('calf') || value.includes('calve') || value.includes('calves')) {
    return 'calves';
  }
  if (value.includes('leg') || value.includes('legs')) {
    return 'quads';
  }
  return null;
}

  formatDuration(totalSeconds: number) {
    if (!totalSeconds || totalSeconds <= 0) {
      return '0s';
    }

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = Math.floor(totalSeconds % 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }

    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    }

    return `${seconds}s`;
  }

  getActionSheetDeleteButton() {
    return [
      {
        text: 'Delete Session',
        role: 'destructive',
        icon: 'trash-outline',
        data: { action: 'delete' },
      },
      {
        text: 'Edit Session',
        role: 'edit',
        icon: 'pencil-outline',
        data: { action: 'edit' },
      },
      {
        text: 'Cancel',
        role: 'cancel',
        data: {
          action: 'cancel',
        },
      },
    ];
  }

  deleteActionHandler( event: CustomEvent<OverlayEventDetail>) {
    // console.log('Action sheet dismissed with role:', event.detail.role);
    if (event.detail.role === 'destructive') {
      // console.log('Delete action confirmed for sessionId:', this.session?.sessionId);
      this.presentDeleteAlert(event, this.session?.sessionId);
    }else if (event.detail.role === 'edit') {
      // console.log('Edit action confirmed for sessionId:', this.session?.sessionId);
      this.router.navigate(['/edit-workout-session'], {
        // queryParams: { split_id: this.currentSessionSplitId },
        queryParams: { session_id: this.session?.sessionId },
      });
    }
  }

  async presentDeleteAlert( event: CustomEvent<OverlayEventDetail>, sessionId: number | undefined,) {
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
            this.handleDeleteClick(event, sessionId);
          },
        },
      ],
    });
    await alert.present();
  }

  public alertButtons = [
    {
      text: 'Cancel',
      role: 'cancel',
      handler: () => {
        // console.log('Alert canceled');
      },
    },
    {
      text: 'OK',
      role: 'confirm',
      handler: () => {
        // console.log('Alert confirmed');
      },
    },
  ];

  async handleDeleteClick( event: CustomEvent<OverlayEventDetail>, sessionId: number | undefined ) {
    const loading = await this.loadingController.create({
      message: 'Deleting Session',
      spinner: 'crescent',
    });
    await loading.present();
    if (event.detail.role === 'destructive' && sessionId !== undefined) {
      this.workoutService.deleteWorkoutSession(sessionId).subscribe({
        next: async () => {
          const toast = await this.toastController.create({
            message: 'Session Deleted Successfully.',
            duration: 3000,
            color: 'success',
            position: 'bottom',
            swipeGesture: 'vertical',
          });
          this.goBack();
          await toast.present();
        },
        error: (err) => {
          console.error('Error deleting session:', err);
        },
        complete: async () => {
          await loading.dismiss();
        },
      });
    }
  }
}
