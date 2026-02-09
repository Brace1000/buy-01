# Testing Guide

This guide provides instructions for testing the E-Commerce Microservices Platform.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Starting the Application](#starting-the-application)
3. [Testing User Registration & Authentication](#testing-user-registration--authentication)
4. [Testing Product CRUD Operations](#testing-product-crud-operations)
5. [Testing Media Upload](#testing-media-upload)
6. [Testing Security Measures](#testing-security-measures)
7. [API Testing with Postman](#api-testing-with-postman)

## Prerequisites

- Docker and Docker Compose installed
- Web browser
- Postman (optional, for API testing)

## Starting the Application

### Linux/Mac:
```bash
chmod +x start.sh
./start.sh
```

### Windows:
```powershell
.\start.ps1
```

### Manual Start:
```bash
docker-compose up --build -d
```

Wait 2-3 minutes for all services to start. Check status:
```bash
docker-compose ps
```

Access the application at: **http://localhost:4200**

## Testing User Registration & Authentication

### 1. Register as a Client

1. Navigate to http://localhost:4200
2. Click **Register** in the navigation bar
3. Fill in the registration form:
   - Email: `client@example.com`
   - First Name: `John`
   - Last Name: `Doe`
   - Password: `password123`
   - Role: `Client`
4. Click **Register**
5. You should be redirected to the Products page
6. Verify that the navigation bar shows "Profile" and "Logout"

### 2. Register as a Seller

1. Logout if already logged in
2. Click **Register**
3. Fill in the registration form:
   - Email: `seller@example.com`
   - First Name: `Jane`
   - Last Name: `Smith`
   - Password: `password123`
   - Role: `Seller`
4. Click **Register**
5. Verify that the navigation bar shows "My Products", "Media", "Profile", and "Logout"

### 3. Test Login

1. Logout
2. Click **Login**
3. Enter credentials:
   - Email: `seller@example.com`
   - Password: `password123`
4. Click **Login**
5. Verify successful login

### 4. Test Invalid Credentials

1. Try logging in with wrong email: `wrong@example.com`
2. Verify error message appears
3. Try logging in with wrong password
4. Verify error message appears

## Testing Product CRUD Operations

### 1. Create a Product (Seller Only)

1. Login as a seller
2. Click **My Products** in the navigation
3. Click **+ Add New Product**
4. Fill in the product form:
   - Product Name: `Laptop Computer`
   - Description: `High-performance laptop with 16GB RAM and 512GB SSD`
   - Price: `999.99`
   - Quantity: `10`
   - Category: `Electronics`
5. Click **Create Product**
6. Verify success message
7. Verify product appears in "My Products" list

### 2. View All Products

1. Click **Products** in the navigation
2. Verify the product you created is visible
3. Click on the product card
4. Verify product details are displayed correctly

### 3. Update a Product (Seller Only)

1. Login as a seller
2. Go to **My Products**
3. Click **Edit** on a product
4. Update the product details:
   - Price: `899.99`
   - Quantity: `15`
5. Click **Update Product**
6. Verify success message
7. Verify changes in the product list

### 4. Delete a Product (Seller Only)

1. Go to **My Products**
2. Click **Delete** on a product
3. Confirm deletion in the popup
4. Verify product is removed from the list

### 5. Test Client Cannot Create Products

1. Login as a client (`client@example.com`)
2. Verify that "My Products" and "Media" links are NOT visible in navigation
3. Try to access `/seller/dashboard` directly
4. Verify you're redirected to the products page

## Testing Media Upload

### 1. Upload Media for a Product

1. Login as a seller
2. First, create a product if you haven't already
3. Click **Media** in the navigation
4. Select a product from the dropdown
5. Click **Choose Image File**
6. Select an image file (must be < 2MB)
7. Click **Upload Image**
8. Verify success message
9. Verify image appears in "My Uploaded Media" section

### 2. Test File Size Validation

1. Try to upload an image larger than 2MB
2. Verify error message: "File size exceeds 2MB limit"

### 3. Test File Type Validation

1. Try to upload a non-image file (e.g., .txt, .pdf)
2. Verify error message: "Only image files are allowed"

### 4. View Product with Images

1. Go to **Products**
2. Click on a product that has uploaded images
3. Verify images are displayed

### 5. Delete Media

1. Go to **Media**
2. Click **Delete** on a media item
3. Confirm deletion
4. Verify media is removed

## Testing Security Measures

### 1. Password Hashing

1. Register a new user
2. Connect to MongoDB:
   ```bash
   docker exec -it ecommerce-mongodb mongosh -u admin -p admin123 --authenticationDatabase admin
   ```
3. Check user document:
   ```javascript
   use userdb
   db.users.findOne({email: "your-email@example.com"})
   ```
4. Verify that the `password` field is hashed (BCrypt format)

### 2. JWT Authentication

1. Login to the application
2. Open browser DevTools (F12)
3. Go to Application > Local Storage
4. Verify `auth_token` is stored
5. Try to access protected routes without token:
   - Clear Local Storage
   - Try to access `/seller/dashboard`
   - Verify you're redirected to login

### 3. Role-Based Access Control

1. Login as a client
2. Try to access seller-only endpoints directly:
   ```bash
   curl -X POST http://localhost:8082/api/products \
     -H "Content-Type: application/json" \
     -d '{"name":"Test","description":"Test product","price":10,"quantity":5,"category":"Test"}'
   ```
3. Verify 401/403 error response

### 4. Authorization for Product Modifications

1. Create two seller accounts
2. Login as Seller 1 and create a product
3. Note the product ID
4. Login as Seller 2
5. Try to edit or delete Seller 1's product using API
6. Verify 403 Forbidden error

## API Testing with Postman

### Setup

1. Open Postman
2. Create a new collection: "E-Commerce Platform"

### Test User Registration

```http
POST http://localhost:8081/api/auth/register
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "password123",
  "firstName": "Test",
  "lastName": "User",
  "role": "SELLER"
}
```

Expected Response (201):
```json
{
  "token": "eyJhbGc...",
  "userId": "...",
  "email": "test@example.com",
  "firstName": "Test",
  "lastName": "User",
  "role": "SELLER"
}
```

### Test User Login

```http
POST http://localhost:8081/api/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "password123"
}
```

Expected Response (200):
```json
{
  "token": "eyJhbGc...",
  "userId": "...",
  "email": "test@example.com",
  "firstName": "Test",
  "lastName": "User",
  "role": "SELLER"
}
```

### Test Create Product

```http
POST http://localhost:8082/api/products
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "name": "Test Product",
  "description": "This is a test product with detailed description",
  "price": 49.99,
  "quantity": 100,
  "category": "Test Category"
}
```

Expected Response (201):
```json
{
  "id": "...",
  "name": "Test Product",
  "description": "This is a test product with detailed description",
  "price": 49.99,
  "quantity": 100,
  "category": "Test Category",
  "sellerId": "...",
  "imageUrls": [],
  "createdAt": "2024-...",
  "updatedAt": "2024-..."
}
```

### Test Get All Products

```http
GET http://localhost:8082/api/products
```

Expected Response (200):
```json
[
  {
    "id": "...",
    "name": "Test Product",
    ...
  }
]
```

### Test Upload Media

```http
POST http://localhost:8083/api/media/upload
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: multipart/form-data

file: [select image file]
productId: [product-id]
```

Expected Response (201):
```json
{
  "id": "...",
  "filename": "...",
  "originalFilename": "...",
  "contentType": "image/jpeg",
  "size": 12345,
  "url": "http://localhost:8083/api/media/.../download",
  "productId": "...",
  "uploadedBy": "...",
  "uploadedAt": "2024-..."
}
```

### Test Invalid Email Registration

```http
POST http://localhost:8081/api/auth/register
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "password123",
  "firstName": "Test",
  "lastName": "User",
  "role": "SELLER"
}
```

Expected Response (409):
```json
{
  "status": 409,
  "message": "User with email test@example.com already exists",
  "timestamp": "2024-..."
}
```

## Checking Logs

### View all logs:
```bash
docker-compose logs -f
```

### View specific service logs:
```bash
docker-compose logs -f user-service
docker-compose logs -f product-service
docker-compose logs -f media-service
```

## Stopping the Application

```bash
docker-compose down
```

To remove all data:
```bash
docker-compose down -v
```

## Common Issues & Solutions

### Services not starting

1. Check if ports are available:
   ```bash
   netstat -tuln | grep -E '(8081|8082|8083|8761|27017|9092)'
   ```
2. Check Docker logs:
   ```bash
   docker-compose logs
   ```

### Frontend not connecting to backend

1. Verify all services are running:
   ```bash
   docker-compose ps
   ```
2. Check if services are registered with Eureka:
   - Open http://localhost:8761
   - Verify user-service, product-service, and media-service are listed

### Database connection issues

1. Verify MongoDB is running:
   ```bash
   docker-compose ps mongodb
   ```
2. Check MongoDB logs:
   ```bash
   docker-compose logs mongodb
   ```

## Success Criteria

✅ User registration works for both CLIENT and SELLER roles
✅ User login works with correct credentials
✅ Password is hashed in the database
✅ JWT tokens are generated and validated
✅ Sellers can create, read, update, and delete their own products
✅ Clients cannot access seller-only functionality
✅ Sellers can upload images (max 2MB, image files only)
✅ Media uploads are validated for size and type
✅ Products display correctly with associated images
✅ All services communicate via Kafka
✅ Services are registered with Eureka
✅ Error handling works correctly
✅ Input validation prevents invalid data
