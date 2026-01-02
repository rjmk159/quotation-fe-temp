import {
  User,
  FileText,
  Package,
  Calculator,
  Settings,
  Plus,
  Image,
} from "lucide-react";
import { Button } from "../../../components/ui/button";
import { cn } from "../../../lib/utils";

interface PageNavigationProps {
  currentPage: number;
  onPageChange: (page: number) => void;
}

const pages = [
  {
    id: 1,
    title: "Client Details",
    icon: User,
    description: "Basic client information and quotation details",
  },

  {
    id: 2,
    title: "Terms & Timeline",
    icon: FileText,
    description: "Payment terms and overall timeline",
  },

  {
    id: 3,
    title: "Accessories Management",
    icon: Package,
    description: "Included, excluded, and optional accessories",
  },

  {
    id: 4,
    title: "Technical Annexure",
    icon: Calculator,
    description: "Uploaded technical tables or manual entry",
  },

  {
    id: 5,
    title: "Technical Specifications",
    icon: Settings,
    description: "Primary technical specifications",
  },

  {
    id: 6,
    title: "Additional Technical Specifications",
    icon: Plus,
    description: "Extended or advanced technical details",
  },

  {
    id: 7,
    title: "Terms & Timeline – Detailed",
    icon: FileText,
    description: "Detailed timeline, transport, warranty & supervision notes",
  },

  {
    id: 8,
    title: "Building Layout",
    icon: Image,
    description: "Upload building layout / structural diagrams",
  },

  {
    id: 9,
    title: "Predefined Images by Category",
    icon: Image,
    description: "Select category-specific predefined images",
  },

  // {
  //   id: 10,
  //   title: "Custom Images",
  //   icon: Image,
  //   description: "Add custom images, labels, captions & ordering",
  // },
];


export function PageNavigation({
  currentPage,
  onPageChange,
}: PageNavigationProps) {
  return (
    <nav className="p-2 h-[calc(100vh-104px)] overflow-y-auto">
      <div className="space-y-1">
        {pages.map((page) => {
          const Icon = page.icon;
          const isActive = currentPage === page.id;

          return (
            <Button
              key={page.id}
              variant={isActive ? "secondary" : "ghost"}
              className={cn(
                "w-full justify-start text-left h-auto p-3",
                isActive &&
                  "bg-primary text-primary-foreground hover:bg-primary/90"
              )}
              onClick={() => onPageChange(page.id)}
              data-testid={`button-page-${page.id}`}
            >
              <Icon className="h-4 w-4 mr-3 flex-shrink-0" />
              <div className="min-w-0">
                <div className="font-medium text-sm truncate">{page.title}</div>
                <div
                  className={cn(
                    "text-xs mt-0.5 truncate",
                    isActive
                      ? "text-primary-foreground/80"
                      : "text-muted-foreground"
                  )}
                >
                  {page.description}
                </div>
              </div>
            </Button>
          );
        })}
      </div>

      {/* Progress Indicator */}
      <div className="mt-6 p-3 bg-muted/50 rounded-lg">
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
          <span>Progress</span>
          <span>{currentPage}/9</span>
        </div>
        <div className="w-full bg-background rounded-full h-2">
          <div
            className="bg-primary h-2 rounded-full transition-all duration-300"
            style={{ width: `${(currentPage / 8) * 100}%` }}
          />
        </div>
      </div>
    </nav>
  );
}
