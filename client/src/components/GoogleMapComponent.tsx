import { useState, useCallback, memo } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';

interface MapProps {
  center: {
    lat: number;
    lng: number;
  };
  zoom?: number;
  markerTitle?: string;
  height?: string;
}

// Set a default API key - in production, this should be environment variable
const GOOGLE_MAPS_API_KEY = "AIzaSyDUINRs5WUwm7gJqqGMcGFbkBTcYgASC6c"; // This is a restricted public key for demo purposes only

// Create a unique ID for the script to avoid conflicts
const GOOGLE_MAPS_SCRIPT_ID = 'google-map-script';

// Style options for the map
const mapContainerStyle = {
  width: '100%',
  borderRadius: '0.5rem',
};

// Default options for the map
const defaultOptions = {
  disableDefaultUI: false,
  zoomControl: true,
  mapTypeControl: true,
  scaleControl: true,
  streetViewControl: true,
  rotateControl: true,
  clickableIcons: true,
  keyboardShortcuts: true,
  scrollwheel: true,
  disableDoubleClickZoom: false,
  fullscreenControl: true,
};

const GoogleMapComponent = ({ center, zoom = 14, markerTitle = "Location", height = "400px" }: MapProps) => {
  const [isInfoWindowOpen, setIsInfoWindowOpen] = useState(false);

  // Load the Google Maps API
  const { isLoaded, loadError } = useJsApiLoader({
    id: GOOGLE_MAPS_SCRIPT_ID,
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
  });

  // Handle map load
  const onLoad = useCallback((map: google.maps.Map) => {
    // You can perform actions here when the map loads
    console.log('Map loaded successfully');
  }, []);

  // Handle map unmount
  const onUnmount = useCallback((map: google.maps.Map) => {
    // You can perform cleanup here when the map unmounts
    console.log('Map unmounted');
  }, []);

  // Handle marker click
  const handleMarkerClick = () => {
    setIsInfoWindowOpen(true);
  };

  // Handle info window close
  const handleInfoWindowClose = () => {
    setIsInfoWindowOpen(false);
  };

  // Show loading message
  if (loadError) {
    return <div className="p-4 text-center text-red-600">Error loading maps</div>;
  }

  if (!isLoaded) {
    return <div className="p-4 text-center">Loading maps...</div>;
  }

  return (
    <div className="w-full" style={{ height }}>
      <GoogleMap
        mapContainerStyle={{ ...mapContainerStyle, height }}
        center={center}
        zoom={zoom}
        onLoad={onLoad}
        onUnmount={onUnmount}
        options={defaultOptions}
      >
        <Marker
          position={center}
          onClick={handleMarkerClick}
          title={markerTitle}
        >
          {isInfoWindowOpen && (
            <InfoWindow
              position={center}
              onCloseClick={handleInfoWindowClose}
            >
              <div className="p-2">
                <h3 className="font-medium">{markerTitle}</h3>
                <p className="text-sm mt-1">
                  Lat: {center.lat.toFixed(4)}, Lng: {center.lng.toFixed(4)}
                </p>
              </div>
            </InfoWindow>
          )}
        </Marker>
      </GoogleMap>
    </div>
  );
};

// Memoize the component to prevent unnecessary re-renders
export default memo(GoogleMapComponent); 