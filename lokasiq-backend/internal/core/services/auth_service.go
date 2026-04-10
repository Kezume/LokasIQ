package services

import (
	"context"
	"errors"

	"github.com/lokasiq/backend/internal/core/domain"
	"github.com/lokasiq/backend/internal/core/ports"
	"github.com/lokasiq/backend/internal/pkg/googleoauth"
	"github.com/lokasiq/backend/internal/pkg/util"
	"golang.org/x/oauth2"
)

type authService struct {
	userRepo     ports.UserRepository
	googleConfig *oauth2.Config
}

func NewAuthService(userRepo ports.UserRepository) ports.AuthService {
	return &authService{
		userRepo:     userRepo,
		googleConfig: googleoauth.NewConfig(),
	}
}

func (s *authService) Register(ctx context.Context, req *ports.RegisterRequest) (*domain.User, error) {
	existingUser, err := s.userRepo.FindByEmail(ctx, req.Email)
	if err != nil {
		return nil, err
	}
	if existingUser != nil {
		return nil, errors.New("email sudah terdaftar")
	}

	hashedPassword, err := util.HashPassword(req.Password)
	if err != nil {
		return nil, err
	}

	user := &domain.User{
		Email:        req.Email,
		PasswordHash: &hashedPassword,
		FullName:     req.FullName,
		Tier:         "Basic",
	}

	if err := s.userRepo.Create(ctx, user); err != nil {
		return nil, err
	}

	return user, nil
}

func (s *authService) Login(ctx context.Context, email, password string) (string, *domain.User, error) {
	user, err := s.userRepo.FindByEmail(ctx, email)
	if err != nil {
		return "", nil, err
	}
	if user == nil {
		return "", nil, errors.New("email atau password salah")
	}

	// User registered via Google and has no password
	if user.PasswordHash == nil {
		return "", nil, errors.New("akun ini terdaftar via Google. Silakan login dengan Google")
	}

	if !util.CheckPasswordHash(password, *user.PasswordHash) {
		return "", nil, errors.New("email atau password salah")
	}

	token, err := util.GenerateJWT(user.ID.String(), user.Tier)
	if err != nil {
		return "", nil, err
	}

	return token, user, nil
}

func (s *authService) GetGoogleAuthURL() string {
	return googleoauth.GetAuthURL(s.googleConfig)
}

func (s *authService) LoginWithGoogle(ctx context.Context, code string) (string, *domain.User, error) {
	userInfo, err := googleoauth.GetUserInfo(ctx, s.googleConfig, code)
	if err != nil {
		return "", nil, err
	}

	avatarURL := userInfo.Picture
	googleID := userInfo.ID

	googleUser := &domain.User{
		Email:     userInfo.Email,
		FullName:  userInfo.Name,
		GoogleID:  &googleID,
		AvatarURL: &avatarURL,
		Tier:      "Basic",
	}

	user, err := s.userRepo.FindOrCreateByGoogle(ctx, googleUser)
	if err != nil {
		return "", nil, err
	}

	token, err := util.GenerateJWT(user.ID.String(), user.Tier)
	if err != nil {
		return "", nil, err
	}

	return token, user, nil
}

func (s *authService) GetMe(ctx context.Context, userID string) (*domain.User, error) {
	user, err := s.userRepo.FindByID(ctx, userID)
	if err != nil {
		return nil, err
	}
	if user == nil {
		return nil, errors.New("user tidak ditemukan")
	}
	return user, nil
}
