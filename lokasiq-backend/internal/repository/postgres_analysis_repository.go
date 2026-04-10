package repository

import (
	"context"
	"fmt"

	"github.com/lokasiq/backend/internal/core/domain"
	"github.com/lokasiq/backend/internal/core/ports"
	"gorm.io/gorm"
)

type postgresAnalysisRepository struct {
	db *gorm.DB
}

func NewPostgresAnalysisRepository(db *gorm.DB) ports.AnalysisRepository {
	return &postgresAnalysisRepository{db: db}
}

func (r *postgresAnalysisRepository) Create(ctx context.Context, analysis *domain.Analysis) error {
	// Need to use raw SQL for Geometry ST_GeomFromText
	// But since it's just strings for this MVP example
	// Actually, wait, standard create may fail on Point. Let's use Raw.
	
	// Better yet, GORM `GeomType` is often handled purely via SQL expressions if doing pure PostGIS.
	// For now, assume mapping is just text if using `-` or doing manual SQL.
	// We will create it purely with GORM to make it easier for now, assuming the DB driver handles it (some custom types do, or we bypass the Location and write it manually).

	locationStr := fmt.Sprintf("POINT(%f %f)", analysis.Longitude, analysis.Latitude)
	
	err := r.db.WithContext(ctx).Exec(
		`INSERT INTO analyses (id, user_id, business_type, location, location_name, radius_meters, score, recommendation, competitors_count, foot_traffic_index, estimated_revenue, risk_level, key_insights, alternative_businesses, strategy) 
		VALUES (?, ?, ?, ST_GeomFromText(?, 4326), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		analysis.ID, analysis.UserID, analysis.BusinessType, locationStr, analysis.LocationName, analysis.RadiusMeters, analysis.Score, analysis.Recommendation, analysis.CompetitorsCount, analysis.FootTrafficIndex, analysis.EstimatedRevenue, analysis.RiskLevel, analysis.KeyInsights, analysis.AlternativeBusinesses, analysis.Strategy,
	).Error
	
	return err
}

func (r *postgresAnalysisRepository) FindByUserID(ctx context.Context, userID string) ([]domain.Analysis, error) {
	var analyses []domain.Analysis
	// Omitting the actual ST_ASGeoJSON for the location for simplicity in MVP.
	err := r.db.WithContext(ctx).Where("user_id = ?", userID).Find(&analyses).Error
	return analyses, err
}

func (r *postgresAnalysisRepository) FindByID(ctx context.Context, id string) (*domain.Analysis, error) {
	var analysis domain.Analysis
	err := r.db.WithContext(ctx).Where("id = ?", id).First(&analysis).Error
	if err != nil {
		if err == gorm.ErrRecordNotFound {
			return nil, nil // Return nil if not found
		}
		return nil, err
	}
	return &analysis, nil
}
