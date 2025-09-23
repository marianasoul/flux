import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckSquare, AlertTriangle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertTaskSchema, type InsertTask } from "@shared/schema";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { ConfirmDialog, useConfirmDialog } from "@/components/ui/confirm-dialog";

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  task?: TaskFormData & { id?: string } | null;
}

const taskFormSchema = z.object({
  title: z.string().min(1, "Título é obrigatório"),
  description: z.string().optional(),
  subjectId: z.string().optional(),
  status: z.enum(["Pendente", "Em Andamento", "Concluído"]).default("Pendente"),
  dueDate: z.string().optional(),
});

type TaskFormData = z.infer<typeof taskFormSchema>;

export default function TaskModal({ isOpen, onClose, task }: TaskModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { showConfirmDialog, ConfirmDialogComponent } = useConfirmDialog();

  const { data: subjects } = useQuery({
    queryKey: ['/api/subjects'],
  });

  const form = useForm<TaskFormData>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: "",
      description: "",
      status: "Pendente",
      dueDate: "",
      subjectId: "",
    },
    values: {
      title: (typeof task?.title === 'string' ? task.title : ""),
      description: task?.description || "",
      status: task?.status || "Pendente",
      dueDate: task?.dueDate ? (typeof task.dueDate === 'string' ? task.dueDate : "") : "",
      subjectId: task?.subjectId || "",
    }
  });

  const createTaskMutation = useMutation({
    mutationFn: async (data: InsertTask) => {
      await apiRequest("POST", "/api/tasks", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/tasks/urgent'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      toast({
        title: "Sucesso",
        description: "Tarefa criada com sucesso!",
      });
      form.reset();
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao criar tarefa",
        variant: "destructive",
      });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: async (data: TaskFormData & { id: string }) => {
      await apiRequest("PUT", `/api/tasks/${data.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/tasks/urgent'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      toast({
        title: "Sucesso",
        description: "Tarefa atualizada com sucesso!",
      });
      form.reset();
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao atualizar tarefa",
        variant: "destructive",
      });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/tasks/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/tasks/urgent'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      toast({
        title: "Sucesso",
        description: "Tarefa removida!",
      });
      form.reset();
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao remover tarefa",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: TaskFormData) => {
    const formattedData: InsertTask = {
      title: data.title,
      description: data.description || null,
      subjectId: data.subjectId || null,
      classId: null,
      status: data.status,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
    };
    if (task?.id) {
      updateTaskMutation.mutate({ ...formattedData, id: task.id });
    } else {
      createTaskMutation.mutate(formattedData);
    }
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  const handleDelete = async () => {
    if (!task?.id) return;
    
    const confirmed = await showConfirmDialog({
      title: "Confirmar Exclusão",
      message: `Tem certeza que deseja excluir a tarefa "${task.title}"? Esta ação não pode ser desfeita.`,
      confirmText: "Excluir",
      cancelText: "Cancelar",
      variant: "destructive"
    });
    
    if (confirmed) {
      deleteTaskMutation.mutate(task.id);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent 
        className="max-w-2xl w-full mx-4 max-h-[95vh] overflow-y-auto bg-white rounded-2xl shadow-2xl border-0" 
        data-testid="modal-task"
        aria-labelledby="task-modal-title"
        aria-describedby="task-modal-description"
      >
        <DialogHeader className="pb-6 border-b border-gray-100">
          <DialogTitle id="task-modal-title" className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center" aria-hidden="true">
              <CheckSquare className="w-5 h-5 text-white" />
            </div>
            {task?.id ? "Editar Tarefa" : "Nova Tarefa"}
          </DialogTitle>
          <p id="task-modal-description" className="text-gray-600 mt-2">
            {task?.id ? "Atualize as informações da sua tarefa" : "Crie uma nova tarefa para organizar seus estudos"}
          </p>
        </DialogHeader>
        
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-6" aria-label="Formulário de tarefa">
          <div className="space-y-6">
            {/* Título */}
            <div className="space-y-3">
              <Label htmlFor="title" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full" aria-hidden="true"></span>
                Título da Tarefa <span className="text-red-500" aria-label="obrigatório">*</span>
              </Label>
              <Input
                id="title"
                placeholder="Ex: Revisar Sistema Nervoso"
                {...form.register("title")}
                data-testid="input-task-title"
                aria-required="true"
                aria-invalid={!!form.formState.errors.title}
                aria-describedby={form.formState.errors.title ? "title-error" : undefined}
                className={`h-12 text-base border-2 rounded-xl transition-all duration-200 ${
                  form.formState.errors.title 
                    ? "border-red-300 focus:border-red-500 focus:ring-red-100 bg-red-50" 
                    : "border-gray-200 focus:border-blue-500 focus:ring-blue-100 hover:border-gray-300"
                }`}
              />
              {form.formState.errors.title && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                  <p className="text-sm text-red-700">{form.formState.errors.title.message}</p>
                </div>
              )}
            </div>

            {/* Descrição */}
            <div className="space-y-3">
              <Label htmlFor="description" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                Descrição
              </Label>
              <Textarea
                id="description"
                placeholder="Detalhes da tarefa, objetivos, recursos necessários..."
                {...form.register("description")}
                data-testid="input-task-description"
                rows={4}
                className="text-base border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-blue-100 hover:border-gray-300 transition-all duration-200 resize-none"
              />
            </div>

            {/* Grid de campos */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Disciplina */}
              <div className="space-y-3">
                <Label htmlFor="subjectId" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                  Disciplina
                </Label>
                <Select 
                  value={form.watch("subjectId")} 
                  onValueChange={(value) => form.setValue("subjectId", value)} 
                  data-testid="select-task-subject"
                >
                  <SelectTrigger className="h-12 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-blue-100 hover:border-gray-300 transition-all duration-200">
                    <SelectValue placeholder="Selecione uma disciplina" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-2 border-gray-200 shadow-xl">
                    {Array.isArray(subjects) && subjects.map((subject) => (
                      <SelectItem key={subject.id} value={subject.id} className="rounded-lg">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-4 h-4 rounded-full shadow-sm" 
                            style={{ backgroundColor: subject.color || '#6B7280' }}
                          ></div>
                          <span className="font-medium">{subject.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Prazo */}
              <div className="space-y-3">
                <Label htmlFor="dueDate" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  Prazo
                </Label>
                <Input
                  id="dueDate"
                  type="date"
                  {...form.register("dueDate")}
                  data-testid="input-task-due-date"
                  className="h-12 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-blue-100 hover:border-gray-300 transition-all duration-200"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
            </div>

            {/* Status */}
            <div className="space-y-3">
              <Label htmlFor="status" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                Status da Tarefa
              </Label>
              <Select 
                value={form.watch("status")}
                onValueChange={(value) => form.setValue("status", value as "Pendente" | "Em Andamento" | "Concluído")}
                data-testid="select-task-status"
              >
                <SelectTrigger className="h-12 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-blue-100 hover:border-gray-300 transition-all duration-200">
                  <SelectValue placeholder="Selecione o status" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-2 border-gray-200 shadow-xl">
                  <SelectItem value="Pendente" className="rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full bg-yellow-500 shadow-sm"></div>
                      <span className="font-medium">Pendente</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="Em Andamento" className="rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full bg-blue-500 shadow-sm"></div>
                      <span className="font-medium">Em Andamento</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="Concluído" className="rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full bg-green-500 shadow-sm"></div>
                      <span className="font-medium">Concluído</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Botões de ação */}
          <div className="flex flex-col sm:flex-row gap-4 pt-8 border-t border-gray-100">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClose}
              className="flex-1 h-12 border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 rounded-xl font-semibold transition-all duration-200"
              data-testid="button-cancel"
            >
              Cancelar
            </Button>
            <Button 
              type="submit"
              disabled={createTaskMutation.isPending || updateTaskMutation.isPending}
              className="flex-1 h-12 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
              data-testid="button-save-task"
            >
              {createTaskMutation.isPending || updateTaskMutation.isPending ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>{task?.id ? "Salvando..." : "Criando..."}</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <CheckSquare className="w-5 h-5" />
                  <span>{task?.id ? "Salvar Alterações" : "Criar Tarefa"}</span>
                </div>
              )}
            </Button>
            {task?.id && (
              <Button 
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={deleteTaskMutation.isPending}
                className="flex-1 h-12 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
                data-testid="button-delete-task"
              >
                {deleteTaskMutation.isPending ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Removendo...</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5" />
                    <span>Remover</span>
                  </div>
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
