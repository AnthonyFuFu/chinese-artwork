import { Component, OnInit, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MemberService } from '../../services/member.service';
import { News } from '../../components/news/news';
import { Banner } from '../../components/banner/banner';
import { Card } from '../../components/card/card';
import { LoadState } from '../../components/load-state/load-state';
import { ArticleItem, Member } from '../../common/models/item';
import { ROUTE_URL } from '../../common/routes-url';
import { ContentService } from '../../services/content.service';

const withLinks = (articles: ArticleItem[], base: string): ArticleItem[] =>
  articles.map((article) => ({ ...article, link: `/${base}/${article.id}` }));

@Component({
  selector: 'app-index',
  standalone: true,
  imports: [CommonModule, News, Banner, Card, LoadState],
  templateUrl: './index.html',
  styleUrl: './index.css',
})

export class Index implements OnInit {
  members: Member[] = [];
  error: string = '';
  loading: boolean = false;
  
  private readonly content = inject(ContentService);
  readonly banners = this.content.banners;
  readonly news = this.content.news;
  readonly newsItems = computed(() => withLinks(this.news.value(), ROUTE_URL.NEWS));
  readonly cardItems = computed(() => withLinks(this.news.value(), ROUTE_URL.FEATURED));

  constructor(
    private memberService: MemberService
  ) { }

  ngOnInit(): void {
    // this.getMembers();
  }

  getMembers(): void {
    this.loading = true;
    this.memberService.getMembers().subscribe({
      next: (data) => {
        this.members = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = '無法獲取會員資料：' + err.message;
        this.loading = false;
      }
    });
  }
}