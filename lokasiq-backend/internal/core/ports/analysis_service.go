package ports

import (
	"context"

	"github.com/lokasiq/backend/internal/core/domain"
)

type AnalysisService interface {
	AnalyzeLocation(ctx context.Context, userID, tier, businessType string, lat, lng float64, radius int) (*domain.Analysis, error)
	GetUserAnalyses(ctx context.Context, userID, tier string) ([]domain.Analysis, error)
	GetAnalysisByID(ctx context.Context, id string) (*domain.Analysis, error)
	GetQuotaUsed(ctx context.Context, userID string) (int, error)
}
