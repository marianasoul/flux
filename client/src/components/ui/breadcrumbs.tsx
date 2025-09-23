import { Link, useLocation } from "wouter";
import { 
  ChevronRight, 
  Home, 
  Calendar, 
  BookOpen, 
  CheckSquare, 
  Users, 
  TrendingUp, 
  Clock,
  FileText,
  AlertTriangle
} from "lucide-react";
import { cn } from "@/lib/utils";

interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: React.ComponentType<{ className?: string }>;
}

interface BreadcrumbsProps {
  items?: BreadcrumbItem[];
  className?: string;
}

// Mapeamento de rotas para breadcrumbs
const routeBreadcrumbs: Record<string, BreadcrumbItem[]> = {
  "/": [
    { label: "Dashboard", icon: Home }
  ],
  "/dashboard": [
    { label: "Dashboard", icon: Home }
  ],
  "/cronograma": [
    { label: "Dashboard", href: "/", icon: Home },
    { label: "Cronograma", icon: Clock }
  ],
  "/agenda": [
    { label: "Dashboard", href: "/", icon: Home },
    { label: "Agenda", icon: Calendar }
  ],
  "/planejamento": [
    { label: "Dashboard", href: "/", icon: Home },
    { label: "Planejamento", icon: FileText }
  ],
  "/tarefas": [
    { label: "Dashboard", href: "/", icon: Home },
    { label: "Tarefas", icon: CheckSquare }
  ],
  "/notas": [
    { label: "Dashboard", href: "/", icon: Home },
    { label: "Notas", icon: TrendingUp }
  ],
  "/disciplinas": [
    { label: "Dashboard", href: "/", icon: Home },
    { label: "Disciplinas", icon: BookOpen }
  ],
  "/professores": [
    { label: "Dashboard", href: "/", icon: Home },
    { label: "Professores", icon: Users }
  ],
  "/aulas": [
    { label: "Dashboard", href: "/", icon: Home },
    { label: "Aulas", icon: BookOpen }
  ],
  "/404": [
    { label: "Dashboard", href: "/", icon: Home },
    { label: "Página não encontrada", icon: AlertTriangle }
  ]
};

export default function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  const [location] = useLocation();
  
  // Function to generate dynamic breadcrumbs based on route patterns
  const generateDynamicBreadcrumbs = (path: string): BreadcrumbItem[] => {
    const segments = path.split('/').filter(Boolean);
    const breadcrumbs: BreadcrumbItem[] = [
      { label: "Dashboard", href: "/", icon: Home }
    ];
    
    // Handle specific route patterns
    if (segments.length === 0) {
      return [{ label: "Dashboard", icon: Home }];
    }
    
    // Check for exact matches first
    if (routeBreadcrumbs[path]) {
      return routeBreadcrumbs[path];
    }
    
    // Generate breadcrumbs for nested routes
    let currentPath = '';
    segments.forEach((segment, index) => {
      currentPath += `/${segment}`;
      
      // Check if this path has a defined breadcrumb
      if (routeBreadcrumbs[currentPath]) {
        const routeBreadcrumb = routeBreadcrumbs[currentPath];
        // Add only the last item from the route breadcrumb (skip Dashboard)
        const lastItem = routeBreadcrumb[routeBreadcrumb.length - 1];
        if (lastItem.label !== "Dashboard") {
          breadcrumbs.push({
            ...lastItem,
            href: index === segments.length - 1 ? undefined : currentPath
          });
        }
      } else {
        // Generate a breadcrumb for unknown segments
        breadcrumbs.push({
          label: segment.charAt(0).toUpperCase() + segment.slice(1),
          href: index === segments.length - 1 ? undefined : currentPath
        });
      }
    });
    
    return breadcrumbs;
  };
  
  // Use items customizados ou gere automaticamente baseado na rota
  const breadcrumbItems = items || generateDynamicBreadcrumbs(location);

  if (breadcrumbItems.length <= 1) {
    return null; // Não mostra breadcrumbs se há apenas um item
  }

  return (
    <nav 
      aria-label="Navegação estrutural" 
      className={cn("flex items-center space-x-1 text-sm text-gray-600 mb-4", className)}
      role="navigation"
    >
      <ol className="flex items-center space-x-1">
        {breadcrumbItems.map((item, index) => {
          const isLast = index === breadcrumbItems.length - 1;
          const Icon = item.icon;
          
          return (
            <li key={index} className="flex items-center">
              {index > 0 && (
                <ChevronRight 
                  className="w-4 h-4 text-gray-400 mx-2" 
                  aria-hidden="true"
                />
              )}
              
              {item.href && !isLast ? (
                <Link 
                  href={item.href}
                  className="flex items-center gap-1.5 text-blue-600 hover:text-blue-800 hover:underline transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 rounded px-1 py-0.5"
                  aria-label={`Navegar para ${item.label}`}
                >
                  {Icon && <Icon className="w-4 h-4" aria-hidden="true" />}
                  <span>{item.label}</span>
                </Link>
              ) : (
                <span 
                  className={cn(
                    "flex items-center gap-1.5",
                    isLast 
                      ? "text-gray-900 font-medium" 
                      : "text-gray-600"
                  )}
                  aria-current={isLast ? "page" : undefined}
                >
                  {Icon && <Icon className="w-4 h-4" aria-hidden="true" />}
                  <span>{item.label}</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// Hook para adicionar breadcrumbs customizados
export function useBreadcrumbs(items: BreadcrumbItem[]) {
  return items;
}