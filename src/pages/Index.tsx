import { useState, useEffect } from "react";
import Sidebar from "@/components/Sidebar";
import MapComponent from "@/components/MapComponent";
import SearchBar from "@/components/SearchBar";
import UploadSection from "@/components/UploadSection";
import { toast } from "sonner";

const STORAGE_KEY = "aoi_features";

const Index = () => {
  const [activeIcon, setActiveIcon] = useState("home");
  const [savedFeatures, setSavedFeatures] = useState<any[]>([]);

  // Load saved features from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const features = JSON.parse(stored);
        setSavedFeatures(features);
        toast.success(`Loaded ${features.length} saved AOI(s)`);
      }
    } catch (error) {
      console.error("Error loading saved features:", error);
    }
  }, []);

  // Save features to localStorage
  const saveFeaturesToStorage = (features: any[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(features));
    } catch (error) {
      console.error("Error saving features:", error);
      toast.error("Failed to save AOI to local storage");
    }
  };

  const handleSearch = async (query: string) => {
    try {
      // Using Nominatim for geocoding (free, no API key required)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`
      );
      const data = await response.json();
      
      if (data && data.length > 0) {
        toast.success(`Found: ${data[0].display_name}`);
        // In a full implementation, we'd pan the map to these coordinates
        console.log("Coordinates:", data[0].lat, data[0].lon);
      } else {
        toast.error("Location not found");
      }
    } catch (error) {
      toast.error("Search failed. Please try again.");
      console.error("Search error:", error);
    }
  };

  const handleAreaDrawn = (data: any) => {
    if (data.type === 'edited' || data.type === 'deleted') {
      // Update all features
      setSavedFeatures(data.features);
      saveFeaturesToStorage(data.features);
      toast.success("AOI updated successfully!");
    } else {
      // New feature drawn
      console.log("Area drawn:", data);
      const newFeatures = [...savedFeatures, data];
      setSavedFeatures(newFeatures);
      saveFeaturesToStorage(newFeatures);
      toast.success("Area of Interest defined and saved!");
    }
  };

  const handleFileUpload = (file: File) => {
    console.log("File uploaded:", file.name);
    toast.success(`Uploaded: ${file.name}`);
  };

  const handleClearAll = () => {
    localStorage.removeItem(STORAGE_KEY);
    setSavedFeatures([]);
    toast.success("All AOIs cleared. Refresh to reset map.");
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activeIcon={activeIcon} onIconClick={setActiveIcon} />
      
      <main className="flex-1 ml-16">
        <div className="flex h-screen">
          {/* Left panel */}
          <div className="w-96 bg-card border-r border-border p-6 flex flex-col gap-6">
            <div>
              <button className="text-muted-foreground hover:text-foreground transition-smooth mb-4">
                ← Back
              </button>
              <h1 className="text-2xl font-semibold text-primary mb-2">
                Define Area of Interest
              </h1>
              <p className="text-sm text-foreground/80">
                Define the area(s) where you will apply your object count & detection model
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium mb-3">Options:</h3>
              <div className="space-y-4">
                <SearchBar onSearch={handleSearch} />
                <UploadSection onFileSelect={handleFileUpload} />
              </div>
            </div>

            <div className="flex-1" />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Saved AOIs: {savedFeatures.length}
                </p>
                {savedFeatures.length > 0 && (
                  <button
                    onClick={handleClearAll}
                    className="text-xs text-destructive hover:underline"
                  >
                    Clear All
                  </button>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                💡 Tip: Your drawn areas are automatically saved and will persist between sessions
              </p>
            </div>
          </div>

          {/* Map area */}
          <div className="flex-1 p-6">
            <MapComponent 
              onAreaDrawn={handleAreaDrawn}
              savedFeatures={savedFeatures}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
