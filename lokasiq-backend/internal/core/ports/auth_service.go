package ports

import (
	"context"

	"github.com/lokasiq/backend/internal/core/domain"
)

type AuthService interface {
	Register(ctx context.Context, req *RegisterRequest) (*domain.User, error)
	Login(ctx context.Context, email, password string) (string, *domain.User, error)
	LoginWithGoogle(ctx context.Context, code string) (string, *domain.User, error)
	GetGoogleAuthURL() string
	GetMe(ctx context.Context, userID string) (*domain.User, error)
	UpdateTier(ctx context.Context, userID, tier string) error
	UpdateProfile(ctx context.Context, userID, fullName string) error
	ChangePassword(ctx context.Context, userID, currentPassword, newPassword string) error
}

type RegisterRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=6"`
	FullName string `json:"full_name" binding:"required"`
}

type LoginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

type UpdateProfileRequest struct {
	FullName string `json:"full_name" binding:"required"`
}

type ChangePasswordRequest struct {
	CurrentPassword string `json:"current_password" binding:"required"`
	NewPassword     string `json:"new_password" binding:"required,min=6"`
}
