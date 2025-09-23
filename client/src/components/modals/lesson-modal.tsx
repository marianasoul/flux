import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";

// Schema de validação baseado no modelo MongoDB
const lessonSchema = z.object({
  title: z.string().min(1, "Título é obrigatório").trim(),
  description: z.string().optional(),
  subject: z.string().min(1, "Disciplina é obrigatória"),
  professor: z.string().optional(),
  date: z.string().min(1, "Data é obrigatória"),
  startTime: z.string().min(1, "Horário de início é obrigatório"),
  endTime: z.string().min(1, "Horário de fim é obrigatório"),
  location: z.string().optional(),
  type: z.enum(["Teórica", "Prática", "Seminário", "Laboratório"]).default("Teórica"),
  attended: z.boolean().default(false),
});

type LessonFormData = z.infer<typeof lessonSchema>;

interface Lesson extends LessonFormData {
  id?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface LessonModalProps {
  isOpen: boolean;
  onClose: () => void;
  lesson?: Lesson | null;
}

export default function LessonModal({ isOpen, onClose, lesson }: LessonModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { showConfirmDialog, ConfirmDialogComponent } = useConfirmDialog();

  // Buscar disciplinas para o select
  const { data: subjects = [] } = useQuery({
    queryKey: ["/api/subjects"],
    queryFn: () => apiRequest("GET", "/api/subjects"),
  });

  // Buscar professores para o select
  const { data: professors = [] } = useQuery({
    queryKey: ["/api/professors"],
    queryFn: () => apiRequest("GET", "/api/professors"),
  });

  const form = useForm<LessonFormData>({
    resolver: zodResolver(lessonSchema),
    defaultValues: {
      title: "",
      description: "",
      subject: "",
      professor: "",
      date: "",
      startTime: "",
      endTime: "",
      location: "",
      type: "Teórica",
      attended: false,
    },
    values: lesson ? {
      title: lesson.title || "",
      description: lesson.description || "",
      subject: lesson.subject || "",
      professor: lesson.professor || "",
      date: lesson.date || "",
      startTime: lesson.startTime || "",
      endTime: lesson.endTime || "",
      location: lesson.location || "",
      type: lesson.type || "Teórica",
      attended: lesson.attended ?? false,
    } : undefined,
  });

  const createLessonMutation = useMutation({
    mutationFn: async (data: LessonFormData) => {
      await apiRequest("POST", "/api/lessons", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lessons"] });
      queryClient.invalidateQueries({ queryKey: ["/api/lessons/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      // Substituir as chamadas de toast existentes por:
      
      // Sucesso
      toast.success({
        title: "Sucesso",
        description: "Aula criada com sucesso!",
      })
      
      // Erro
      toast.error({
        title: "Erro",
        description: error.message || "Erro ao criar aula",
      })
      
      // Loading (para operações longas)
      const loadingToast = toast.loading({
        title: "Salvando...",
        description: "Aguarde enquanto salvamos a aula",
      })
      
      // Depois de completar, dismiss o loading e mostrar sucesso
      loadingToast.dismiss()
      toast.success({ title: "Aula salva!", description: "A aula foi salva com sucesso." })
      form.reset();
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao criar aula",
        variant: "destructive",
      });
    },
  });

  const updateLessonMutation = useMutation({
    mutationFn: async (data: LessonFormData & { id: string }) => {
      await apiRequest("PUT", `/api/lessons/${data.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lessons"] });
      queryClient.invalidateQueries({ queryKey: ["/api/lessons/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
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

  const deleteLessonMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/lessons/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lessons"] });
      queryClient.invalidateQueries({ queryKey: ["/api/lessons/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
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

  const onSubmit = (data: LessonFormData) => {
    if (lesson?.id) {
      updateLessonMutation.mutate({ ...data, id: lesson.id });
    } else {
      createLessonMutation.mutate(data);
    }
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  const handleDelete = async () => {
    if (!lesson?.id) return;
    
    const confirmed = await showConfirmDialog({
      title: "Confirmar Exclusão",
      message: `Tem certeza que deseja excluir a aula "${lesson.title}"? Esta ação não pode ser desfeita.`,
      confirmText: "Excluir",
      cancelText: "Cancelar",
      variant: "destructive"
    });
    
    if (confirmed) {
      deleteLessonMutation.mutate(lesson.id);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto bg-white" data-testid="modal-lesson">
        <DialogHeader className="pb-4">
          <DialogTitle className="text-xl font-semibold">
            {lesson?.id ? "Editar Aula" : "Adicionar Nova Aula"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Seção Principal */}
            <div className="lg:col-span-2 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-sm font-medium text-gray-700">
                  Título da Aula <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="title"
                  placeholder="Ex: Anatomia do Sistema Cardiovascular"
                  {...form.register("title")}
                  data-testid="input-lesson-title"
                  className={`transition-colors ${
                    form.formState.errors.title 
                      ? "border-red-500 focus:border-red-500 focus:ring-red-200" 
                      : "focus:border-blue-500 focus:ring-blue-200"
                  }`}
                />
                {form.formState.errors.title && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <span className="w-4 h-4">⚠️</span>
                    {form.formState.errors.title.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm font-medium text-gray-700">
                  Descrição
                </Label>
                <Textarea
                  id="description"
                  placeholder="Descrição da aula, tópicos abordados, objetivos de aprendizagem..."
                  {...form.register("description")}
                  data-testid="input-lesson-description"
                  rows={3}
                  className="focus:border-blue-500 focus:ring-blue-200 transition-colors resize-none"
                />
              </div>
            </div>

            {/* Seção de Disciplina e Professor */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="subject" className="text-sm font-medium text-gray-700">
                  Disciplina <span className="text-red-500">*</span>
                </Label>
                <Controller
                  name="subject"
                  control={form.control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger 
                        data-testid="select-lesson-subject"
                        className={`transition-colors ${
                          form.formState.errors.subject 
                            ? "border-red-500 focus:border-red-500 focus:ring-red-200" 
                            : "focus:border-blue-500 focus:ring-blue-200"
                        }`}
                      >
                        <SelectValue placeholder="Selecione uma disciplina" />
                      </SelectTrigger>
                      <SelectContent>
                        {subjects.map((subject: any) => (
                          <SelectItem key={subject.id} value={subject.id}>
                            <div className="flex items-center gap-2">
                              <div 
                                className="w-3 h-3 rounded-full" 
                                style={{ backgroundColor: subject.color || '#6B7280' }}
                              ></div>
                              {subject.name}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {form.formState.errors.subject && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <span className="w-4 h-4">⚠️</span>
                    {form.formState.errors.subject.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="professor" className="text-sm font-medium text-gray-700">
                  Professor
                </Label>
                <Controller
                  name="professor"
                  control={form.control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger 
                        data-testid="select-lesson-professor"
                        className="focus:border-blue-500 focus:ring-blue-200 transition-colors"
                      >
                        <SelectValue placeholder="Selecione um professor" />
                      </SelectTrigger>
                      <SelectContent>
                        {professors.map((professor: any) => (
                          <SelectItem key={professor.id} value={professor.id}>
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-xs font-medium">
                                {professor.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                              </div>
                              {professor.name}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="type" className="text-sm font-medium text-gray-700">
                  Tipo de Aula
                </Label>
                <Controller
                  name="type"
                  control={form.control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger 
                        data-testid="select-lesson-type"
                        className="focus:border-blue-500 focus:ring-blue-200 transition-colors"
                      >
                        <SelectValue placeholder="Selecione o tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Teórica">
                          <div className="flex items-center gap-2">
                            <span>📚</span> Teórica
                          </div>
                        </SelectItem>
                        <SelectItem value="Prática">
                          <div className="flex items-center gap-2">
                            <span>🔬</span> Prática
                          </div>
                        </SelectItem>
                        <SelectItem value="Seminário">
                          <div className="flex items-center gap-2">
                            <span>🎤</span> Seminário
                          </div>
                        </SelectItem>
                        <SelectItem value="Laboratório">
                          <div className="flex items-center gap-2">
                            <span>🧪</span> Laboratório
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </div>

            {/* Seção de Data e Horários */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="date" className="text-sm font-medium text-gray-700">
                  Data <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="date"
                  type="date"
                  {...form.register("date")}
                  data-testid="input-lesson-date"
                  className={`transition-colors ${
                    form.formState.errors.date 
                      ? "border-red-500 focus:border-red-500 focus:ring-red-200" 
                      : "focus:border-blue-500 focus:ring-blue-200"
                  }`}
                />
                {form.formState.errors.date && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <span className="w-4 h-4">⚠️</span>
                    {form.formState.errors.date.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="startTime" className="text-sm font-medium text-gray-700">
                    Início <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="startTime"
                    type="time"
                    {...form.register("startTime")}
                    data-testid="input-lesson-start-time"
                    className={`transition-colors ${
                      form.formState.errors.startTime 
                        ? "border-red-500 focus:border-red-500 focus:ring-red-200" 
                        : "focus:border-blue-500 focus:ring-blue-200"
                    }`}
                  />
                  {form.formState.errors.startTime && (
                    <p className="text-xs text-red-600">
                      {form.formState.errors.startTime.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="endTime" className="text-sm font-medium text-gray-700">
                    Fim <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="endTime"
                    type="time"
                    {...form.register("endTime")}
                    data-testid="input-lesson-end-time"
                    className={`transition-colors ${
                      form.formState.errors.endTime 
                        ? "border-red-500 focus:border-red-500 focus:ring-red-200" 
                        : "focus:border-blue-500 focus:ring-blue-200"
                    }`}
                  />
                  {form.formState.errors.endTime && (
                    <p className="text-xs text-red-600">
                      {form.formState.errors.endTime.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location" className="text-sm font-medium text-gray-700">
                  Local
                </Label>
                <Input
                  id="location"
                  placeholder="Ex: Anfiteatro 1, Laboratório de Anatomia"
                  {...form.register("location")}
                  data-testid="input-lesson-location"
                  className="focus:border-blue-500 focus:ring-blue-200 transition-colors"
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="space-y-1">
                  <Label htmlFor="attended" className="text-sm font-medium text-gray-700">
                    Status da Aula
                  </Label>
                  <p className="text-xs text-gray-500">
                    {form.watch("attended") ? "Aula assistida" : "Aula não assistida"}
                  </p>
                </div>
                <Switch
                  id="attended"
                  checked={form.watch("attended")}
                  onCheckedChange={(checked) => form.setValue("attended", checked)}
                  data-testid="switch-lesson-attended"
                />
              </div>
            </div>
          </div>
        <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t">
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
            disabled={createLessonMutation.isPending || updateLessonMutation.isPending}
            className="flex-1 h-11 bg-blue-600 hover:bg-blue-700"
            data-testid="button-save-lesson"
          >
            {createLessonMutation.isPending || updateLessonMutation.isPending ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                {lesson?.id ? "Salvando..." : "Criando..."}
              </div>
            ) : lesson?.id ? (
              "Salvar Alterações"
            ) : (
              "Criar Aula"
            )}
          </Button>
          {lesson?.id && (
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteLessonMutation.isPending}
              className="flex-1 h-11"
              data-testid="button-delete-lesson"
            >
              {deleteLessonMutation.isPending ? (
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