import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
// Adjust the path and property name to match your environment file.
import { environment } from '../../environments/environment';

export type BackendStatus = 'idle' | 'waking' | 'ready' | 'failed';

/**
 * Fires one fire-and-forget request to /health/ready when the app opens.
 * This wakes Render and warms Neon + Redis. It never blocks the UI and
 * never throws; the status is exposed only if a screen wants to show it.
 */
@Injectable({ providedIn: 'root' })
export class WarmupService {
  private readonly statusSubject = new BehaviorSubject<BackendStatus>('idle');
  readonly status$ = this.statusSubject.asObservable();

  private started = false;

  start(): void {
    if (this.started) return;
    this.started = true;
    this.statusSubject.next('waking');

    const controller = new AbortController();
    // A cold Render wake can take about a minute, so allow generous time.
    const timeoutId = setTimeout(() => controller.abort(), 90_000);

    fetch(`${environment.apiUrl}/health/ready`, {
      signal: controller.signal,
      cache: 'no-store',
    })
      .then((res) => this.statusSubject.next(res.ok ? 'ready' : 'failed'))
      .catch(() => this.statusSubject.next('failed'))
      .finally(() => clearTimeout(timeoutId));
  }
}