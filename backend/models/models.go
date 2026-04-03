package models

import (
	"time"

	"gorm.io/gorm"
)

type Role string

const (
	RoleMember  Role = "Member"
	RoleManager Role = "Manager"
	RoleAdmin   Role = "Admin"
)

type User struct {
	ID           uint           `gorm:"primaryKey" json:"id"`
	CreatedAt    time.Time      `json:"createdAt"`
	UpdatedAt    time.Time      `json:"updatedAt"`
	DeletedAt    gorm.DeletedAt `gorm:"index" json:"-"`
	Name         string         `json:"name"`
	Email        string         `gorm:"uniqueIndex" json:"email"`
	PasswordHash string         `json:"-"`
	Role         Role           `gorm:"default:'Member'" json:"role"`
	PhotoURL     string         `json:"photoUrl"`
	IsActive     bool           `gorm:"default:true" json:"isActive"`
	Groups       []Group        `gorm:"many2many:group_members;" json:"groups"`
	Tasks        []Task         `gorm:"foreignKey:AssigneeID" json:"assignedTasks"`
}

type Notification struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	CreatedAt time.Time `json:"createdAt"`
	UserID    uint      `json:"userId"`
	Content   string    `json:"content"`
	IsRead    bool      `gorm:"default:false" json:"isRead"`
}

type Group struct {
	ID          uint           `gorm:"primaryKey" json:"id"`
	CreatedAt   time.Time      `json:"createdAt"`
	UpdatedAt   time.Time      `json:"updatedAt"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
	Name        string         `json:"name"`
	Description string         `json:"description"`
	Members     []User         `gorm:"many2many:group_members;" json:"members"`
	Tasks       []Task         `json:"tasks"`
}

type GroupMember struct {
	UserID    uint      `gorm:"primaryKey"`
	GroupID   uint      `gorm:"primaryKey"`
	Role      Role      `gorm:"default:'Member'"` // Role within the group
	JoinedAt  time.Time `gorm:"autoCreateTime"`
}

type Priority string

const (
	PriorityLow    Priority = "Low"
	PriorityMedium Priority = "Medium"
	PriorityHigh   Priority = "High"
)

type Status string

const (
	StatusPending    Status = "Pending"
	StatusInProgress Status = "In Progress"
	StatusCompleted  Status = "Completed"
)

type Task struct {
	ID          uint           `gorm:"primaryKey" json:"id"`
	CreatedAt   time.Time      `json:"createdAt"`
	UpdatedAt   time.Time      `json:"updatedAt"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
	Title       string         `json:"title"`
	Description string         `json:"description"`
	DueDate     time.Time      `json:"dueDate"`
	Priority    Priority       `gorm:"default:'Medium'" json:"priority"`
	Status      Status         `gorm:"default:'Pending'" json:"status"`
	AssigneeID  *uint          `json:"assigneeId"`
	Assignee    User           `gorm:"foreignKey:AssigneeID" json:"assignee"`
	CreatorID   uint           `json:"creatorId"`
	Creator     User           `gorm:"foreignKey:CreatorID" json:"creator"`
	GroupID     *uint          `json:"groupId"`
	Comments    []Comment      `json:"comments"`
}

type Comment struct {
	ID        uint           `gorm:"primaryKey" json:"id"`
	CreatedAt time.Time      `json:"createdAt"`
	TaskID    uint           `json:"taskId"`
	UserID    uint           `json:"userId"`
	User      User           `json:"user"`
	Content   string         `json:"content"`
}

type AuditLog struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	CreatedAt time.Time `json:"createdAt"`
	UserID    uint      `json:"userId"`
	Action    string    `json:"action"` // e.g., "Created Task", "Completed Task"
	Details   string    `json:"details"`
}
