package ports

import (
	"context"

	"github.com/lokasiq/backend/internal/core/domain"
)

type AnalysisRepository interface {
	Create(ctx context.Context, analysis *domain.Analysis) error
	FindByUserID(ctx context.Context, userID string) ([]domain.Analysis, error)
	FindByID(ctx context.Context, id string) (*domain.Analysis, error)
}
