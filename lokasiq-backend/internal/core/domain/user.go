package domain

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type User struct {
	ID           uuid.UUID `gorm:"type:uuid;default:uuid_generate_v4();primaryKey" json:"id"`
	Email        string    `gorm:"type:varchar(255);uniqueIndex;not null" json:"email"`
	PasswordHash *string   `gorm:"type:varchar(255)" json:"-"` // nullable for Google OAuth users
	FullName     string    `gorm:"type:varchar(255)" json:"full_name"`
	GoogleID     *string   `gorm:"type:varchar(255);uniqueIndex" json:"-"`
	AvatarURL    *string   `gorm:"type:varchar(512)" json:"avatar_url,omitempty"`
	Tier         string    `gorm:"type:varchar(50);default:'Free Trial'" json:"tier"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

// BeforeCreate will set a UUID rather than numeric ID.
func (base *User) BeforeCreate(tx *gorm.DB) (err error) {
	if base.ID == uuid.Nil {
		base.ID = uuid.New()
	}
	return
}
