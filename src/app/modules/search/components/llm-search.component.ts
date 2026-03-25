import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormControl } from "@angular/forms";
import { Observable, of } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  startWith,
  switchMap,
} from "rxjs/operators";
import { LlmSearchService } from "../../../services/llm/llm-search.service";
import { SearchResult } from "../../../shared/models/models";
import { SharedMaterialModule } from "../../../shared/shared-material.module";

type SearchVm = {
  query: string;
  results: SearchResult[];
  loading: boolean;
};

@Component({
  selector: "app-llm-search",
  templateUrl: "./llm-search.component.html",
  styleUrls: ["./llm-search.component.scss"],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, SharedMaterialModule],
})
export class LlmSearchComponent {
  private readonly llm = inject(LlmSearchService);

  readonly queryControl = new FormControl<string>("", { nonNullable: true });

  readonly displayedColumns = ["title", "summary", "score"];

  readonly vm$: Observable<SearchVm> = this.queryControl.valueChanges.pipe(
    startWith(this.queryControl.value),
    debounceTime(350),
    map((q) => q.trim()),
    distinctUntilChanged(),
    switchMap((query) => {
      if (!query) {
        return of<SearchVm>({
          query,
          results: [],
          loading: false,
        });
      }

      return this.llm.search(query).pipe(
        map((results) => ({
          query,
          results,
          loading: false,
        })),
        startWith({
          query,
          results: [],
          loading: true,
        } satisfies SearchVm)
      );
    }),
    catchError(() =>
      of<SearchVm>({
        query: this.queryControl.value,
        results: [],
        loading: false,
      })
    )
  );

  trackByResultId = (_: number, r: SearchResult) => r.id;
}

