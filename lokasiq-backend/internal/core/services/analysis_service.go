package services

import (
	"context"
	"encoding/json"
	"fmt"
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
	// Call Google Places API to get nearby competitors with details
	nearbyResult, err := gmaps.FetchNearbyPlaces(ctx, businessType, lat, lng, radius)
	if err != nil {
		return nil, err
	}

	competitorsCount := nearbyResult.Count

	// Score: starts at 100, each competitor reduces score
	score := 100 - (competitorsCount * 5)
	if score < 40 {
		score = 40
	}
	if score > 98 {
		score = 98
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

	traffic := 5.0 + float64(competitorsCount)*0.3
	if traffic > 9.5 {
		traffic = 9.5
	}
	revenue := 25000000.0 + float64(score)*500000

	// Build real key insights from actual nearby places data
	var insights []string
	if competitorsCount == 0 {
		insights = append(insights, "Tidak ada kompetitor langsung di radius ini — peluang besar!")
	} else if competitorsCount <= 3 {
		insights = append(insights, fmt.Sprintf("Hanya %d kompetitor terdekat — persaingan rendah", competitorsCount))
	} else {
		insights = append(insights, fmt.Sprintf("%d kompetitor teridentifikasi dalam radius %dm", competitorsCount, radius))
	}

	// Add top competitor names from real GMaps data
	topN := 3
	if len(nearbyResult.Places) < topN {
		topN = len(nearbyResult.Places)
	}
	for i := 0; i < topN; i++ {
		p := nearbyResult.Places[i]
		if p.Rating > 0 {
			insights = append(insights, fmt.Sprintf("Kompetitor: %s (rating %.1f⭐)", p.Name, p.Rating))
		} else {
			insights = append(insights, fmt.Sprintf("Kompetitor terdekat: %s", p.Name))
		}
	}

	if len(insights) == 0 {
		insights = append(insights, "Aksesibilitas lokasi baik", "Potensi pertumbuhan positif")
	}
	insightsJSON, _ := json.Marshal(insights)

	// Tiered alternative business recommendations count
	recCount := 1
	switch strings.ToLower(strings.TrimSpace(tier)) {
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
		"Coffeeshop Premium", "Minimarket", "Laundry Self-Service",
		"Apotek 24 Jam", "Bengkel Motor", "Restoran Cepat Saji",
		"Pet Shop", "Barbershop", "Gym & Fitness Center", "Toko Alat Tulis",
	}
	if recCount > len(allRecs) {
		recCount = len(allRecs)
	}
	recsJSON, _ := json.Marshal(allRecs[:recCount])

	userUUID, _ := uuid.Parse(userID)

	// Serialize full competitor details for frontend map markers
	type competitorEntry struct {
		Name     string  `json:"name"`
		Vicinity string  `json:"vicinity"`
		Lat      float64 `json:"lat"`
		Lng      float64 `json:"lng"`
		Rating   float64 `json:"rating"`
	}
	var competitorList []competitorEntry
	for _, p := range nearbyResult.Places {
		if p.Lat == 0 && p.Lng == 0 {
			continue
		}
		competitorList = append(competitorList, competitorEntry{
			Name: p.Name, Vicinity: p.Vicinity,
			Lat: p.Lat, Lng: p.Lng, Rating: p.Rating,
		})
	}
	if competitorList == nil {
		competitorList = []competitorEntry{}
	}
	competitorsJSON, _ := json.Marshal(competitorList)

	// Use first competitor vicinity as location name if available
	locationName := businessType + " — Analisis Lokasi"
	if len(nearbyResult.Places) > 0 && nearbyResult.Places[0].Vicinity != "" {
		locationName = businessType + " di " + nearbyResult.Places[0].Vicinity
	}

	analysis := &domain.Analysis{
		UserID:                userUUID,
		BusinessType:          businessType,
		Latitude:              lat,
		Longitude:             lng,
		LocationName:          locationName,
		RadiusMeters:          radius,
		Score:                 score,
		Recommendation:        recommendation,
		CompetitorsCount:      competitorsCount,
		FootTrafficIndex:      traffic,
		EstimatedRevenue:      revenue,
		RiskLevel:             riskLevel,
		KeyInsights:           string(insightsJSON),
		AlternativeBusinesses: string(recsJSON),
		Competitors:           string(competitorsJSON),
		Strategy:              "Fokus pada diferensiasi produk dan pelayanan excellence untuk unggul dari kompetitor.",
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
