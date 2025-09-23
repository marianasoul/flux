import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { User, Mail, Phone, Building, GraduationCap, AlertTriangle } from "lucide-react";
import { ConfirmDialog, useConfirmDialog } from "@/components/ui/confirm-dialog";

// Schema de validação baseado no modelo MongoDB
const professorSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório").trim(),
  email: z.string().email("Email inválido").toLowerCase().trim(),
  phone: z.string().optional(),
  department: z.string().min(1, "Departamento é obrigatório").trim(),
  specialization: z.string().optional(),
  active: z.boolean().default(true),
});

type ProfessorFormData = z.infer<typeof professorSchema>;

interface Professor extends ProfessorFormData {
  id?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface ProfessorModalProps {
  isOpen: boolean;
  onClose: () => void;
  professor?: Professor | null;
}

export default function ProfessorModal({ isOpen, onClose, professor }: ProfessorModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { showConfirmDialog, ConfirmDialogComponent } = useConfirmDialog();

  const form = useForm<ProfessorFormData>({
    resolver: zodResolver(professorSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      department: "",
      specialization: "",
      active: true,
    },
    values: professor ? {
      name: professor.name || "",
      email: professor.email || "",
      phone: professor.phone || "",
      department: professor.department || "",
      specialization: professor.specialization || "",
      active: professor.active ?? true,
    } : undefined,
  });

  const createProfessorMutation = useMutation({
    mutationFn: async (data: ProfessorFormData) => {
      await apiRequest("POST", "/api/professors", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/professors"] });
      queryClient.invalidateQueries({ queryKey: ["/api/professors/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "Sucesso",
        description: "Professor criado com sucesso!",
      });
      form.reset();
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao criar professor",
        variant: "destructive",
      });
    },
  });

  const updateProfessorMutation = useMutation({
    mutationFn: async (data: ProfessorFormData & { id: string }) => {
      await apiRequest("PUT", `/api/professors/${data.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/professors"] });
      queryClient.invalidateQueries({ queryKey: ["/api/professors/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "Sucesso",
        description: "Professor atualizado com sucesso!",
      });
      form.reset();
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao atualizar professor",
        variant: "destructive",
      });
    },
  });

  const deleteProfessorMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/professors/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/professors"] });
      queryClient.invalidateQueries({ queryKey: ["/api/professors/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "Sucesso",
        description: "Professor removido!",
      });
      form.reset();
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao remover professor",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ProfessorFormData) => {
    if (professor?.id) {
      updateProfessorMutation.mutate({ ...data, id: professor.id });
    } else {
      createProfessorMutation.mutate(data);
    }
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  const handleDelete = async () => {
    if (!professor?.id) return;
    
    const confirmed = await showConfirmDialog({
      title: "Confirmar Exclusão",
      message: `Tem certeza que deseja excluir o professor "${professor.name}"? Esta ação não pode ser desfeita.`,
      confirmText: "Excluir",
      cancelText: "Cancelar",
      variant: "destructive"
    });
    
    if (confirmed) {
      deleteProfessorMutation.mutate(professor.id);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl w-full mx-4 max-h-[95vh] overflow-y-auto bg-white rounded-2xl shadow-2xl border-0" data-testid="modal-professor">
        <DialogHeader className="pb-6 border-b border-gray-100">
          <DialogTitle className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
            {professor?.id ? "Editar Professor" : "Novo Professor"}
          </DialogTitle>
          <p className="text-gray-600 mt-2">
            {professor?.id ? "Atualize as informações do professor" : "Adicione um novo professor ao sistema"}
          </p>
        </DialogHeader>
        
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 pt-6">
          {/* Seção: Informações Pessoais */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Informações Pessoais</h3>
            </div>

            <div className="space-y-4">
              <div className="space-y-3">
                <Label htmlFor="name" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  Nome Completo <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  placeholder="Ex: Dr. João Silva"
                  {...form.register("name")}
                  data-testid="input-professor-name"
                  className={`h-12 text-base border-2 rounded-xl transition-all duration-200 ${
                    form.formState.errors.name 
                      ? "border-red-300 focus:border-red-500 focus:ring-red-100 bg-red-50" 
                      : "border-gray-200 focus:border-blue-500 focus:ring-blue-100 hover:border-gray-300"
                  }`}
                />
                {form.formState.errors.name && (
                  <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                    <p className="text-sm text-red-700">{form.formState.errors.name.message}</p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label htmlFor="email" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    Email <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="professor@universidade.edu"
                      {...form.register("email")}
                      data-testid="input-professor-email"
                      className={`h-12 pl-11 text-base border-2 rounded-xl transition-all duration-200 ${
                        form.formState.errors.email 
                          ? "border-red-300 focus:border-red-500 focus:ring-red-100 bg-red-50" 
                          : "border-gray-200 focus:border-blue-500 focus:ring-blue-100 hover:border-gray-300"
                      }`}
                    />
                    {form.formState.errors.email && (
                      <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                        <p className="text-sm text-red-700">{form.formState.errors.email.message}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="phone" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                    Telefone
                  </Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="phone"
                      placeholder="(11) 99999-9999"
                      {...form.register("phone")}
                      data-testid="input-professor-phone"
                      className="h-12 pl-11 text-base border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-blue-100 hover:border-gray-300 transition-all duration-200"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Seção: Informações Acadêmicas */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Informações Acadêmicas</h3>
            </div>

            <div className="space-y-4">
              <div className="space-y-3">
                <Label htmlFor="department" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                  Departamento <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    id="department"
                    placeholder="Ex: Anatomia, Fisiologia, Patologia"
                    {...form.register("department")}
                    data-testid="input-professor-department"
                    className={`h-12 pl-11 text-base border-2 rounded-xl transition-all duration-200 ${
                      form.formState.errors.department 
                        ? "border-red-300 focus:border-red-500 focus:ring-red-100 bg-red-50" 
                        : "border-gray-200 focus:border-blue-500 focus:ring-blue-100 hover:border-gray-300"
                    }`}
                  />
                </div>
                {form.formState.errors.department && (
                  <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                    <p className="text-sm text-red-700">{form.formState.errors.department.message}</p>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <Label htmlFor="specialization" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                  Especialização
                </Label>
                <Textarea
                  id="specialization"
                  placeholder="Ex: Cardiologia, Neurologia, Oncologia"
                  {...form.register("specialization")}
                  data-testid="input-professor-specialization"
                  rows={4}
                  className="text-base border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-blue-100 hover:border-gray-300 transition-all duration-200 resize-none"
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border border-gray-200">
                <div className="space-y-1">
                  <Label htmlFor="active" className="text-sm font-semibold text-gray-800">
                    Status do Professor
                  </Label>
                  <p className="text-sm text-gray-600">
                    {form.watch("active") ? "Professor ativo no sistema" : "Professor inativo"}
                  </p>
                </div>
                <Switch
                  id="active"
                  checked={form.watch("active")}
                  onCheckedChange={(checked) => form.setValue("active", checked)}
                  data-testid="switch-professor-active"
                />
              </div>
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
              disabled={createProfessorMutation.isPending || updateProfessorMutation.isPending}
              className="flex-1 h-12 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
              data-testid="button-save-professor"
            >
              {createProfessorMutation.isPending || updateProfessorMutation.isPending ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>{professor?.id ? "Salvando..." : "Criando..."}</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  <span>{professor?.id ? "Salvar Alterações" : "Criar Professor"}</span>
                </div>
              )}
            </Button>
            {professor?.id && (
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={deleteProfessorMutation.isPending}
                className="flex-1 h-12 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
                data-testid="button-delete-professor"
              >
                {deleteProfessorMutation.isPending ? (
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