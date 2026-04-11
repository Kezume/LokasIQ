package handlers

import (
	"fmt"
	"net/http"
	"os"

	"github.com/gin-gonic/gin"
	"github.com/lokasiq/backend/internal/core/ports"
	"github.com/lokasiq/backend/internal/pkg/util"
)

// AuthHandler handles all authentication-related HTTP requests.
type AuthHandler struct {
	authService     ports.AuthService
	analysisService ports.AnalysisService
	invoiceRepo     ports.InvoiceRepository
}

func NewAuthHandler(authService ports.AuthService, analysisService ports.AnalysisService, invoiceRepo ports.InvoiceRepository) *AuthHandler {
	return &AuthHandler{
		authService:     authService,
		analysisService: analysisService,
		invoiceRepo:     invoiceRepo,
	}
}

// Register handles POST /auth/register
func (h *AuthHandler) Register(c *gin.Context) {
	var req ports.RegisterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	user, err := h.authService.Register(c.Request.Context(), &req)
	if err != nil {
		c.JSON(http.StatusConflict, gin.H{"error": err.Error()})
		return
	}

	quota, _ := h.analysisService.GetQuotaUsed(c.Request.Context(), user.ID.String())

	c.JSON(http.StatusCreated, gin.H{
		"message": "Registrasi berhasil",
		"data": gin.H{
			"id":         user.ID,
			"email":      user.Email,
			"full_name":  user.FullName,
			"tier":       user.Tier,
			"quota_used": quota,
		},
	})
}

// Login handles POST /auth/login
func (h *AuthHandler) Login(c *gin.Context) {
	var req ports.LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	token, user, err := h.authService.Login(c.Request.Context(), req.Email, req.Password)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
		return
	}

	quota, _ := h.analysisService.GetQuotaUsed(c.Request.Context(), user.ID.String())

	c.JSON(http.StatusOK, gin.H{
		"message": "Login berhasil",
		"token":   token,
		"user": gin.H{
			"id":         user.ID,
			"email":      user.Email,
			"full_name":  user.FullName,
			"tier":       user.Tier,
			"quota_used": quota,
			"avatar_url": user.AvatarURL,
		},
	})
}

// GetMe handles GET /user/me
func (h *AuthHandler) GetMe(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	userStr, ok := userID.(string)
	if !ok {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Invalid user ID in context"})
		return
	}

	user, err := h.authService.GetMe(c.Request.Context(), userStr)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	quota, err := h.analysisService.GetQuotaUsed(c.Request.Context(), userStr)
	if err != nil {
		fmt.Printf("[AuthHandler] Error getting quota for user %s: %v\n", userStr, err)
	}

	fmt.Printf("[AuthHandler] Returning GetMe for %s: Tier=%s, QuotaUsed=%d\n", userStr, user.Tier, quota)

	// Generate a fresh token so that any tier changes are reflected in the user's session
	token, _ := util.GenerateJWT(user.ID.String(), user.Tier)

	c.JSON(http.StatusOK, gin.H{
		"token": token,
		"data": gin.H{
			"id":         user.ID,
			"email":      user.Email,
			"full_name":  user.FullName,
			"tier":       user.Tier,
			"quota_used": quota,
			"avatar_url": user.AvatarURL,
		},
	})
}

// GoogleLogin handles GET /auth/google — redirects user to Google consent screen.
func (h *AuthHandler) GoogleLogin(c *gin.Context) {
	url := h.authService.GetGoogleAuthURL()
	c.Redirect(http.StatusTemporaryRedirect, url)
}

// GoogleCallback handles GET /auth/google/callback — exchanges code for token and redirects to frontend.
func (h *AuthHandler) GoogleCallback(c *gin.Context) {
	code := c.Query("code")
	if code == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Authorization code is missing"})
		return
	}

	token, _, err := h.authService.LoginWithGoogle(c.Request.Context(), code)
	if err != nil {
		frontendURL := os.Getenv("FRONTEND_URL")
		c.Redirect(http.StatusTemporaryRedirect, fmt.Sprintf("%s/login?error=google_auth_failed", frontendURL))
		return
	}

	// Redirect to frontend with token in URL hash (safe for SPA)
	frontendURL := os.Getenv("FRONTEND_URL")
	c.Redirect(http.StatusTemporaryRedirect, fmt.Sprintf("%s/auth/callback?token=%s", frontendURL, token))
}
func (h *AuthHandler) ManualUpgrade(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	userStr := userID.(string)

	// Find the latest invoice for this user
	invoice, err := h.invoiceRepo.FindLatestByUserID(c.Request.Context(), userStr)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to check invoices: " + err.Error()})
		return
	}

	if invoice == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "No invoice found. Please subscribe to a plan first."})
		return
	}

	// Mark invoice as paid and upgrade tier
	if err := h.invoiceRepo.UpdateStatus(c.Request.Context(), invoice.OrderID, "BERHASIL"); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update invoice: " + err.Error()})
		return
	}

	if err := h.authService.UpdateTier(c.Request.Context(), userStr, invoice.TierUpgrade); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to upgrade tier: " + err.Error()})
		return
	}

	fmt.Printf("[ManualUpgrade] User %s upgraded to %s via manual trigger (invoice: %s)\n", userStr, invoice.TierUpgrade, invoice.OrderID)
	c.JSON(http.StatusOK, gin.H{
		"message":     fmt.Sprintf("Successfully upgraded to %s", invoice.TierUpgrade),
		"tier":        invoice.TierUpgrade,
		"order_id":    invoice.OrderID,
	})
}

// UpdateProfile handles PUT /user/profile
func (h *AuthHandler) UpdateProfile(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	var req ports.UpdateProfileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.authService.UpdateProfile(c.Request.Context(), userID.(string), req.FullName); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Profil berhasil diperbarui"})
}

// ChangePassword handles PUT /user/password
func (h *AuthHandler) ChangePassword(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	var req ports.ChangePasswordRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.authService.ChangePassword(c.Request.Context(), userID.(string), req.CurrentPassword, req.NewPassword); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Kata sandi berhasil diubah"})
}
