import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LoadingSpinner, LoadingSkeleton } from "@/components/ui/loading";
import { User, Mail, Phone, GraduationCap, Building, Edit3, Save, X, Camera, LogIn, UserPlus } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { apiRequestJson } from "@/lib/queryClient";
import type { User as UserType } from "@/types/user";
import LoginModal from "@/components/modals/login-modal";
import RegisterModal from "@/components/modals/register-modal";

// Mock data - será substituído pela API real
const mockUser: UserType = {
  id: "1",
  name: "João Silva",
  email: "joao.silva@email.com",
  phone: "(11) 99999-9999",
  currentSemester: 6,
  course: "Medicina",
  university: "Universidade Federal de São Paulo",
  bio: "Estudante de medicina apaixonado por cardiologia e pesquisa científica.",
  createdAt: "2022-02-15T00:00:00Z",
  updatedAt: "2024-01-15T00:00:00Z"
};

export default function Perfil() {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<UserType>>({});
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const queryClient = useQueryClient();

  // Query para buscar dados do usuário
  const { data: user, isLoading, error } = useQuery({
    queryKey: ["user-profile"],
    queryFn: () => apiRequestJson("GET", "/api/user/profile"),
  });

  // Mutation para atualizar perfil
  const updateProfileMutation = useMutation({
    mutationFn: async (updatedData: Partial<UserType>) => {
      return apiRequestJson("PUT", "/api/user/profile", updatedData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-profile"] });
      setIsEditing(false);
      toast({
        title: "Perfil atualizado",
        description: "Suas informações foram salvas com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro ao atualizar",
        description: "Não foi possível salvar as alterações. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (user) {
      setFormData(user);
    }
  }, [user]);

  const handleInputChange = (field: keyof UserType, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    updateProfileMutation.mutate(formData);
  };

  const handleCancel = () => {
    setFormData(user || {});
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <LoadingSkeleton className="h-8 w-48" />
          <LoadingSkeleton className="h-10 w-24" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <LoadingSkeleton className="h-96 col-span-1" />
          <LoadingSkeleton className="h-96 col-span-2" />
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              <User className="h-6 w-6" />
              Acesso ao Perfil
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-gray-600">
              Para acessar seu perfil, você precisa estar logado.
            </p>
            <div className="flex flex-col gap-3">
              <Button 
                onClick={() => setIsLoginModalOpen(true)}
                className="flex items-center gap-2"
              >
                <LogIn className="h-4 w-4" />
                Fazer Login
              </Button>
              <Button 
                variant="outline"
                onClick={() => setIsRegisterModalOpen(true)}
                className="flex items-center gap-2"
              >
                <UserPlus className="h-4 w-4" />
                Criar Conta
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Modais de autenticação */}
        <LoginModal 
          isOpen={isLoginModalOpen} 
          onClose={() => setIsLoginModalOpen(false)}
          onRegister={() => {
            setIsLoginModalOpen(false);
            setIsRegisterModalOpen(true);
          }}
          onSuccess={() => {
            setIsLoginModalOpen(false);
            window.location.reload();
          }}
        />
        
        <RegisterModal 
          isOpen={isRegisterModalOpen} 
          onClose={() => setIsRegisterModalOpen(false)}
          onLogin={() => {
            setIsRegisterModalOpen(false);
            setIsLoginModalOpen(true);
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Meu Perfil</h1>
          <p className="text-gray-600">Gerencie suas informações pessoais e acadêmicas</p>
        </div>
        <div className="flex gap-2">
          {isEditing ? (
            <>
              <Button
                variant="outline"
                onClick={handleCancel}
                disabled={updateProfileMutation.isPending}
              >
                <X className="h-4 w-4 mr-2" />
                Cancelar
              </Button>
              <Button
                onClick={handleSave}
                disabled={updateProfileMutation.isPending}
              >
                {updateProfileMutation.isPending ? (
                  <LoadingSpinner size="sm" className="mr-2" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                Salvar
              </Button>
            </>
          ) : (
            <Button onClick={() => setIsEditing(true)}>
              <Edit3 className="h-4 w-4 mr-2" />
              Editar Perfil
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Card do Avatar e Informações Básicas */}
        <Card className="lg:col-span-1">
          <CardHeader className="text-center">
            <div className="flex flex-col items-center space-y-4">
              <div className="relative">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback className="text-2xl bg-gradient-to-br from-slate-600 to-slate-700 text-white">
                    {user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                {isEditing && (
                  <Button
                    size="icon"
                    variant="outline"
                    className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full"
                  >
                    <Camera className="h-4 w-4" />
                  </Button>
                )}
              </div>
              <div className="text-center">
                <h3 className="text-xl font-semibold text-gray-900">{user.name}</h3>
                <p className="text-gray-600">{user.course}</p>
                <Badge className="mt-2 bg-slate-100 text-slate-700 border-slate-200">
                  {user.currentSemester}º Semestre
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-center">
                <p className="text-sm text-gray-500">Membro desde</p>
                <p className="font-medium">
                  {new Date(user.createdAt).toLocaleDateString('pt-BR', {
                    month: 'long',
                    year: 'numeric'
                  })}
                </p>
              </div>
              {user.bio && (
                <div>
                  <Label className="text-sm font-medium text-gray-700">Biografia</Label>
                  {isEditing ? (
                    <Textarea
                      value={formData.bio || ''}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                      placeholder="Conte um pouco sobre você..."
                      className="mt-1"
                      rows={3}
                    />
                  ) : (
                    <p className="text-sm text-gray-600 mt-1">{user.bio}</p>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Card de Informações Detalhadas */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Informações Pessoais
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name" className="text-sm font-medium text-gray-700">
                    Nome Completo
                  </Label>
                  {isEditing ? (
                    <Input
                      id="name"
                      value={formData.name || ''}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className="mt-1"
                    />
                  ) : (
                    <div className="flex items-center gap-2 mt-1 p-2 bg-gray-50 rounded-md">
                      <User className="h-4 w-4 text-gray-500" />
                      <span>{user.name}</span>
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                    E-mail
                  </Label>
                  {isEditing ? (
                    <Input
                      id="email"
                      type="email"
                      value={formData.email || ''}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="mt-1"
                    />
                  ) : (
                    <div className="flex items-center gap-2 mt-1 p-2 bg-gray-50 rounded-md">
                      <Mail className="h-4 w-4 text-gray-500" />
                      <span>{user.email}</span>
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="phone" className="text-sm font-medium text-gray-700">
                    Telefone
                  </Label>
                  {isEditing ? (
                    <Input
                      id="phone"
                      value={formData.phone || ''}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      placeholder="(11) 99999-9999"
                      className="mt-1"
                    />
                  ) : (
                    <div className="flex items-center gap-2 mt-1 p-2 bg-gray-50 rounded-md">
                      <Phone className="h-4 w-4 text-gray-500" />
                      <span>{user.phone || 'Não informado'}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="course" className="text-sm font-medium text-gray-700">
                    Curso
                  </Label>
                  {isEditing ? (
                    <Input
                      id="course"
                      value={formData.course || ''}
                      onChange={(e) => handleInputChange('course', e.target.value)}
                      className="mt-1"
                    />
                  ) : (
                    <div className="flex items-center gap-2 mt-1 p-2 bg-gray-50 rounded-md">
                      <GraduationCap className="h-4 w-4 text-gray-500" />
                      <span>{user.course}</span>
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="university" className="text-sm font-medium text-gray-700">
                    Universidade
                  </Label>
                  {isEditing ? (
                    <Input
                      id="university"
                      value={formData.university || ''}
                      onChange={(e) => handleInputChange('university', e.target.value)}
                      className="mt-1"
                    />
                  ) : (
                    <div className="flex items-center gap-2 mt-1 p-2 bg-gray-50 rounded-md">
                      <Building className="h-4 w-4 text-gray-500" />
                      <span>{user.university}</span>
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="semester" className="text-sm font-medium text-gray-700">
                    Semestre Atual
                  </Label>
                  {isEditing ? (
                    <Input
                      id="semester"
                      type="number"
                      min="1"
                      max="12"
                      value={formData.currentSemester || ''}
                      onChange={(e) => handleInputChange('currentSemester', parseInt(e.target.value))}
                      className="mt-1"
                    />
                  ) : (
                    <div className="flex items-center gap-2 mt-1 p-2 bg-gray-50 rounded-md">
                      <GraduationCap className="h-4 w-4 text-gray-500" />
                      <span>{user.currentSemester}º Semestre</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}