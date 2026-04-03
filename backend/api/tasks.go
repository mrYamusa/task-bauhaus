package api

import (
	"net/http"
	"strconv"
	"task-bauhaus/db"
	"task-bauhaus/models"

	"github.com/gin-gonic/gin"
)

type CreateTaskRequest struct {
	Title       string          `json:"title" binding:"required"`
	Description string          `json:"description"`
	DueDate     string          `json:"dueDate"`
	Priority    models.Priority `json:"priority"`
	AssigneeID  *uint           `json:"assigneeId"`
	GroupID     *uint           `json:"groupId"`
}

func CreateTask(c *gin.Context) {
	var req CreateTaskRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	userID := c.MustGet("userId").(uint)

	task := models.Task{
		Title:       req.Title,
		Description: req.Description,
		Priority:    req.Priority,
		AssigneeID:  req.AssigneeID,
		GroupID:     req.GroupID,
		CreatorID:   userID,
		Status:      models.StatusPending,
	}

	if err := db.DB.Create(&task).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not create task"})
		return
	}

	// Notify Assignee if it's not the creator
	if task.AssigneeID != nil && *task.AssigneeID != userID {
		Notify(*task.AssigneeID, "SYSTEM_ALERT: NEW_TASK_ASSIGNED: " + task.Title)
	}

	// Create Audit Log
	db.DB.Create(&models.AuditLog{
		UserID:  userID,
		Action:  "Created Task",
		Details: "Task Title: " + task.Title,
	})

	c.JSON(http.StatusCreated, task)
}

func GetTasks(c *gin.Context) {
	userID := c.MustGet("userId").(uint)
	role := c.MustGet("role").(models.Role)

	var tasks []models.Task
	query := db.DB.Preload("Assignee").Preload("Creator")

	// Filter based on role
	if role == models.RoleMember {
		// Members see tasks assigned to them or created by them
		query = query.Where("assignee_id = ? OR creator_id = ?", userID, userID)
	} else if role == models.RoleManager {
		// Managers see tasks in their groups or their own tasks
		// (Simplified logic for now: see all group tasks)
		// query = query.Where(...)
	}
	// Admins see everything (no filter needed)

	if err := query.Find(&tasks).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not fetch tasks"})
		return
	}

	c.JSON(http.StatusOK, tasks)
}

func UpdateTaskStatus(c *gin.Context) {
	taskID, _ := strconv.Atoi(c.Param("id"))
	var req struct {
		Status     models.Status `json:"status"`
		AssigneeID *uint         `json:"assigneeId"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	userID := c.MustGet("userId").(uint)

	var task models.Task
	if err := db.DB.First(&task, taskID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Task not found"})
		return
	}

	if req.Status != "" {
		task.Status = req.Status
	}
	if req.AssigneeID != nil {
		task.AssigneeID = req.AssigneeID
	}
	db.DB.Save(&task)

	// Create Audit Log
	db.DB.Create(&models.AuditLog{
		UserID:  userID,
		Action:  "Updated Task",
		Details: "Task ID: " + strconv.Itoa(taskID),
	})

	c.JSON(http.StatusOK, task)
}
