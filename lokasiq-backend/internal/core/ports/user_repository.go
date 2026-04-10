package ports

import (
	"context"

	"github.com/lokasiq/backend/internal/core/domain"
)

type UserRepository interface {
	Create(ctx context.Context, user *domain.User) error
	FindByEmail(ctx context.Context, email string) (*domain.User, error)
	FindByID(ctx context.Context, id string) (*domain.User, error)
	FindByGoogleID(ctx context.Context, googleID string) (*domain.User, error)
	FindOrCreateByGoogle(ctx context.Context, user *domain.User) (*domain.User, error)
	UpdateTier(ctx context.Context, userID, tier string) error
}
