import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertSubjectSchema, type InsertSubject } from "@shared/schema";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ConfirmDialog, useConfirmDialog } from "@/components/ui/confirm-dialog";

interface SubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  subject?: InsertSubject & { id?: string } | null;
}

const subjectColors = [
  "#7BA7D9", // Azul suave
  "#9BB59B", // Verde sage
  "#D4A5A0", // Coral suave
  "#C4A574", // Âmbar neutro
  "#B8A7D9", // Lavanda suave
  "#D9A7C7", // Rosa suave
  "#7DBCC3", // Azul acinzentado
  "#A8C68F", // Verde oliva suave
];

export default function SubjectModal({ isOpen, onClose, subject }: SubjectModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { showConfirmDialog, ConfirmDialogComponent } = useConfirmDialog();

  const form = useForm<InsertSubject>({
    resolver: zodResolver(insertSubjectSchema),
    defaultValues: {
      name: "",
      code: "",
      color: "#2563EB",
      semester: 6,
    },
    values: subject ? {
      name: subject.name || "",
      code: subject.code || "",
      color: subject.color || "#2563EB",
      semester: subject.semester || 6,
    } : undefined,
  });

  const createSubjectMutation = useMutation({
    mutationFn: async (data: InsertSubject) => {
      await apiRequest("POST", "/api/subjects", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subjects'] });
      queryClient.invalidateQueries({ queryKey: ['/api/subjects/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      toast({
        title: "Sucesso",
        description: "Disciplina criada com sucesso!",
      });
      form.reset();
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao criar disciplina",
        variant: "destructive",
      });
    },
  });

  const updateSubjectMutation = useMutation({
    mutationFn: async (data: InsertSubject & { id: string }) => {
      await apiRequest("PUT", `/api/subjects/${data.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subjects'] });
      queryClient.invalidateQueries({ queryKey: ['/api/subjects/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      toast({
        title: "Sucesso",
        description: "Disciplina atualizada com sucesso!",
      });
      form.reset();
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao atualizar disciplina",
        variant: "destructive",
      });
    },
  });

  const deleteSubjectMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/subjects/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subjects'] });
      queryClient.invalidateQueries({ queryKey: ['/api/subjects/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      toast({
        title: "Sucesso",
        description: "Disciplina removida!",
      });
      form.reset();
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao remover disciplina",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertSubject) => {
    if (subject?.id) {
      updateSubjectMutation.mutate({ ...data, id: subject.id });
    } else {
      createSubjectMutation.mutate(data);
    }
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  const handleDelete = async () => {
    if (subject?.id) {
      const confirmed = await showConfirmDialog({
        title: "Confirmar exclusão",
        message: `Tem certeza que deseja excluir a disciplina "${subject.name}"? Esta ação não pode ser desfeita.`,
        variant: "destructive"
      });
      
      if (confirmed) {
        deleteSubjectMutation.mutate(subject.id);
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent 
        className="max-w-md w-full mx-4 bg-white" 
        data-testid="modal-subject"
        aria-labelledby="subject-modal-title"
        aria-describedby="subject-modal-description"
      >
        <DialogHeader>
          <DialogTitle id="subject-modal-title">
            {subject?.id ? "Editar Disciplina" : "Adicionar Nova Disciplina"}
          </DialogTitle>
          <p id="subject-modal-description" className="sr-only">
            {subject?.id 
              ? "Formulário para editar informações da disciplina" 
              : "Formulário para adicionar uma nova disciplina ao sistema"
            }
          </p>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" aria-label="Formulário de disciplina">
          <div>
            <Label htmlFor="name">Nome da Disciplina <span className="text-red-500" aria-label="obrigatório">*</span></Label>
            <Input
              id="name"
              placeholder="Ex: Anatomia, Fisiologia"
              {...form.register("name")}
              data-testid="input-subject-name"
              aria-required="true"
              aria-invalid={!!form.formState.errors.name}
              aria-describedby={form.formState.errors.name ? "name-error" : undefined}
            />
            {form.formState.errors.name && (
              <p id="name-error" className="text-sm text-destructive mt-1" role="alert">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>
          <div>
            <Label htmlFor="code">Código da Disciplina (Opcional)</Label>
            <Input
              id="code"
              placeholder="Ex: ANA001, FIS001"
              {...form.register("code")}
              data-testid="input-subject-code"
              aria-describedby="code-help"
            />
            <p id="code-help" className="sr-only">
              Código opcional para identificar a disciplina
            </p>
          </div>
          <div>
            <Label htmlFor="semester">Semestre <span className="text-red-500" aria-label="obrigatório">*</span></Label>
            <Input
              id="semester"
              type="number"
              min="1"
              max="12"
              {...form.register("semester", { valueAsNumber: true })}
              data-testid="input-subject-semester"
              aria-required="true"
              aria-invalid={!!form.formState.errors.semester}
              aria-describedby={form.formState.errors.semester ? "semester-error" : "semester-help"}
            />
            <p id="semester-help" className="sr-only">
              Número do semestre de 1 a 12
            </p>
            {form.formState.errors.semester && (
              <p id="semester-error" className="text-sm text-destructive mt-1" role="alert">
                {form.formState.errors.semester.message}
              </p>
            )}
          </div>
          <fieldset>
            <legend className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">
              Cor da Disciplina
            </legend>
            <div className="grid grid-cols-4 gap-2 mt-2" role="radiogroup" aria-label="Selecionar cor da disciplina">
              {subjectColors.map((color, index) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => form.setValue("color", color)}
                  className={`w-10 h-10 rounded-lg border-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                    form.watch("color") === color ? "border-gray-800" : "border-gray-300"
                  }`}
                  style={{ backgroundColor: color }}
                  data-testid={`color-${color}`}
                  role="radio"
                  aria-checked={form.watch("color") === color}
                  aria-label={`Cor ${index + 1}: ${color}`}
                />
              ))}
            </div>
          </fieldset>
          <div className="flex space-x-3 pt-4" role="group" aria-label="Ações do formulário">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClose}
              className="flex-1"
              data-testid="button-cancel"
              aria-label="Cancelar e fechar modal"
            >
              Cancelar
            </Button>
            <Button 
              type="submit"
              disabled={createSubjectMutation.isPending || updateSubjectMutation.isPending}
              className="flex-1"
              data-testid="button-save-subject"
              aria-label={subject?.id ? "Salvar alterações da disciplina" : "Salvar nova disciplina"}
              aria-describedby={(createSubjectMutation.isPending || updateSubjectMutation.isPending) ? "save-status" : undefined}
            >
              {subject?.id
                ? (updateSubjectMutation.isPending ? "Salvando..." : "Salvar Alterações")
                : (createSubjectMutation.isPending ? "Salvando..." : "Salvar Disciplina")}
              {(createSubjectMutation.isPending || updateSubjectMutation.isPending) && <span id="save-status" className="sr-only">Salvando disciplina, aguarde...</span>}
            </Button>
            {subject?.id && (
              <Button 
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={deleteSubjectMutation.isPending}
                className="flex-1"
                data-testid="button-delete-subject"
                aria-label="Remover disciplina permanentemente"
                aria-describedby={deleteSubjectMutation.isPending ? "delete-status" : "delete-warning"}
              >
                {deleteSubjectMutation.isPending ? "Removendo..." : "Remover"}
                {deleteSubjectMutation.isPending && <span id="delete-status" className="sr-only">Removendo disciplina, aguarde...</span>}
                {!deleteSubjectMutation.isPending && (
                  <span id="delete-warning" className="sr-only">
                    Atenção: esta ação não pode ser desfeita
                  </span>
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
