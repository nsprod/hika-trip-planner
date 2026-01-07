import { useState } from 'react';
import Map, { NavigationControl, Source, Layer } from 'react-map-gl/maplibre';

interface TripMapProps {
  tripId: string;
}

export function TripMap({ tripId }: TripMapProps) {
  const [viewState, setViewState] = useState({
    longitude: 2.3522, // Paris
    latitude: 48.8566,
    zoom: 10,
  });

  return (
    <Map
      {...viewState}
      onMove={(evt) => setViewState(evt.viewState)}
      style={{ width: '100%', height: '100%' }}
      mapStyle="https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json"
    >
      <NavigationControl position="top-right" />
      
      {/* TODO: Add route layers */}
      {/* <Source id="route" type="geojson" data={routeGeoJSON}>
        <Layer
          id="route-line"
          type="line"
          paint={{
            'line-color': '#22c55e',
            'line-width': 4,
          }}
        />
      </Source> */}
    </Map>
  );
}
