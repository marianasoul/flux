import { Button } from "@/components/ui/button";
import { Bell, Settings, User } from "lucide-react";
import { getCurrentWeekString } from "@/lib/date-utils";
import { Link } from "wouter";

export default function Header() {
  const currentWeek = getCurrentWeekString();

  return (
    <header 
      className="bg-white shadow-sm border-b border-gray-200 px-3 sm:px-4 lg:px-6 py-3 sm:py-4" 
      data-testid="header"
      role="banner"
      aria-label="Cabeçalho da aplicação"
    >
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0 lg:ml-0 ml-16">
          <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-800 truncate" data-testid="header-title">
            Dashboard Acadêmico
          </h1>
          <p className="text-gray-600 mt-1 text-xs sm:text-sm lg:text-base truncate" data-testid="text-currentweek">
            {currentWeek}
          </p>
        </div>
        <div className="flex items-center space-x-1 sm:space-x-2 lg:space-x-4 flex-shrink-0" role="toolbar" aria-label="Ações do usuário">
          <Button 
            variant="ghost" 
            size="icon"
            className="relative text-gray-600 hover:text-primary min-h-[44px] min-w-[44px] h-10 w-10 lg:h-12 lg:w-12"
            data-testid="button-notifications"
            aria-label="Notificações (3 não lidas)"
            aria-describedby="notification-count"
          >
            <Bell className="h-5 w-5 lg:h-6 lg:w-6" aria-hidden="true" />
            <span 
              id="notification-count"
              className="absolute -top-1 -right-1 w-5 h-5 lg:w-6 lg:h-6 bg-accent text-white text-xs rounded-full flex items-center justify-center"
              aria-label="3 notificações não lidas"
            >
              3
            </span>
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            className="text-gray-600 hover:text-primary min-h-[44px] min-w-[44px] h-10 w-10 lg:h-12 lg:w-12"
            data-testid="button-settings"
            aria-label="Configurações"
          >
            <Settings className="h-5 w-5 lg:h-6 lg:w-6" aria-hidden="true" />
          </Button>
          <Link href="/perfil">
            <Button 
              variant="ghost" 
              size="icon"
              className="text-gray-600 hover:text-primary min-h-[44px] min-w-[44px] h-10 w-10 lg:h-12 lg:w-12 sm:hidden"
              data-testid="button-profile"
              aria-label="Perfil do usuário"
            >
              <User className="h-5 w-5" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
