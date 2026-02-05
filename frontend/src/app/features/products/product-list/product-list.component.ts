import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container">
      <h1 class="text-center">All Products</h1>
      
      @if (isLoading) {
        <div class="loading">Loading products...</div>
      } @else if (errorMessage) {
        <div class="alert alert-error">{{ errorMessage }}</div>
      } @else if (products.length === 0) {
        <div class="empty-state">
          <div class="empty-icon">📦</div>
          <h3>No products available yet</h3>
          <p>Check back later for new items!</p>
          <button class="btn-refresh" (click)="loadProducts()">Refresh List</button>
        </div>
      } @else {
        <div class="product-grid">
          @for (product of products; track product.id) {
            <div class="product-card" (click)="viewProduct(product.id)">
              @if (product.imageUrls && product.imageUrls.length > 0) {
                <img [src]="product.imageUrls[0]" [alt]="product.name" class="product-image" />
              } @else {
                <div class="product-image-placeholder">No Image</div>
              }
              
              <div class="product-info">
                <h3>{{ product.name }}</h3>
                <p class="product-price">\${{ product.price }}</p>
                <p class="product-category">{{ product.category }}</p>
                <p class="product-quantity">
                  @if (product.quantity > 0) {
                    <span class="in-stock">In Stock ({{ product.quantity }})</span>
                  } @else {
                    <span class="out-of-stock">Out of Stock</span>
                  }
                </p>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    h1 {
      margin-bottom: 30px;
    }
    
    .product-card {
      cursor: pointer;
    }
    
    .product-image-placeholder {
      width: 100%;
      height: 200px;
      background-color: #f0f0f0;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #999;
    }
    
    .product-info h3 {
      margin-bottom: 10px;
      font-size: 1.2rem;
    }
    
    .product-price {
      font-size: 1.5rem;
      font-weight: 700;
      color: #28a745;
      margin-bottom: 10px;
    }
    
    .product-category {
      color: #666;
      font-size: 0.9rem;
      margin-bottom: 5px;
    }
    
    .in-stock {
      color: #28a745;
      font-weight: 600;
    }
    
    .out-of-stock {
      color: #dc3545;
      font-weight: 600;
    }
    
    .empty-state {
      text-align: center;
      padding: 40px;
      background: #f8f9fa;
      border-radius: 8px;
      margin-top: 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    
    .empty-icon {
      font-size: 48px;
      margin-bottom: 15px;
    }
    
    .btn-refresh {
      margin-top: 15px;
      padding: 8px 16px;
      background-color: #007bff;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }
    
    .btn-refresh:hover {
      background-color: #0056b3;
    }
  `]
})
export class ProductListComponent implements OnInit {
  private productService = inject(ProductService);
  private router = inject(Router);

  products: Product[] = [];
  isLoading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.isLoading = true;
    this.productService.getAllProducts().subscribe({
      next: (products) => {
        this.products = products;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load products';
        this.isLoading = false;
      }
    });
  }

  viewProduct(productId: string): void {
    this.router.navigate(['/products', productId]);
  }
}
