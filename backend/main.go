package main

import (
	"fmt"
	"log"
	"net/http"
	"os"
	"task-bauhaus/api"
	"task-bauhaus/db"
	"task-bauhaus/middleware"
	"task-bauhaus/models"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

func main() {
	// Load .env file
	err := godotenv.Load()
	if err != nil {
		log.Println("Warning: .env file not found, using default environment variables")
	}

	// Initialize Database
	db.InitDB()

	r := gin.Default()

	// CORS Setup
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"*"},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	// Public Routes
	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "up"})
	})

	auth := r.Group("/api/auth")
	{
		auth.POST("/register", api.Register)
		auth.POST("/login", api.Login)
	}

	// Private Routes
	protected := r.Group("/api")
	protected.Use(middleware.AuthMiddleware())
	{
		// Profile
		protected.GET("/profile", api.GetProfile)

		// Tasks
		protected.GET("/tasks", api.GetTasks)
		protected.POST("/tasks", api.CreateTask)
		protected.PATCH("/tasks/:id/status", api.UpdateTaskStatus)
		protected.GET("/tasks/:id/comments", api.GetComments)
		protected.POST("/tasks/:id/comments", api.CreateComment)

		// Groups
		protected.GET("/groups", api.GetGroups)
		protected.POST("/groups", api.CreateGroup)
		protected.POST("/groups/:id/members", api.AddMemberToGroup)

		// Notifications
		protected.GET("/notifications", api.GetNotifications)
		protected.POST("/notifications/read", api.MarkNotificationsRead)

		// Admin Routes
		admin := protected.Group("/admin")
		admin.Use(middleware.RoleMiddleware(models.RoleAdmin))
		{
			admin.GET("/users", api.GetAllUsers)
			admin.PATCH("/users/:id", api.UpdateUserStatus)
			admin.DELETE("/users/:id", api.DeleteUser)
			admin.GET("/analytics", api.GetOrgAnalytics)
		}
	}

	// Serve frontend static files
	r.Static("/assets", "./frontend/dist/assets")
	r.NoRoute(func(c *gin.Context) {
		c.File("./frontend/dist/index.html")
	})

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	fmt.Printf("Server starting on :%s\n", port)
	r.Run(":" + port)
}
