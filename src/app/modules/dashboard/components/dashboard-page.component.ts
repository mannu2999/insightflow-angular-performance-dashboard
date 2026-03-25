import { ChangeDetectionStrategy, Component } from "@angular/core";
import { CommonModule } from "@angular/common";

import { SharedMaterialModule } from "../../../shared/shared-material.module";
import {
  DashboardMode,
  PerformanceMetricsService,
} from "../../../services/metrics/performance-metrics.service";

import { OptimizedDashboardAnalyticsComponent } from "./optimized-dashboard-analytics.component";
import { BadDashboardAnalyticsComponent } from "./bad-dashboard-analytics.component";
import { DashboardPerformanceMetricsComponent } from "./dashboard-performance-metrics.component";

@Component({
  selector: "app-dashboard-page",
  templateUrl: "./dashboard-page.component.html",
  styleUrls: ["./dashboard-page.component.scss"],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CommonModule,
    SharedMaterialModule,
    OptimizedDashboardAnalyticsComponent,
    BadDashboardAnalyticsComponent,
    DashboardPerformanceMetricsComponent,
  ],
})
export class DashboardPageComponent {
  mode: DashboardMode = "optimized";

  // Expose metrics to child components via the service, but keep a convenient
  // getter for template-driven “before vs after” copy if needed later.
  constructor(_metrics: PerformanceMetricsService) {}

  onModeChange(mode: DashboardMode): void {
    this.mode = mode;
  }
}

