import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { UserRole } from '../../../core/models/user.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="container">
      <div class="auth-container">
        <div class="card">
          <h2 class="text-center">Register</h2>
          
          @if (errorMessage) {
            <div class="alert alert-error">{{ errorMessage }}</div>
          }
          
          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
            <div class="form-group">
              <label for="email">Email</label>
              <input
                type="email"
                id="email"
                class="form-control"
                formControlName="email"
                placeholder="Enter your email"
              />
              @if (registerForm.get('email')?.invalid && registerForm.get('email')?.touched) {
                <div class="error-message">Please enter a valid email</div>
              }
            </div>
            
            <div class="form-group">
              <label for="firstName">First Name</label>
              <input
                type="text"
                id="firstName"
                class="form-control"
                formControlName="firstName"
                placeholder="Enter your first name"
              />
              @if (registerForm.get('firstName')?.invalid && registerForm.get('firstName')?.touched) {
                <div class="error-message">First name is required</div>
              }
            </div>
            
            <div class="form-group">
              <label for="lastName">Last Name</label>
              <input
                type="text"
                id="lastName"
                class="form-control"
                formControlName="lastName"
                placeholder="Enter your last name"
              />
              @if (registerForm.get('lastName')?.invalid && registerForm.get('lastName')?.touched) {
                <div class="error-message">Last name is required</div>
              }
            </div>
            
            <div class="form-group">
              <label for="password">Password</label>
              <input
                type="password"
                id="password"
                class="form-control"
                formControlName="password"
                placeholder="Enter your password (min 6 characters)"
              />
              @if (registerForm.get('password')?.invalid && registerForm.get('password')?.touched) {
                <div class="error-message">Password must be at least 6 characters</div>
              }
            </div>
            
            <div class="form-group">
              <label for="role">Register as</label>
              <select id="role" class="form-control" formControlName="role">
                <option [value]="UserRole.CLIENT">Client</option>
                <option [value]="UserRole.SELLER">Seller</option>
              </select>
            </div>
            
            <button
              type="submit"
              class="btn btn-primary"
              [disabled]="registerForm.invalid || isLoading"
            >
              {{ isLoading ? 'Registering...' : 'Register' }}
            </button>
          </form>
          
          <p class="text-center mt-20">
            Already have an account? <a routerLink="/auth/login">Login here</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      max-width: 400px;
      margin: 50px auto;
    }
    
    .card {
      padding: 30px;
    }
    
    h2 {
      margin-bottom: 30px;
      color: #333;
    }
    
    .btn-primary {
      width: 100%;
      margin-top: 10px;
    }
  `]
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  UserRole = UserRole;
  registerForm: FormGroup;
  isLoading = false;
  errorMessage = '';

  constructor() {
    this.registerForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      role: [UserRole.CLIENT, [Validators.required]]
    });
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      this.authService.register(this.registerForm.value).subscribe({
        next: () => {
          this.isLoading = false;
          this.router.navigate(['/products']);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.error?.message || 'Registration failed. Please try again.';
        }
      });
    }
  }
}
