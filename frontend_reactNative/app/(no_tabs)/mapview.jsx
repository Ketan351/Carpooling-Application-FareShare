import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import { useLocalSearchParams } from 'expo-router';

mapboxgl.accessToken = 'pk.eyJ1Ijoia2V0YW4zNTEiLCJhIjoiY21hbHVva2pnMGN6ajJrcHJ4ejdleGUwZCJ9.V1OW8gbg8Pdo1nhJD-a3Fw';

export default function MapViewScreen() {
  const { from, to } = useLocalSearchParams();
  const fromCoord = JSON.parse(from); // [lng, lat]
  const toCoord = JSON.parse(to);
  const mapContainer = useRef(null);
  const [userLocation, setUserLocation] = useState(null);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation([pos.coords.longitude, pos.coords.latitude]);
      },
      (err) => console.warn('Error getting user location:', err),
      { enableHighAccuracy: true }
    );
  }, []);

  useEffect(() => {
    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v11',
      center: fromCoord,
      zoom: 10,
    });

    // Add origin marker with location icon
    const originIcon = document.createElement('div');
    originIcon.innerHTML = '<svg height="40" viewBox="0 0 24 24" width="40" fill="red" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5 14.5 7.62 14.5 9 13.38 11.5 12 11.5z"/></svg>';
    new mapboxgl.Marker(originIcon).setLngLat(fromCoord).addTo(map);

    // Add destination marker with location icon
    const destIcon = document.createElement('div');
    destIcon.innerHTML = '<svg height="40" viewBox="0 0 24 24" width="40" fill="red" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5 14.5 7.62 14.5 9 13.38 11.5 12 11.5z"/></svg>';
    new mapboxgl.Marker(destIcon).setLngLat(toCoord).addTo(map);

    // Add user location as blue dot
    if (userLocation) {
      const el = document.createElement('div');
      el.style.width = '12px';
      el.style.height = '12px';
      el.style.backgroundColor = '#007aff';
      el.style.borderRadius = '50%';
      el.style.boxShadow = '0 0 6px rgba(0, 122, 255, 0.6)';

      new mapboxgl.Marker(el)
        .setLngLat(userLocation)
        .setPopup(new mapboxgl.Popup().setText('Your Location'))
        .addTo(map);
    }

    // Add route via Directions API
    fetch(
      `https://api.mapbox.com/directions/v5/mapbox/driving/${fromCoord.join(',')};${toCoord.join(',')}?geometries=geojson&access_token=${mapboxgl.accessToken}`
    )
      .then(res => res.json())
      .then(data => {
        const route = data.routes[0].geometry;

        map.addSource('route', {
          type: 'geojson',
          data: {
            type: 'Feature',
            geometry: route,
          },
        });

        map.addLayer({
          id: 'route',
          type: 'line',
          source: 'route',
          layout: {
            'line-join': 'round',
            'line-cap': 'round',
          },
          paint: {
            'line-color': '#3b9',
            'line-width': 4,
          },
        });
      });

    return () => map.remove();
  }, [fromCoord, toCoord, userLocation]);

  const [showRating, setShowRating] = useState(false);
const [rating, setRating] = useState(0);

return (
  <div style={{ position: 'relative', height: '100vh', width: '100%' }}>
    <div ref={mapContainer} style={{ height: '100%', width: '100%' }} />

    <div style={{
      position: 'absolute', bottom: '5%',
      left: '50%',
      transform: 'translateX(-50%)',
      display: 'flex',
      gap: '20px',
      zIndex: 1,
    }}>
      <button
        onClick={() => setShowRating(true)}
        style={{
          padding: '18px 48px',
          backgroundColor: 'green',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          fontWeight: 'bold',
          cursor: 'pointer'
        }}
      >
        Complete
      </button>

      <button style={{
        padding: '12px 20px',
        backgroundColor: 'red',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontWeight: 'bold',
        cursor: 'pointer'
      }}>
        SOS
      </button>
    </div>

    {showRating && (
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(0,0,0,0.6)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2,
      }}>
        <div style={{
          backgroundColor: 'white',
          padding: '30px',
          borderRadius: '10px',
          textAlign: 'center'
        }}>
          <h2>Rate Your Ride</h2>
          <div style={{ margin: '20px 0' }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                onClick={() => setRating(star)}
                style={{
                  fontSize: '2rem',
                  cursor: 'pointer',
                  color: rating >= star ? 'gold' : '#ccc'
                }}
              >
                ★
              </span>
            ))}
          </div>
          <button
            onClick={async () => {
              if (rating < 1) {
                alert('Please select a rating before submitting.');
                return;
              }
              try {
                await fetch('http://localhost:5000/api/review', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ driverId: new URLSearchParams(window.location.search).get('driverId'), stars: rating }) // replace with actual driverId
                });
                setShowRating(false);
                window.location.href = '/';
              } catch (err) {
                console.error('Error submitting review:', err);
              }
            }}
            style={{
              padding: '10px 30px',
              backgroundColor: '#007aff',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            Submit
          </button>
        </div>
      </div>
    )}
  </div>
);
}
