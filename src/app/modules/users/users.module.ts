import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { SharedMaterialModule } from "../../shared/shared-material.module";
import { UsersRoutingModule } from "./users-routing.module";

import { UsersListComponent } from "./components/users-list.component";
import { UserDetailsComponent } from "./components/user-details.component";

@NgModule({
  imports: [
    CommonModule,
    SharedMaterialModule,
    UsersRoutingModule,
    UsersListComponent,
    UserDetailsComponent,
  ],
})
export class UsersModule {}

