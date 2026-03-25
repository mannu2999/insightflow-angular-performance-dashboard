import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { UserDetailsComponent } from "./components/user-details.component";
import { UsersListComponent } from "./components/users-list.component";

const routes: Routes = [
  { path: "", component: UsersListComponent },
  { path: ":id", component: UserDetailsComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UsersRoutingModule {}

