import { Component } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-character-search',
  standalone: true,
  imports: [ReactiveFormsModule, MatIconModule],
  templateUrl: './character-search.html',
  styleUrl: './character-search.css',
})
export class CharacterSearch {
  /** 書體分類（顯示用） */
  readonly scriptStyles = ['篆書', '隸書', '草書', '楷書', '行書'] as const;
}
