import { useQuery } from "@tanstack/react-query";
import { useState, Suspense, lazy } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Users, Mail, Phone, Building, UserCheck, UserX } from "lucide-react";
import { LoadingSpinner, LoadingCard, LoadingSkeleton, EmptyState } from '@/components/ui/loading';
import { ErrorBoundary } from '@/components/error-boundary';

// Lazy loading do modal para melhor performance
const ProfessorModal = lazy(() => import("@/components/modals/professor-modal"));

interface Professor {
  id: string;
  name: string;
  email: string;
  phone?: string;
  department: string;
  specialization?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function Professores() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProfessor, setSelectedProfessor] = useState<Professor | null>(null);
  
  const { data: professors, isLoading } = useQuery<Professor[]>({
    queryKey: ["/api/professors"],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Header Skeleton */}
        <div className="flex justify-between items-center">
          <div>
            <LoadingSkeleton lines={1} className="w-64 h-8" />
            <LoadingSkeleton lines={1} className="w-96 h-5 mt-2" />
          </div>
          <LoadingSkeleton lines={1} className="w-40 h-10" />
        </div>

        {/* Stats Cards Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, index) => (
            <LoadingCard key={index} />
          ))}
        </div>

        {/* Professors Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <LoadingCard key={index} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  const handleAddProfessor = () => {
    setSelectedProfessor(null);
    setIsModalOpen(true);
  };

  const handleEditProfessor = (professor: Professor) => {
    setSelectedProfessor(professor);
    setIsModalOpen(true);
  };

  const activeProfessors = professors?.filter(p => p.active) || [];
  const inactiveProfessors = professors?.filter(p => !p.active) || [];

  return (
    <div className="space-y-6" data-testid="professores-container">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-primary">Professores</h1>
              <p className="text-secondary mt-2">Gerencie o corpo docente e suas informacoes</p>
            </div>
            <Button 
              onClick={handleAddProfessor}
              className="flex items-center gap-2 bg-aulas hover:bg-aulas-dark text-white transition-colors"
              data-testid="button-add-professor"
            >
              <Plus className="h-5 w-5" />
              Novo Professor
            </Button>
          </div>

          {/* Estatísticas Gerais */}
          {professors && professors.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="card-clean">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-secondary">Total de Professores</p>
                    <p className="text-2xl font-bold text-primary">{professors.length}</p>
                  </div>
                  <div className="p-3 bg-aulas-light rounded-lg">
                    <Users className="h-6 w-6 color-aulas" />
                  </div>
                </div>
              </div>
              
              <div className="card-clean">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-secondary">Professores Ativos</p>
                    <p className="text-2xl font-bold color-sucesso">{activeProfessors.length}</p>
                  </div>
                  <div className="p-3 bg-sucesso-light rounded-lg">
                    <UserCheck className="h-6 w-6 color-sucesso" />
                  </div>
                </div>
              </div>
              
              <div className="card-clean">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-secondary">Professores Inativos</p>
                    <p className="text-2xl font-bold color-tarefas">{inactiveProfessors.length}</p>
                  </div>
                  <div className="p-3 bg-tarefas-light rounded-lg">
                    <UserX className="h-6 w-6 color-tarefas" />
                  </div>
                </div>
              </div>
              
              <div className="card-clean">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-secondary">Departamentos</p>
                    <p className="text-2xl font-bold color-eventos">
                      {new Set(professors.map(p => p.department)).size}
                    </p>
                  </div>
                  <div className="p-3 bg-eventos-light rounded-lg">
                    <Building className="h-6 w-6 color-eventos" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Galeria de Professores */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {professors?.length === 0 ? (
              <div className="col-span-full">
                <div className="bg-white rounded-2xl shadow-sm text-center p-12 border border-gray-100">
                  <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full mx-auto mb-6 flex items-center justify-center">
                    <Users className="h-12 w-12 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-3">
                    Nenhum professor cadastrado
                  </h3>
                  <p className="text-gray-600 mb-8 max-w-md mx-auto">
                    Comece adicionando o primeiro professor ao sistema para gerenciar o corpo docente
                  </p>
                  <Button 
                    onClick={handleAddProfessor}
                    className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    Adicionar Primeiro Professor
                  </Button>
                </div>
              </div>
            ) : (
              professors?.map(professor => (
                <div 
                  key={professor.id} 
                  className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer group border border-gray-200/60 overflow-hidden hover:border-gray-300/80"
                  data-testid={`professor-card-${professor.id}`}
                >
                  {/* Header do Card com Avatar */}
                  <div className="bg-gradient-to-br from-slate-50 to-gray-100 p-6 relative border-b border-gray-200/50">
                    <div className="flex flex-col items-center text-center">
                      {/* Avatar com iniciais */}
                      <div className="w-16 h-16 bg-gradient-to-br from-slate-600 to-slate-700 rounded-full flex items-center justify-center mb-4 shadow-md group-hover:shadow-lg transition-all duration-300">
                        <span className="text-lg font-bold text-white">
                          {professor.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                        </span>
                      </div>
                      
                      <h3 className="text-lg font-semibold mb-1 text-slate-800 group-hover:text-slate-900 transition-colors">
                        {professor.name}
                      </h3>
                      
                      <p className="text-slate-600 text-sm mb-3 font-medium">{professor.department}</p>
                      
                      <Badge 
                        className={`px-3 py-1 rounded-full text-xs font-medium border ${
                          professor.active 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        {professor.active ? "Ativo" : "Inativo"}
                      </Badge>
                    </div>
                  </div>
                  
                  {/* Conteúdo do Card */}
                  <div className="p-6">
                    {/* Especialização */}
                    {professor.specialization && (
                      <div className="mb-4 p-3 bg-slate-50 rounded-lg border border-slate-200/50">
                        <p className="text-sm font-medium text-slate-700 mb-1">Especialização</p>
                        <p className="text-sm text-slate-600">{professor.specialization}</p>
                      </div>
                    )}
                    
                    {/* Informações de Contato */}
                    <div className="space-y-3 mb-6">
                      <div className="flex items-center gap-3 text-sm">
                        <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center border border-slate-200/50">
                          <Mail className="h-4 w-4 text-slate-600" />
                        </div>
                        <span className="text-slate-700 truncate flex-1">{professor.email}</span>
                      </div>
                      
                      {professor.phone && (
                        <div className="flex items-center gap-3 text-sm">
                          <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center border border-slate-200/50">
                            <Phone className="h-4 w-4 text-slate-600" />
                          </div>
                          <span className="text-slate-700">{professor.phone}</span>
                        </div>
                      )}
                      
                      <div className="flex items-center gap-3 text-sm">
                        <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center border border-slate-200/50">
                          <Building className="h-4 w-4 text-slate-600" />
                        </div>
                        <span className="text-slate-700">{professor.department}</span>
                      </div>
                    </div>
                    
                    {/* Footer com data e botão */}
                    <div className="flex justify-between items-center pt-4 border-t border-slate-200/50">
                      <p className="text-xs text-slate-500">
                        Desde {new Date(professor.createdAt).toLocaleDateString('pt-BR')}
                      </p>
                      <Button 
                        size="sm" 
                        onClick={() => handleEditProfessor(professor)}
                        className="h-8 px-4 bg-slate-700 hover:bg-slate-800 text-white rounded-lg font-medium transition-all duration-200 flex items-center gap-2 shadow-sm hover:shadow-md"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Editar
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
      
      {isModalOpen && (
        <ErrorBoundary>
          <Suspense fallback={<LoadingSpinner size="lg" />}>
            <ProfessorModal 
              isOpen={isModalOpen} 
              onClose={() => { setIsModalOpen(false); setSelectedProfessor(null); }} 
              professor={selectedProfessor}
            />
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
}