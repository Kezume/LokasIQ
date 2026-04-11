package domain

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type Analysis struct {
	ID                    uuid.UUID `gorm:"type:uuid;default:uuid_generate_v4();primaryKey" json:"id"`
	UserID                uuid.UUID `gorm:"type:uuid;not null;index" json:"user_id"`
	BusinessType          string    `gorm:"type:varchar(100);not null" json:"business_type"`
	Latitude              float64   `gorm:"-" json:"latitude"`
	Longitude             float64   `gorm:"-" json:"longitude"`
	Location              string    `gorm:"type:geometry(Point,4326);not null" json:"-"`
	LocationName          string    `gorm:"type:varchar(255)" json:"location_name"` // Display address
	RadiusMeters          int       `gorm:"not null" json:"radius"`
	Score                 int       `gorm:"not null" json:"score"`
	Recommendation        string    `gorm:"type:varchar(50)" json:"recommendation"`
	CompetitorsCount      int       `gorm:"type:int" json:"competitors_count"`
	FootTrafficIndex      float64   `gorm:"type:numeric(4,1)" json:"foot_traffic_index"`
	EstimatedRevenue      float64   `gorm:"type:numeric(15,2)" json:"estimated_revenue"`
	RiskLevel             string    `gorm:"type:varchar(20)" json:"risk_level"`
	KeyInsights           string    `gorm:"type:jsonb" json:"key_insights"`
	AlternativeBusinesses string    `gorm:"type:jsonb" json:"alternative_businesses"`
	Competitors           string    `gorm:"type:jsonb" json:"competitors"` // [{name, vicinity, lat, lng, rating}]
	Strategy              string    `gorm:"type:text" json:"strategy"`
	CreatedAt             time.Time `json:"created_at"`

	// Optional format helper
	Coordinates []float64 `gorm:"-" json:"coordinates"` // [lat, lng]

	// Relationship
	User User `gorm:"foreignKey:UserID" json:"-"`
}

func (base *Analysis) BeforeCreate(tx *gorm.DB) (err error) {
	if base.ID == uuid.Nil {
		base.ID = uuid.New()
	}
	return
}
