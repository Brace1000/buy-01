import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <div class="container navbar-content">
        <a routerLink="/" class="navbar-brand">E-Commerce Platform</a>
        
        <div class="navbar-links">
          <a routerLink="/products" routerLinkActive="active">Products</a>
          
          @if (authService.isAuthenticated()) {
            @if (authService.isSeller()) {
              <a routerLink="/seller/dashboard" routerLinkActive="active">My Products</a>
              <a routerLink="/seller/media" routerLinkActive="active">Media</a>
            }
            <a routerLink="/profile" routerLinkActive="active">Profile</a>
            <button class="btn btn-secondary" (click)="logout()">Logout</button>
          } @else {
            <a routerLink="/auth/login" routerLinkActive="active">Login</a>
            <a routerLink="/auth/register" routerLinkActive="active">Register</a>
          }
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      background-color: #fff;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      padding: 1rem 0;
      margin-bottom: 2rem;
    }
    
    .navbar-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .navbar-brand {
      font-size: 1.5rem;
      font-weight: 700;
      color: #007bff;
      text-decoration: none;
    }
    
    .navbar-links {
      display: flex;
      gap: 1.5rem;
      align-items: center;
    }
    
    .navbar-links a {
      text-decoration: none;
      color: #333;
      font-weight: 500;
      transition: color 0.3s ease;
    }
    
    .navbar-links a:hover {
      color: #007bff;
    }
    
    .navbar-links a.active {
      color: #007bff;
      border-bottom: 2px solid #007bff;
    }
    
    .btn {
      padding: 0.5rem 1rem;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.9rem;
    }
    
    .btn-secondary {
      background-color: #6c757d;
      color: white;
    }
  `]
})
export class NavbarComponent {
  authService = inject(AuthService);
  private router = inject(Router);

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}
