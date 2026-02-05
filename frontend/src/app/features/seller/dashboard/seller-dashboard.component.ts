import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-seller-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container">
      <div class="dashboard-header">
        <h1>My Products</h1>
        <button class="btn btn-primary" (click)="createProduct()">+ Add New Product</button>
      </div>
      
      @if (isLoading) {
        <div class="loading">Loading your products...</div>
      } @else if (errorMessage) {
        <div class="alert alert-error">{{ errorMessage }}</div>
      } @else if (products.length === 0) {
        <div class="alert alert-info">
          You haven't created any products yet. Click "Add New Product" to get started!
        </div>
      } @else {
        <div class="product-table">
          <table>
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Category</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (product of products; track product.id) {
                <tr>
                  <td>
                    @if (product.imageUrls && product.imageUrls.length > 0) {
                      <img [src]="product.imageUrls[0]" [alt]="product.name" class="table-image" />
                    } @else {
                      <div class="table-image-placeholder">No Image</div>
                    }
                  </td>
                  <td>{{ product.name }}</td>
                  <td>\${{ product.price }}</td>
                  <td>
                    @if (product.quantity > 0) {
                      <span class="badge badge-success">{{ product.quantity }}</span>
                    } @else {
                      <span class="badge badge-danger">Out of Stock</span>
                    }
                  </td>
                  <td>{{ product.category }}</td>
                  <td>
                    <button class="btn-action btn-edit" (click)="editProduct(product.id)">Edit</button>
                    <button class="btn-action btn-delete" (click)="confirmDelete(product)">Delete</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
  styles: [`
    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
    }
    
    .product-table {
      background: white;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
    }
    
    thead {
      background-color: #f8f9fa;
    }
    
    th, td {
      padding: 15px;
      text-align: left;
      border-bottom: 1px solid #dee2e6;
    }
    
    th {
      font-weight: 600;
      color: #495057;
    }
    
    .table-image {
      width: 60px;
      height: 60px;
      object-fit: cover;
      border-radius: 4px;
    }
    
    .table-image-placeholder {
      width: 60px;
      height: 60px;
      background-color: #f0f0f0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.7rem;
      color: #999;
      border-radius: 4px;
    }
    
    .badge {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 0.85rem;
      font-weight: 600;
    }
    
    .badge-success {
      background-color: #d4edda;
      color: #155724;
    }
    
    .badge-danger {
      background-color: #f8d7da;
      color: #721c24;
    }
    
    .btn-action {
      padding: 6px 12px;
      margin-right: 5px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.85rem;
    }
    
    .btn-edit {
      background-color: #007bff;
      color: white;
    }
    
    .btn-delete {
      background-color: #dc3545;
      color: white;
    }
  `]
})
export class SellerDashboardComponent implements OnInit {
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
    this.productService.getMyProducts().subscribe({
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

  createProduct(): void {
    this.router.navigate(['/seller/products/new']);
  }

  editProduct(productId: string): void {
    this.router.navigate(['/seller/products', productId, 'edit']);
  }

  confirmDelete(product: Product): void {
    if (confirm(`Are you sure you want to delete "${product.name}"?`)) {
      this.deleteProduct(product.id);
    }
  }

  deleteProduct(productId: string): void {
    this.productService.deleteProduct(productId).subscribe({
      next: () => {
        this.products = this.products.filter(p => p.id !== productId);
      },
      error: (error) => {
        alert('Failed to delete product');
      }
    });
  }
}
