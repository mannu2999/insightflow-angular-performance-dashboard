import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";

export type DashboardMode = "bad" | "optimized";

export interface ModeMetrics {
  apiCalls: number;
  apiTotalDurationMs: number; // sum of per-request durations
  totalLoadTimeMs: number | null;
  lastRunAt: number | null; // epoch ms
}

@Injectable({ providedIn: "root" })
export class PerformanceMetricsService {
  private activeRunMode: DashboardMode | null = null;
  private activeRunStart = 0;
  private activeRunId = 0;

  private readonly metrics: Record<DashboardMode, ModeMetrics> = {
    bad: { apiCalls: 0, apiTotalDurationMs: 0, totalLoadTimeMs: null, lastRunAt: null },
    optimized: { apiCalls: 0, apiTotalDurationMs: 0, totalLoadTimeMs: null, lastRunAt: null },
  };

  private readonly metricsSubject = new BehaviorSubject<
    Record<DashboardMode, ModeMetrics>
  >(this.getMetricsSnapshot());

  readonly metrics$ = this.metricsSubject.asObservable();

  private emit(): void {
    this.metricsSubject.next(this.getMetricsSnapshot());
  }

  startRun(mode: DashboardMode): void {
    this.activeRunMode = mode;
    this.activeRunStart = performance.now();
    this.activeRunId++;

    this.metrics[mode].apiCalls = 0;
    this.metrics[mode].apiTotalDurationMs = 0;
    this.metrics[mode].totalLoadTimeMs = null;
    // keep lastRunAt; set on end

    // Helpful in demos where interceptor logs are noisy.
    // eslint-disable-next-line no-console
    console.log(`[InsightFlow] Starting ${mode.toUpperCase()} run...`);

    this.emit();
  }

  recordApiCall(durationMs: number): void {
    if (!this.activeRunMode) return;

    this.metrics[this.activeRunMode].apiCalls++;
    this.metrics[this.activeRunMode].apiTotalDurationMs += durationMs;
  }

  endRun(mode: DashboardMode): void {
    if (this.activeRunMode !== mode) return;

    const totalLoad = performance.now() - this.activeRunStart;
    this.metrics[mode] = {
      apiCalls: this.metrics[mode].apiCalls,
      apiTotalDurationMs: this.metrics[mode].apiTotalDurationMs,
      totalLoadTimeMs: Math.round(totalLoad),
      lastRunAt: Date.now(),
    };

    this.activeRunMode = null;

    // eslint-disable-next-line no-console
    console.log(
      `[InsightFlow] ${mode.toUpperCase()} run finished: ${this.metrics[mode].apiCalls} API calls in ${this.metrics[mode].totalLoadTimeMs}ms`
    );

    this.emit();
  }

  getMetricsSnapshot(): Record<DashboardMode, ModeMetrics> {
    // Shallow copy to avoid accidental mutation from the UI.
    return {
      bad: { ...this.metrics.bad },
      optimized: { ...this.metrics.optimized },
    };
  }
}

