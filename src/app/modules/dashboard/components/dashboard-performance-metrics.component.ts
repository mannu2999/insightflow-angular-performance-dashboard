import { ChangeDetectionStrategy, Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { map, Observable } from "rxjs";

import { PerformanceMetricsService } from "../../../services/metrics/performance-metrics.service";
import { SharedMaterialModule } from "../../../shared/shared-material.module";

type VmTone = "good" | "bad" | "neutral";

interface MetricsUiVm {
  badApiCalls: number;
  optimizedApiCalls: number;
  apiCallsImpactText: string;

  badTotalLoadText: string;
  optimizedTotalLoadText: string;
  loadImpactText: string;
  loadImpactTone: VmTone;

  lastBadRunText: string;
  lastOptimizedRunText: string;
}

@Component({
  selector: "app-dashboard-performance-metrics",
  templateUrl: "./dashboard-performance-metrics.component.html",
  styleUrls: ["./dashboard-performance-metrics.component.scss"],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, SharedMaterialModule],
})
export class DashboardPerformanceMetricsComponent {
  readonly vm$: Observable<MetricsUiVm>;

  constructor(private readonly metrics: PerformanceMetricsService) {
    this.vm$ = this.metrics.metrics$.pipe(
      map((m) => {
        const bad = m.bad;
        const optimized = m.optimized;

        const badTotalMs = bad.totalLoadTimeMs;
        const optimizedTotalMs = optimized.totalLoadTimeMs;

        const badTotalLoadText =
          badTotalMs === null ? "—" : `${badTotalMs}ms`;
        const optimizedTotalLoadText =
          optimizedTotalMs === null ? "—" : `${optimizedTotalMs}ms`;

        const apiCallsDelta = bad.apiCalls - optimized.apiCalls; // positive = fewer calls
        const apiCallsImpactText =
          apiCallsDelta === 0 ? "Same API calls" : apiCallsDelta > 0
            ? `${apiCallsDelta} fewer calls in Optimized`
            : `${Math.abs(apiCallsDelta)} more calls in Optimized`;

        const bothHaveLoadTimes =
          badTotalMs !== null && optimizedTotalMs !== null;

        let loadImpactText = "Run Bad Mode + Optimized Mode to compare";
        let loadImpactTone: VmTone = "neutral";

        if (bothHaveLoadTimes) {
          const deltaMs = badTotalMs - optimizedTotalMs; // positive = optimized faster
          if (deltaMs === 0) {
            loadImpactText = "Same total load time";
            loadImpactTone = "neutral";
          } else if (deltaMs > 0) {
            const pct = (deltaMs / badTotalMs) * 100;
            loadImpactText = `${deltaMs}ms (${Math.round(pct)}% faster)`;
            loadImpactTone = "good";
          } else {
            const slowerMs = Math.abs(deltaMs);
            const pct = (slowerMs / badTotalMs) * 100;
            loadImpactText = `${slowerMs}ms (${Math.round(pct)}% slower)`;
            loadImpactTone = "bad";
          }
        }

        return {
          badApiCalls: bad.apiCalls,
          optimizedApiCalls: optimized.apiCalls,
          apiCallsImpactText,

          badTotalLoadText,
          optimizedTotalLoadText,
          loadImpactText,
          loadImpactTone,

          lastBadRunText: formatEpochMs(bad.lastRunAt),
          lastOptimizedRunText: formatEpochMs(optimized.lastRunAt),
        };
      })
    );
  }
}

function formatEpochMs(epochMs: number | null): string {
  if (!epochMs) return "—";
  const d = new Date(epochMs);
  return d.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

