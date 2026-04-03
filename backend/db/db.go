package db

import (
	"fmt"
	"log"
	"os"
	"task-bauhaus/models"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

var DB *gorm.DB

func InitDB() {
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		// Default local development DSN
		dsn = "host=localhost user=postgres password=postgres dbname=task_bauhaus port=5432 sslmode=disable"
	}

	var err error
	DB, err = gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}

	fmt.Println("Connected to database")

	// Auto-migrate models
	err = DB.AutoMigrate(
		&models.User{},
		&models.Group{},
		&models.Task{},
		&models.Comment{},
		&models.AuditLog{},
		&models.Notification{},
	)
	if err != nil {
		log.Fatalf("Failed to auto-migrate models: %v", err)
	}

	fmt.Println("Database auto-migration completed")
}
