import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertClassSchema, type InsertClass } from "@shared/schema";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ConfirmDialog, useConfirmDialog } from "@/components/ui/confirm-dialog";

interface ClassModalProps {
  isOpen: boolean;
  onClose: () => void;
  classItem?: InsertClass & { id?: string } | null;
}

const daysOfWeek = [
  "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"
];

const classTypes = [
  "Aula Expositiva", "Laboratório", "SBE", "TBL"
];

export default function ClassModal({ isOpen, onClose, classItem }: ClassModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { showConfirmDialog, ConfirmDialogComponent } = useConfirmDialog();

  const { data: subjects } = useQuery({
    queryKey: ['/api/subjects'],
    queryFn: () => apiRequest("GET", "/api/subjects"),
  });

  const form = useForm<InsertClass>({
    resolver: zodResolver(insertClassSchema),
    defaultValues: {
      subjectId: "",
      dayOfWeek: "Segunda",
      startTime: "",
      endTime: "",
      type: "Aula Expositiva",
      location: "",
    },
    values: {
      subjectId: classItem?.subjectId || "",
      dayOfWeek: classItem?.dayOfWeek || "Segunda",
      startTime: classItem?.startTime || "",
      endTime: classItem?.endTime || "",
      type: classItem?.type || "Aula Expositiva",
      location: classItem?.location || "",
    }
  });

  const createClassMutation = useMutation({
    mutationFn: async (data: InsertClass) => {
      await apiRequest("POST", "/api/schedule", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/schedule'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      toast({
        title: "Sucesso",
        description: "Aula adicionada com sucesso!",
      });
      form.reset();
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao adicionar aula",
        variant: "destructive",
      });
    },
  });

  const updateClassMutation = useMutation({
    mutationFn: async (data: InsertClass & { id: string }) => {
      await apiRequest("PUT", `/api/schedule/${data.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/schedule'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      toast({
        title: "Sucesso",
        description: "Aula atualizada com sucesso!",
      });
      form.reset();
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao atualizar aula",
        variant: "destructive",
      });
    },
  });

  const deleteClassMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/schedule/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/schedule'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      toast({
        title: "Sucesso",
        description: "Aula removida!",
      });
      form.reset();
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao remover aula",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertClass) => {
    if (classItem?.id) {
      updateClassMutation.mutate({ ...data, id: classItem.id });
    } else {
      createClassMutation.mutate(data);
    }
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  const handleDelete = async () => {
    if (!classItem?.id) return;
    
    const confirmed = await showConfirmDialog({
      title: "Confirmar Exclusão",
      message: `Tem certeza que deseja excluir esta aula? Esta ação não pode ser desfeita.`,
      confirmText: "Excluir",
      cancelText: "Cancelar",
      variant: "destructive"
    });
    
    if (confirmed) {
      deleteClassMutation.mutate(classItem.id);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto bg-white" data-testid="modal-class">
        <DialogHeader className="pb-6">
          <DialogTitle className="text-xl font-semibold text-gray-900">
            {classItem?.id ? "Editar Aula" : "Adicionar Nova Aula"}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {/* Seção: Informações Básicas */}
          <div className="space-y-4">
            <div className="border-b border-gray-200 pb-2">
              <h3 className="text-lg font-medium text-gray-900">Informações Básicas</h3>
              <p className="text-sm text-gray-600">Defina a disciplina e tipo de atividade</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="subjectId" className="text-sm font-medium text-gray-700">
                  Disciplina <span className="text-red-500">*</span>
                </Label>
                <Select value={form.watch("subjectId")} onValueChange={(value) => form.setValue("subjectId", value)} data-testid="select-class-subject">
                  <SelectTrigger className="h-11 focus:border-blue-500 focus:ring-blue-200 transition-colors">
                    <SelectValue placeholder="Selecione uma disciplina" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects?.map((subject) => (
                      <SelectItem key={subject.id} value={subject.id}>
                        {subject.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.formState.errors.subjectId && (
                  <p className="text-sm text-red-600 mt-1">
                    {form.formState.errors.subjectId.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="type" className="text-sm font-medium text-gray-700">
                  Tipo de Atividade
                </Label>
                <Select 
                  value={form.watch("type")}
                  onValueChange={(value) => form.setValue("type", value as any)}
                  data-testid="select-class-type"
                >
                  <SelectTrigger className="h-11 focus:border-blue-500 focus:ring-blue-200 transition-colors">
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    {classTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        <div className="flex items-center gap-2">
                          <span className="text-sm">
                            {type === "Aula Expositiva" && "📚"}
                            {type === "Laboratório" && "🔬"}
                            {type === "SBE" && "🎯"}
                            {type === "TBL" && "👥"}
                          </span>
                          {type}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Seção: Agendamento */}
          <div className="space-y-4">
            <div className="border-b border-gray-200 pb-2">
              <h3 className="text-lg font-medium text-gray-900">Agendamento</h3>
              <p className="text-sm text-gray-600">Configure dia da semana e horários</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="dayOfWeek" className="text-sm font-medium text-gray-700">
                  Dia da Semana
                </Label>
                <Select 
                  value={form.watch("dayOfWeek")}
                  onValueChange={(value) => form.setValue("dayOfWeek", value as any)}
                  data-testid="select-class-day"
                >
                  <SelectTrigger className="h-11 focus:border-blue-500 focus:ring-blue-200 transition-colors">
                    <SelectValue placeholder="Selecione o dia" />
                  </SelectTrigger>
                  <SelectContent>
                    {daysOfWeek.map((day) => (
                      <SelectItem key={day} value={day}>
                        {day}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="startTime" className="text-sm font-medium text-gray-700">
                  Horário de Início
                </Label>
                <Input
                  id="startTime"
                  type="time"
                  {...form.register("startTime")}
                  data-testid="input-class-start-time"
                  className="h-11 focus:border-blue-500 focus:ring-blue-200 transition-colors"
                />
                {form.formState.errors.startTime && (
                  <p className="text-sm text-red-600 mt-1">
                    {form.formState.errors.startTime.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="endTime" className="text-sm font-medium text-gray-700">
                  Horário de Término
                </Label>
                <Input
                  id="endTime"
                  type="time"
                  {...form.register("endTime")}
                  data-testid="input-class-end-time"
                  className="h-11 focus:border-blue-500 focus:ring-blue-200 transition-colors"
                />
                {form.formState.errors.endTime && (
                  <p className="text-sm text-red-600 mt-1">
                    {form.formState.errors.endTime.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Seção: Local */}
          <div className="space-y-4">
            <div className="border-b border-gray-200 pb-2">
              <h3 className="text-lg font-medium text-gray-900">Local</h3>
              <p className="text-sm text-gray-600">Informe onde a aula acontecerá</p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="location" className="text-sm font-medium text-gray-700">
                Local (Opcional)
              </Label>
              <Input
                id="location"
                placeholder="Ex: Sala 101, Lab 2, Auditório"
                {...form.register("location")}
                data-testid="input-class-location"
                className="h-11 focus:border-blue-500 focus:ring-blue-200 transition-colors"
              />
            </div>
          </div>

          {/* Botões de Ação */}
          <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-200">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClose}
              className="flex-1 h-11"
              data-testid="button-cancel"
            >
              Cancelar
            </Button>
            <Button 
              type="submit"
              disabled={createClassMutation.isPending || updateClassMutation.isPending}
              className="flex-1 h-11 bg-blue-600 hover:bg-blue-700"
              data-testid="button-save-class"
            >
              {createClassMutation.isPending || updateClassMutation.isPending ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  {classItem?.id ? "Salvando..." : "Criando..."}
                </div>
              ) : classItem?.id ? (
                "Salvar Alterações"
              ) : (
                "Criar Aula"
              )}
            </Button>
            {classItem?.id && (
              <Button 
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={deleteClassMutation.isPending}
                className="flex-1 h-11"
                data-testid="button-delete-class"
              >
                {deleteClassMutation.isPending ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Removendo...
                  </div>
                ) : (
                  "Remover"
                )}
              </Button>
            )}
          </div>
        </form>
      </DialogContent>
      {ConfirmDialogComponent && <ConfirmDialogComponent />}
    </Dialog>
  );
}
