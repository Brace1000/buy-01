import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MediaService } from '../../../core/services/media.service';
import { ProductService } from '../../../core/services/product.service';
import { Media } from '../../../core/models/media.model';
import { Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-media-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <h1>Media Management</h1>
      
      <div class="card">
        <h3>Upload New Image</h3>
        
        @if (errorMessage) {
          <div class="alert alert-error">{{ errorMessage }}</div>
        }
        
        @if (successMessage) {
          <div class="alert alert-success">{{ successMessage }}</div>
        }
        
        <div class="upload-form">
          <div class="form-group">
            <label for="product">Select Product *</label>
            <select id="product" class="form-control" [(ngModel)]="selectedProductId">
              <option value="">-- Select a product --</option>
              @for (product of products; track product.id) {
                <option [value]="product.id">{{ product.name }}</option>
              }
            </select>
          </div>
          
          <div class="form-group">
            <label for="file">Choose Image File *</label>
            <input
              type="file"
              id="file"
              class="form-control"
              accept="image/*"
              (change)="onFileSelected($event)"
            />
            <small class="form-text">Maximum file size: 2MB. Allowed formats: JPEG, PNG, GIF, WebP</small>
          </div>
          
          @if (selectedFile) {
            <div class="file-info">
              <p><strong>Selected file:</strong> {{ selectedFile.name }}</p>
              <p><strong>Size:</strong> {{ formatFileSize(selectedFile.size) }}</p>
            </div>
          }
          
          <button
            class="btn btn-primary"
            (click)="uploadFile()"
            [disabled]="!selectedFile || !selectedProductId || isUploading"
          >
            {{ isUploading ? 'Uploading...' : 'Upload Image' }}
          </button>
        </div>
      </div>
      
      <div class="card">
        <h3>My Uploaded Media</h3>
        
        @if (isLoadingMedia) {
          <div class="loading">Loading media...</div>
        } @else if (mediaList.length === 0) {
          <p class="text-muted">No media uploaded yet.</p>
        } @else {
          <div class="media-grid">
            @for (media of mediaList; track media.id) {
              <div class="media-card">
                <img [src]="media.url" [alt]="media.originalFilename" class="media-image" />
                <div class="media-info">
                  <p class="media-filename">{{ media.originalFilename }}</p>
                  <p class="media-size">{{ formatFileSize(media.size) }}</p>
                  <p class="media-product">Product: {{ getProductName(media.productId) }}</p>
                  <button class="btn btn-danger btn-sm" (click)="deleteMedia(media)">Delete</button>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .upload-form {
      margin-top: 20px;
    }
    
    .file-info {
      background-color: #f8f9fa;
      padding: 15px;
      border-radius: 4px;
      margin-bottom: 15px;
    }
    
    .form-text {
      display: block;
      margin-top: 5px;
      color: #6c757d;
      font-size: 0.875rem;
    }
    
    .media-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 20px;
      margin-top: 20px;
    }
    
    .media-card {
      background: white;
      border: 1px solid #dee2e6;
      border-radius: 8px;
      overflow: hidden;
    }
    
    .media-image {
      width: 100%;
      height: 200px;
      object-fit: cover;
    }
    
    .media-info {
      padding: 15px;
    }
    
    .media-filename {
      font-weight: 600;
      margin-bottom: 5px;
      word-break: break-all;
    }
    
    .media-size, .media-product {
      font-size: 0.85rem;
      color: #6c757d;
      margin-bottom: 5px;
    }
    
    .btn-sm {
      padding: 6px 12px;
      font-size: 0.85rem;
    }
    
    .text-muted {
      color: #6c757d;
      font-style: italic;
    }
  `]
})
export class MediaManagementComponent implements OnInit {
  private mediaService = inject(MediaService);
  private productService = inject(ProductService);

  products: Product[] = [];
  mediaList: Media[] = [];
  selectedProductId = '';
  selectedFile: File | null = null;
  isUploading = false;
  isLoadingMedia = false;
  errorMessage = '';
  successMessage = '';

  ngOnInit(): void {
    this.loadProducts();
    this.loadMedia();
  }

  loadProducts(): void {
    this.productService.getMyProducts().subscribe({
      next: (products) => {
        this.products = products;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load products';
      }
    });
  }

  loadMedia(): void {
    this.isLoadingMedia = true;
    this.mediaService.getMyUploads().subscribe({
      next: (media) => {
        this.mediaList = media;
        this.isLoadingMedia = false;
      },
      error: (error) => {
        console.error('Error loading media:', error);
        this.errorMessage = error.error?.message || `Failed to load media: ${error.statusText || 'Server error'}`;
        this.isLoadingMedia = false;
      }
    });
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Validate file size
      if (file.size > 2 * 1024 * 1024) {
        this.errorMessage = 'File size exceeds 2MB limit';
        this.selectedFile = null;
        return;
      }

      // Validate file type
      if (!file.type.startsWith('image/')) {
        this.errorMessage = 'Please select an image file';
        this.selectedFile = null;
        return;
      }

      this.selectedFile = file;
      this.errorMessage = '';
    }
  }

  uploadFile(): void {
    if (!this.selectedFile || !this.selectedProductId) {
      return;
    }

    this.isUploading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.mediaService.uploadMedia(this.selectedFile, this.selectedProductId).subscribe({
      next: (media) => {
        this.successMessage = 'Image uploaded successfully!';
        this.isUploading = false;
        this.selectedFile = null;
        this.selectedProductId = '';
        // Reset file input
        const fileInput = document.getElementById('file') as HTMLInputElement;
        if (fileInput) {
          fileInput.value = '';
        }
        this.loadMedia();
      },
      error: (error) => {
        if (error.error && typeof error.error === 'string') {
          // Handle plain text error responses from the backend
          this.errorMessage = `An unexpected error occurred. Server response: ${error.error}`;
        } else {
          this.errorMessage = error.error?.message || 'Failed to upload image. Check service logs for details.';
        }
        this.isUploading = false;
      }
    });
  }

  deleteMedia(media: Media): void {
    if (confirm(`Are you sure you want to delete "${media.originalFilename}"?`)) {
      this.mediaService.deleteMedia(media.id).subscribe({
        next: () => {
          this.mediaList = this.mediaList.filter(m => m.id !== media.id);
          this.successMessage = 'Media deleted successfully';
        },
        error: (error) => {
          this.errorMessage = 'Failed to delete media';
        }
      });
    }
  }

  getProductName(productId: string): string {
    const product = this.products.find(p => p.id === productId);
    return product ? product.name : 'Unknown';
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }
}
