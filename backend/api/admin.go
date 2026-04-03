package api

import (
	"net/http"
	"task-bauhaus/db"
	"task-bauhaus/models"

	"github.com/gin-gonic/gin"
)

func GetAllUsers(c *gin.Context) {
	var users []models.User
	if err := db.DB.Preload("Tasks.Comments.User").Find(&users).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not fetch users"})
		return
	}
	c.JSON(http.StatusOK, users)
}

func UpdateUserStatus(c *gin.Context) {
	userID := c.Param("id")
	var req struct {
		IsActive bool        `json:"isActive"`
		Role     models.Role `json:"role"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := db.DB.Model(&models.User{}).Where("id = ?", userID).Updates(models.User{IsActive: req.IsActive, Role: req.Role}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not update user"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "User updated successfully"})
}

func DeleteUser(c *gin.Context) {
	userID := c.Param("id")
	if err := db.DB.Delete(&models.User{}, userID).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not delete user"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "User deleted successfully"})
}

func GetOrgAnalytics(c *gin.Context) {
	var taskStats struct {
		Pending    int64 `json:"pending"`
		InProgress int64 `json:"inProgress"`
		Completed  int64 `json:"completed"`
		Total      int64 `json:"total"`
	}

	db.DB.Model(&models.Task{}).Count(&taskStats.Total)
	db.DB.Model(&models.Task{}).Where("status = ?", models.StatusPending).Count(&taskStats.Pending)
	db.DB.Model(&models.Task{}).Where("status = ?", models.StatusInProgress).Count(&taskStats.InProgress)
	db.DB.Model(&models.Task{}).Where("status = ?", models.StatusCompleted).Count(&taskStats.Completed)

	c.JSON(http.StatusOK, taskStats)
}
