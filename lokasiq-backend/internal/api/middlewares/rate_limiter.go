package middlewares

import (
	"fmt"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/lokasiq/backend/internal/core/ports"
)

var tierLimits = map[string]int64{
	"Free Trial": 3,
	"Basic":      50,
	"Pro":        300,
	"Enterprise": -1, // Unlimited
}

func normalizeTier(tier string) string {
	switch strings.ToLower(strings.TrimSpace(tier)) {
	case "pro":
		return "Pro"
	case "basic", "basic plan":
		return "Basic"
	case "enterprise":
		return "Enterprise"
	case "free trial", "freetrial":
		return "Free Trial"
	}
	return tier
}

// RateLimiterMiddleware uses the database as the source of truth for quota counts.
// This avoids stale Redis data issues and is always accurate.
func RateLimiterMiddleware(analysisRepo ports.AnalysisRepository) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, exists := c.Get("user_id")
		if !exists {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
			return
		}

		tierRaw, _ := c.Get("tier")
		tier, _ := tierRaw.(string)
		normalizedTier := normalizeTier(tier)

		limit, ok := tierLimits[normalizedTier]
		if !ok {
			// Unknown tier: allow through rather than blocking
			fmt.Printf("[RateLimiter] Unknown tier '%s' for user %s, allowing through\n", tier, userID)
			c.Next()
			return
		}

		// Enterprise = unlimited
		if limit == -1 {
			c.Next()
			return
		}

		userIDStr, _ := userID.(string)

		// Query actual DB count for this month — always accurate, no stale data
		count, err := analysisRepo.CountByUserIDThisMonth(c.Request.Context(), userIDStr)
		if err != nil {
			// DB error: fail open (allow) rather than blocking legitimate users
			fmt.Printf("[RateLimiter] DB count error for user %s: %v — allowing through\n", userIDStr, err)
			c.Next()
			return
		}

		if count >= limit {
			fmt.Printf("[RateLimiter] User %s BLOCKED: %d/%d used this month (Tier: %s)\n", userIDStr, count, limit, normalizedTier)
			c.AbortWithStatusJSON(http.StatusTooManyRequests, gin.H{
				"error": "You have exceeded your monthly analysis limit for your tier",
				"tier":  normalizedTier,
				"limit": limit,
				"used":  count,
			})
			return
		}

		fmt.Printf("[RateLimiter] User %s ALLOWED: %d/%d used this month (Tier: %s)\n", userIDStr, count, limit, normalizedTier)
		c.Next()
	}
}
