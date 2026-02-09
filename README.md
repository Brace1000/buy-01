# E-Commerce Microservices Platform

A full-stack e-commerce platform built with Spring Boot microservices and Angular frontend.

## Architecture

### Backend Microservices
- **Eureka Server**: Service discovery and registration (Port 8761)
- **User Service**: User management and authentication (Port 8081)
- **Product Service**: Product CRUD operations (Port 8082)
- **Media Service**: Media upload and management (Port 8083)

### Infrastructure
- **MongoDB**: Database for all services (Port 27017)
- **Kafka**: Message broker for inter-service communication (Port 9092)
- **Zookeeper**: Kafka coordination service (Port 2181)

### Frontend
- **Angular Application**: User interface (Port 4200)

## Features

### User Management
- User registration (Client or Seller roles)
- Authentication with JWT tokens
- Profile management
- Avatar upload for sellers

### Product Management (Sellers Only)
- Create, Read, Update, Delete products
- Upload multiple product images
- Manage product inventory

### Media Management
- Image upload with 2MB size limit
- File type validation (images only)
- Association with products

### Security
- Role-based access control (RBAC)
- JWT authentication
- Password hashing with BCrypt
- HTTPS encryption
- Input validation

## Getting Started

### Prerequisites
- Docker and Docker Compose
- Java 17+ (for local development)
- Node.js 18+ and npm (for local development)
- Maven 3.8+ (for local development)

### Running with Docker

1. Clone the repository:
```bash
git clone <repository-url>
cd buy-01
```

2. Build and start all services:
```bash
docker-compose up --build
```

3. Wait for all services to start (approximately 2-3 minutes)

4. Access the application:
- Frontend: http://localhost:4200
- Eureka Dashboard: http://localhost:8761
- User Service: http://localhost:8081
- Product Service: http://localhost:8082
- Media Service: http://localhost:8083

### API Endpoints

#### User Service (Port 8081)
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `POST /api/users/avatar` - Upload avatar (sellers only)

#### Product Service (Port 8082)
- `GET /api/products` - List all products
- `GET /api/products/{id}` - Get product by ID
- `POST /api/products` - Create product (sellers only)
- `PUT /api/products/{id}` - Update product (seller's own products)
- `DELETE /api/products/{id}` - Delete product (seller's own products)

#### Media Service (Port 8083)
- `POST /api/media/upload` - Upload media file
- `GET /api/media/{id}` - Get media file
- `DELETE /api/media/{id}` - Delete media file
- `GET /api/media/product/{productId}` - Get media for product

## User Roles

### Client
- Browse products
- View product details
- Manage own profile

### Seller
- All client permissions
- Create, update, delete own products
- Upload product images
- Upload avatar
- Manage product media

## Testing

### Manual Testing with Postman

1. Register a seller:
```json
POST http://localhost:8081/api/auth/register
{
  "email": "seller@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "SELLER"
}
```

2. Login:
```json
POST http://localhost:8081/api/auth/login
{
  "email": "seller@example.com",
  "password": "password123"
}
```

3. Use the JWT token in Authorization header for subsequent requests:
```
Authorization: Bearer <your-jwt-token>
```

### Running Tests

Backend tests:
```bash
cd user-service && mvn test
cd product-service && mvn test
cd media-service && mvn test
```

Frontend tests:
```bash
cd frontend && npm test
```

## Security Measures

1. **HTTPS Encryption**: All production traffic uses HTTPS
2. **Password Security**: BCrypt hashing with salt
3. **JWT Authentication**: Stateless token-based authentication
4. **Role-Based Access Control**: Sellers and clients have different permissions
5. **Input Validation**: All user inputs are validated
6. **File Upload Security**: Size and type restrictions on media uploads
7. **Access Control**: Sellers can only modify their own products

## Development

### Local Development Setup

1. Start MongoDB locally or use Docker:
```bash
docker run -d -p 27017:27017 --name mongodb \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=admin123 \
  mongo:7.0
```

2. Start Kafka locally or use Docker:
```bash
docker-compose up zookeeper kafka
```

3. Start Eureka Server:
```bash
cd eureka-server && mvn spring-boot:run
```

4. Start each microservice:
```bash
cd user-service && mvn spring-boot:run
cd product-service && mvn spring-boot:run
cd media-service && mvn spring-boot:run
```

5. Start Angular frontend:
```bash
cd frontend && npm install && npm start
```

## Troubleshooting

### Services not connecting to Eureka
- Wait 30-60 seconds for Eureka to fully start
- Check Eureka dashboard at http://localhost:8761

### MongoDB connection issues
- Verify MongoDB is running: `docker ps | grep mongodb`
- Check connection string in docker-compose.yml

### Kafka connection issues
- Ensure Zookeeper is running before Kafka
- Check Kafka logs: `docker logs ecommerce-kafka`

## License

MIT License
