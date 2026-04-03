package api

import (
	"net/http"
	"task-bauhaus/db"
	"task-bauhaus/models"

	"github.com/gin-gonic/gin"
)

func GetNotifications(c *gin.Context) {
	userID := c.MustGet("userId").(uint)
	var notifications []models.Notification
	db.DB.Where("user_id = ?", userID).Order("created_at desc").Limit(50).Find(&notifications)
	c.JSON(http.StatusOK, notifications)
}

func MarkNotificationsRead(c *gin.Context) {
	userID := c.MustGet("userId").(uint)
	db.DB.Model(&models.Notification{}).Where("user_id = ?", userID).Update("is_read", true)
	c.JSON(http.StatusOK, gin.H{"message": "Notifications cleared"})
}

// Internal helper to create notifications
func Notify(userID uint, content string) {
	db.DB.Create(&models.Notification{
		UserID:  userID,
		Content: content,
	})
}
