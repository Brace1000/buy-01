FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
 # Add a security audit step to check for vulnerabilities in dependencies.
RUN npm audit --audit-level=high
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist/ecommerce-frontend/browser /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
