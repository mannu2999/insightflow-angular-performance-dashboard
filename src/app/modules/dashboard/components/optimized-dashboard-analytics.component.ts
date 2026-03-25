import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { Observable, forkJoin, of } from "rxjs";
import { catchError, finalize, map, switchMap } from "rxjs/operators";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";

import { OptimizedApiService } from "../../../services/api/optimized-api.service";
import { PerformanceMetricsService } from "../../../services/metrics/performance-metrics.service";
import {
  DashboardPostAnalytics,
  User,
} from "../../../shared/models/models";
import { SharedMaterialModule } from "../../../shared/shared-material.module";

type OptimizedDashboardVm = {
  userName: string;
  posts: DashboardPostAnalytics[];
  totalComments: number;
};

@Component({
  selector: "app-optimized-dashboard-analytics",
  templateUrl: "./optimized-dashboard-analytics.component.html",
  styleUrls: ["./optimized-dashboard-analytics.component.scss"],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, SharedMaterialModule],
})
export class OptimizedDashboardAnalyticsComponent {
  private readonly optimizedApi = inject(OptimizedApiService);
  private readonly metrics = inject(PerformanceMetricsService);
  private readonly destroyRef = inject(DestroyRef);

  readonly displayedColumns = ["postId", "title", "commentCount"];

  readonly vm$: Observable<OptimizedDashboardVm> = this.buildVm();

  private buildVm(): Observable<OptimizedDashboardVm> {
    this.metrics.startRun("optimized");

    return this.optimizedApi.getUser(1).pipe(
      switchMap((user: User) =>
        forkJoin({
          postsA: this.optimizedApi.getPostsByUserId(user.id),
          // Duplicate call to demonstrate request deduplication + caching.
          postsB: this.optimizedApi.getPostsByUserId(user.id),
        }).pipe(
          switchMap(({ postsA }) => {
            const topPosts = postsA.slice(0, 5);
            const postIds = topPosts.map((p) => p.id);

            if (postIds.length === 0) {
              return of({
                userName: user.name,
                posts: [],
                totalComments: 0,
              });
            }

            // Request deduplication:
            // - comments are requested for each postId
            // - we intentionally request the FIRST post's comments twice
            const commentRequests$ = postIds.map((id) =>
              this.optimizedApi.getCommentsByPostId(id)
            );
            const redundantFirst$ = this.optimizedApi.getCommentsByPostId(
              postIds[0]
            );

            return forkJoin([...commentRequests$, redundantFirst$]).pipe(
              map((commentArrays) => {
                const uniqueCommentArrays = commentArrays.slice(0, postIds.length);
                const postsAnalytics: DashboardPostAnalytics[] = topPosts.map(
                  (post, i) => ({
                    postId: post.id,
                    title: post.title,
                    commentCount: uniqueCommentArrays[i].length,
                  })
                );
                const totalComments = postsAnalytics.reduce(
                  (acc, p) => acc + p.commentCount,
                  0
                );

                return {
                  userName: user.name,
                  posts: postsAnalytics,
                  totalComments,
                };
              })
            );
          })
        )
      ),
      catchError((err) => {
        // eslint-disable-next-line no-console
        console.error("[InsightFlow] Optimized dashboard failed:", err);
        return of({
          userName: "Unknown",
          posts: [],
          totalComments: 0,
        });
      }),
      finalize(() => this.metrics.endRun("optimized")),
      takeUntilDestroyed(this.destroyRef)
    );
  }

  readonly summaryCards = (vm: OptimizedDashboardVm) => [
    { key: "user", label: "User", value: vm.userName },
    { key: "posts", label: "Top Posts", value: String(vm.posts.length) },
    {
      key: "comments",
      label: "Total Comments",
      value: String(vm.totalComments),
    },
  ];

  readonly trackBySummary = (_: number, card: { key: string }): string =>
    card.key;
}

