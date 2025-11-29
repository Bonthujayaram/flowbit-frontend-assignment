import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

interface UploadSectionProps {
  onFileSelect?: (file: File) => void;
}

const UploadSection = ({ onFileSelect }: UploadSectionProps) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onFileSelect) {
      onFileSelect(file);
    }
  };

  return (
    <div className="relative">
      <input
        type="file"
        id="shape-upload"
        className="hidden"
        accept=".shp,.geojson,.kml,.json"
        onChange={handleFileChange}
      />
      <label htmlFor="shape-upload">
        <Button
          variant="ghost"
          className="w-full justify-start text-muted-foreground hover:text-foreground transition-smooth"
          asChild
        >
          <div className="flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" />
            <span className="text-sm">Uploading a shape file</span>
          </div>
        </Button>
      </label>
    </div>
  );
};

export default UploadSection;
