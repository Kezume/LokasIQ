package repository

import (
	"context"
	"fmt"
	"time"

	"github.com/google/uuid"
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
	if analysis.ID == uuid.Nil {
		analysis.ID = uuid.New()
	}

	locationStr := fmt.Sprintf("POINT(%f %f)", analysis.Longitude, analysis.Latitude)
	
	err := r.db.WithContext(ctx).Exec(
		`INSERT INTO analyses (id, user_id, business_type, location, location_name, radius_meters, score, recommendation, competitors_count, foot_traffic_index, estimated_revenue, risk_level, key_insights, alternative_businesses, strategy, created_at) 
		VALUES (?, ?, ?, ST_GeomFromText(?, 4326), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
		analysis.ID, analysis.UserID, analysis.BusinessType, locationStr, analysis.LocationName, analysis.RadiusMeters, analysis.Score, analysis.Recommendation, analysis.CompetitorsCount, analysis.FootTrafficIndex, analysis.EstimatedRevenue, analysis.RiskLevel, analysis.KeyInsights, analysis.AlternativeBusinesses, analysis.Strategy,
	).Error
	
	return err
}

func (r *postgresAnalysisRepository) FindByUserID(ctx context.Context, userID string) ([]domain.Analysis, error) {
	type rawAnalysis struct {
		domain.Analysis
		Lat float64 `gorm:"column:lat"`
		Lng float64 `gorm:"column:lng"`
	}
	var rows []rawAnalysis
	err := r.db.WithContext(ctx).Raw(`
		SELECT
			id, user_id, business_type, location_name, radius_meters, score, recommendation,
			competitors_count, foot_traffic_index, estimated_revenue, risk_level,
			key_insights, alternative_businesses, competitors, strategy, created_at,
			ST_Y(location::geometry) AS lat,
			ST_X(location::geometry) AS lng
		FROM analyses
		WHERE user_id = ?
		ORDER BY created_at DESC
	`, userID).Scan(&rows).Error
	if err != nil {
		return nil, err
	}
	var analyses []domain.Analysis
	for _, row := range rows {
		a := row.Analysis
		a.Latitude = row.Lat
		a.Longitude = row.Lng
		a.Coordinates = []float64{row.Lat, row.Lng}
		analyses = append(analyses, a)
	}
	return analyses, nil
}

func (r *postgresAnalysisRepository) FindByID(ctx context.Context, id string) (*domain.Analysis, error) {
	type rawAnalysis struct {
		domain.Analysis
		Lat float64 `gorm:"column:lat"`
		Lng float64 `gorm:"column:lng"`
	}
	var row rawAnalysis
	err := r.db.WithContext(ctx).Raw(`
		SELECT
			id, user_id, business_type, location_name, radius_meters, score, recommendation,
			competitors_count, foot_traffic_index, estimated_revenue, risk_level,
			key_insights, alternative_businesses, competitors, strategy, created_at,
			ST_Y(location::geometry) AS lat,
			ST_X(location::geometry) AS lng
		FROM analyses
		WHERE id = ?
		LIMIT 1
	`, id).Scan(&row).Error
	if err != nil {
		if err == gorm.ErrRecordNotFound {
			return nil, nil
		}
		return nil, err
	}
	if row.ID.String() == "00000000-0000-0000-0000-000000000000" {
		return nil, nil
	}
	row.Analysis.Latitude = row.Lat
	row.Analysis.Longitude = row.Lng
	row.Analysis.Coordinates = []float64{row.Lat, row.Lng}
	return &row.Analysis, nil
}

func (r *postgresAnalysisRepository) CountByUserID(ctx context.Context, userID string) (int64, error) {
	var count int64
	uid, err := uuid.Parse(userID)
	if err != nil {
		return 0, fmt.Errorf("invalid user id format: %w", err)
	}

	err = r.db.WithContext(ctx).Table("analyses").Where("user_id = ?", uid).Count(&count).Error
	if err != nil {
		fmt.Printf("[DB] Error counting analyses for user %s: %v\n", userID, err)
	} else {
		fmt.Printf("[DB] User %s has %d total analyses\n", userID, count)
	}
	return count, err
}

func (r *postgresAnalysisRepository) CountByUserIDThisMonth(ctx context.Context, userID string) (int64, error) {
	var count int64
	uid, err := uuid.Parse(userID)
	if err != nil {
		return 0, fmt.Errorf("invalid user id format: %w", err)
	}

	// Count only analyses created this calendar month
	now := time.Now()
	startOfMonth := time.Date(now.Year(), now.Month(), 1, 0, 0, 0, 0, now.Location())

	err = r.db.WithContext(ctx).Table("analyses").
		Where("user_id = ? AND created_at >= ?", uid, startOfMonth).
		Count(&count).Error
	if err != nil {
		fmt.Printf("[DB] Error counting this-month analyses for user %s: %v\n", userID, err)
	} else {
		fmt.Printf("[DB] User %s has %d analyses this month\n", userID, count)
	}
	return count, err
}

