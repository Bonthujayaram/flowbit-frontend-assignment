import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-draw/dist/leaflet.draw.css";
import "leaflet-draw";

interface MapComponentProps {
  onAreaDrawn?: (area: any) => void;
  savedFeatures?: any[];
}

const MapComponent = ({ onAreaDrawn, savedFeatures = [] }: MapComponentProps) => {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const drawnItemsRef = useRef<L.FeatureGroup | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Initialize map centered on NRW, Germany
    const map = L.map(mapContainerRef.current, {
      center: [51.4332, 7.6616], // Dortmund, NRW
      zoom: 13,
      zoomControl: false,
    });

    mapRef.current = map;

    // Add zoom control to bottom right
    L.control.zoom({
      position: "bottomright",
    }).addTo(map);

    // Add WMS layer from NRW
    const wmsLayer = L.tileLayer.wms(
      "https://www.wms.nrw.de/geobasis/wms_nw_dop",
      {
        layers: "nw_dop_rgb",
        format: "image/png",
        transparent: true,
        attribution: '&copy; <a href="https://www.bezreg-koeln.nrw.de/geobasis-nrw">Geobasis NRW</a>',
      }
    );
    wmsLayer.addTo(map);

    // Add drawing controls
    const drawnItems = new L.FeatureGroup();
    map.addLayer(drawnItems);
    drawnItemsRef.current = drawnItems;

    // Load saved features from localStorage
    if (savedFeatures.length > 0) {
      savedFeatures.forEach((feature) => {
        try {
          const layer = L.geoJSON(feature, {
            style: {
              color: "#f97316",
              weight: 2,
              fillOpacity: 0.2,
            }
          });
          layer.eachLayer((l) => drawnItems.addLayer(l));
        } catch (error) {
          console.error("Error loading saved feature:", error);
        }
      });
    }

    const drawControl = new L.Control.Draw({
      position: "bottomright",
      draw: {
        polygon: {
          allowIntersection: false,
          showArea: true,
          shapeOptions: {
            color: "#f97316",
            weight: 2,
            fillOpacity: 0.2,
          },
        },
        rectangle: {
          shapeOptions: {
            color: "#f97316",
            weight: 2,
            fillOpacity: 0.2,
          },
        },
        circle: false,
        circlemarker: false,
        marker: false,
        polyline: false,
      },
      edit: {
        featureGroup: drawnItems,
        remove: true,
      },
    });
    map.addControl(drawControl);

    // Handle drawn shapes
    map.on(L.Draw.Event.CREATED, (event: any) => {
      const layer = event.layer;
      drawnItems.addLayer(layer);
      
      if (onAreaDrawn) {
        const geoJSON = layer.toGeoJSON();
        onAreaDrawn(geoJSON);
      }
    });

    // Handle edited shapes
    map.on(L.Draw.Event.EDITED, () => {
      if (onAreaDrawn && drawnItems) {
        const allFeatures: any[] = [];
        drawnItems.eachLayer((layer: any) => {
          allFeatures.push(layer.toGeoJSON());
        });
        // Notify parent to save all features
        onAreaDrawn({ type: 'edited', features: allFeatures });
      }
    });

    // Handle deleted shapes
    map.on(L.Draw.Event.DELETED, () => {
      if (onAreaDrawn && drawnItems) {
        const allFeatures: any[] = [];
        drawnItems.eachLayer((layer: any) => {
          allFeatures.push(layer.toGeoJSON());
        });
        onAreaDrawn({ type: 'deleted', features: allFeatures });
      }
    });

    // Add scale control
    L.control.scale({
      position: "bottomleft",
      imperial: false,
    }).addTo(map);

    // Cleanup
    return () => {
      map.remove();
      mapRef.current = null;
      drawnItemsRef.current = null;
    };
  }, [onAreaDrawn, savedFeatures]);

  return (
    <div 
      ref={mapContainerRef} 
      className="w-full h-full rounded-lg shadow-lg"
      style={{ minHeight: "400px" }}
    />
  );
};

export default MapComponent;
