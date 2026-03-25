import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";
import { Observable } from "rxjs";

import { ApiService } from "../../../services/api/api.service";
import { User } from "../../../shared/models/models";
import { SharedMaterialModule } from "../../../shared/shared-material.module";

@Component({
  selector: "app-users-list",
  templateUrl: "./users-list.component.html",
  styleUrls: ["./users-list.component.scss"],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, RouterModule, SharedMaterialModule],
})
export class UsersListComponent {
  private readonly api = inject(ApiService);

  readonly displayedColumns = ["id", "name", "email", "details"];

  readonly users$: Observable<User[]> = this.api.getUsers();

  trackByUserId = (_: number, user: User) => user.id;
}

