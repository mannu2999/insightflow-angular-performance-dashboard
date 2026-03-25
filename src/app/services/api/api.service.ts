import { Injectable } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";

import { Comment, Post, Todo, User } from "../../shared/models/models";
import { environment } from "../../../environments/environment";

@Injectable({ providedIn: "root" })
export class ApiService {
  private readonly baseUrl = environment.jsonPlaceholderBaseUrl;

  constructor(private readonly http: HttpClient) {}

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.baseUrl}/users`);
  }

  getUser(userId: number): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}/users/${userId}`);
  }

  getPostsByUserId(userId: number): Observable<Post[]> {
    const params = new HttpParams().set("userId", String(userId));
    return this.http.get<Post[]>(`${this.baseUrl}/posts`, { params });
  }

  getCommentsByPostId(postId: number): Observable<Comment[]> {
    const params = new HttpParams().set("postId", String(postId));
    return this.http.get<Comment[]>(`${this.baseUrl}/comments`, { params });
  }

  getTodosByUserId(userId: number): Observable<Todo[]> {
    const params = new HttpParams().set("userId", String(userId));
    return this.http.get<Todo[]>(`${this.baseUrl}/todos`, { params });
  }
}

