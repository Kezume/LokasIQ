import React, { useCallback, useRef } from 'react';
import {
  GoogleMap,
  useJsApiLoader,
  Marker,
  InfoWindow,
  Circle,
  StandaloneSearchBox,
} from '@react-google-maps/api';
import { Loader2, MapPin } from 'lucide-react';

const GMAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
const LIBRARIES: ('places')[] = ['places'];

// Map style — no override, use default Google Maps with all POI icons visible
const MAP_OPTIONS: google.maps.MapOptions = {
  disableDefaultUI: false,
  zoomControl: true,
  streetViewControl: false,
  fullscreenControl: true,
  mapTypeControl: false,
  clickableIcons: true, // Allow clicking on POIs
  gestureHandling: 'cooperative',
};

export interface Competitor {
  name: string;
  vicinity?: string;
  lat: number;
  lng: number;
  rating?: number;
}

interface GoogleMapViewProps {
  /** Center coordinates { lat, lng } */
  center: { lat: number; lng: number };
  /** Zoom level (default 15) */
  zoom?: number;
  /** Radius in meters to draw circle (optional) */
  radiusMeters?: number;
  /** List of competitor places to mark (optional) */
  competitors?: Competitor[];
  /** Height of the map container (default '420px') */
  height?: string;
  /** Callback when user clicks on map (for location picking) */
  onMapClick?: (lat: number, lng: number) => void;
  /** Show search box (for NewAnalysis) */
  showSearch?: boolean;
  /** Callback when a place is selected from search */
  onPlaceSelect?: (lat: number, lng: number, name: string) => void;
  /** Language for maps */
  language?: string;
}

const GoogleMapView: React.FC<GoogleMapViewProps> = ({
  center,
  zoom = 15,
  radiusMeters,
  competitors = [],
  height = '420px',
  onMapClick,
  showSearch = false,
  onPlaceSelect,
  language = 'id',
}) => {
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: GMAPS_KEY,
    libraries: LIBRARIES,
    language: language === 'id' ? 'id' : 'en',
  });

  const [selectedCompetitor, setSelectedCompetitor] = React.useState<Competitor | null>(null);
  const searchBoxRef = useRef<google.maps.places.SearchBox | null>(null);

  const handleMapClick = useCallback((e: google.maps.MapMouseEvent) => {
    if (onMapClick && e.latLng) {
      onMapClick(e.latLng.lat(), e.latLng.lng());
    }
  }, [onMapClick]);

  const handlePlacesChanged = useCallback(() => {
    const places = searchBoxRef.current?.getPlaces();
    if (places && places.length > 0 && onPlaceSelect) {
      const place = places[0];
      const lat = place.geometry?.location?.lat();
      const lng = place.geometry?.location?.lng();
      const name = place.name || place.formatted_address || '';
      if (lat && lng) onPlaceSelect(lat, lng, name);
    }
  }, [onPlaceSelect]);

  if (loadError) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 text-muted-foreground" style={{ height }}>
        <MapPin className="w-8 h-8 text-slate-300" />
        <p className="text-sm">Gagal memuat Google Maps. Periksa API key.</p>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center gap-2 text-muted-foreground" style={{ height }}>
        <Loader2 className="w-5 h-5 animate-spin" />
        <span className="text-sm">Memuat peta...</span>
      </div>
    );
  }

  return (
    <div style={{ height, width: '100%', position: 'relative' }}>
      {/* Search box for location picking */}
      {showSearch && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 w-[85%] max-w-md">
          <StandaloneSearchBox
            onLoad={(ref) => { searchBoxRef.current = ref; }}
            onPlacesChanged={handlePlacesChanged}
          >
            <input
              type="text"
              placeholder={language === 'id' ? '🔍 Cari lokasi atau alamat...' : '🔍 Search location or address...'}
              className="w-full px-4 py-2.5 rounded-xl shadow-lg border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-primary/40"
            />
          </StandaloneSearchBox>
        </div>
      )}

      <GoogleMap
        mapContainerStyle={{ height: '100%', width: '100%' }}
        center={center}
        zoom={zoom}
        options={MAP_OPTIONS}
        onClick={onMapClick ? handleMapClick : undefined}
      >
        {/* Radius circle */}
        {radiusMeters && radiusMeters > 0 && (
          <Circle
            center={center}
            radius={radiusMeters}
            options={{
              strokeColor: '#22c55e',
              strokeOpacity: 0.8,
              strokeWeight: 2,
              fillColor: '#22c55e',
              fillOpacity: 0.07,
              clickable: false,
            }}
          />
        )}

        {/* User's selected/analyzed location — green marker */}
        <Marker
          position={center}
          icon={{
            url: 'https://maps.google.com/mapfiles/ms/icons/green-dot.png',
            scaledSize: new google.maps.Size(40, 40),
          }}
          title={language === 'id' ? 'Lokasi Anda' : 'Your Location'}
          zIndex={100}
        />

        {/* Competitor markers — red dots */}
        {competitors.map((c, i) =>
          c.lat && c.lng ? (
            <Marker
              key={i}
              position={{ lat: c.lat, lng: c.lng }}
              icon={{
                url: 'https://maps.google.com/mapfiles/ms/icons/red-dot.png',
                scaledSize: new google.maps.Size(32, 32),
              }}
              title={c.name}
              onClick={() => setSelectedCompetitor(c)}
              zIndex={50}
            />
          ) : null
        )}

        {/* Info window for selected competitor */}
        {selectedCompetitor && (
          <InfoWindow
            position={{ lat: selectedCompetitor.lat, lng: selectedCompetitor.lng }}
            onCloseClick={() => setSelectedCompetitor(null)}
          >
            <div className="p-1 min-w-[160px]">
              <p className="font-semibold text-sm text-slate-800">{selectedCompetitor.name}</p>
              {selectedCompetitor.vicinity && (
                <p className="text-xs text-slate-500 mt-0.5">{selectedCompetitor.vicinity}</p>
              )}
              {(selectedCompetitor.rating ?? 0) > 0 && (
                <p className="text-xs mt-1 font-medium text-amber-600">
                  ★ {selectedCompetitor.rating?.toFixed(1)}
                </p>
              )}
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </div>
  );
};

export default GoogleMapView;
