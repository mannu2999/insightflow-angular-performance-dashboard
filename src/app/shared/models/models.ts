export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
}

export interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

export interface Comment {
  postId: number;
  id: number;
  name: string;
  email: string;
  body: string;
}

export interface Todo {
  userId: number;
  id: number;
  title: string;
  completed: boolean;
}

export interface DashboardPostAnalytics {
  postId: number;
  title: string;
  commentCount: number;
}

export interface SearchResult {
  id: string;
  title: string;
  summary: string;
  score: number; // higher is better
}

