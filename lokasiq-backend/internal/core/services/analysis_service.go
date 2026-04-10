package services

import (
	"context"

	"github.com/google/uuid"
	"github.com/lokasiq/backend/internal/core/domain"
	"github.com/lokasiq/backend/internal/core/ports"
	"github.com/lokasiq/backend/internal/pkg/gmaps"
)

type analysisService struct {
	analysisRepo ports.AnalysisRepository
}

func NewAnalysisService(analysisRepo ports.AnalysisRepository) ports.AnalysisService {
	return &analysisService{analysisRepo: analysisRepo}
}

func (s *analysisService) AnalyzeLocation(ctx context.Context, userID, businessType string, lat, lng float64, radius int) (*domain.Analysis, error) {
	// Call Google Places API to mock getting competitors
	competitorsCount, err := gmaps.FetchCompetitors(ctx, businessType, lat, lng, radius)
	if err != nil {
		return nil, err
	}

	// Simple mock algorithm matching frontend
	score := 100 - (competitorsCount * 5)
	if score < 40 {
		score = 40 + competitorsCount // random baseline
	}

	var recommendation, riskLevel string
	if score >= 75 {
		recommendation = "sangat_rekomendasi"
		riskLevel = "rendah"
	} else if score >= 60 {
		recommendation = "rekomendasi"
		riskLevel = "sedang"
	} else {
		recommendation = "tidak_rekomendasi"
		riskLevel = "tinggi"
	}

	traffic := 7.5
	revenue := 35000000.0

	userUUID, _ := uuid.Parse(userID)
	analysis := &domain.Analysis{
		UserID:                userUUID,
		BusinessType:          businessType,
		Latitude:              lat,
		Longitude:             lng,
		LocationName:          "Lokasi Pencarian API", // Can be reverse geocoded later
		RadiusMeters:          radius,
		Score:                 score,
		Recommendation:        recommendation,
		CompetitorsCount:      competitorsCount,
		FootTrafficIndex:      traffic,
		EstimatedRevenue:      revenue,
		RiskLevel:             riskLevel,
		KeyInsights:           `["Aksesibilitas lokasi baik", "Kompetitor cukup kompetitif", "Potensi pertumbuhan positif"]`, 
		AlternativeBusinesses: `["Alternatif bisnis 1", "Alternatif bisnis 2"]`,
		Strategy:              "Fokus pada diferensiasi produk dan pelayanan excellence.",
	}

	err = s.analysisRepo.Create(ctx, analysis)
	if err != nil {
		return nil, err
	}

	return analysis, nil
}

func (s *analysisService) GetUserAnalyses(ctx context.Context, userID string) ([]domain.Analysis, error) {
	return s.analysisRepo.FindByUserID(ctx, userID)
}

func (s *analysisService) GetAnalysisByID(ctx context.Context, id string) (*domain.Analysis, error) {
	return s.analysisRepo.FindByID(ctx, id)
}
