import { Injectable } from "@angular/core";
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from "@angular/common/http";
import { Observable } from "rxjs";
import { finalize } from "rxjs/operators";

import { PerformanceMetricsService } from "../../services/metrics/performance-metrics.service";

@Injectable()
export class ApiLoggingInterceptor implements HttpInterceptor {
  constructor(private readonly metrics: PerformanceMetricsService) {}

  intercept(
    req: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    const startedAt = performance.now();

    return next.handle(req).pipe(
      finalize(() => {
        const durationMs = performance.now() - startedAt;

        // Count API calls for the currently active mode (if any).
        this.metrics.recordApiCall(durationMs);

        // Console logging makes the demo more “portfolio friendly”.
        // eslint-disable-next-line no-console
        console.log(
          `[InsightFlow] API ${req.method} ${req.urlWithParams} -> ${Math.round(
            durationMs
          )}ms`
        );
      })
    );
  }
}

