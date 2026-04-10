package domain

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type Invoice struct {
	ID          uuid.UUID `gorm:"type:uuid;default:uuid_generate_v4();primaryKey" json:"id"`
	UserID      uuid.UUID `gorm:"type:uuid;not null;index" json:"user_id"`
	OrderID     string    `gorm:"type:varchar(100);uniqueIndex;not null" json:"order_id"`
	Amount      float64   `gorm:"type:numeric(15,2);not null" json:"amount"`
	Status      string    `gorm:"type:varchar(50);default:'TUNDA'" json:"status"` // TUNDA, BERHASIL, GAGAL
	TierUpgrade string    `gorm:"type:varchar(50);not null" json:"tier_upgrade"`
	SnapURL     string    `gorm:"type:text" json:"snap_url"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`

	// Relationship
	User User `gorm:"foreignKey:UserID" json:"-"`
}

func (base *Invoice) BeforeCreate(tx *gorm.DB) (err error) {
	if base.ID == uuid.Nil {
		base.ID = uuid.New()
	}
	return
}
