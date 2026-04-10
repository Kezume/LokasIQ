package gmaps

import (
	"context"
	"fmt"
	"math/rand"
	"os"
)

// This aims to hit Google Places TextSearch or NearbySearch
func FetchCompetitors(ctx context.Context, businessType string, lat, lng float64, radius int) (int, error) {
	apiKey := os.Getenv("GOOGLE_MAPS_API_KEY")
	if apiKey == "" {
		fmt.Println("Warning: GOOGLE_MAPS_API_KEY is not set. Returning mocked data.")
		// Return random mock data
		return rand.Intn(20), nil
	}

	// Implementation for real API call goes here
	// using "googlemaps.github.io/maps" package or direct HTTP
	// For MVP, we return a mock number of competitors
	return rand.Intn(20), nil
}
