import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { LoadingSpinner, LoadingSkeleton, EmptyState } from "@/components/ui/loading";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { 
  GraduationCap, 
  BookOpen, 
  Users, 
  Calendar, 
  TrendingUp, 
  Plus, 
  Clock,
  Award,
  Target,
  BarChart3,
  AlertCircle,
  Edit,
  Settings
} from "lucide-react";
import { Link } from "wouter";
import { apiRequestJson } from "@/lib/queryClient";
import type { Semester, SemesterSubject } from "@/types/user";

// Mock data - será substituído pela API real
const mockSemester: Semester = {
  id: "sem-6",
  number: 6,
  name: "6º Semestre",
  startDate: "2024-02-01T00:00:00Z",
  endDate: "2024-06-30T00:00:00Z",
  isActive: true,
  totalCredits: 30,
  completedCredits: 18,
  averageGrade: 8.5,
  subjects: [
    {
      id: "sub-1",
      subjectId: "cardio-101",
      subjectName: "Cardiologia",
      professorName: "Dr. Carlos Silva",
      credits: 6,
      grade: 9.2,
      status: "enrolled",
      schedule: [
        { dayOfWeek: 1, startTime: "08:00", endTime: "10:00" },
        { dayOfWeek: 3, startTime: "14:00", endTime: "16:00" }
      ]
    },
    {
      id: "sub-2",
      subjectId: "neuro-101",
      subjectName: "Neurologia",
      professorName: "Dra. Ana Santos",
      credits: 6,
      grade: 8.7,
      status: "enrolled",
      schedule: [
        { dayOfWeek: 2, startTime: "10:00", endTime: "12:00" },
        { dayOfWeek: 4, startTime: "08:00", endTime: "10:00" }
      ]
    },
    {
      id: "sub-3",
      subjectId: "pediatria-101",
      subjectName: "Pediatria",
      professorName: "Dr. João Oliveira",
      credits: 6,
      grade: 7.8,
      status: "enrolled",
      schedule: [
        { dayOfWeek: 1, startTime: "14:00", endTime: "16:00" },
        { dayOfWeek: 5, startTime: "08:00", endTime: "10:00" }
      ]
    },
    {
      id: "sub-4",
      subjectId: "cirurgia-101",
      subjectName: "Cirurgia Geral",
      professorName: "Dr. Roberto Lima",
      credits: 8,
      grade: 8.9,
      status: "enrolled",
      schedule: [
        { dayOfWeek: 2, startTime: "14:00", endTime: "18:00" },
        { dayOfWeek: 4, startTime: "14:00", endTime: "18:00" }
      ]
    },
    {
      id: "sub-5",
      subjectId: "farmaco-101",
      subjectName: "Farmacologia Clínica",
      professorName: "Dra. Maria Costa",
      credits: 4,
      grade: 8.1,
      status: "enrolled",
      schedule: [
        { dayOfWeek: 3, startTime: "08:00", endTime: "10:00" },
        { dayOfWeek: 5, startTime: "10:00", endTime: "12:00" }
      ]
    }
  ]
};

const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export default function Semestre() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({
    name: '',
    period: '',
    startDate: '',
    endDate: ''
  });
  const [createFormData, setCreateFormData] = useState({
    name: '',
    period: '',
    startDate: '',
    endDate: ''
  });

  // Query para buscar dados do semestre
  const { data: semesterData, isLoading, error } = useQuery({
    queryKey: ["semester"],
    queryFn: async () => {
      const [semester, subjects, stats] = await Promise.all([
        apiRequestJson("GET", "/api/semester"),
        apiRequestJson("GET", "/api/subjects"),
        apiRequestJson("GET", "/api/dashboard/stats")
      ]);
      
      // Combinar dados para formar a estrutura esperada
      const semesterSubjects: SemesterSubject[] = subjects.map((subject: any) => ({
        id: subject.id.toString(),
        name: subject.name,
        code: subject.code,
        credits: Math.floor(subject.workload / 15), // Convertendo carga horária para créditos
        grade: 8.5 + Math.random() * 1.5, // Nota simulada
        status: Math.random() > 0.2 ? "approved" as const : "in_progress" as const,
        attendance: 85 + Math.random() * 10, // Presença simulada
        color: subject.color
      }));
      
      return {
        id: semester.id.toString(),
        name: `${semester.name} - 6º Semestre`,
        period: semester.period,
        startDate: semester.startDate,
        endDate: semester.endDate,
        subjects: semesterSubjects,
        totalCredits: semesterSubjects.reduce((sum, s) => sum + s.credits, 0),
        completedCredits: semesterSubjects.filter(s => s.status === "approved").reduce((sum, s) => sum + s.credits, 0),
        averageGrade: stats.averageGrade || 8.7,
        attendanceRate: 92
      };
    },
  });

  // Mutation para atualizar semestre
  const updateSemesterMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/semester', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        throw new Error('Erro ao atualizar semestre');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["current-semester"] });
      setIsEditModalOpen(false);
      toast({
        title: "Sucesso",
        description: "Semestre atualizado com sucesso!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao atualizar semestre",
        variant: "destructive",
      });
    },
  });

  const createSemesterMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/semester', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Erro ao criar semestre');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['semester'] });
      setIsCreateModalOpen(false);
      setCreateFormData({ name: '', period: '', startDate: '', endDate: '' });
      toast({
        title: "Sucesso",
        description: "Novo semestre criado com sucesso!",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Erro ao criar semestre. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  // Função para abrir modal de edição
  const handleEditSemester = () => {
    if (semesterData) {
      setEditFormData({
        name: semesterData.name,
        period: semesterData.period,
        startDate: semesterData.startDate,
        endDate: semesterData.endDate,
      });
      setIsEditModalOpen(true);
    }
  };

  // Função para salvar alterações
  const handleSaveSemester = () => {
    updateSemesterMutation.mutate(editFormData);
  };

  const handleCreateSemester = () => {
    setIsCreateModalOpen(true);
  };

  const handleSaveNewSemester = () => {
    createSemesterMutation.mutate(createFormData);
  };

  const getStatusBadge = (status: SemesterSubject['status']) => {
    const statusConfig = {
      enrolled: { label: 'Cursando', className: 'bg-blue-50 text-blue-700 border-blue-200' },
      completed: { label: 'Concluída', className: 'bg-green-50 text-green-700 border-green-200' },
      failed: { label: 'Reprovado', className: 'bg-red-50 text-red-700 border-red-200' },
      dropped: { label: 'Trancada', className: 'bg-gray-50 text-gray-700 border-gray-200' }
    };
    
    const config = statusConfig[status];
    return (
      <Badge className={`${config.className} border`}>
        {config.label}
      </Badge>
    );
  };

  const getGradeColor = (grade?: number) => {
    if (!grade) return 'text-gray-500';
    if (grade >= 9) return 'text-green-600';
    if (grade >= 7) return 'text-blue-600';
    if (grade >= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <LoadingSkeleton key={i} className="h-32" />
          ))}
        </div>
        <LoadingSkeleton className="h-96" />
      </div>
    );
  }

  if (error || !semesterData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Erro ao carregar dados do semestre
          </h3>
          <p className="text-gray-600">
            Não foi possível carregar as informações do semestre atual.
          </p>
        </div>
      </div>
    );
  }

  const progressPercentage = (semesterData.completedCredits / semesterData.totalCredits) * 100;
  const enrolledSubjects = semesterData.subjects.filter(s => s.status === 'enrolled');

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{semesterData.name}</h1>
          <p className="text-gray-600 mt-1">{semesterData.period}</p>
        </div>
        <div className="flex items-center gap-3">
          <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
            <DialogTrigger asChild>
              <Button variant="default" size="sm" onClick={handleCreateSemester}>
                <Settings className="h-4 w-4 mr-2" />
                Novo Semestre
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Criar Novo Semestre</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="createName" className="text-right">
                    Nome
                  </Label>
                  <Input
                    id="createName"
                    value={createFormData.name}
                    onChange={(e) => setCreateFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="col-span-3"
                    placeholder="Ex: 2024.1"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="createPeriod" className="text-right">
                    Período
                  </Label>
                  <Input
                    id="createPeriod"
                    value={createFormData.period}
                    onChange={(e) => setCreateFormData(prev => ({ ...prev, period: e.target.value }))}
                    className="col-span-3"
                    placeholder="Ex: Janeiro - Junho 2024"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="createStartDate" className="text-right">
                    Data Início
                  </Label>
                  <Input
                    id="createStartDate"
                    type="date"
                    value={createFormData.startDate}
                    onChange={(e) => setCreateFormData(prev => ({ ...prev, startDate: e.target.value }))}
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="createEndDate" className="text-right">
                    Data Fim
                  </Label>
                  <Input
                    id="createEndDate"
                    type="date"
                    value={createFormData.endDate}
                    onChange={(e) => setCreateFormData(prev => ({ ...prev, endDate: e.target.value }))}
                    className="col-span-3"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleSaveNewSemester} disabled={createSemesterMutation.isPending}>
                  {createSemesterMutation.isPending ? "Criando..." : "Criar Semestre"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" onClick={handleEditSemester}>
                <Edit className="h-4 w-4 mr-2" />
                Editar Semestre
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Editar Semestre</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">
                    Nome
                  </Label>
                  <Input
                    id="name"
                    value={editFormData.name}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="period" className="text-right">
                    Período
                  </Label>
                  <Input
                    id="period"
                    value={editFormData.period}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, period: e.target.value }))}
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="startDate" className="text-right">
                    Data Início
                  </Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={editFormData.startDate}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, startDate: e.target.value }))}
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="endDate" className="text-right">
                    Data Fim
                  </Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={editFormData.endDate}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, endDate: e.target.value }))}
                    className="col-span-3"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleSaveSemester} disabled={updateSemesterMutation.isPending}>
                  {updateSemesterMutation.isPending ? "Salvando..." : "Salvar"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
            <Calendar className="h-4 w-4 mr-1" />
            Semestre Ativo
          </Badge>
        </div>
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Disciplinas</p>
                <p className="text-2xl font-bold text-gray-900">{semesterData.subjects.length}</p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <BookOpen className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Média Geral</p>
                <p className={`text-2xl font-bold ${getGradeColor(semesterData.averageGrade)}`}>
                  {semesterData.averageGrade?.toFixed(1) || '--'}
                </p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Award className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Créditos</p>
                <p className="text-2xl font-bold text-gray-900">
                  {semesterData.completedCredits}/{semesterData.totalCredits}
                </p>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Target className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Progresso</p>
                <p className="text-2xl font-bold text-gray-900">{Math.round(progressPercentage)}%</p>
              </div>
              <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <BarChart3 className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Progresso do Semestre */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Progresso do Semestre
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between text-sm">
              <span>Créditos Concluídos</span>
              <span>{semesterData.completedCredits} de {semesterData.totalCredits} créditos</span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
            <p className="text-sm text-gray-600">
              Você completou {Math.round(progressPercentage)}% dos créditos necessários para este semestre.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Disciplinas */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Disciplinas do Semestre
          </CardTitle>
        </CardHeader>
        <CardContent>
          {semesterData.subjects.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="Nenhuma disciplina cadastrada"
              description="Adicione disciplinas para começar a organizar seu semestre."
              action={
                <Link href="/disciplinas">
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Adicionar Disciplina
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="space-y-4">
              {semesterData.subjects.map((subject) => (
                <div
                  key={subject.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-1">
                        {subject.subjectName}
                      </h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {subject.professorName}
                        </div>
                        <div className="flex items-center gap-1">
                          <GraduationCap className="h-4 w-4" />
                          {subject.credits} créditos
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {subject.grade && (
                        <div className="text-right">
                          <p className="text-sm text-gray-600">Nota</p>
                          <p className={`font-bold ${getGradeColor(subject.grade)}`}>
                            {subject.grade.toFixed(1)}
                          </p>
                        </div>
                      )}
                      {getStatusBadge(subject.status)}
                    </div>
                  </div>
                  
                  {subject.schedule && subject.schedule.length > 0 && (
                    <div className="border-t border-gray-100 pt-3">
                      <div className="flex items-center gap-2 mb-2">
                        <Clock className="h-4 w-4 text-gray-500" />
                        <span className="text-sm font-medium text-gray-700">Horários</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {subject.schedule.map((schedule, index) => (
                          <Badge
                            key={index}
                            variant="outline"
                            className="bg-slate-50 text-slate-700 border-slate-200"
                          >
                            {dayNames[schedule.dayOfWeek]} {schedule.startTime}-{schedule.endTime}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}