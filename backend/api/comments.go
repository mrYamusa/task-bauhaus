package api

import (
	"net/http"
	"strconv"
	"task-bauhaus/db"
	"task-bauhaus/models"

	"github.com/gin-gonic/gin"
)

type CreateCommentRequest struct {
	Content string `json:"content" binding:"required"`
}

func CreateComment(c *gin.Context) {
	taskID, _ := strconv.Atoi(c.Param("id"))
	var req CreateCommentRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	userID := c.MustGet("userId").(uint)

	comment := models.Comment{
		TaskID:  uint(taskID),
		UserID:  userID,
		Content: req.Content,
	}

	if err := db.DB.Create(&comment).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not post comment"})
		return
	}

	// Fetch with user info to return complete object
	db.DB.Preload("User").First(&comment, comment.ID)

	c.JSON(http.StatusCreated, comment)
}

func GetComments(c *gin.Context) {
	taskID, _ := strconv.Atoi(c.Param("id"))
	var comments []models.Comment
	if err := db.DB.Preload("User").Where("task_id = ?", uint(taskID)).Order("created_at desc").Find(&comments).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not fetch comments"})
		return
	}

	c.JSON(http.StatusOK, comments)
}
