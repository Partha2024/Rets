import { Component, AfterViewInit, Input, ChangeDetectorRef } from '@angular/core';
import { WorkoutService, workoutSession } from '../../../../services/workoutSession.service';
import { ApiTimingService, ApiTiming } from '@/app/services/timing.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-activity-calendar',
  templateUrl: './activity-calendar.component.html',
  styleUrls: ['./activity-calendar.component.scss'],
})
export class ActivityCalendarComponent  implements AfterViewInit {

  constructor(
    private timingService: ApiTimingService,
    private cdr: ChangeDetectorRef,
    private workoutService: WorkoutService,
  ) { }
  ngAfterViewInit(): void {
    throw new Error('Method not implemented.');
  }

  private _workoutSessions: workoutSession[] = [];
  timings$!: Observable<ApiTiming[]>;

  @Input()
  set workoutSessions(value: workoutSession[]) {
    this._workoutSessions = value.reverse();
  }

  currentMonthDate: Date = new Date();
  weekdays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  calendarDays: { date: number | null, level: number }[] = [];
  isLoading = false;

  AfterViewInit() {
    this.timings$ = this.timingService.timings$;
    this.loadWorkoutSessions();
  }

  loadWorkoutSessions() {
    this.isLoading = true;
    this.workoutService.getWorkoutSessions().subscribe({
      next: (sessions) => {
        this._workoutSessions = sessions;
        this.generateCalendar();
        this.cdr.markForCheck();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load workout sessions', err);
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  generateCalendar() {
    this.calendarDays = [];
    const year = this.currentMonthDate.getFullYear();
    const month = this.currentMonthDate.getMonth();

    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Fill empty padding days before the 1st of the month
    for (let i = 0; i < firstDayIndex; i++) {
      this.calendarDays.push({ date: null, level: 0 });
    }

    // Fill the actual days of the month
    for (let i = 1; i <= daysInMonth; i++) {
        const currentDateStr = new Date(year, month, i).toDateString();
        
        // Find sessions for this day
        const sessionsToday = this._workoutSessions.filter(session => {
            const sessionDateStr = new Date(session.startTime).toDateString();
            return sessionDateStr === currentDateStr;
        });

        // Determine level based on presence of sessions (single color logic)
        let level = 0;
        if (sessionsToday.length > 0) {
          level = 1;
        }

        this.calendarDays.push({ date: i, level });
    }
    
    this.cdr.markForCheck();
  }

    get hasPrevMonth(): boolean {
    const startOfCurrentMonth = new Date(this.currentMonthDate.getFullYear(), this.currentMonthDate.getMonth(), 1);
    return this._workoutSessions.some(s => new Date(s.startTime) < startOfCurrentMonth);
  }

  get hasNextMonth(): boolean {
    const startOfNextMonth = new Date(this.currentMonthDate.getFullYear(), this.currentMonthDate.getMonth() + 1, 1);
    return this._workoutSessions.some(s => new Date(s.startTime) >= startOfNextMonth);
  }

  prevMonth() {
    if (this.hasPrevMonth) {
      this.currentMonthDate = new Date(this.currentMonthDate.getFullYear(), this.currentMonthDate.getMonth() - 1, 1);
      this.generateCalendar();
    }
  }

  nextMonth() {
    if (this.hasNextMonth) {
      this.currentMonthDate = new Date(this.currentMonthDate.getFullYear(), this.currentMonthDate.getMonth() + 1, 1);
      this.generateCalendar();
    }
  }


}
