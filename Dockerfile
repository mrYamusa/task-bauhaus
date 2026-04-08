# Build frontend
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# Build backend
FROM golang:alpine AS backend-builder
WORKDIR /app/backend
COPY backend/go.mod backend/go.sum ./
RUN go mod download
COPY backend/ ./
RUN go build -o main .

# Final stage
FROM alpine:latest
WORKDIR /app
# Install CA certificates for HTTPS requests if needed
RUN apk --no-cache add ca-certificates
COPY --from=backend-builder /app/backend/main ./main
COPY --from=frontend-builder /app/frontend/dist ./frontend/dist
# The Go binary expects frontend/dist to be in the same relative path as specified in main.go
# Since main.go uses "./frontend/dist", we keep that structure.

EXPOSE 8080
CMD ["./main"]
