import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { delay } from "rxjs/operators";

import { ApiService } from "./api.service";
import { Comment, Post, Todo, User } from "../../shared/models/models";

@Injectable({ providedIn: "root" })
export class BadApiService {
  // Intentionally slow to make the "Bad Mode" clearly worse.
  private readonly artificialDelayRangeMs = { min: 500, max: 1100 };

  constructor(private readonly api: ApiService) {}

  private withArtificialDelay<T>(source$: Observable<T>): Observable<T> {
    const ms =
      this.artificialDelayRangeMs.min +
      Math.floor(
        Math.random() *
          (this.artificialDelayRangeMs.max - this.artificialDelayRangeMs.min)
      );
    return source$.pipe(delay(ms));
  }

  getUsers(): Observable<User[]> {
    return this.withArtificialDelay(this.api.getUsers());
  }

  getUser(userId: number): Observable<User> {
    return this.withArtificialDelay(this.api.getUser(userId));
  }

  getPostsByUserId(userId: number): Observable<Post[]> {
    return this.withArtificialDelay(this.api.getPostsByUserId(userId));
  }

  getCommentsByPostId(postId: number): Observable<Comment[]> {
    return this.withArtificialDelay(this.api.getCommentsByPostId(postId));
  }

  getTodosByUserId(userId: number): Observable<Todo[]> {
    return this.withArtificialDelay(this.api.getTodosByUserId(userId));
  }
}

