import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
} from "@angular/core";
import { NavigationEnd, Router } from "@angular/router";
import { RouterOutlet } from "@angular/router";
import { CommonModule } from "@angular/common";
import { filter } from "rxjs";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { MatTabsModule } from "@angular/material/tabs";

type TabConfig = { label: string; path: string };

@Component({
  selector: "app-root",
  templateUrl: "./app.component.html",
  styleUrls: ["./app.component.scss"],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, MatTabsModule, RouterOutlet],
})
export class AppComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly tabs: TabConfig[] = [
    { label: "Dashboard", path: "/dashboard" },
    { label: "Users", path: "/users" },
    { label: "Search", path: "/search" },
  ];

  selectedTabIndex = 0;

  ngOnInit(): void {
    this.syncSelectedTab(this.router.url);

    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((e) => this.syncSelectedTab(e.urlAfterRedirects));
  }

  onTabIndexChange(index: number): void {
    this.selectedTabIndex = index;
    void this.router.navigateByUrl(this.tabs[index].path);
  }

  private syncSelectedTab(url: string): void {
    const matchIndex = this.tabs.findIndex((t) => url.startsWith(t.path));
    this.selectedTabIndex = matchIndex === -1 ? 0 : matchIndex;
  }
}

