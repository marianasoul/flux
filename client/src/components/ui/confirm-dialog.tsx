import * as React from "react"
import { AlertTriangle, X } from "lucide-react"
import { Button } from "./button"
import { cn } from "@/lib/utils"

interface ConfirmDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  variant?: "destructive" | "warning" | "default"
  isLoading?: boolean
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  variant = "destructive",
  isLoading = false
}: ConfirmDialogProps) {
  const [isVisible, setIsVisible] = React.useState(false)

  React.useEffect(() => {
    if (isOpen) {
      setIsVisible(true)
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
      const timer = setTimeout(() => setIsVisible(false), 150)
      return () => clearTimeout(timer)
    }

    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && !isLoading) {
      onClose()
    }
    if (e.key === 'Enter' && !isLoading) {
      onConfirm()
    }
  }

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && !isLoading) {
      onClose()
    }
  }

  if (!isVisible) return null

  const getVariantStyles = () => {
    switch (variant) {
      case "destructive":
        return {
          icon: "text-red-600",
          iconBg: "bg-red-100",
          confirmButton: "bg-red-600 hover:bg-red-700 text-white"
        }
      case "warning":
        return {
          icon: "text-yellow-600",
          iconBg: "bg-yellow-100",
          confirmButton: "bg-yellow-600 hover:bg-yellow-700 text-white"
        }
      default:
        return {
          icon: "text-blue-600",
          iconBg: "bg-blue-100",
          confirmButton: "bg-blue-600 hover:bg-blue-700 text-white"
        }
    }
  }

  const styles = getVariantStyles()

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-150",
        isOpen ? "opacity-100" : "opacity-0"
      )}
      onClick={handleBackdropClick}
      onKeyDown={handleKeyDown}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-message"
    >
      {/* Backdrop */}
      <div 
        className={cn(
          "absolute inset-0 bg-black transition-opacity duration-150",
          isOpen ? "opacity-50" : "opacity-0"
        )}
      />
      
      {/* Dialog */}
      <div
        className={cn(
          "relative bg-white rounded-xl shadow-xl max-w-md w-full mx-4 transform transition-all duration-150",
          isOpen ? "scale-100 opacity-100" : "scale-95 opacity-0"
        )}
      >
        {/* Header */}
        <div className="flex items-start gap-4 p-6 pb-4">
          <div className={cn("p-2 rounded-lg", styles.iconBg)}>
            <AlertTriangle className={cn("h-6 w-6", styles.icon)} />
          </div>
          <div className="flex-1">
            <h2 
              id="confirm-dialog-title"
              className="text-lg font-semibold text-gray-900 mb-2"
            >
              {title}
            </h2>
            <p 
              id="confirm-dialog-message"
              className="text-gray-600 text-sm leading-relaxed"
            >
              {message}
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
            aria-label="Fechar diálogo"
          >
            <X className="h-5 w-5 text-gray-400" />
          </button>
        </div>

        {/* Actions */}
        <div className="flex gap-3 p-6 pt-2">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1"
            aria-label={cancelText}
          >
            {cancelText}
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isLoading}
            className={cn("flex-1", styles.confirmButton)}
            aria-label={confirmText}
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Processando...
              </div>
            ) : (
              confirmText
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}

// Hook para usar o diálogo de confirmação
export function useConfirmDialog() {
  const [dialog, setDialog] = React.useState<{
    isOpen: boolean
    title: string
    message: string
    confirmText?: string
    cancelText?: string
    variant?: "destructive" | "warning" | "default"
    onConfirm: () => void
  } | null>(null)

  const [isLoading, setIsLoading] = React.useState(false)

  const showConfirmDialog = React.useCallback((options: {
    title: string
    message: string
    confirmText?: string
    cancelText?: string
    variant?: "destructive" | "warning" | "default"
    onConfirm: () => void | Promise<void>
  }) => {
    return new Promise<boolean>((resolve) => {
      setDialog({
        isOpen: true,
        ...options,
        onConfirm: async () => {
          try {
            setIsLoading(true)
            await options.onConfirm()
            resolve(true)
          } catch (error) {
            console.error('Erro ao executar ação:', error)
            resolve(false)
          } finally {
            setIsLoading(false)
            setDialog(null)
          }
        }
      })
    })
  }, [])

  const closeDialog = React.useCallback(() => {
    if (!isLoading) {
      setDialog(null)
    }
  }, [isLoading])

  const ConfirmDialogComponent = React.useMemo(() => {
    if (!dialog) return null

    return (
      <ConfirmDialog
        isOpen={dialog.isOpen}
        onClose={closeDialog}
        onConfirm={dialog.onConfirm}
        title={dialog.title}
        message={dialog.message}
        confirmText={dialog.confirmText}
        cancelText={dialog.cancelText}
        variant={dialog.variant}
        isLoading={isLoading}
      />
    )
  }, [dialog, closeDialog, isLoading])

  return {
    showConfirmDialog,
    ConfirmDialogComponent
  }
}