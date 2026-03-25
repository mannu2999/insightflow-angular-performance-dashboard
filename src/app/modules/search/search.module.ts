import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { SharedMaterialModule } from "../../shared/shared-material.module";
import { SearchRoutingModule } from "./search-routing.module";
import { LlmSearchComponent } from "./components/llm-search.component";

@NgModule({
  imports: [
    CommonModule,
    SharedMaterialModule,
    SearchRoutingModule,
    LlmSearchComponent,
  ],
})
export class SearchModule {}

