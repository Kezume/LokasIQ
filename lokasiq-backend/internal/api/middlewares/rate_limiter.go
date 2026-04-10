package middlewares

import (
	"context"
	"fmt"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/redis/go-redis/v9"
)

var tierLimits = map[string]int64{
	"Basic":      50,
	"Pro":        300,
	"Enterprise": -1, // Unlimited
}

func RateLimiterMiddleware(redisClient *redis.Client) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, exists := c.Get("user_id")
		if !exists {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
			return
		}

		tier, exists := c.Get("tier")
		if !exists {
			// default backward compatibility to basic if somehow missing
			tier = "Basic"
		}

		limit, ok := tierLimits[tier.(string)]
		if !ok {
			limit = 50 // default to basic
		}

		if limit == -1 {
			c.Next() // Unlimited for Enterprise
			return
		}

		// Rate limit key using user ID and current month
		currentMonth := time.Now().Format("2006-01")
		key := fmt.Sprintf("rate_limit:%s:%s", userID, currentMonth)

		ctx := context.Background()
		
		// Increment the counter
		count, err := redisClient.Incr(ctx, key).Result()
		if err != nil {
			c.AbortWithStatusJSON(http.StatusInternalServerError, gin.H{"error": "Internal server error on rate limiting"})
			return
		}

		// Set expiration for 31 days on the first creation
		if count == 1 {
			redisClient.Expire(ctx, key, time.Hour*24*31)
		}

		if count > limit {
			c.AbortWithStatusJSON(http.StatusTooManyRequests, gin.H{
				"error": "You have exceeded your monthly analysis limit for your tier",
				"tier":  tier,
				"limit": limit,
			})
			return
		}

		c.Next()
	}
}
