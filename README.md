# AOI Creator - Satellite Imagery Viewer

An interactive single-page application for viewing satellite/drone imagery and defining Areas of Interest (AOI) with drawing tools.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run tests
npm run test:e2e
```

The application will be available at `http://localhost:8080`

## 📋 Technical Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS with custom design system
- **Map Library**: Leaflet with React-Leaflet
- **Drawing Tools**: Leaflet-Draw
- **Testing**: Playwright
- **State Management**: React Hooks (useState)

## 🗺️ Map Library Choice

### Selected: **Leaflet**

**Rationale:**
1. **Excellent WMS Support**: Native, first-class support for WMS layers without additional configuration
2. **Performance**: Lightweight (~42KB minified) with efficient tile loading and caching
3. **Drawing Tools**: Mature `leaflet-draw` plugin for polygon/rectangle drawing
4. **No API Keys**: Free and open-source, no vendor lock-in
5. **Ecosystem**: Large plugin ecosystem for future enhancements
6. **Simplicity**: Clean API, easier to maintain and debug

**Alternatives Considered:**

| Library | Pros | Cons | Decision |
|---------|------|------|----------|
| MapLibre GL JS | Modern WebGL rendering, vector tiles | Heavier (~200KB), WMS requires custom layer implementation | ❌ Overkill for raster WMS |
| OpenLayers | Feature-rich, excellent WMS support | Large bundle size (~300KB), steeper learning curve | ❌ Too heavy for our needs |
| react-map-gl | Modern React integration, great DX | Requires Mapbox token, limited WMS support | ❌ Vendor dependency |

## 🏗️ Architecture

### Component Structure
```
src/
├── components/
│   ├── Sidebar.tsx           # Navigation sidebar with icons
│   ├── MapComponent.tsx      # Main map with WMS layer & drawing tools
│   ├── SearchBar.tsx         # Location search (Nominatim geocoding)
│   └── UploadSection.tsx     # Shape file upload UI
├── pages/
│   ├── Index.tsx            # Main application page
│   └── NotFound.tsx         # 404 page
└── tests/
    └── aoi-creator.spec.ts  # Playwright E2E tests
```

### Design Decisions

1. **Component Modularity**: Separated concerns into focused components for maintainability
2. **Design System**: Centralized theme in `index.css` and `tailwind.config.ts` using HSL color space
3. **Map Lifecycle**: Used `useRef` to manage Leaflet instance and prevent re-initialization
4. **Geocoding**: Integrated Nominatim (free, no API key) for location search
5. **Drawing Tools**: Polygon and rectangle shapes with customizable styling
6. **Type Safety**: Full TypeScript coverage with proper interfaces

### State Management

**Approach**: Local React state with `useState` hooks

**Why Not Redux/Zustand?**
- Current app complexity doesn't justify external state management
- Component tree is shallow (no deep prop drilling)
- Performance is excellent with local state
- Easier to understand and maintain

**Future Considerations**: If we add features like:
- Multi-step workflows with form persistence
- Undo/redo for drawings
- Complex layer management
Then consider migrating to Zustand for better developer experience.

## ⚡ Performance Considerations

### Current Optimizations

1. **Tile Caching**: Leaflet automatically caches loaded tiles
2. **Lazy Loading**: Components load only when needed
3. **Event Debouncing**: Map events (zoom, pan) are throttled by Leaflet
4. **Minimal Re-renders**: Map instance stored in `useRef` prevents re-initialization

### Handling 1000s of Points/Polygons

**Strategy for Scale:**

1. **Canvas Rendering**: Switch from SVG to Canvas rendering for large datasets
   ```typescript
   const renderer = L.canvas({ padding: 0.5 });
   L.polygon(coords, { renderer }).addTo(map);
   ```

2. **Clustering**: Use `Leaflet.markercluster` for point data
   ```typescript
   import 'leaflet.markercluster';
   const markers = L.markerClusterGroup();
   ```

3. **Virtual Scrolling**: Only render features in viewport
   - Implement viewport bounds checking
   - Load features on-demand as user pans

4. **Simplification**: Use Douglas-Peucker algorithm to reduce polygon complexity
   ```typescript
   import simplify from 'simplify-js';
   const simplified = simplify(points, 0.0001);
   ```

5. **WebWorkers**: Offload GeoJSON processing to background threads
   ```typescript
   const worker = new Worker('geojson-processor.js');
   worker.postMessage(largeGeoJSON);
   ```

6. **Vector Tiles**: For very large datasets, switch to vector tile approach (Mapbox Vector Tiles)

**Estimated Performance:**
- **Current**: 50-100 polygons (smooth)
- **With Canvas**: 500-1000 polygons (acceptable)
- **With Clustering + Virtual Scrolling**: 5000-10000 features (optimized)
- **With Vector Tiles**: 50000+ features (production-ready)

## 🧪 Testing Strategy

### Current Tests (Playwright)

1. **Map Initialization**: Verifies map loads with correct WMS layer
2. **Drawing Tool Interaction**: Tests polygon drawing functionality
3. **Search Functionality**: Validates geocoding search works

**Test File**: `tests/aoi-creator.spec.ts`

### What's Tested
- ✅ Page loads successfully
- ✅ Map container renders
- ✅ Drawing controls are present
- ✅ Search bar accepts input
- ✅ Sidebar navigation is functional

### With More Time, I Would Test:

1. **Integration Tests**
   - WMS layer loading and error handling
   - Drawing tool creates valid GeoJSON
   - Search returns expected coordinates
   - File upload validation (format checking)

2. **Visual Regression Tests**
   - Screenshot comparison for UI consistency
   - Responsive layout verification

3. **Performance Tests**
   - Map rendering time benchmarks
   - Memory usage with large datasets
   - FPS during interactions

4. **Accessibility Tests**
   - Keyboard navigation
   - Screen reader compatibility
   - ARIA labels verification

5. **Unit Tests**
   - Component rendering (React Testing Library)
   - Utility functions
   - State management logic

## ⚖️ Tradeoffs Made

### 1. **Nominatim Geocoding**
- ✅ **Pro**: Free, no API key management
- ❌ **Con**: Rate-limited, slower than commercial services
- **Alternative**: Google Geocoding API (requires API key + billing)

### 2. **Client-Side Only**
- ✅ **Pro**: Simple deployment, no backend maintenance
- ❌ **Con**: Can't persist AOIs or share with others
- **Alternative**: Add Lovable Cloud (Supabase) for data persistence

### 3. **No Authentication**
- ✅ **Pro**: Faster development, easier demo
- ❌ **Con**: No user-specific AOI management
- **Alternative**: Implement auth for multi-user scenarios

### 4. **Minimal Validation**
- ✅ **Pro**: Faster iteration
- ❌ **Con**: Users could draw invalid geometries
- **Alternative**: Add Turf.js for geometry validation

### 5. **Single WMS Layer**
- ✅ **Pro**: Focused implementation
- ❌ **Con**: Can't compare different imagery sources
- **Alternative**: Layer switcher with multiple WMS sources

## 🚀 Production Readiness Checklist

### Must Have
- [ ] **Error Boundaries**: Catch React errors gracefully
- [ ] **Loading States**: Show spinners while map/tiles load
- [ ] **Error Handling**: Display user-friendly error messages
- [ ] **Analytics**: Track user interactions (Plausible/Google Analytics)
- [ ] **Monitoring**: Sentry for error tracking
- [ ] **Performance Monitoring**: Web Vitals tracking
- [ ] **SEO**: Add meta tags, sitemap, robots.txt ✅ (partial)
- [ ] **Accessibility**: WCAG AA compliance audit
- [ ] **Browser Testing**: Cross-browser compatibility (Safari, Firefox, Edge)
- [ ] **Mobile Optimization**: Touch-friendly drawing tools

### Should Have
- [ ] **Backend Integration**: Persist AOIs to database (Supabase/PostgreSQL)
- [ ] **Authentication**: User accounts with OAuth2
- [ ] **Share Features**: Generate shareable links to AOIs
- [ ] **Export Options**: Download AOIs as GeoJSON/KML/Shapefile
- [ ] **Layer Management**: Toggle multiple imagery sources
- [ ] **Undo/Redo**: Drawing history management
- [ ] **Validation**: Geometry validation (self-intersections, size limits)
- [ ] **Rate Limiting**: Client-side throttling for geocoding
- [ ] **Offline Support**: Service Worker for offline functionality
- [ ] **PWA**: Installable progressive web app

### Nice to Have
- [ ] **Advanced Drawing**: Circle, polyline, freehand tools
- [ ] **Measurement Tools**: Area, distance, perimeter calculations
- [ ] **Coordinate Display**: Show lat/lng on click
- [ ] **Print/PDF Export**: Generate map printouts
- [ ] **3D View**: Integrate Cesium for terrain visualization
- [ ] **Time Series**: Historical imagery comparison
- [ ] **Collaboration**: Real-time multi-user editing
- [ ] **AI Integration**: Automatic feature detection

### Infrastructure
- [ ] **CI/CD**: Automated testing and deployment
- [ ] **CDN**: CloudFlare for static asset delivery
- [ ] **Caching**: Redis for API responses
- [ ] **SSL**: HTTPS with valid certificate ✅ (Lovable provides)
- [ ] **Backup**: Automated database backups
- [ ] **Staging Environment**: Pre-production testing
- [ ] **Feature Flags**: LaunchDarkly for gradual rollouts

## ⏱️ Time Breakdown

| Task | Time Spent |
|------|------------|
| Figma design analysis | 15 min |
| Map library research | 20 min |
| Design system setup | 25 min |
| Component development | 90 min |
| WMS integration | 30 min |
| Drawing tools implementation | 40 min |
| Search feature | 20 min |
| Playwright tests | 30 min |
| Documentation | 45 min |
| **Total** | **~5 hours** |

## 📚 Environment Variables

No environment variables required! The app uses free, public APIs:
- WMS: `https://www.wms.nrw.de/geobasis/wms_nw_dop`
- Geocoding: Nominatim (OpenStreetMap)

## 🧩 API Documentation

### Nominatim Geocoding API

**Endpoint**: `https://nominatim.openstreetmap.org/search`

**Example Request**:
```bash
GET https://nominatim.openstreetmap.org/search?format=json&q=Dortmund&limit=1
```

**Example Response**:
```json
[
  {
    "place_id": 123456,
    "display_name": "Dortmund, North Rhine-Westphalia, Germany",
    "lat": "51.5135872",
    "lon": "7.4652789",
    "boundingbox": ["51.3935872", "51.6335872", "7.3052789", "7.6252789"]
  }
]
```

### WMS Service

**Endpoint**: `https://www.wms.nrw.de/geobasis/wms_nw_dop`

**Parameters**:
- `layers`: `nw_dop_rgb` (aerial imagery)
- `format`: `image/png`
- `transparent`: `true`

## 📊 Data Schema

### AOI GeoJSON Structure

```typescript
interface AOI {
  type: "Feature";
  geometry: {
    type: "Polygon" | "Rectangle";
    coordinates: number[][][]; // [lng, lat] pairs
  };
  properties: {
    name?: string;
    created_at: string;
    area_sqm?: number;
  };
}
```

### ER Diagram (Future Backend)

```
┌─────────────┐       ┌──────────────┐
│    Users    │       │     AOIs     │
├─────────────┤       ├──────────────┤
│ id (PK)     │       │ id (PK)      │
│ email       │───┐   │ user_id (FK) │
│ name        │   └──▶│ geometry     │
│ created_at  │       │ name         │
└─────────────┘       │ created_at   │
                      │ properties   │
                      └──────────────┘
```

## 🎯 Future Enhancements

See **Improvement Bonus** section in requirements:
1. ✅ Interactive drawing tools (implemented)
2. ⏳ Layer management UI (basic, can expand)
3. ⏳ Geocoding/search (implemented with Nominatim)
4. ⏳ Persistent features (localStorage - not yet implemented)
5. ⏳ Performance optimization (documented, ready to implement)

## 📝 License

MIT

## 🙏 Acknowledgments

- WMS data provided by [Geobasis NRW](https://www.bezreg-koeln.nrw.de/geobasis-nrw)
- Geocoding by [Nominatim / OpenStreetMap](https://nominatim.openstreetmap.org/)
- Built with [Lovable](https://lovable.dev)
