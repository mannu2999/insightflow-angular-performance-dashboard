import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { forkJoin, map } from "rxjs";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";

import { BadApiService } from "../../../services/api/bad-api.service";
import { PerformanceMetricsService } from "../../../services/metrics/performance-metrics.service";
import { DashboardPostAnalytics, User } from "../../../shared/models/models";
import { SharedMaterialModule } from "../../../shared/shared-material.module";

@Component({
  selector: "app-bad-dashboard-analytics",
  templateUrl: "./bad-dashboard-analytics.component.html",
  styleUrls: ["./bad-dashboard-analytics.component.scss"],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, SharedMaterialModule],
})
export class BadDashboardAnalyticsComponent {
  private readonly badApi = inject(BadApiService);
  private readonly metrics = inject(PerformanceMetricsService);
  private readonly destroyRef = inject(DestroyRef);

  readonly displayedColumns = ["postId", "title", "commentCount"];

  loading = true;
  userName = "";
  analytics: DashboardPostAnalytics[] | null = null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ngOnInit(): void {
    // NOTE: This “Bad Mode” intentionally demonstrates nested subscriptions
    // and redundant API calls. It is intentionally not representative of
    // production-quality Angular code.
    this.metrics.startRun("bad");
    this.loading = true;
    this.analytics = null;

    this.badApi
      .getUser(1)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (user: User) => {
          // Redundant user call (anti-pattern demo).
          this.badApi
            .getUser(1)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
              next: () => {
                this.userName = user.name;

                this.badApi
                  .getPostsByUserId(user.id)
                  .pipe(takeUntilDestroyed(this.destroyRef))
                  .subscribe({
                    next: (postsA) => {
                      // Redundant posts call.
                      this.badApi
                        .getPostsByUserId(user.id)
                        .pipe(takeUntilDestroyed(this.destroyRef))
                        .subscribe({
                          next: (postsB) => {
                            const topPosts = postsA.slice(0, 5);
                            const postIds = topPosts.map((p) => p.id);

                            if (postIds.length === 0) {
                              this.analytics = [];
                              this.loading = false;
                              this.metrics.endRun("bad");
                              return;
                            }

                            // Nested redundant comments calls for first post.
                            this.badApi
                              .getCommentsByPostId(postIds[0])
                              .pipe(takeUntilDestroyed(this.destroyRef))
                              .subscribe({
                                next: (comments0) => {
                                  this.badApi
                                    .getCommentsByPostId(postIds[0])
                                    .pipe(takeUntilDestroyed(this.destroyRef))
                                    .subscribe({
                                      next: (/* comments0Dup */) => {
                                        const remainingIds = postIds.slice(1);
                                        if (remainingIds.length === 0) {
                                          this.analytics = topPosts.map(
                                            (post) => ({
                                              postId: post.id,
                                              title: post.title,
                                              commentCount: comments0.length,
                                            })
                                          );
                                          this.loading = false;
                                          this.metrics.endRun("bad");
                                          return;
                                        }

                                        // Use forkJoin for the remaining posts,
                                        // but keep the earlier nested-subscribe anti-pattern.
                                        forkJoin(
                                          remainingIds.map((id) =>
                                            this.badApi
                                              .getCommentsByPostId(id)
                                              .pipe(takeUntilDestroyed(this.destroyRef))
                                          )
                                        )
                                          .pipe(
                                            map((remainingCommentArrays) =>
                                              topPosts.map((post, i) => {
                                                if (i === 0) {
                                                  return {
                                                    postId: post.id,
                                                    title: post.title,
                                                    commentCount:
                                                      comments0.length,
                                                  };
                                                }

                                                const remainingIndex = i - 1;
                                                const commentsForPost =
                                                  remainingCommentArrays[
                                                    remainingIndex
                                                  ] ?? [];

                                                return {
                                                  postId: post.id,
                                                  title: post.title,
                                                  commentCount:
                                                    commentsForPost.length,
                                                };
                                              })
                                            )
                                          )
                                          .subscribe({
                                            next: (analytics) => {
                                              this.analytics = analytics;
                                              this.loading = false;
                                              this.metrics.endRun("bad");
                                            },
                                            error: (err) => {
                                              // eslint-disable-next-line no-console
                                              console.error(
                                                "[InsightFlow] Bad dashboard failed:",
                                                err
                                              );
                                              this.loading = false;
                                              this.metrics.endRun("bad");
                                            },
                                          });
                                      },
                                      error: (err) => {
                                        // eslint-disable-next-line no-console
                                        console.error(
                                          "[InsightFlow] Bad dashboard failed:",
                                          err
                                        );
                                        this.loading = false;
                                        this.metrics.endRun("bad");
                                      },
                                    });
                                },
                                error: (err) => {
                                  // eslint-disable-next-line no-console
                                  console.error(
                                    "[InsightFlow] Bad dashboard failed:",
                                    err
                                  );
                                  this.loading = false;
                                  this.metrics.endRun("bad");
                                },
                              });
                          },
                          error: (err) => {
                            // eslint-disable-next-line no-console
                            console.error(
                              "[InsightFlow] Bad dashboard failed:",
                              err
                            );
                            this.loading = false;
                            this.metrics.endRun("bad");
                          },
                        });
                    },
                    error: (err) => {
                      // eslint-disable-next-line no-console
                      console.error(
                        "[InsightFlow] Bad dashboard failed:",
                        err
                      );
                      this.loading = false;
                      this.metrics.endRun("bad");
                    },
                  });
              },
              error: (err) => {
                // eslint-disable-next-line no-console
                console.error(
                  "[InsightFlow] Bad dashboard failed:",
                  err
                );
                this.loading = false;
                this.metrics.endRun("bad");
              },
            });
        },
        error: (err) => {
          // eslint-disable-next-line no-console
          console.error("[InsightFlow] Bad dashboard failed:", err);
          this.loading = false;
          this.metrics.endRun("bad");
        },
      });
  }

  readonly trackBySummary = (_: number, item: { key: string }) => item.key;

  get summaryCards(): { key: string; label: string; value: string }[] {
    const totalComments = this.analytics?.reduce(
      (acc, p) => acc + p.commentCount,
      0
    );
    return [
      { key: "user", label: "User", value: this.userName || "—" },
      {
        key: "posts",
        label: "Top Posts",
        value: String(this.analytics?.length ?? 0),
      },
      {
        key: "comments",
        label: "Total Comments",
        value: String(totalComments ?? 0),
      },
    ];
  }

}

