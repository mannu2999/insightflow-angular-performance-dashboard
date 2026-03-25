import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { ActivatedRoute } from "@angular/router";
import { forkJoin, Observable } from "rxjs";
import { map, switchMap } from "rxjs/operators";

import { ApiService } from "../../../services/api/api.service";
import { Post, User } from "../../../shared/models/models";
import { SharedMaterialModule } from "../../../shared/shared-material.module";

type UserDetailsVm = {
  user: User;
  posts: Post[];
};

@Component({
  selector: "app-user-details",
  templateUrl: "./user-details.component.html",
  styleUrls: ["./user-details.component.scss"],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, SharedMaterialModule],
})
export class UserDetailsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(ApiService);

  readonly displayedColumns = ["id", "title"];

  readonly vm$: Observable<UserDetailsVm> = this.route.paramMap.pipe(
    switchMap((params) => {
      const id = Number(params.get("id"));
      return forkJoin({
        user: this.api.getUser(id),
        posts: this.api.getPostsByUserId(id),
      });
    })
  );

  trackByPostId = (_: number, post: Post) => post.id;
}

