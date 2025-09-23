import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  color?: "primary" | "white" | "gray";
}

interface LoadingSkeletonProps {
  className?: string;
  lines?: number;
  avatar?: boolean;
}

interface LoadingOverlayProps {
  isLoading: boolean;
  children: React.ReactNode;
  message?: string;
  className?: string;
}

interface LoadingButtonProps {
  isLoading: boolean;
  children: React.ReactNode;
  loadingText?: string;
  className?: string;
}

// Spinner de loading básico
export function LoadingSpinner({ size = "md", className, color = "primary" }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-6 h-6", 
    lg: "w-8 h-8",
    xl: "w-12 h-12"
  };

  const colorClasses = {
    primary: "text-blue-600",
    white: "text-white",
    gray: "text-gray-600"
  };

  return (
    <Loader2 
      className={cn(
        "animate-spin",
        sizeClasses[size],
        colorClasses[color],
        className
      )}
      aria-hidden="true"
    />
  );
}

// Skeleton loading para conteúdo
export function LoadingSkeleton({ className, lines = 3, avatar = false }: LoadingSkeletonProps) {
  return (
    <div className={cn("animate-pulse", className)} role="status" aria-label="Carregando conteúdo">
      {avatar && (
        <div className="flex items-center space-x-4 mb-4">
          <div className="rounded-full bg-gray-300 h-12 w-12"></div>
          <div className="space-y-2 flex-1">
            <div className="h-4 bg-gray-300 rounded w-3/4"></div>
            <div className="h-3 bg-gray-300 rounded w-1/2"></div>
          </div>
        </div>
      )}
      
      <div className="space-y-3">
        {Array.from({ length: lines }).map((_, index) => (
          <div key={index} className="space-y-2">
            <div className="h-4 bg-gray-300 rounded w-full"></div>
            {index === lines - 1 && (
              <div className="h-4 bg-gray-300 rounded w-2/3"></div>
            )}
          </div>
        ))}
      </div>
      <span className="sr-only">Carregando...</span>
    </div>
  );
}

// Overlay de loading para páginas inteiras
export function LoadingOverlay({ isLoading, children, message = "Carregando...", className }: LoadingOverlayProps) {
  if (!isLoading) {
    return <>{children}</>;
  }

  return (
    <div className={cn("relative", className)}>
      {children}
      <div 
        className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50"
        role="status"
        aria-live="polite"
        aria-label={message}
      >
        <div className="flex flex-col items-center space-y-4 p-6 bg-white rounded-lg shadow-lg border">
          <LoadingSpinner size="lg" />
          <p className="text-gray-700 font-medium">{message}</p>
        </div>
      </div>
    </div>
  );
}

// Estado de loading para botões
export function LoadingButton({ isLoading, children, loadingText, className }: LoadingButtonProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      {isLoading && <LoadingSpinner size="sm" color="white" />}
      <span>{isLoading && loadingText ? loadingText : children}</span>
    </div>
  );
}

// Card skeleton para listas
export function LoadingCard({ className }: { className?: string }) {
  return (
    <div className={cn("bg-white rounded-lg border p-6 animate-pulse", className)} role="status" aria-label="Carregando item">
      <div className="flex items-start space-x-4">
        <div className="w-12 h-12 bg-gray-300 rounded-lg"></div>
        <div className="flex-1 space-y-3">
          <div className="h-5 bg-gray-300 rounded w-3/4"></div>
          <div className="h-4 bg-gray-300 rounded w-1/2"></div>
          <div className="space-y-2">
            <div className="h-3 bg-gray-300 rounded w-full"></div>
            <div className="h-3 bg-gray-300 rounded w-2/3"></div>
          </div>
        </div>
      </div>
      <span className="sr-only">Carregando item...</span>
    </div>
  );
}

// Loading state para tabelas
export function LoadingTable({ rows = 5, columns = 4, className }: { rows?: number; columns?: number; className?: string }) {
  return (
    <div className={cn("bg-white rounded-lg border overflow-hidden", className)} role="status" aria-label="Carregando tabela">
      <div className="animate-pulse">
        {/* Header */}
        <div className="bg-gray-50 px-6 py-4 border-b">
          <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
            {Array.from({ length: columns }).map((_, index) => (
              <div key={index} className="h-4 bg-gray-300 rounded"></div>
            ))}
          </div>
        </div>
        
        {/* Rows */}
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="px-6 py-4 border-b border-gray-100">
            <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
              {Array.from({ length: columns }).map((_, colIndex) => (
                <div key={colIndex} className="h-4 bg-gray-300 rounded"></div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <span className="sr-only">Carregando dados da tabela...</span>
    </div>
  );
}

// Estado vazio com loading
export function EmptyState({ 
  title = "Nenhum item encontrado", 
  description = "Não há dados para exibir no momento.",
  isLoading = false,
  className 
}: { 
  title?: string; 
  description?: string; 
  isLoading?: boolean;
  className?: string;
}) {
  if (isLoading) {
    return (
      <div className={cn("flex flex-col items-center justify-center py-12 px-4", className)}>
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-gray-600 font-medium">Carregando dados...</p>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col items-center justify-center py-12 px-4 text-center", className)}>
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        <div className="w-8 h-8 bg-gray-300 rounded"></div>
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 max-w-md">{description}</p>
    </div>
  );
}