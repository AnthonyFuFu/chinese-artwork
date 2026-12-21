import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { GUIDE_OPTIONS, RATIO_OPTIONS } from '../../common/constant';
import { GridDefaults } from '../../common/models/item';
import { Avatar } from '../../components/avatar/avatar';
import { AccountService, DEFAULT_GRID } from '../../services/account.service';
import { TONES, ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-settings',
  imports: [RouterLink, MatIconModule, Avatar],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class Settings {
  private readonly account = inject(AccountService);
  readonly theme = inject(ThemeService);

  readonly member = this.account.member;
  readonly grid = this.account.gridDefaults;

  readonly tones = TONES;
  readonly guideOptions = GUIDE_OPTIONS;
  readonly ratioOptions = RATIO_OPTIONS;
  readonly sizeOptions = [
    { key: 'columns', label: '列數', min: 1, max: 12 },
    { key: 'rows', label: '行數', min: 1, max: 50 },
    { key: 'emptyRows', label: '空白行', min: 0, max: 50 },
  ] as const;

  step(key: 'columns' | 'rows' | 'emptyRows', delta: number): void {
    this.updateGrid({ [key]: this.grid()[key] + delta });
  }

  updateGrid(change: Partial<GridDefaults>): void {
    const grid = { ...this.grid(), ...change };
    grid.emptyRows = Math.min(grid.emptyRows, grid.rows); // 空白行不可超過行數
    this.account.saveGridDefaults(grid);
  }

  resetGrid(): void {
    this.account.saveGridDefaults(DEFAULT_GRID);
  }
}
