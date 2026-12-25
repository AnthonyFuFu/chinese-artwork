import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { GridSettings } from '../../common/models/item';
import { Avatar } from '../../components/avatar/avatar';
import { GridOptions } from '../../components/grid-options/grid-options';
import { AccountService, DEFAULT_GRID } from '../../services/account.service';
import { TONES, ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-settings',
  imports: [RouterLink, MatIconModule, Avatar, GridOptions],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class Settings {
  private readonly account = inject(AccountService);
  readonly theme = inject(ThemeService);

  readonly member = this.account.member;
  readonly grid = this.account.gridDefaults;

  readonly tones = TONES;

  saveGrid(settings: GridSettings): void {
    this.account.saveGridDefaults(settings);
  }

  resetGrid(): void {
    this.account.saveGridDefaults(DEFAULT_GRID);
  }
}
