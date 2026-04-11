package gmaps

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"strings"
)

type PlacesResponse struct {
	Results []interface{} `json:"results"`
	Status  string        `json:"status"`
}

// FetchCompetitors hits Google Places NearbySearch API
func FetchCompetitors(ctx context.Context, businessType string, lat, lng float64, radius int) (int, error) {
	apiKey := os.Getenv("GOOGLE_MAPS_API_KEY")
	if apiKey == "" {
		return 0, fmt.Errorf("GOOGLE_MAPS_API_KEY is not set")
	}

	// Map Indonesian business types to Google Places types
	// Reference: https://developers.google.com/maps/documentation/places/web-service/supported_types
	placeType := "establishment"
	bt := strings.ToLower(businessType)
	switch {
	case strings.Contains(bt, "kuliner") || strings.Contains(bt, "makan"):
		placeType = "restaurant"
	case strings.Contains(bt, "fashion") || strings.Contains(bt, "baju") || strings.Contains(bt, "retail"):
		placeType = "clothing_store"
	case strings.Contains(bt, "kecantikan") || strings.Contains(bt, "salon"):
		placeType = "beauty_salon"
	case strings.Contains(bt, "kesehatan") || strings.Contains(bt, "apotek"):
		placeType = "pharmacy"
	case strings.Contains(bt, "pendidikan") || strings.Contains(bt, "sekolah"):
		placeType = "school"
	}

	url := fmt.Sprintf(
		"https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=%f,%f&radius=%d&type=%s&key=%s",
		lat, lng, radius, placeType, apiKey,
	)

	req, err := http.NewRequestWithContext(ctx, "GET", url, nil)
	if err != nil {
		return 0, err
	}

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return 0, err
	}
	defer resp.Body.Close()

	var result PlacesResponse
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return 0, err
	}

	if result.Status != "OK" && result.Status != "ZERO_RESULTS" {
		return 0, fmt.Errorf("google maps api error: %s", result.Status)
	}

	return len(result.Results), nil
}
