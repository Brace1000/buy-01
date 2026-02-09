#!/bin/bash

echo "========================================="
echo "E-Commerce Microservices Platform"
echo "========================================="
echo ""
echo "Building and starting all services..."
echo ""

# Determine which docker compose command to use
if command -v docker-compose &> /dev/null; then
    COMPOSE_CMD="docker-compose"
else
    COMPOSE_CMD="docker compose"
fi

# Build and start all services
$COMPOSE_CMD up --build -d

echo ""
echo "Waiting for services to start..."
sleep 10

echo ""
echo "========================================="
echo "Services Status:"
echo "========================================="
$COMPOSE_CMD ps

echo ""
echo "========================================="
echo "Application URLs:"
echo "========================================="
echo "Frontend:        http://localhost:4200"
echo "Eureka Dashboard: http://localhost:8761"
echo "User Service:    http://localhost:8081"
echo "Product Service: http://localhost:8082"
echo "Media Service:   http://localhost:8083"
echo ""
echo "MongoDB:         mongodb://admin:admin123@localhost:27017"
echo "Kafka:           localhost:9092"
echo ""
echo "========================================="
echo "✅ All services have been started!"
echo "It may take a few minutes for all health checks to pass."
echo "Use '$COMPOSE_CMD ps' to monitor their status."
echo "========================================="
echo ""
echo "You can now access the application at:"
echo "👉 http://localhost:4200"
echo ""
echo "To view logs:"
echo "  $COMPOSE_CMD logs -f [service-name]"
echo ""
echo "To stop all services:"
echo "  $COMPOSE_CMD down"
echo ""
