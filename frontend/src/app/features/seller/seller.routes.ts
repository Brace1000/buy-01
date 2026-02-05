import { Routes } from '@angular/router';

export const SELLER_ROUTES: Routes = [
  {
    path: 'dashboard',
    loadComponent: () => import('./dashboard/seller-dashboard.component').then(m => m.SellerDashboardComponent)
  },
  {
    path: 'products/new',
    loadComponent: () => import('./product-form/product-form.component').then(m => m.ProductFormComponent)
  },
  {
    path: 'products/:id/edit',
    loadComponent: () => import('./product-form/product-form.component').then(m => m.ProductFormComponent)
  },
  {
    path: 'media',
    loadComponent: () => import('./media-management/media-management.component').then(m => m.MediaManagementComponent)
  }
];
