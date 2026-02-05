import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../core/services/user.service';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/user.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="container">
      <div class="profile-container">
        <div class="card">
          <h2>My Profile</h2>
          
          @if (errorMessage) {
            <div class="alert alert-error">{{ errorMessage }}</div>
          }
          
          @if (successMessage) {
            <div class="alert alert-success">{{ successMessage }}</div>
          }
          
          @if (user) {
            <div class="profile-info">
              @if (user.avatarUrl) {
                <img [src]="user.avatarUrl" alt="Avatar" class="avatar" />
              } @else {
                <div class="avatar-placeholder">{{ getInitials(user) }}</div>
              }
              
              @if (isSeller()) {
                <div class="avatar-upload">
                  <input
                    type="file"
                    id="avatar"
                    accept="image/*"
                    (change)="onAvatarSelected($event)"
                    style="display: none"
                  />
                  <button class="btn btn-secondary btn-sm" (click)="triggerAvatarUpload()">
                    {{ isUploadingAvatar ? 'Uploading...' : 'Upload Avatar' }}
                  </button>
                </div>
              }
              
              <div class="user-details">
                <p><strong>Email:</strong> {{ user.email }}</p>
                <p><strong>Role:</strong> {{ user.role }}</p>
                <p><strong>Member since:</strong> {{ formatDate(user.createdAt) }}</p>
              </div>
            </div>
            
            <hr />
            
            <h3>Update Profile</h3>
            <form [formGroup]="profileForm" (ngSubmit)="onSubmit()">
              <div class="form-group">
                <label for="firstName">First Name</label>
                <input
                  type="text"
                  id="firstName"
                  class="form-control"
                  formControlName="firstName"
                />
                @if (profileForm.get('firstName')?.invalid && profileForm.get('firstName')?.touched) {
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
                />
                @if (profileForm.get('lastName')?.invalid && profileForm.get('lastName')?.touched) {
                  <div class="error-message">Last name is required</div>
                }
              </div>
              
              <button
                type="submit"
                class="btn btn-primary"
                [disabled]="profileForm.invalid || isLoading"
              >
                {{ isLoading ? 'Updating...' : 'Update Profile' }}
              </button>
            </form>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .profile-container {
      max-width: 600px;
      margin: 30px auto;
    }
    
    .profile-info {
      text-align: center;
      margin-bottom: 30px;
    }
    
    .avatar {
      width: 120px;
      height: 120px;
      border-radius: 50%;
      object-fit: cover;
      margin-bottom: 15px;
    }
    
    .avatar-placeholder {
      width: 120px;
      height: 120px;
      border-radius: 50%;
      background-color: #007bff;
      color: white;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 3rem;
      font-weight: 700;
      margin-bottom: 15px;
    }
    
    .avatar-upload {
      margin-bottom: 20px;
    }
    
    .user-details {
      text-align: left;
      margin-top: 20px;
    }
    
    .user-details p {
      margin-bottom: 10px;
    }
    
    hr {
      margin: 30px 0;
      border: 0;
      border-top: 1px solid #dee2e6;
    }
    
    .btn-sm {
      padding: 6px 12px;
      font-size: 0.85rem;
    }
  `]
})
export class ProfileComponent implements OnInit {
  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private authService = inject(AuthService);

  user: User | null = null;
  profileForm: FormGroup;
  isLoading = false;
  isUploadingAvatar = false;
  errorMessage = '';
  successMessage = '';

  constructor() {
    this.profileForm = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.userService.getProfile().subscribe({
      next: (user) => {
        this.user = user;
        this.profileForm.patchValue({
          firstName: user.firstName,
          lastName: user.lastName
        });
      },
      error: (error) => {
        this.errorMessage = 'Failed to load profile';
      }
    });
  }

  onSubmit(): void {
    if (this.profileForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      this.userService.updateProfile(this.profileForm.value).subscribe({
        next: (user) => {
          this.user = user;
          this.successMessage = 'Profile updated successfully!';
          this.isLoading = false;
        },
        error: (error) => {
          this.errorMessage = error.error?.message || 'Failed to update profile';
          this.isLoading = false;
        }
      });
    }
  }

  triggerAvatarUpload(): void {
    document.getElementById('avatar')?.click();
  }

  onAvatarSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Validate file size
      if (file.size > 2 * 1024 * 1024) {
        this.errorMessage = 'File size exceeds 2MB limit';
        return;
      }

      // Validate file type
      if (!file.type.startsWith('image/')) {
        this.errorMessage = 'Please select an image file';
        return;
      }

      this.uploadAvatar(file);
    }
  }

  uploadAvatar(file: File): void {
    this.isUploadingAvatar = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.userService.uploadAvatar(file).subscribe({
      next: (response) => {
        if (this.user) {
          this.user.avatarUrl = response.avatarUrl;
        }
        this.successMessage = 'Avatar uploaded successfully!';
        this.isUploadingAvatar = false;
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Failed to upload avatar';
        this.isUploadingAvatar = false;
      }
    });
  }

  isSeller(): boolean {
    return this.authService.isSeller();
  }

  getInitials(user: User): string {
    return (user.firstName.charAt(0) + user.lastName.charAt(0)).toUpperCase();
  }

  formatDate(dateString: string | undefined): string {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}
