import { Component, ElementRef, HostListener, Input, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ROUTE_URL } from '../../common/routes-url';
import { AccountService } from '../../services/account.service';
import { Avatar } from '../avatar/avatar';

@Component({
  selector: 'app-user',
  imports: [Avatar],
  templateUrl: './user.html',
  styleUrl: './user.css',
})
export class User {
  @Input() isCollapsed: boolean = false;

  private readonly router = inject(Router);
  readonly member = inject(AccountService).member;
  isUserMenuOpen: boolean = false;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    if (!this.host.contains(event.target as Node)) this.isUserMenuOpen = false;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.isUserMenuOpen = false;
  }

  toggleUserMenu(): void {
    this.isUserMenuOpen = !this.isUserMenuOpen;
  }

  editProfile(): void {
    this.router.navigate([`/${ROUTE_URL.PROFILE}`]);
    this.isUserMenuOpen = false;
  }

  settings(): void {
    this.router.navigate([`/${ROUTE_URL.SETTINGS}`]);
    this.isUserMenuOpen = false;
  }

  logout(): void {
    // 實現登出邏輯，例如呼叫認證服務
    console.log('logged out');
    this.isUserMenuOpen = false;
    this.router.navigate(['/login']);
  }
}
