import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { MediaService } from '../../../core/services/media.service';
import { Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="container">
      <div class="card">
        <h2>{{ isEditMode ? 'Edit Product' : 'Create New Product' }}</h2>
        
        @if (errorMessage) {
          <div class="alert alert-error">{{ errorMessage }}</div>
        }
        
        @if (successMessage) {
          <div class="alert alert-success">{{ successMessage }}</div>
        }
        
        <form [formGroup]="productForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="name">Product Name *</label>
            <input
              type="text"
              id="name"
              class="form-control"
              formControlName="name"
              placeholder="Enter product name"
            />
            @if (productForm.get('name')?.invalid && productForm.get('name')?.touched) {
              <div class="error-message">Product name must be between 3 and 100 characters</div>
            }
          </div>
          
          <div class="form-group">
            <label for="description">Description *</label>
            <textarea
              id="description"
              class="form-control"
              formControlName="description"
              rows="4"
              placeholder="Enter product description"
            ></textarea>
            @if (productForm.get('description')?.invalid && productForm.get('description')?.touched) {
              <div class="error-message">Description must be between 10 and 1000 characters</div>
            }
          </div>
          
          <div class="form-row">
            <div class="form-group">
              <label for="price">Price (\$) *</label>
              <input
                type="number"
                id="price"
                class="form-control"
                formControlName="price"
                placeholder="0.00"
                step="0.01"
                min="0.01"
              />
              @if (productForm.get('price')?.invalid && productForm.get('price')?.touched) {
                <div class="error-message">Price must be greater than 0</div>
              }
            </div>
            
            <div class="form-group">
              <label for="quantity">Quantity *</label>
              <input
                type="number"
                id="quantity"
                class="form-control"
                formControlName="quantity"
                placeholder="0"
                min="0"
              />
              @if (productForm.get('quantity')?.invalid && productForm.get('quantity')?.touched) {
                <div class="error-message">Quantity cannot be negative</div>
              }
            </div>
          </div>
          
          <div class="form-group">
            <label for="category">Category *</label>
            <input
              type="text"
              id="category"
              class="form-control"
              formControlName="category"
              placeholder="Enter product category"
            />
            @if (productForm.get('category')?.invalid && productForm.get('category')?.touched) {
              <div class="error-message">Category is required</div>
            }
          </div>
          
          @if (isEditMode && product) {
            <div class="form-group">
              <label>Product Images</label>
              @if (product.imageUrls && product.imageUrls.length > 0) {
                <div class="image-preview">
                  @for (imageUrl of product.imageUrls; track imageUrl) {
                    <img [src]="imageUrl" alt="Product image" />
                  }
                </div>
              } @else {
                <p class="text-muted">No images uploaded yet. Go to Media Management to add images.</p>
              }
            </div>
          }
          
          <div class="form-actions">
            <button type="button" class="btn btn-secondary" (click)="cancel()">Cancel</button>
            <button
              type="submit"
              class="btn btn-primary"
              [disabled]="productForm.invalid || isLoading"
            >
              {{ isLoading ? 'Saving...' : (isEditMode ? 'Update Product' : 'Create Product') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .card {
      max-width: 800px;
      margin: 30px auto;
      padding: 30px;
    }
    
    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }
    
    .form-actions {
      display: flex;
      gap: 10px;
      justify-content: flex-end;
      margin-top: 20px;
    }
    
    .image-preview {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    
    .image-preview img {
      width: 100px;
      height: 100px;
      object-fit: cover;
      border-radius: 4px;
    }
    
    .text-muted {
      color: #6c757d;
      font-style: italic;
    }
  `]
})
export class ProductFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private productService = inject(ProductService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  productForm: FormGroup;
  isEditMode = false;
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  product: Product | null = null;
  productId: string | null = null;

  constructor() {
    this.productForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
      description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(1000)]],
      price: ['', [Validators.required, Validators.min(0.01)]],
      quantity: ['', [Validators.required, Validators.min(0)]],
      category: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.productId = this.route.snapshot.paramMap.get('id');
    if (this.productId) {
      this.isEditMode = true;
      this.loadProduct(this.productId);
    }
  }

  loadProduct(productId: string): void {
    this.isLoading = true;
    this.productService.getProduct(productId).subscribe({
      next: (product) => {
        this.product = product;
        this.productForm.patchValue({
          name: product.name,
          description: product.description,
          price: product.price,
          quantity: product.quantity,
          category: product.category
        });
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load product';
        this.isLoading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.productForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const request = this.productForm.value;

      if (this.isEditMode && this.productId) {
        this.productService.updateProduct(this.productId, request).subscribe({
          next: () => {
            this.successMessage = 'Product updated successfully!';
            this.isLoading = false;
            setTimeout(() => this.router.navigate(['/seller/dashboard']), 1500);
          },
          error: (error) => {
            this.errorMessage = error.error?.message || 'Failed to update product';
            this.isLoading = false;
          }
        });
      } else {
        this.productService.createProduct(request).subscribe({
          next: () => {
            this.successMessage = 'Product created successfully!';
            this.isLoading = false;
            setTimeout(() => this.router.navigate(['/seller/dashboard']), 1500);
          },
          error: (error) => {
            this.errorMessage = error.error?.message || 'Failed to create product';
            this.isLoading = false;
          }
        });
      }
    }
  }

  cancel(): void {
    this.router.navigate(['/seller/dashboard']);
  }
}
