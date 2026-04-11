package gmaps

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"strings"
)

// PlaceLocation holds the lat/lng coordinates from GMaps geometry
type PlaceLocation struct {
	Lat float64 `json:"lat"`
	Lng float64 `json:"lng"`
}

// PlaceGeometry wraps the location field in GMaps response
type PlaceGeometry struct {
	Location PlaceLocation `json:"location"`
}

// Place represents a single nearby business from Google Places API
type Place struct {
	Name     string       `json:"name"`
	Vicinity string       `json:"vicinity"`
	Rating   float64      `json:"rating"`
	Types    []string     `json:"types"`
	Geometry PlaceGeometry `json:"geometry"`
	// Flattened lat/lng for easy use
	Lat float64 `json:"lat"`
	Lng float64 `json:"lng"`
}

type placesResponse struct {
	Results []Place `json:"results"`
	Status  string  `json:"status"`
}

// NearbyResult holds the result of a nearby places search
type NearbyResult struct {
	Count  int
	Places []Place
}

// mapBusinessType maps Indonesian business type keywords to Google Places types
func mapBusinessType(businessType string) string {
	bt := strings.ToLower(businessType)
	switch {
	case strings.Contains(bt, "kuliner") || strings.Contains(bt, "makan") || strings.Contains(bt, "restoran") || strings.Contains(bt, "warung"):
		return "restaurant"
	case strings.Contains(bt, "kafe") || strings.Contains(bt, "coffee") || strings.Contains(bt, "café"):
		return "cafe"
	case strings.Contains(bt, "fashion") || strings.Contains(bt, "baju") || strings.Contains(bt, "pakaian"):
		return "clothing_store"
	case strings.Contains(bt, "retail") || strings.Contains(bt, "toko") || strings.Contains(bt, "minimarket"):
		return "convenience_store"
	case strings.Contains(bt, "kecantikan") || strings.Contains(bt, "salon") || strings.Contains(bt, "spa"):
		return "beauty_salon"
	case strings.Contains(bt, "apotek") || strings.Contains(bt, "farmasi"):
		return "pharmacy"
	case strings.Contains(bt, "kesehatan") || strings.Contains(bt, "klinik") || strings.Contains(bt, "dokter"):
		return "doctor"
	case strings.Contains(bt, "pendidikan") || strings.Contains(bt, "les") || strings.Contains(bt, "kursus"):
		return "school"
	case strings.Contains(bt, "gym") || strings.Contains(bt, "fitness") || strings.Contains(bt, "olahraga"):
		return "gym"
	case strings.Contains(bt, "bengkel") || strings.Contains(bt, "otomotif"):
		return "car_repair"
	case strings.Contains(bt, "hotel") || strings.Contains(bt, "penginapan") || strings.Contains(bt, "kost"):
		return "lodging"
	case strings.Contains(bt, "supermarket") || strings.Contains(bt, "hypermarket"):
		return "supermarket"
	case strings.Contains(bt, "laundry"):
		return "laundry"
	case strings.Contains(bt, "barbershop") || strings.Contains(bt, "pangkas") || strings.Contains(bt, "cukur"):
		return "hair_care"
	default:
		return "establishment"
	}
}

// FetchNearbyPlaces calls Google Places NearbySearch and returns place details + count
func FetchNearbyPlaces(ctx context.Context, businessType string, lat, lng float64, radius int) (*NearbyResult, error) {
	apiKey := os.Getenv("GOOGLE_MAPS_API_KEY")
	if apiKey == "" {
		return nil, fmt.Errorf("GOOGLE_MAPS_API_KEY is not set")
	}

	placeType := mapBusinessType(businessType)

	url := fmt.Sprintf(
		"https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=%f,%f&radius=%d&type=%s&key=%s",
		lat, lng, radius, placeType, apiKey,
	)

	req, err := http.NewRequestWithContext(ctx, "GET", url, nil)
	if err != nil {
		return nil, err
	}

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	var result placesResponse
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return nil, err
	}

	if result.Status != "OK" && result.Status != "ZERO_RESULTS" {
		return nil, fmt.Errorf("google places api error: %s", result.Status)
	}

	// Flatten geometry coordinates into each place
	for i := range result.Results {
		result.Results[i].Lat = result.Results[i].Geometry.Location.Lat
		result.Results[i].Lng = result.Results[i].Geometry.Location.Lng
	}

	return &NearbyResult{
		Count:  len(result.Results),
		Places: result.Results,
	}, nil
}

// FetchCompetitors is kept for backward compatibility — returns only count
func FetchCompetitors(ctx context.Context, businessType string, lat, lng float64, radius int) (int, error) {
	result, err := FetchNearbyPlaces(ctx, businessType, lat, lng, radius)
	if err != nil {
		return 0, err
	}
	return result.Count, nil
}
