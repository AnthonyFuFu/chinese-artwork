import { Component, Input } from '@angular/core';
import { CardItem } from '../../common/models/item';
import { ArticleCard } from '../article-card/article-card';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [ArticleCard],
  templateUrl: './card.html',
  styleUrl: './card.css',
})
export class Card {
  @Input() cardItems: CardItem[] = [];

  // 預設圖片路徑
  readonly defaultImage = 'assets/images/news/news1.jpg';
}
