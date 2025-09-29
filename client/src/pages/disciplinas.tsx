import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, Suspense, lazy } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Plus, BookOpen, Calendar, CheckSquare, TrendingUp, Users, Clock, FileText } from "lucide-react";
import type { SubjectWithStats } from "@shared/schema";
import { LoadingSpinner, LoadingCard, LoadingSkeleton, EmptyState } from '@/components/ui/loading';
import { ErrorBoundary } from '@/components/error-boundary';

// Lazy loading do modal para melhor performance
const SubjectModal = lazy(() => import("@/components/modals/subject-modal"));

export default function Disciplinas() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<SubjectWithStats | null>(null);
  const [, setLocation] = useLocation();
  
  const { data: subjects, isLoading } = useQuery<SubjectWithStats[]>({
    queryKey: ['/api/subjects/stats'],
  });

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'bg-sucesso';
    if (progress >= 60) return 'bg-tarefas';
    return 'bg-eventos';
  };

  const getAverageColor = (average: number | null) => {
    if (!average) return 'text-secondary';
    if (average >= 8) return 'color-sucesso';
    if (average >= 7) return 'color-tarefas';
    return 'color-eventos';
  };

  const getSubjectTypeColor = (index: number) => {
    const colors = ['bg-aulas', 'bg-tarefas', 'bg-sucesso', 'bg-eventos'];
    return colors[index % colors.length];
  };

  if (isLoading) {
    return (
      <div className="space-y-4 sm:space-y-6" data-testid="disciplinas-container">
        {/* Header Skeleton */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-6 sm:mb-8">
          <div className="space-y-2">
            <LoadingSkeleton lines={1} className="w-64 h-8" />
            <LoadingSkeleton lines={1} className="w-96 h-5" />
          </div>
          <LoadingSkeleton lines={1} className="w-40 h-12" />
        </div>

        {/* Stats Cards Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {Array.from({ length: 4 }).map((_, index) => (
            <LoadingCard key={index} />
          ))}
        </div>

        {/* Subjects Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <LoadingCard key={index} className="h-64" />
          ))}
        </div>
      </div>
    );
  }

  // Função para abrir modal de criação
  const handleAddSubject = () => {
    setSelectedSubject(null);
    setIsModalOpen(true);
  };

  // Função para abrir modal de edição
  const handleEditSubject = (subject: SubjectWithStats) => {
    setSelectedSubject(subject);
    setIsModalOpen(true);
  };

  // Função para navegar para o planejamento de estudos
  const handleCreateStudyPlan = (subject: SubjectWithStats) => {
    // Com wouter, vamos usar localStorage para passar os dados
    localStorage.setItem('selectedSubject', JSON.stringify(subject));
    setLocation('/planejamento');
  };

  // Função para abrir modal de remoção
  const handleRemoveSubject = (subject: SubjectWithStats) => {
    setSelectedSubject(subject);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-4 sm:space-y-6" data-testid="disciplinas-container">
          {/* Cabeçalho da página */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-6 sm:mb-8">
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-semibold">Minhas Disciplinas</h1>
              <p className="text-secondary text-sm sm:text-base">Gerencie suas matérias e acompanhe o progresso acadêmico</p>
            </div>
            <Button 
              onClick={handleAddSubject}
              className="flex items-center justify-center gap-2 bg-aulas hover:bg-aulas-dark text-white px-4 sm:px-6 py-3 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md w-full sm:w-auto"
              data-testid="button-add-subject"
            >
              <Plus className="h-5 w-5" />
              Nova Disciplina
            </Button>
          </div>
          {/* Estatísticas de Overview */}
          {subjects && subjects.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
              <div className="card-clean p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm text-secondary mb-1">Total de Disciplinas</p>
                    <p className="text-xl sm:text-2xl font-semibold">{subjects.length}</p>
                  </div>
                  <div className="bg-aulas-light p-2 sm:p-3 rounded-lg">
                    <BookOpen className="h-5 w-5 sm:h-6 sm:w-6 color-aulas" />
                  </div>
                </div>
              </div>
              
              <div className="card-clean p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-secondary mb-1">Tarefas Pendentes</p>
                    <p className="text-2xl font-semibold">
                      {subjects.reduce((acc, s) => acc + (s.totalTasks - s.completedTasks), 0)}
                    </p>
                  </div>
                  <div className="bg-tarefas-light p-3 rounded-lg">
                    <CheckSquare className="h-6 w-6 color-tarefas" />
                  </div>
                </div>
              </div>
              
              <div className="card-clean p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-secondary mb-1">Média Geral</p>
                    <p className="text-2xl font-semibold">
                      {subjects.filter(s => s.averageGrade).length > 0 
                        ? (subjects.reduce((acc, s) => acc + (s.averageGrade || 0), 0) / subjects.filter(s => s.averageGrade).length).toFixed(1)
                        : 'N/A'
                      }
                    </p>
                  </div>
                  <div className="bg-sucesso-light p-3 rounded-lg">
                    <TrendingUp className="h-6 w-6 color-sucesso" />
                  </div>
                </div>
              </div>
              
              <div className="card-clean p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-secondary mb-1">Aulas por Semana</p>
                    <p className="text-2xl font-semibold">
                      {subjects.reduce((acc, s) => acc + s.weeklyClasses, 0)}
                    </p>
                  </div>
                  <div className="bg-eventos-light p-3 rounded-lg">
                    <Calendar className="h-6 w-6 color-eventos" />
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Grid de Disciplinas */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {subjects?.length === 0 ? (
              <div className="col-span-full">
                <div className="card-clean p-12 text-center">
                  <div className="bg-aulas-light p-6 rounded-full w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                    <BookOpen className="h-12 w-12 color-aulas" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">
                    Nenhuma disciplina cadastrada
                  </h3>
                  <p className="text-secondary mb-8 max-w-md mx-auto">
                    Comece adicionando suas primeiras disciplinas do semestre para organizar seus estudos
                  </p>
                  <Button 
                    onClick={handleAddSubject}
                    className="bg-aulas hover:bg-aulas-dark text-white px-6 py-3 rounded-lg transition-all duration-200"
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    Adicionar Primeira Disciplina
                  </Button>
                </div>
              </div>
            ) : (
              subjects?.map((subject, index) => {
                const progressPercentage = subject.totalTasks > 0 
                  ? Math.round((subject.completedTasks / subject.totalTasks) * 100) 
                  : 0;
                return (
                  <div 
                    key={subject.id} 
                    className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer group border border-gray-100 overflow-hidden"
                    data-testid={`subject-card-${subject.id}`}
                  >
                    {/* Header do Card com gradiente */}
                    <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                            <BookOpen className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold group-hover:scale-105 transition-transform">
                              {subject.name}
                            </h3>
                            {subject.code && (
                              <p className="text-white/80 text-sm mt-1">{subject.code}</p>
                            )}
                          </div>
                        </div>
                        <Badge 
                          variant="secondary" 
                          className="bg-white/20 text-white border-white/30 backdrop-blur-sm"
                        >
                          {subject.semester}º Sem
                        </Badge>
                      </div>
                      
                      {/* Botões de ação modernos */}
                      <div className="flex gap-3">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => handleEditSubject(subject)}
                          className="h-7 px-3 bg-white/20 border-white/40 text-white hover:bg-white/30 hover:text-white backdrop-blur-sm rounded-lg font-medium transition-all duration-200 flex items-center gap-1.5"
                        >
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          <span className="text-xs">Editar</span>
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => handleRemoveSubject(subject)}
                          className="h-7 px-3 bg-red-500/20 border-red-400/40 text-red-100 hover:bg-red-500/30 hover:text-white backdrop-blur-sm rounded-lg font-medium transition-all duration-200 flex items-center gap-1.5"
                        >
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                          <span className="text-xs">Remover</span>
                        </Button>
                      </div>
                    </div>
                    {/* Conteúdo do Card */}
                    <div className="p-6 bg-gray-50/50">
                      {/* Progresso de Tarefas */}
                      <div className="mb-6">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <CheckSquare className="w-4 h-4 text-blue-500" />
                            Progresso de Tarefas
                          </span>
                          <span className="text-lg font-bold text-blue-600 bg-blue-100 px-3 py-1 rounded-full">
                            {progressPercentage}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-500 shadow-sm" 
                            style={{ width: `${progressPercentage}%` }}
                          />
                        </div>
                        <p className="text-sm text-gray-600 mt-2 font-medium">
                          {subject.completedTasks} de {subject.totalTasks} tarefas concluídas
                        </p>
                      </div>

                      {/* Estatísticas */}
                      <div className="grid grid-cols-3 gap-4 mb-4">
                        <div className="text-center p-3 bg-white rounded-xl shadow-sm border border-gray-100">
                          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                            <Calendar className="w-4 h-4 text-green-600" />
                          </div>
                          <p className="text-xl font-bold text-gray-800">
                            {subject.weeklyClasses || 0}
                          </p>
                          <p className="text-xs text-gray-500 font-medium">Aulas/Semana</p>
                        </div>
                        <div className="text-center p-3 bg-white rounded-xl shadow-sm border border-gray-100">
                          <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                            <TrendingUp className="w-4 h-4 text-yellow-600" />
                          </div>
                          <p className="text-xl font-bold text-gray-800">
                            {subject.averageGrade?.toFixed(1) || 'N/A'}
                          </p>
                          <p className="text-xs text-gray-500 font-medium">Média Geral</p>
                        </div>
                        <div className="text-center p-3 bg-white rounded-xl shadow-sm border border-gray-100">
                          <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                            <Clock className="w-4 h-4 text-red-600" />
                          </div>
                          <p className="text-xl font-bold text-gray-800">
                            {subject.totalTasks - subject.completedTasks}
                          </p>
                          <p className="text-xs text-gray-500 font-medium">Pendentes</p>
                        </div>
                      </div>

                      {/* Botão Plano de Estudos */}
                      <div className="pt-4 border-t border-gray-200">
                        <Button 
                          onClick={() => handleCreateStudyPlan(subject)}
                          className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold py-3 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                        >
                          <FileText className="w-5 h-5" />
                          Criar Plano de Estudos
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
      
      {isModalOpen && (
        <ErrorBoundary>
          <Suspense fallback={<LoadingSpinner size="lg" />}>
            <SubjectModal 
              isOpen={isModalOpen} 
              onClose={() => { setIsModalOpen(false); setSelectedSubject(null); }} 
              subject={selectedSubject}
            />
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
}