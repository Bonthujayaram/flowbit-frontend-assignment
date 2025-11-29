import { Home, Layers, User, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  activeIcon?: string;
  onIconClick?: (icon: string) => void;
}

const Sidebar = ({ activeIcon = "home", onIconClick }: SidebarProps) => {
  const icons = [
    { name: "home", Icon: Home, label: "Home" },
    { name: "layers", Icon: Layers, label: "Layers" },
    { name: "user", Icon: User, label: "User" },
    { name: "settings", Icon: Settings, label: "Settings" },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-16 bg-sidebar border-r border-sidebar-border flex flex-col items-center py-6 gap-4 z-50">
      {icons.map(({ name, Icon, label }) => (
        <button
          key={name}
          onClick={() => onIconClick?.(name)}
          className={cn(
            "w-10 h-10 rounded-lg flex items-center justify-center transition-smooth",
            "hover:bg-sidebar-accent",
            activeIcon === name
              ? "bg-sidebar-accent text-sidebar-primary"
              : "text-sidebar-foreground"
          )}
          aria-label={label}
        >
          <Icon className="w-5 h-5" />
        </button>
      ))}
    </aside>
  );
};

export default Sidebar;
