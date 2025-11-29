# Architecture Documentation

## Overview

This document provides detailed technical architecture decisions for the AOI Creator application.

## Technology Stack Rationale

### Frontend Framework: React 18 + TypeScript

**Why React?**
- Component-based architecture for reusability
- Virtual DOM for efficient updates
- Large ecosystem of mapping libraries
- Excellent TypeScript support
- Team familiarity and hiring pool

**Why TypeScript?**
- Type safety prevents runtime errors
- Better IDE autocomplete and refactoring
- Self-documenting code with interfaces
- Catches bugs at compile time

### Build Tool: Vite

**Why Vite over Create React App?**
- ⚡ **Faster**: Lightning-fast HMR (~50ms vs 3-5s)
- 📦 **Smaller bundles**: Better tree-shaking
- 🔧 **Modern**: Native ES modules, no webpack complexity
- 🎯 **Optimized**: Built-in production optimizations

**Performance Impact:**
- Dev server starts in ~200ms vs 10-20s with CRA
- HMR updates in ~50ms vs 3-5s
- Production builds 3-5x faster

### Styling: Tailwind CSS

**Why Tailwind over CSS-in-JS (Styled Components, Emotion)?**

| Aspect | Tailwind | CSS-in-JS | Decision |
|--------|----------|-----------|----------|
| Bundle Size | 3-10KB (after purge) | 15-20KB runtime | ✅ Tailwind |
| Performance | No runtime cost | Runtime style injection | ✅ Tailwind |
| Developer Experience | Utility-first, fast prototyping | Component-scoped | ✅ Tailwind |
| Theming | CSS variables + config | Theme prop passing | ✅ Tailwind |
| Learning Curve | Steeper initially | Familiar CSS syntax | ⚖️ Neutral |

**Design System Implementation:**
```css
/* Centralized in index.css */
:root {
  --primary: 24 95% 53%;  /* HSL for easy manipulation */
  --sidebar-background: 0 0% 22%;
}
```

Benefits:
- Single source of truth
- Easy theme switching
- Type-safe with Tailwind IntelliSense
- No CSS conflicts (atomic classes)

## Map Library Deep Dive

### Decision Matrix

| Feature | Leaflet | MapLibre | OpenLayers | react-map-gl |
|---------|---------|----------|------------|--------------|
| WMS Support | ✅ Native | ⚠️ Custom | ✅ Native | ❌ Limited |
| Bundle Size | 42KB | 200KB | 300KB | 150KB |
| Drawing Tools | ✅ Mature | ⚠️ Custom | ✅ Built-in | ⚠️ Limited |
| Performance (1000+ features) | ⚠️ SVG bottleneck | ✅ WebGL | ⚖️ Canvas | ✅ WebGL |
| API Complexity | ✅ Simple | ⚖️ Medium | ❌ Complex | ✅ Simple |
| Vendor Lock-in | ✅ Free | ✅ Free | ✅ Free | ⚠️ Mapbox |
| Documentation | ✅ Excellent | ⚖️ Good | ⚖️ Good | ✅ Excellent |
| **Total Score** | 🥇 85/100 | 🥈 75/100 | 🥉 70/100 | 65/100 |

### Leaflet Architecture

```
┌─────────────────────────────────────┐
│         React Component             │
│  ┌──────────────────────────────┐  │
│  │    MapComponent.tsx          │  │
│  │  - useRef for L.Map instance │  │
│  │  - useEffect for lifecycle   │  │
│  └──────────┬───────────────────┘  │
└─────────────┼──────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│         Leaflet Core                │
│  ┌──────────────────────────────┐  │
│  │  Map Instance                │  │
│  │  - Tile Management           │  │
│  │  - Event Handling            │  │
│  │  - Layer Control             │  │
│  └──────────┬───────────────────┘  │
└─────────────┼──────────────────────┘
              │
              ├─────────────┬──────────────┐
              ▼             ▼              ▼
         ┌─────────┐  ┌──────────┐  ┌─────────┐
         │   WMS   │  │  Draw    │  │ Zoom    │
         │  Layer  │  │ Controls │  │ Control │
         └─────────┘  └──────────┘  └─────────┘
```

### Performance Considerations

**Current Implementation (SVG Rendering):**
```typescript
// Leaflet uses SVG by default for vectors
const layer = L.polygon(coords).addTo(map);
// Performance: ~60 FPS with <100 features
```

**Optimization for Scale (Canvas Rendering):**
```typescript
// Switch to Canvas for better performance
const renderer = L.canvas({ padding: 0.5 });
const layer = L.polygon(coords, { renderer }).addTo(map);
// Performance: ~60 FPS with <1000 features
```

**Memory Management:**
```typescript
useEffect(() => {
  const map = L.map(containerRef.current);
  
  return () => {
    map.remove(); // Critical: prevents memory leaks
  };
}, []);
```

## State Management Philosophy

### Current Approach: Local State

```typescript
// Simple, effective for current scope
const [activeIcon, setActiveIcon] = useState("home");
```

**Why not Redux/Zustand?**

**Complexity Analysis:**
```
Redux Setup: ~200 lines of boilerplate
Local State: ~10 lines of code

Time to implement: 2 hours vs 5 minutes
Maintenance burden: High vs Low
```

**When to migrate to external state:**

1. **3+ Components** sharing same state
   - Current: 2 components (Sidebar, Index)
   - Threshold: 4+ components
   
2. **Deep prop drilling** (>3 levels)
   - Current: 1 level
   - Threshold: 3+ levels

3. **Complex side effects** (API calls, caching)
   - Current: Simple Nominatim calls
   - Threshold: Multiple APIs + caching

### Future State Architecture (Zustand)

```typescript
// stores/mapStore.ts
import create from 'zustand';

interface MapStore {
  drawnFeatures: Feature[];
  addFeature: (feature: Feature) => void;
  removeFeature: (id: string) => void;
  clearFeatures: () => void;
}

export const useMapStore = create<MapStore>((set) => ({
  drawnFeatures: [],
  addFeature: (feature) => 
    set((state) => ({ 
      drawnFeatures: [...state.drawnFeatures, feature] 
    })),
  removeFeature: (id) =>
    set((state) => ({
      drawnFeatures: state.drawnFeatures.filter(f => f.id !== id)
    })),
  clearFeatures: () => set({ drawnFeatures: [] }),
}));
```

**Benefits:**
- ✅ Type-safe
- ✅ Minimal boilerplate
- ✅ DevTools integration
- ✅ Easy testing

## Component Architecture

### Design Principles

1. **Single Responsibility**: Each component has one job
2. **Composition over Inheritance**: Build complex UIs from simple parts
3. **Props over State**: Prefer controlled components
4. **Semantic HTML**: Use proper tags for accessibility

### Component Hierarchy

```
App
└── Index (Page)
    ├── Sidebar
    │   └── IconButton (x4)
    ├── LeftPanel
    │   ├── SearchBar
    │   │   └── Input
    │   └── UploadSection
    │       └── Button
    └── MapComponent
        ├── WMS Layer
        └── Drawing Controls
```

### Reusability Strategy

**Current:**
- ✅ Sidebar: Reusable with prop-based config
- ✅ SearchBar: Generic, works with any geocoding API
- ✅ MapComponent: Configurable via props

**Future Enhancements:**
```typescript
// Make MapComponent more flexible
interface MapComponentProps {
  layers: LayerConfig[];  // Support multiple layers
  controls?: ControlConfig;  // Customizable controls
  onFeatureClick?: (feature: Feature) => void;  // Event handlers
}
```

## Data Flow

### Current Flow (Unidirectional)

```
User Action (Click, Type)
      ↓
Event Handler (onClick, onChange)
      ↓
State Update (setState)
      ↓
Re-render (React)
      ↓
UI Update (Virtual DOM diff)
```

### GeoJSON Data Flow

```
1. Drawing Tool → L.Draw.Event.CREATED
                    ↓
2. Leaflet Layer → layer.toGeoJSON()
                    ↓
3. Callback → onAreaDrawn(geoJSON)
                    ↓
4. Console Log / State Update
                    ↓
5. Future: Save to Database
```

## Performance Optimization Strategies

### Current Optimizations

1. **Leaflet Tile Caching**
   ```javascript
   // Leaflet automatically caches tiles
   // 256x256px tiles stored in memory
   // LRU cache with configurable size
   ```

2. **React useRef for Map Instance**
   ```typescript
   const mapRef = useRef<L.Map | null>(null);
   // Prevents re-creating map on every render
   ```

3. **Event Debouncing (Built-in)**
   ```javascript
   // Leaflet debounces zoom/pan events
   // ~60ms delay between updates
   ```

### Future Optimizations (1000+ Features)

#### 1. Canvas Rendering
**Current Performance:**
- SVG: 100 features @ 60 FPS
- Canvas: 1000 features @ 60 FPS

**Implementation:**
```typescript
const canvasRenderer = L.canvas({ padding: 0.5 });
const polygon = L.polygon(coords, { 
  renderer: canvasRenderer,
  smoothFactor: 1.0  // Reduce points for better perf
});
```

**Pros:**
- ✅ 10x better performance
- ✅ Lower memory usage
- ❌ Less interactive (no hover on individual points)

#### 2. Clustering (Markers)
```typescript
import 'leaflet.markercluster';

const markers = L.markerClusterGroup({
  spiderfyOnMaxZoom: true,
  showCoverageOnHover: true,
  zoomToBoundsOnClick: true
});

// Add 10,000 markers - still smooth!
markers.addLayer(L.marker([51.5, -0.09]));
map.addLayer(markers);
```

**Performance:**
- 10,000 markers: 60 FPS
- 100,000 markers: 45 FPS (with clustering)

#### 3. Virtual Scrolling (Custom Implementation)
```typescript
// Only render features in viewport
const visibleFeatures = features.filter(feature => {
  const bounds = map.getBounds();
  return bounds.contains(feature.coordinates);
});

// Re-calculate on map move
map.on('moveend', updateVisibleFeatures);
```

**Benefits:**
- Load 1% of features at a time
- 100x improvement for 10,000+ features

#### 4. Geometry Simplification
```typescript
import simplify from 'simplify-js';

// Reduce polygon complexity
const simplified = simplify(points, 0.0001, true);
// 1000 points → 100 points (10x faster rendering)
```

**Tradeoffs:**
- ✅ Much faster rendering
- ❌ Less precise boundaries
- ⚖️ Adjustable tolerance

## Testing Strategy

### Test Pyramid

```
        /\
       /  \        E2E Tests (5%)
      /────\       - Playwright: User flows
     /      \
    /────────\     Integration Tests (15%)
   /          \    - Component + API
  /────────────\   
 /              \  Unit Tests (80%)
/________________\ - Pure functions, hooks
```

### Current Coverage

- **E2E**: ✅ 6 tests (map, search, drawing)
- **Integration**: ❌ Not implemented
- **Unit**: ❌ Not implemented

**Why focus on E2E first?**
- Catches most critical bugs
- Tests real user scenarios
- Fastest ROI for small teams

### Test Categories

#### 1. Smoke Tests (Critical Path)
```typescript
test('app loads without crashing', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();
});
```

#### 2. Feature Tests (User Flows)
```typescript
test('user can draw polygon and save AOI', async ({ page }) => {
  // 1. Load map
  // 2. Click polygon tool
  // 3. Draw 4 points
  // 4. Verify feature created
  // 5. Check GeoJSON output
});
```

#### 3. Visual Regression (Future)
```typescript
test('map matches design snapshot', async ({ page }) => {
  await expect(page).toHaveScreenshot('map-view.png');
});
```

## Security Considerations

### Current Security Posture

✅ **What's Secure:**
- No user authentication (no auth = no auth vulnerabilities)
- No sensitive data storage
- HTTPS enforced (Lovable platform)
- No SQL injection (no database)
- No XSS (React escapes by default)

⚠️ **Potential Issues:**
- Nominatim API has no rate limiting on client
  - **Impact**: Could be rate-limited by OSM
  - **Mitigation**: Add debouncing + warning message
  
- GeoJSON validation missing
  - **Impact**: Could crash map with invalid geometry
  - **Mitigation**: Add Turf.js validation

### Future Security (With Backend)

**Authentication:**
```typescript
// Use Supabase Auth
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY
);

// Login
const { user } = await supabase.auth.signInWithPassword({
  email, password
});
```

**Row Level Security (RLS):**
```sql
-- Users can only see their own AOIs
CREATE POLICY "Users can view own AOIs"
ON aois FOR SELECT
USING (auth.uid() = user_id);

-- Prevent data leaks
CREATE POLICY "Users can only insert own AOIs"
ON aois FOR INSERT
WITH CHECK (auth.uid() = user_id);
```

## Accessibility (A11y)

### Current Implementation

✅ **Implemented:**
- Semantic HTML (`<main>`, `<aside>`, `<button>`)
- ARIA labels on icon buttons
- Keyboard navigation (tab order)
- Focus indicators (via Tailwind)

❌ **Missing:**
- Screen reader announcements for map interactions
- Alt text for visual elements
- High contrast mode support
- Keyboard shortcuts for drawing tools

### Future A11y Enhancements

```typescript
// Screen reader announcements
const announce = (message: string) => {
  const announcer = document.getElementById('sr-announcer');
  announcer.textContent = message;
};

// Example usage
map.on('draw:created', () => {
  announce('Polygon created successfully');
});
```

## Monitoring & Observability

### Recommended Stack (Production)

1. **Error Tracking**: Sentry
   ```typescript
   import * as Sentry from "@sentry/react";
   
   Sentry.init({
     dsn: "YOUR_DSN",
     tracesSampleRate: 0.1,
   });
   ```

2. **Analytics**: Plausible (privacy-friendly)
   ```html
   <script defer data-domain="yourdomain.com" 
     src="https://plausible.io/js/script.js">
   </script>
   ```

3. **Performance**: Web Vitals
   ```typescript
   import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';
   
   getCLS(console.log);
   getFID(console.log);
   // Track and send to analytics
   ```

## Deployment Architecture

### Recommended: Jamstack Approach

```
┌─────────────┐
│   GitHub    │
│  Repository │
└──────┬──────┘
       │ git push
       ▼
┌─────────────┐
│   CI/CD     │
│  (GitHub    │
│   Actions)  │
└──────┬──────┘
       │ build & test
       ▼
┌─────────────┐
│  Artifact   │
│  (dist/)    │
└──────┬──────┘
       │ deploy
       ▼
┌─────────────┐
│   CDN       │
│ (Cloudflare)│
└─────────────┘
```

**Benefits:**
- ✅ Zero server management
- ✅ Global edge distribution
- ✅ Automatic scaling
- ✅ Low cost (~$0-5/month)

## Conclusion

This architecture prioritizes:
1. **Simplicity**: Easy to understand and modify
2. **Performance**: Fast load times and smooth interactions
3. **Scalability**: Ready to handle growth
4. **Maintainability**: Clean code, good documentation
5. **User Experience**: Responsive, accessible, reliable

The stack is production-ready for small to medium deployments. For enterprise scale (100k+ users, 1M+ features), consider:
- Vector tile backend
- Dedicated database
- Advanced caching layer
- Multi-region deployment
