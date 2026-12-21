import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MemberService } from '../../services/member.service';
import { News } from '../../components/news/news';
import { Banner } from '../../components/banner/banner';
import { Card } from '../../components/card/card';
import { BannerItem, Member } from '../../common/models/item';
import { FEATURED, NEWS } from '../../common/data/articles';

@Component({
  selector: 'app-index',
  standalone: true,
  imports: [CommonModule, News, Banner, Card],
  templateUrl: './index.html',
  styleUrl: './index.css',
})

export class Index implements OnInit {
  members: Member[] = [];
  error: string = '';
  loading: boolean = false;
  
  bannerItems: BannerItem[] = [
    {
      id: '1',
      title: '探索藝術的奧秘',
      subtitle: '2024 年春季特展',
      description: '來自世界各地的藝術珍品，帶您穿越時空，體驗不同文化的藝術魅力。',
      imageUrl: 'assets/images/banner/banner1.jpg',
      buttonText: '立即探索',
      buttonLink: '/exhibition/spring-2024',
      alignment: 'left'
    },
    {
      id: '2',
      title: '藝術教育新視野',
      subtitle: '為下一代創造更多可能',
      description: '我們提供多樣化的藝術課程，啟發創造力，培養藝術思維。',
      imageUrl: 'assets/images/banner/banner2.jpg',
      buttonText: '了解更多',
      buttonLink: '/education',
      alignment: 'center'
    },
    {
      id: '3',
      title: '數字藝術展',
      subtitle: '科技與藝術的完美融合',
      description: '探索當代藝術家如何運用先進技術創造令人驚嘆的數字藝術作品。',
      imageUrl: 'assets/images/banner/banner3.jpg',
      buttonText: '預約參觀',
      buttonLink: '/exhibition/digital-art',
      alignment: 'right'
    }
  ];

  readonly newsItems = NEWS;
  readonly cardItems = FEATURED;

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