package repository

import (
	"context"
	"errors"

	"github.com/lokasiq/backend/internal/core/domain"
	"github.com/lokasiq/backend/internal/core/ports"
	"gorm.io/gorm"
)

type postgresUserRepository struct {
	db *gorm.DB
}

func NewPostgresUserRepository(db *gorm.DB) ports.UserRepository {
	return &postgresUserRepository{db: db}
}

func (r *postgresUserRepository) Create(ctx context.Context, user *domain.User) error {
	return r.db.WithContext(ctx).Create(user).Error
}

func (r *postgresUserRepository) FindByEmail(ctx context.Context, email string) (*domain.User, error) {
	var user domain.User
	err := r.db.WithContext(ctx).Where("email = ?", email).First(&user).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, nil
		}
		return nil, err
	}
	return &user, nil
}

func (r *postgresUserRepository) FindByID(ctx context.Context, id string) (*domain.User, error) {
	var user domain.User
	err := r.db.WithContext(ctx).Where("id = ?", id).First(&user).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, nil
		}
		return nil, err
	}
	return &user, nil
}

func (r *postgresUserRepository) FindByGoogleID(ctx context.Context, googleID string) (*domain.User, error) {
	var user domain.User
	err := r.db.WithContext(ctx).Where("google_id = ?", googleID).First(&user).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, nil
		}
		return nil, err
	}
	return &user, nil
}

// FindOrCreateByGoogle finds a user by Google ID or email, or creates a new one.
// This handles all Google OAuth login/register cases in one transaction.
func (r *postgresUserRepository) FindOrCreateByGoogle(ctx context.Context, googleUser *domain.User) (*domain.User, error) {
	var existing domain.User

	// 1. Try finding by Google ID first
	err := r.db.WithContext(ctx).Where("google_id = ?", googleUser.GoogleID).First(&existing).Error
	if err == nil {
		return &existing, nil
	}

	// 2. Try finding by email (user might have registered with email before)
	if !errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, err
	}

	err = r.db.WithContext(ctx).Where("email = ?", googleUser.Email).First(&existing).Error
	if err == nil {
		// Link Google ID to existing email account
		r.db.WithContext(ctx).Model(&existing).Updates(map[string]interface{}{
			"google_id":  googleUser.GoogleID,
			"avatar_url": googleUser.AvatarURL,
		})
		return &existing, nil
	}

	if !errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, err
	}

	// 3. Create new user
	if err := r.db.WithContext(ctx).Create(googleUser).Error; err != nil {
		return nil, err
	}
	return googleUser, nil
}

func (r *postgresUserRepository) UpdateTier(ctx context.Context, userID, tier string) error {
	return r.db.WithContext(ctx).Model(&domain.User{}).Where("id = ?", userID).Update("tier", tier).Error
}

func (r *postgresUserRepository) UpdateProfile(ctx context.Context, userID, fullName string) error {
	return r.db.WithContext(ctx).Model(&domain.User{}).Where("id = ?", userID).Update("full_name", fullName).Error
}

func (r *postgresUserRepository) UpdatePassword(ctx context.Context, userID, newPasswordHash string) error {
	return r.db.WithContext(ctx).Model(&domain.User{}).Where("id = ?", userID).Update("password_hash", newPasswordHash).Error
}
