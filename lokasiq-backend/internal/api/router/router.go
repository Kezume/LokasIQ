package router

import (
	"github.com/gin-gonic/gin"
	"github.com/lokasiq/backend/internal/api/handlers"
	"github.com/lokasiq/backend/internal/api/middlewares"
	"github.com/lokasiq/backend/internal/core/services"
	"github.com/lokasiq/backend/internal/repository"
	"github.com/redis/go-redis/v9"
	"gorm.io/gorm"
)

// SetupRoutes initializes all application routes and their dependencies.
func SetupRoutes(r *gin.Engine, db *gorm.DB, redisClient *redis.Client) {
	// Repositories
	userRepo := repository.NewPostgresUserRepository(db)
	invoiceRepo := repository.NewPostgresInvoiceRepository(db)
	analysisRepo := repository.NewPostgresAnalysisRepository(db)

	// Services
	authService := services.NewAuthService(userRepo)
	paymentService := services.NewPaymentService(invoiceRepo, userRepo)
	analysisService := services.NewAnalysisService(analysisRepo)

	// Handlers
	authHandler := handlers.NewAuthHandler(authService, analysisService, invoiceRepo)
	paymentHandler := handlers.NewPaymentHandler(paymentService)
	analysisHandler := handlers.NewAnalysisHandler(analysisService)

	// Webhooks (no auth required)
	r.POST("/api/v1/payments/notification", paymentHandler.MidtransNotification)

	// API v1 group
	v1 := r.Group("/api/v1")
	{
		// Auth routes (public)
		auth := v1.Group("/auth")
		{
			auth.POST("/register", authHandler.Register)
			auth.POST("/login", authHandler.Login)
			auth.GET("/google", authHandler.GoogleLogin)
			auth.GET("/google/callback", authHandler.GoogleCallback)
		}

		// Protected routes (require JWT)
		protected := v1.Group("")
		protected.Use(middlewares.AuthMiddleware())
		{
			protected.GET("/user/me", authHandler.GetMe)
			protected.POST("/user/manual-upgrade", authHandler.ManualUpgrade)
			protected.PUT("/user/profile", authHandler.UpdateProfile)
			protected.PUT("/user/password", authHandler.ChangePassword)

			// Payment / Subscription
			protected.POST("/subscribe", paymentHandler.CreateInvoice)

			// Location Analysis
			// Rate limiter is applied ONLY to POST (new analysis), not to GET (history/details)
			analysis := protected.Group("/analysis")
			{
				analysis.POST("/", middlewares.RateLimiterMiddleware(analysisRepo), analysisHandler.Analyze)
				analysis.GET("/history", analysisHandler.GetHistory)
				analysis.GET("/:id", analysisHandler.GetByID)
			}
		}
	}
}
