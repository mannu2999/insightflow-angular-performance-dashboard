import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";

import { MatButtonToggleModule } from "@angular/material/button-toggle";

import { SharedMaterialModule } from "../../shared/shared-material.module";

import { DashboardRoutingModule } from "./dashboard-routing.module";
import { BadDashboardAnalyticsComponent } from "./components/bad-dashboard-analytics.component";
import { OptimizedDashboardAnalyticsComponent } from "./components/optimized-dashboard-analytics.component";
import { DashboardPageComponent } from "./components/dashboard-page.component";
import { DashboardPerformanceMetricsComponent } from "./components/dashboard-performance-metrics.component";

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    DashboardRoutingModule,
    SharedMaterialModule,
    MatButtonToggleModule,
    DashboardPageComponent,
    OptimizedDashboardAnalyticsComponent,
    BadDashboardAnalyticsComponent,
    DashboardPerformanceMetricsComponent,
  ],
})
export class DashboardModule {}

