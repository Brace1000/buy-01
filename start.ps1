# PowerShell startup script for Windows

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "E-Commerce Microservices Platform" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Building and starting all services..." -ForegroundColor Yellow
Write-Host ""

# Build and start all services
docker-compose up --build -d

Write-Host ""
Write-Host "Waiting for services to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

Write-Host ""
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "Services Status:" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
docker-compose ps

Write-Host ""
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "Application URLs:" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "Frontend:         http://localhost:4200" -ForegroundColor Green
Write-Host "Eureka Dashboard: http://localhost:8761" -ForegroundColor Green
Write-Host "User Service:     http://localhost:8081" -ForegroundColor Green
Write-Host "Product Service:  http://localhost:8082" -ForegroundColor Green
Write-Host "Media Service:    http://localhost:8083" -ForegroundColor Green
Write-Host ""
Write-Host "MongoDB:          mongodb://admin:admin123@localhost:27017" -ForegroundColor Magenta
Write-Host "Kafka:            localhost:9092" -ForegroundColor Magenta
Write-Host ""
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "Waiting for all services to be healthy..." -ForegroundColor Yellow
Write-Host "This may take 2-3 minutes..." -ForegroundColor Yellow
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

function Test-ServiceHealth {
    param($url)
    try {
        $response = Invoke-WebRequest -Uri $url -TimeoutSec 2 -ErrorAction SilentlyContinue
        return $response.StatusCode -eq 200
    } catch {
        return $false
    }
}

# Wait for Eureka
Write-Host "Waiting for Eureka Server..." -NoNewline -ForegroundColor Yellow
while (-not (Test-ServiceHealth "http://localhost:8761/actuator/health")) {
    Write-Host "." -NoNewline
    Start-Sleep -Seconds 2
}
Write-Host " Ready!" -ForegroundColor Green

# Wait for User Service
Write-Host "Waiting for User Service..." -NoNewline -ForegroundColor Yellow
while (-not (Test-ServiceHealth "http://localhost:8081/actuator/health")) {
    Write-Host "." -NoNewline
    Start-Sleep -Seconds 2
}
Write-Host " Ready!" -ForegroundColor Green

# Wait for Product Service
Write-Host "Waiting for Product Service..." -NoNewline -ForegroundColor Yellow
while (-not (Test-ServiceHealth "http://localhost:8082/actuator/health")) {
    Write-Host "." -NoNewline
    Start-Sleep -Seconds 2
}
Write-Host " Ready!" -ForegroundColor Green

# Wait for Media Service
Write-Host "Waiting for Media Service..." -NoNewline -ForegroundColor Yellow
while (-not (Test-ServiceHealth "http://localhost:8083/actuator/health")) {
    Write-Host "." -NoNewline
    Start-Sleep -Seconds 2
}
Write-Host " Ready!" -ForegroundColor Green

Write-Host ""
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "✅ All services are running!" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "You can now access the application at:" -ForegroundColor Yellow
Write-Host "👉 http://localhost:4200" -ForegroundColor Green
Write-Host ""
Write-Host "To view logs:" -ForegroundColor Yellow
Write-Host "  docker-compose logs -f [service-name]" -ForegroundColor White
Write-Host ""
Write-Host "To stop all services:" -ForegroundColor Yellow
Write-Host "  docker-compose down" -ForegroundColor White
Write-Host ""
