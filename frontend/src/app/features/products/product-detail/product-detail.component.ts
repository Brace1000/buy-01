import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container">
      @if (isLoading) {
        <div class="loading">Loading product...</div>
      } @else if (errorMessage) {
        <div class="alert alert-error">{{ errorMessage }}</div>
      } @else if (product) {
        <div class="product-detail">
          <button class="btn btn-secondary mb-20" (click)="goBack()">← Back to Products</button>
          
          <div class="product-detail-content">
            <div class="product-images">
              @if (product.imageUrls && product.imageUrls.length > 0) {
                <img [src]="product.imageUrls[0]" [alt]="product.name" class="main-image" />
                @if (product.imageUrls.length > 1) {
                  <div class="thumbnail-container">
                    @for (imageUrl of product.imageUrls; track imageUrl; let i = $index) {
                      <img [src]="imageUrl" [alt]="product.name" class="thumbnail" />
                    }
                  </div>
                }
              } @else {
                <div class="no-image">No Image Available</div>
              }
            </div>
            
            <div class="product-details">
              <h1>{{ product.name }}</h1>
              <p class="price">\${{ product.price }}</p>
              <p class="category">Category: {{ product.category }}</p>
              <p class="stock">
                @if (product.quantity > 0) {
                  <span class="in-stock">In Stock ({{ product.quantity }} available)</span>
                } @else {
                  <span class="out-of-stock">Out of Stock</span>
                }
              </p>
              <h3>Description</h3>
              <p class="description">{{ product.description }}</p>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .product-detail-content {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 40px;
      margin-top: 20px;
    }
    
    .main-image {
      width: 100%;
      height: 400px;
      object-fit: cover;
      border-radius: 8px;
    }
    
    .thumbnail-container {
      display: flex;
      gap: 10px;
      margin-top: 10px;
    }
    
    .thumbnail {
      width: 80px;
      height: 80px;
      object-fit: cover;
      border-radius: 4px;
      cursor: pointer;
      border: 2px solid transparent;
    }
    
    .thumbnail:hover {
      border-color: #007bff;
    }
    
    .no-image {
      width: 100%;
      height: 400px;
      background-color: #f0f0f0;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #999;
      border-radius: 8px;
    }
    
    .product-details h1 {
      margin-bottom: 20px;
    }
    
    .price {
      font-size: 2rem;
      font-weight: 700;
      color: #28a745;
      margin-bottom: 15px;
    }
    
    .category {
      color: #666;
      margin-bottom: 10px;
    }
    
    .stock {
      margin-bottom: 20px;
    }
    
    .in-stock {
      color: #28a745;
      font-weight: 600;
    }
    
    .out-of-stock {
      color: #dc3545;
      font-weight: 600;
    }
    
    .description {
      line-height: 1.8;
      color: #555;
    }
    
    @media (max-width: 768px) {
      .product-detail-content {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ProductDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ProductService);

  product: Product | null = null;
  isLoading = false;
  errorMessage = '';

  ngOnInit(): void {
    const productId = this.route.snapshot.paramMap.get('id');
    if (productId) {
      this.loadProduct(productId);
    }
  }

  loadProduct(productId: string): void {
    this.isLoading = true;
    this.productService.getProduct(productId).subscribe({
      next: (product) => {
        this.product = product;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Product not found';
        this.isLoading = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/products']);
  }
}
