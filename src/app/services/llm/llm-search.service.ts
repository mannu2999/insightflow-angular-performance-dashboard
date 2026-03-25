import { Injectable } from "@angular/core";
import { Observable, of, timer } from "rxjs";
import { catchError, finalize, map, shareReplay, tap } from "rxjs/operators";

import { SearchResult } from "../../shared/models/models";

interface SearchDoc {
  id: string;
  title: string;
  body: string;
  tags: string[];
}

const DOCS: SearchDoc[] = [
  {
    id: "doc-1",
    title: "API latency playbook",
    body: "Learn how to measure, cache, and deduplicate API calls to avoid wasted network work. Focus on reducing tail latency and improving responsiveness.",
    tags: ["api", "performance", "caching"],
  },
  {
    id: "doc-2",
    title: "RxJS cancellation patterns",
    body: "Using switchMap for in-flight cancellation is essential for responsive UIs and LLM-style request streams. Pair it with debounceTime for fewer calls.",
    tags: ["rxjs", "cancellation", "switchMap"],
  },
  {
    id: "doc-3",
    title: "Change detection strategy",
    body: "OnPush change detection can reduce unnecessary re-renders. Combine OnPush with async pipes and immutable view-models.",
    tags: ["angular", "change-detection", "OnPush"],
  },
  {
    id: "doc-4",
    title: "LLM search evaluation",
    body: "Design a search experience by simulating LLM ranking. Pre-filter candidates then apply a lightweight scoring function to produce stable results.",
    tags: ["llm", "search", "ranking"],
  },
  {
    id: "doc-5",
    title: "Observability for APIs",
    body: "Interceptors can record duration and success rates across the app. Use these signals to compare before/after performance in demos.",
    tags: ["observability", "interceptor", "metrics"],
  },
  // Add a few more docs for a richer demo dataset.
  {
    id: "doc-6",
    title: "Portfolio: Bad vs Optimized",
    body: "Show how nested subscriptions cause redundant calls and hard-to-debug flows. Then fix it with forkJoin, switchMap, and caching.",
    tags: ["portfolio", "bad", "optimized"],
  },
  {
    id: "doc-7",
    title: "Cache keys that matter",
    body: "Deduplicate requests by using stable cache keys. Include params and normalized identifiers to ensure correctness.",
    tags: ["caching", "deduplication"],
  },
  {
    id: "doc-8",
    title: "Debounce and distinctUntilChanged",
    body: "Debounce input to avoid spamming an LLM. Use distinctUntilChanged to prevent repeated processing for identical queries.",
    tags: ["debounce", "distinctUntilChanged", "llm"],
  },
];

@Injectable({ providedIn: "root" })
export class LlmSearchService {
  // Completed results cache by normalized query.
  private readonly completedCache = new Map<string, SearchResult[]>();
  // In-flight requests so concurrent callers share the same work.
  private readonly inFlight = new Map<string, Observable<SearchResult[]>>();

  search(query: string): Observable<SearchResult[]> {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return of([]);

    const cached = this.completedCache.get(normalized);
    if (cached) return of(cached);

    const existing = this.inFlight.get(normalized);
    if (existing) return existing;

    const request$ = timer(this.randomDelayMs()).pipe(
      map(() => this.rankDocuments(normalized)),
      tap((results) => this.completedCache.set(normalized, results)),
      catchError(() => of([] as SearchResult[])),
      finalize(() => {
        // If a request was cancelled before completion, it will be removed here too.
        this.inFlight.delete(normalized);
      }),
      // If multiple subscribers request the same query while in-flight, share work.
      shareReplay({ bufferSize: 1, refCount: true })
    );

    this.inFlight.set(normalized, request$);
    return request$;
  }

  private randomDelayMs(): number {
    return 1000 + Math.floor(Math.random() * 1000); // 1–2 seconds
  }

  private rankDocuments(normalizedQuery: string): SearchResult[] {
    const tokens = normalizedQuery.split(/\\s+/).filter(Boolean);

    const scored = DOCS.map((doc) => {
      const hayTitle = doc.title.toLowerCase();
      const hayBody = doc.body.toLowerCase();
      const hayTags = doc.tags.join(" ").toLowerCase();

      let score = 0;
      for (const t of tokens) {
        if (hayTitle.includes(t)) score += 6;
        if (hayBody.includes(t)) score += 3;
        if (hayTags.includes(t)) score += 2;
      }

      return { doc, score };
    })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);

    return scored.map(({ doc, score }) => {
      const summary = this.makeSummary(doc.body, tokens);
      return {
        id: doc.id,
        title: doc.title,
        summary,
        score,
      };
    });
  }

  private makeSummary(body: string, tokens: string[]): string {
    const lower = body.toLowerCase();
    const idx = tokens
      .map((t) => lower.indexOf(t))
      .filter((i) => i >= 0)
      .sort((a, b) => a - b)[0];

    if (idx === undefined) {
      return body.slice(0, 140) + (body.length > 140 ? "..." : "");
    }

    const start = Math.max(0, idx - 40);
    const end = Math.min(body.length, start + 170);
    return body.slice(start, end) + (end < body.length ? "..." : "");
  }
}

