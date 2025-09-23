import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Calendar, BarChart3, CheckSquare, GraduationCap, BookOpen, UserCircle, Brain, CalendarDays, Users, Menu, X, User } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";

const navigationItems = [
  {
    name: "Dashboard",
    href: "/",
    icon: BarChart3,
  },
  {
    name: "Semestre Vigente",
    href: "/semestre",
    icon: GraduationCap,
  },
  {
    name: "Cronograma",
    href: "/cronograma",
    icon: Calendar,
  },
  {
    name: "Agenda",
    href: "/agenda",
    icon: CalendarDays,
  },
  {
    name: "Planejamento",
    href: "/planejamento",
    icon: Brain,
  },
  {
    name: "Tarefas",
    href: "/tarefas",
    icon: CheckSquare,
  },
  {
    name: "Notas",
    href: "/notas",
    icon: UserCircle,
  },
  {
    name: "Disciplinas",
    href: "/disciplinas",
    icon: BookOpen,
  },
  {
    name: "Professores",
    href: "/professores",
    icon: Users,
  },
  {
    name: "Perfil",
    href: "/perfil",
    icon: User,
  },
];

export default function Sidebar() {
  const [location] = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  // Gerencia navegação por teclado
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!navRef.current?.contains(document.activeElement)) return;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          const nextIndex = focusedIndex < navigationItems.length - 1 ? focusedIndex + 1 : 0;
          setFocusedIndex(nextIndex);
          linkRefs.current[nextIndex]?.focus();
          break;
        case 'ArrowUp':
          e.preventDefault();
          const prevIndex = focusedIndex > 0 ? focusedIndex - 1 : navigationItems.length - 1;
          setFocusedIndex(prevIndex);
          linkRefs.current[prevIndex]?.focus();
          break;
        case 'Home':
          e.preventDefault();
          setFocusedIndex(0);
          linkRefs.current[0]?.focus();
          break;
        case 'End':
          e.preventDefault();
          const lastIndex = navigationItems.length - 1;
          setFocusedIndex(lastIndex);
          linkRefs.current[lastIndex]?.focus();
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [focusedIndex]);

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="bg-white shadow-lg hover:bg-gray-50 min-h-[44px] min-w-[44px] border border-gray-200"
          aria-label={isMobileOpen ? "Fechar menu de navegação" : "Abrir menu de navegação"}
          aria-expanded={isMobileOpen}
          aria-controls="sidebar-navigation"
        >
          {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Mobile overlay */}
      {isMobileOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40 touch-none"
          onClick={() => setIsMobileOpen(false)}
          onTouchStart={() => setIsMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside 
        id="sidebar-navigation"
        className={cn(
          "bg-white shadow-lg w-64 fixed h-full z-40 transition-transform duration-300 ease-in-out overflow-y-auto",
          "lg:relative lg:translate-x-0 lg:z-auto",
          isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )} 
        data-testid="sidebar"
        role="navigation"
        aria-label="Menu principal de navegação"
      >
        {/* User Profile */}
        <div className="p-6 border-b border-gray-200" role="banner" aria-label="Perfil do usuário">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center" aria-hidden="true">
              <UserCircle className="text-white text-lg" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-800" data-testid="text-username">
                João Silva
              </h2>
              <p className="text-sm text-gray-500" data-testid="text-semester">
                6º Semestre
              </p>
            </div>
          </div>
        </div>
        
        {/* Navigation */}
        <nav 
          ref={navRef}
          className="mt-6 pb-6 overflow-y-auto" 
          aria-label="Menu de navegação principal"
          role="navigation"
        >
          <ul role="list">
            {navigationItems.map((item, index) => {
              const Icon = item.icon;
              const isActive = location === item.href;
              
              return (
                <li key={item.name} role="none">
                  <Link
                    ref={(el) => (linkRefs.current[index] = el)}
                    href={item.href}
                    className={cn(
                      "flex items-center px-6 py-3 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-inset",
                      isActive
                        ? "text-primary bg-primary/10 border-r-2 border-primary"
                        : "text-gray-600 hover:text-primary hover:bg-primary/5"
                    )}
                    onClick={() => {
                      setIsMobileOpen(false);
                      setFocusedIndex(index);
                    }}
                    onFocus={() => setFocusedIndex(index)}
                    data-testid={`nav-link-${item.name.toLowerCase()}`}
                    aria-label={`Navegar para ${item.name}`}
                    aria-current={isActive ? "page" : undefined}
                    tabIndex={0}
                  >
                    <Icon className="mr-3 h-5 w-5" aria-hidden="true" />
                    <span>{item.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </>
  );
}
