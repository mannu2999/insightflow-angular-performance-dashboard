import { Injectable } from "@angular/core";
import { Observable, throwError } from "rxjs";
import { catchError, shareReplay } from "rxjs/operators";

import { ApiService } from "./api.service";
import { Comment, Post, Todo, User } from "../../shared/models/models";

type CacheKey = string;

@Injectable({ providedIn: "root" })
export class OptimizedApiService {
  // Simple per-instance cache; kept in memory for demo purposes.
  private readonly cache = new Map<CacheKey, Observable<unknown>>();

  constructor(private readonly api: ApiService) {}

  private cachedRequest<T>(key: CacheKey, factory: () => Observable<T>) {
    const existing = this.cache.get(key);
    if (existing) return existing as Observable<T>;

    // shareReplay ensures:
    // - request deduplication (multiple subscribers share the same HTTP call)
    // - caching (result is replayed to future subscribers)
    const shared$ = factory().pipe(
      shareReplay({ bufferSize: 1, refCount: false }),
      // If a request fails, remove it from cache so a retry can succeed.
      catchError((err) => {
        this.cache.delete(key);
        return throwError(() => err);
      })
    );
    this.cache.set(key, shared$);
    return shared$;
  }

  getUsers(): Observable<User[]> {
    return this.cachedRequest("users", () => this.api.getUsers());
  }

  getUser(userId: number): Observable<User> {
    return this.cachedRequest(`user:${userId}`, () =>
      this.api.getUser(userId)
    );
  }

  getPostsByUserId(userId: number): Observable<Post[]> {
    return this.cachedRequest(`postsByUser:${userId}`, () =>
      this.api.getPostsByUserId(userId)
    );
  }

  getCommentsByPostId(postId: number): Observable<Comment[]> {
    return this.cachedRequest(`commentsByPost:${postId}`, () =>
      this.api.getCommentsByPostId(postId)
    );
  }

  getTodosByUserId(userId: number): Observable<Todo[]> {
    return this.cachedRequest(`todosByUser:${userId}`, () =>
      this.api.getTodosByUserId(userId)
    );
  }
}

