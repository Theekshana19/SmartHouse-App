// header.component.ts
import { Component, OnInit, OnDestroy, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
  standalone: true,
  imports: [CommonModule, RouterModule]
})
export class HeaderComponent implements OnInit, OnDestroy {
  currentUser: any = null;
  isMenuOpen = false;
  isProfileDropdownOpen = false;
  private userSubscription: Subscription | null = null;

  constructor(
    private authService: AuthService,
    private elementRef: ElementRef
  ) {}

  ngOnInit() {
    this.userSubscription = this.authService.currentUser.subscribe(user => {
      this.currentUser = user;
      console.log('Current user updated:', user); 
    });
  }

  ngOnDestroy() {
    if (this.userSubscription) {
      this.userSubscription.unsubscribe();
    }
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
    if (this.isMenuOpen) {
      this.isProfileDropdownOpen = false;
    }
  }

  toggleProfileDropdown(event: Event): void {
    event.preventDefault();
    event.stopPropagation(); 
    this.isProfileDropdownOpen = !this.isProfileDropdownOpen;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    
    if (!this.elementRef.nativeElement.contains(target)) {
      this.isProfileDropdownOpen = false;
    } else {
      const clickedOnToggle = target.closest('#profile-dropdown-toggle');
      const clickedInDropdown = target.closest('#profile-dropdown-menu');
      
      if (!clickedOnToggle && !clickedInDropdown) {
        this.isProfileDropdownOpen = false;
      }
    }
  }


  @HostListener('document:keydown.escape')
  onEscapePress(): void {
    this.isProfileDropdownOpen = false;
  }

  logout(): void {
    this.authService.logout();
    this.isMenuOpen = false;
    this.isProfileDropdownOpen = false;
  }
}