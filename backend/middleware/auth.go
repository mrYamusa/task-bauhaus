package middleware

import (
	"fmt"
	"net/http"
	"os"
	"strings"
	"task-bauhaus/models"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

var JwtKey = []byte(os.Getenv("JWT_SECRET"))

func init() {
	if len(JwtKey) == 0 {
		JwtKey = []byte("my_ultra_secure_secret_for_task_bauhaus")
	}
}

func AuthMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Authorization header is required"})
			c.Abort()
			return
		}

		parts := strings.Split(authHeader, " ")
		if len(parts) != 2 || parts[0] != "Bearer" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid authorization format"})
			c.Abort()
			return
		}

		tokenString := parts[1]
		claims := &jwt.MapClaims{}

		token, err := jwt.ParseWithClaims(tokenString, claims, func(token *jwt.Token) (interface{}, error) {
			return JwtKey, nil
		})

		if err != nil || !token.Valid {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
			c.Abort()
			return
		}

		userID := uint((*claims)["userId"].(float64))
		role := models.Role((*claims)["role"].(string))

		c.Set("userId", userID)
		c.Set("role", role)
		c.Next()
	}
}

func RoleMiddleware(allowedRoles ...models.Role) gin.HandlerFunc {
	return func(c *gin.Context) {
		userRoleInterface, exists := c.Get("role")
		if !exists {
			c.JSON(http.StatusForbidden, gin.H{"error": "Role not found in context"})
			c.Abort()
			return
		}

		userRole := userRoleInterface.(models.Role)
		isAllowed := false
		for _, role := range allowedRoles {
			if userRole == role {
				isAllowed = true
				break
			}
		}

		// Admin can access everything
		if userRole == models.RoleAdmin {
			isAllowed = true
		}

		if !isAllowed {
			c.JSON(http.StatusForbidden, gin.H{"error": fmt.Sprintf("Access denied for role: %s", userRole)})
			c.Abort()
			return
		}

		c.Next()
	}
}
