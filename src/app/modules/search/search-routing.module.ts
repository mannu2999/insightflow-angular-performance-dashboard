import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { LlmSearchComponent } from "./components/llm-search.component";

const routes: Routes = [{ path: "", component: LlmSearchComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SearchRoutingModule {}

