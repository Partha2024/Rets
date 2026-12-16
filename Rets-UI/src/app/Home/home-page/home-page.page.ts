import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { WorkoutService, workoutSession } from '../../services/workoutSession.service';
import { OverlayEventDetail } from '@ionic/core';
import { PopoverController, ToastController, RefresherCustomEvent, AlertController, LoadingController, MenuController } from '@ionic/angular';
import { DatePipe } from '@angular/common';
import { ExerciseService, Exercise, WeightCalculationType } from '../../services/exercise.service'; 
import { forkJoin } from 'rxjs';

interface DisplaySession {
  sessionId: number | undefined;
  splitName: string;
  startTime: string;
  totalVolume: number;
  totalSets: number;
  exercises: any[];
  day: string;
}

@Component({
  selector: 'app-home-page',
  templateUrl: './home-page.page.html',
  styleUrls: ['./home-page.page.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [DatePipe],
})
export class HomePagePage implements OnInit {
  splitName?: string;
  workoutSessions: workoutSession[] = [];
  // groupedSessions: any[] = []; // Replaced by displaySessions
  allSessions: DisplaySession[] = []; // Master copy
  displaySessions: DisplaySession[] = []; // Filtered/Sorted copy

  isRefreshing: boolean = false;
  isLoading: boolean = true;

  // Filter & Sort State
  sortBy: 'date-desc' | 'date-asc' = 'date-desc';
  filterType: 'all' | 'split' | 'day' = 'all';
  selectedSplitFilter: string = '';
  selectedDayFilter: string = '';

  availableSplits: string[] = [];
  availableDays: string[] = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ];

  exercises: Exercise[] = [];

  constructor(
    private workoutService: WorkoutService,
    private toastController: ToastController,
    private alertController: AlertController,
    private loadingController: LoadingController,
    private menu: MenuController,
    private datePipe: DatePipe,
    private cdr: ChangeDetectorRef,
    private exerciseService: ExerciseService,
  ) {}

  // ngOnInit() {
  //   this.exerciseService.getExercises().subscribe({
  //     next: (data) => {
  //       this.exercises = data;
  //       this.cdr.markForCheck();
  //     },
  //     error: (err) => {
  //       console.error('Error loading Exercises:', err);
  //     },
  //   });
  //   //fetching split data from db
  //   this.workoutService.getWorkoutSessions().subscribe({
  //     next: (data) => {
  //       this.workoutSessions = data;
  //       this.isLoading = false;
  //       this.cdr.markForCheck();
  //       this.processSessions();
  //     },
  //     error: (err) => {
  //       this.isLoading = false;
  //       this.cdr.markForCheck();
  //       console.error('Error loading exercises:', err);
  //     },
  //   });
  // }

  ngOnInit() {
    forkJoin({ exercises: this.exerciseService.getExercises(), sessions: this.workoutService.getWorkoutSessions() }).subscribe({
      next: ({ exercises, sessions }) => {
        this.exercises = exercises;
        this.workoutSessions = sessions;
        this.isLoading = false;
        this.processSessions();
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.isLoading = false;
        this.cdr.markForCheck();
        console.error('Error loading home data:', err);
      },
    });
  }

  processSessions() {
    this.allSessions = this.workoutSessions.map((session) => {
      const exerciseMap = new Map<string, { count: number }>();

      session.exerciseLogs.forEach((log) => {
        const id = log.exerciseId.toString();
        if (exerciseMap.has(id)) {
          exerciseMap.get(id)!.count += 1;
        } else {
          exerciseMap.set(id, { count: 1 });
        }
      });

      const exercises = Array.from(exerciseMap.entries()).map(([id, data]) => {
        const exercise = this.exercises.find((e) => e.exerciseId === id);
        return {
          exerciseId: id,
          exerciseName: exercise?.exerciseName || 'Unknown',
          exerciseImage: exercise?.exerciseImage || '',
          numberOfSets: data.count.toString(),
        };
      });

      let totalSets = session.exerciseLogs.length;
      var totalVolume = 0;
      const exerciseMaps = Object.fromEntries(
        this.exercises.map(ex => [ex.exerciseId, ex])
      );
      session.exerciseLogs.forEach((log: any) => {
        const exercise = exerciseMaps[log.exerciseId];        
        if (log.reps == null || log.weight == null) return;
        if (!exercise) return;
        
        if(exercise.weightCalculationType === WeightCalculationType.REPS_ONLY) totalVolume += log.reps;
        else if(exercise.weightCalculationType === WeightCalculationType.TIME_HOLD) totalVolume += 75 * log.time;
        else if(exercise.weightCalculationType === WeightCalculationType.MACHINE_STACK) totalVolume += log.weight*log.reps;
        else if(exercise.weightCalculationType === WeightCalculationType.PER_SIDE_BARBELL) totalVolume += ((log.weight * 2) + 20)*log.reps;
        else if(exercise.weightCalculationType === WeightCalculationType.PER_HAND_DUMBBELL) totalVolume += (log.weight * 2)*log.reps;
      });

      return {
        sessionId: session.sessionId,
        splitName: session.split.splitName,
        startTime: session.startTime,
        totalVolume,
        totalSets,
        exercises,
        day: this.datePipe.transform(session.startTime, 'EEEE') || '',
      };
    });

    // Extract available options for filters
    this.availableSplits = [
      ...new Set(this.allSessions.map((s) => s.splitName)),
    ].sort();

    this.applySortAndFilter();
  }

  onSortChange(event: any) {
    this.sortBy = event.detail.value;
    this.applySortAndFilter();
  }

  applyFilter(type: 'all' | 'split' | 'day', value: string = '') {
    // console.log("apply filter called");
    this.filterType = type;
    if (type === 'split') {
      this.selectedSplitFilter = value;
      this.selectedDayFilter = '';
    } else if (type === 'day') {
      this.selectedDayFilter = value;
      this.selectedSplitFilter = ''; // Reset others
    } else {
      this.selectedSplitFilter = 'all';
      this.selectedDayFilter = '';
    }
    this.applySortAndFilter();
    this.menu.close(); // Close menu after selection
  }

  applySortAndFilter() {
    let tempSessions = [...this.allSessions];

    // 1. Filter
    if (this.filterType === 'split' && this.selectedSplitFilter) {
      tempSessions = tempSessions.filter(
        (s) => s.splitName === this.selectedSplitFilter,
      );
    } else if (this.filterType === 'day' && this.selectedDayFilter) {
      tempSessions = tempSessions.filter(
        (s) => s.day === this.selectedDayFilter,
      );
    }

    // 2. Sort
    tempSessions.sort((a, b) => {
      const dateA = new Date(a.startTime).getTime();
      const dateB = new Date(b.startTime).getTime();
      return this.sortBy === 'date-desc' ? dateB - dateA : dateA - dateB;
    });

    this.displaySessions = tempSessions;
    // this.cd.detectChanges(); 
  }

  doRefresh(event: RefresherCustomEvent) {
    this.isRefreshing = true;
    setTimeout(() => {
      window.location.reload();
      this.isRefreshing = false;
      event.target.complete();
    }, 1000);
  }

  toggleSort() {
    this.sortBy = this.sortBy === 'date-desc' ? 'date-asc' : 'date-desc';
    this.applySortAndFilter();
  }
}
