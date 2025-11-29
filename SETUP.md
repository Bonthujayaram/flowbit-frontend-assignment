# Setup Instructions

## Prerequisites

- Node.js 18+ and npm installed
- Git for version control

## Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd aoi-creator
```

2. Install dependencies:
```bash
npm install
```

3. Install Playwright browsers (for testing):
```bash
npx playwright install
```

## Running the Application

### Development Mode
```bash
npm run dev
```
The app will be available at `http://localhost:8080`

### Production Build
```bash
npm run build
npm run preview
```

## Running Tests

Add this script to your `package.json` under the `"scripts"` section:

```json
{
  "scripts": {
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:e2e:report": "playwright show-report"
  }
}
```

Then run:

```bash
# Run all tests
npm run test:e2e

# Run tests with UI mode (interactive)
npm run test:e2e:ui

# View test report
npm run test:e2e:report
```

## Project Structure

```
aoi-creator/
├── src/
│   ├── components/          # React components
│   │   ├── Sidebar.tsx
│   │   ├── MapComponent.tsx
│   │   ├── SearchBar.tsx
│   │   └── UploadSection.tsx
│   ├── pages/              # Page components
│   │   ├── Index.tsx
│   │   └── NotFound.tsx
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utility functions
│   ├── index.css           # Global styles & design system
│   └── main.tsx            # Entry point
├── tests/                  # Playwright E2E tests
│   └── aoi-creator.spec.ts
├── public/                 # Static assets
├── index.html             # HTML template
├── tailwind.config.ts     # Tailwind configuration
├── vite.config.ts         # Vite configuration
├── playwright.config.ts   # Playwright configuration
└── README.md              # Project documentation
```

## Design System

The application uses a centralized design system defined in `src/index.css`:

- **Primary Color**: Warm orange (`#f97316`)
- **Sidebar**: Dark charcoal (`#383838`)
- **Background**: Warm beige/cream
- **Typography**: Inter font family

All colors are defined using HSL values for easy theming.

## Map Configuration

The map uses WMS (Web Map Service) from Geobasis NRW:

- **Service URL**: `https://www.wms.nrw.de/geobasis/wms_nw_dop`
- **Layer**: `nw_dop_rgb` (aerial imagery of North Rhine-Westphalia)
- **Default Center**: Dortmund, Germany (51.4332°N, 7.6616°E)
- **Default Zoom**: 13

## Geocoding Service

Location search uses Nominatim (OpenStreetMap):

- **API**: `https://nominatim.openstreetmap.org/search`
- **Rate Limit**: 1 request per second (please be respectful)
- **No API Key Required**

## Troubleshooting

### Map not loading
- Check your internet connection
- Verify WMS service is available: https://www.wms.nrw.de/geobasis/wms_nw_dop
- Check browser console for errors

### Drawing tools not appearing
- Wait for map to fully load (tiles should be visible)
- Check if Leaflet-Draw CSS is imported correctly
- Verify no console errors related to Leaflet

### Search not working
- Nominatim has rate limits (1 req/sec)
- Check browser console for network errors
- Verify location name is spelled correctly

### Tests failing
- Ensure dev server is running (`npm run dev`)
- Check if Playwright browsers are installed (`npx playwright install`)
- Try running tests with UI mode: `npm run test:e2e:ui`

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Performance Tips

1. **Reduce map tile load**: Start with higher zoom levels (lower numbers)
2. **Limit drawn features**: Keep AOI count under 100 for smooth performance
3. **Use Canvas renderer**: For large datasets, enable canvas rendering in MapComponent.tsx

## Development Tips

1. **Hot Reload**: Vite provides instant HMR - changes appear immediately
2. **TypeScript**: Ensure no TS errors before committing (`npm run build` checks types)
3. **Linting**: Run `npm run lint` to check code quality
4. **Component Dev**: Test components in isolation using Storybook (if added)

## Contributing

1. Create a feature branch: `git checkout -b feature/my-feature`
2. Make your changes
3. Run tests: `npm run test:e2e`
4. Commit with clear messages: `git commit -m "feat: add layer switcher"`
5. Push and create a Pull Request

## Deployment

### Lovable Platform
The easiest way to deploy is through Lovable:
1. Open project in Lovable
2. Click Share → Publish
3. Your app is live!

### Manual Deployment
```bash
# Build for production
npm run build

# Deploy the `dist/` folder to:
# - Vercel: `vercel deploy`
# - Netlify: `netlify deploy`
# - Cloudflare Pages: `wrangler pages publish dist`
```

## License

MIT - See LICENSE file for details
