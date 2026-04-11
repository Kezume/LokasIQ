package services

import (
	"context"
	"encoding/json"
	"strings"

	"time"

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

func (s *analysisService) AnalyzeLocation(ctx context.Context, userID, tier, businessType string, lat, lng float64, radius int) (*domain.Analysis, error) {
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

	// Tiered Recommendation (Alternative Businesses) Count
	// Free: 1, Basic: 3, Pro: 5, Enterprise: 10
	recCount := 1
	switch strings.ToLower(tier) {
	case "pro":
		recCount = 5
	case "basic", "basic plan":
		recCount = 3
	case "enterprise":
		recCount = 10
	default:
		recCount = 1
	}

	allRecs := []string{
		"Coffeeshop Premium",
		"Minimarket",
		"Laundry Self-Service",
		"Apotek 24 Jam",
		"Bengkel Motor",
		"Restoran Cepat Saji",
		"Pet Shop",
		"Barbershop",
		"Gym & Fitness Center",
		"Toko Alat Tulis",
	}

	// Filter based on tier
	selectedRecs := allRecs[:recCount]
	recsJSON, _ := json.Marshal(selectedRecs)

	userUUID, _ := uuid.Parse(userID)
	analysis := &domain.Analysis{
		UserID:                userUUID,
		BusinessType:          businessType,
		Latitude:              lat,
		Longitude:             lng,
		LocationName:          businessType + " Region Analysis", 
		RadiusMeters:          radius,
		Score:                 score,
		Recommendation:        recommendation,
		CompetitorsCount:      competitorsCount,
		FootTrafficIndex:      traffic,
		EstimatedRevenue:      revenue,
		RiskLevel:             riskLevel,
		KeyInsights:           `["Aksesibilitas lokasi baik", "Kompetitor cukup kompetitif", "Potensi pertumbuhan positif"]`, 
		AlternativeBusinesses: string(recsJSON),
		Strategy:              "Fokus pada diferensiasi produk dan pelayanan excellence.",
	}

	err = s.analysisRepo.Create(ctx, analysis)
	if err != nil {
		return nil, err
	}

	return analysis, nil
}

func (s *analysisService) GetUserAnalyses(ctx context.Context, userID, tier string) ([]domain.Analysis, error) {
	// Normalize tier
	normalizedTier := tier
	switch strings.ToLower(strings.TrimSpace(tier)) {
	case "pro":
		normalizedTier = "Pro"
	case "basic", "basic plan":
		normalizedTier = "Basic"
	case "enterprise":
		normalizedTier = "Enterprise"
	case "free trial", "freetrial":
		normalizedTier = "Free Trial"
	}

	analyses, err := s.analysisRepo.FindByUserID(ctx, userID)
	if err != nil {
		return nil, err
	}

	now := time.Now()
	var cutoff time.Time

	switch normalizedTier {
	case "Enterprise":
		// Unlimited history
		return analyses, nil
	case "Pro":
		cutoff = now.AddDate(-1, 0, 0) // 1 year
	case "Basic":
		cutoff = now.AddDate(0, -3, 0) // 3 months
	case "Free Trial":
		// Show current month only (so user can see just-completed analyses)
		cutoff = time.Date(now.Year(), now.Month(), 1, 0, 0, 0, 0, now.Location())
	default:
		cutoff = time.Date(now.Year(), now.Month(), 1, 0, 0, 0, 0, now.Location())
	}

	var filtered []domain.Analysis
	for _, a := range analyses {
		if a.CreatedAt.After(cutoff) {
			filtered = append(filtered, a)
		}
	}

	return filtered, nil
}

func (s *analysisService) GetAnalysisByID(ctx context.Context, id string) (*domain.Analysis, error) {
	return s.analysisRepo.FindByID(ctx, id)
}

func (s *analysisService) GetQuotaUsed(ctx context.Context, userID string) (int, error) {
	count, err := s.analysisRepo.CountByUserID(ctx, userID)
	return int(count), err
}
