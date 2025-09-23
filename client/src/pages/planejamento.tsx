import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp, BookOpen, CheckCircle, FileText, StickyNote, Clock } from "lucide-react";
import type { ClassWithSubject, StudyPlan, SubjectWithStats } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { LoadingSpinner, LoadingCard, LoadingSkeleton, EmptyState } from '@/components/ui/loading';

const DAYS_OF_WEEK = ["Segunda", "Terca", "Quarta", "Quinta", "Sexta", "Sabado", "Domingo"];

export default function Planejamento() {
  const [expandedClass, setExpandedClass] = useState<string | null>(null);
  const [editingPlan, setEditingPlan] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<SubjectWithStats | null>(null);
  const [planData, setPlanData] = useState({
    preStudy: "",
    postStudy: "",
    resources: "",
    notes: ""
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Capturar disciplina selecionada do localStorage
  useEffect(() => {
    const storedSubject = localStorage.getItem('selectedSubject');
    if (storedSubject) {
      try {
        const subject = JSON.parse(storedSubject);
        setSelectedSubject(subject);
        // Limpar após usar
        localStorage.removeItem('selectedSubject');
      } catch (error) {
        console.error('Erro ao parsear disciplina selecionada:', error);
      }
    }
  }, []);
  
  const { data: classes, isLoading } = useQuery<ClassWithSubject[]>({
    queryKey: ['/api/classes'],
  });

  const { data: studyPlans } = useQuery<StudyPlan[]>({
    queryKey: ['/api/study-plans'],
  });

  const updateStudyPlanMutation = useMutation({
    mutationFn: async (data: { classId: string; plan: Partial<StudyPlan> }) => {
      await apiRequest("POST", `/api/study-plans/${data.classId}`, data.plan);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/study-plans'] });
      setEditingPlan(null);
      toast({
        title: "Sucesso",
            description: "Planejamento de estudo atualizado!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
            description: error.message || "Erro ao salvar planejamento",
        variant: "destructive",
      });
    },
  });

  const getClassesForDay = (dayName: string) => {
    let filteredClasses = classes?.filter(c => c.dayOfWeek === dayName) || [];
    
    // Se uma disciplina específica foi selecionada, filtrar apenas suas aulas
    if (selectedSubject) {
      filteredClasses = filteredClasses.filter(c => c.subject.id === selectedSubject.id);
    }
    
    return filteredClasses.sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  const getStudyPlanForClass = (classId: string) => {
    return studyPlans?.find(p => p.classId === classId) || {
      preStudy: "",
      postStudy: "",
      resources: "",
      notes: ""
    };
  };

  const handleEditPlan = (classId: string) => {
    const existingPlan = getStudyPlanForClass(classId);
    setPlanData({
      preStudy: existingPlan.preStudy || "",
      postStudy: existingPlan.postStudy || "",
      resources: existingPlan.resources || "",
      notes: existingPlan.notes || ""
    });
    setEditingPlan(classId);
  };

  const handleSavePlan = (classId: string) => {
    updateStudyPlanMutation.mutate({
      classId,
      plan: planData
    });
  };

  const handleCancelEdit = () => {
    setEditingPlan(null);
    setPlanData({ preStudy: "", postStudy: "", resources: "", notes: "" });
  };

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="planejamento-container">
        {/* Header Skeleton */}
        <div className="mb-8">
          <div className="bg-white rounded-2xl shadow-sm p-8 border border-gray-100">
            <div className="flex items-center gap-4 mb-4">
              <LoadingSkeleton lines={1} className="w-16 h-16 rounded-2xl" />
              <div className="flex-1">
                <LoadingSkeleton lines={1} className="w-80 h-10" />
                <LoadingSkeleton lines={1} className="w-96 h-6 mt-2" />
              </div>
            </div>
          </div>
        </div>

        {/* Days Grid Skeleton */}
        <div className="space-y-6">
          {Array.from({ length: 7 }).map((_, index) => (
            <LoadingCard key={index} className="h-64" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="planejamento-container">
          <div className="mb-8">
            <div className="bg-white rounded-2xl shadow-sm p-8 border border-gray-100">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                  <BookOpen className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Plano de Estudos
                  </h1>
                  <p className="text-gray-600 mt-2 text-lg">
                    {selectedSubject 
                      ? `Planejamento para ${selectedSubject.name} (${selectedSubject.code})`
                      : "Organize seus estudos pré e pós-aula para maximizar seu aprendizado"
                    }
                  </p>
                  {selectedSubject && (
                    <div className="mt-3 flex items-center gap-2">
                      <div className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                        Disciplina Selecionada
                      </div>
                      <button 
                        onClick={() => setSelectedSubject(null)}
                        className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-full text-sm transition-colors"
                      >
                        Ver Todas
                      </button>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Estatísticas rápidas */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-4 rounded-xl text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100 text-sm">Total de Aulas</p>
                      <p className="text-2xl font-bold">{classes?.length || 0}</p>
                    </div>
                    <Clock className="w-8 h-8 text-blue-200" />
                  </div>
                </div>
                <div className="bg-gradient-to-r from-green-500 to-green-600 p-4 rounded-xl text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-100 text-sm">Planos Criados</p>
                      <p className="text-2xl font-bold">{studyPlans?.length || 0}</p>
                    </div>
                    <CheckCircle className="w-8 h-8 text-green-200" />
                  </div>
                </div>
                <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-4 rounded-xl text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-100 text-sm">Progresso</p>
                      <p className="text-2xl font-bold">
                        {classes?.length ? Math.round(((studyPlans?.length || 0) / classes.length) * 100) : 0}%
                      </p>
                    </div>
                    <FileText className="w-8 h-8 text-purple-200" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {/* Verificar se há aulas para a disciplina selecionada */}
            {selectedSubject && !classes?.some(c => c.subject.id === selectedSubject.id) && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">
                  Nenhuma aula encontrada
                </h3>
                <p className="text-gray-500 mb-4">
                  Não há aulas cadastradas para a disciplina <strong>{selectedSubject.name}</strong>.
                </p>
                <button 
                  onClick={() => setSelectedSubject(null)}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                >
                  Ver Todas as Disciplinas
                </button>
              </div>
            )}
            
            {DAYS_OF_WEEK.map(day => {
              const dayClasses = getClassesForDay(day);
              
              if (dayClasses.length === 0) return null;
              
              return (
                <div key={day} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-6 border-b border-gray-200">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                        <Clock className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h2 className="text-2xl font-bold text-gray-800">{day}</h2>
                        <p className="text-gray-600 text-sm">Planeje seus estudos para este dia</p>
                      </div>
                      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-sm">
                        {dayClasses.length} {dayClasses.length === 1 ? 'aula' : 'aulas'}
                      </div>
                    </div>
                  </div>
                  <div className="px-6 pb-6 space-y-3">
                    {dayClasses.map(classItem => {
                      const studyPlan = getStudyPlanForClass(classItem.id);
                      const isExpanded = expandedClass === classItem.id;
                      const isEditing = editingPlan === classItem.id;
                      
                      return (
                        <Collapsible
                          key={classItem.id}
                          open={isExpanded}
                          onOpenChange={(open) => setExpandedClass(open ? classItem.id : null)}
                        >
                          <div className="bg-gray-50 rounded-xl border border-gray-200 hover:shadow-md transition-all duration-300 overflow-hidden">
                            <CollapsibleTrigger asChild>
                              <div className="cursor-pointer hover:bg-gray-100 transition-colors p-5">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-4">
                                    <div 
                                      className="w-6 h-6 rounded-lg shadow-sm"
                                      style={{ backgroundColor: classItem.subject.color }}
                                    />
                                    <div>
                                      <h3 className="font-bold text-gray-800 text-lg">
                                        {classItem.subject.name}
                                      </h3>
                                      <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                                        <span className="font-medium">{classItem.startTime} - {classItem.endTime}</span>
                                        <div className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                                          {classItem.type}
                                        </div>
                                        {classItem.location && (
                                          <span className="flex items-center gap-1">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                            {classItem.location}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    {(studyPlan.preStudy || studyPlan.postStudy || studyPlan.resources || studyPlan.notes) && (
                                      <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                                        <CheckCircle className="h-5 w-5 text-green-600" />
                                      </div>
                                    )}
                                    <div className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center">
                                      {isExpanded ? 
                                        <ChevronUp className="h-5 w-5 text-gray-600" /> :
                                        <ChevronDown className="h-5 w-5 text-gray-600" />
                                      }
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </CollapsibleTrigger>
                            
                            <CollapsibleContent className="border-t border-gray-200">
                              <div className="p-6 bg-white space-y-6">
                                {!isEditing ? (
                                  <>
                                    {/* Pre-Study Section */}
                                    <div className="space-y-3">
                                      <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                          <BookOpen className="h-5 w-5 text-blue-600" />
                                        </div>
                                        <h4 className="font-bold text-gray-800">O que estudar ANTES da aula</h4>
                                      </div>
                                      <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                                        <p className="text-gray-700 text-sm whitespace-pre-wrap">
                                          {studyPlan.preStudy || "Nenhum planejamento pré-aula definido."}
                                        </p>
                                      </div>
                                    </div>

                                    {/* Post-Study Section */}
                                    <div className="space-y-3">
                                      <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                                          <CheckCircle className="h-5 w-5 text-green-600" />
                                        </div>
                                        <h4 className="font-bold text-gray-800">O que revisar DEPOIS da aula</h4>
                                      </div>
                                      <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                                        <p className="text-gray-700 text-sm whitespace-pre-wrap">
                                          {studyPlan.postStudy || "Nenhum planejamento pós-aula definido."}
                                        </p>
                                      </div>
                                    </div>

                                    {/* Resources Section */}
                                    <div className="space-y-3">
                                      <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                                          <FileText className="h-5 w-5 text-purple-600" />
                                        </div>
                                        <h4 className="font-bold text-gray-800">Materiais e Referências</h4>
                                      </div>
                                      <div className="bg-purple-50 border border-purple-200 p-4 rounded-lg">
                                        <p className="text-gray-700 text-sm whitespace-pre-wrap">
                                          {studyPlan.resources || "Nenhum material definido."}
                                        </p>
                                      </div>
                                    </div>

                                    {/* Notes Section */}
                                    <div className="space-y-3">
                                      <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                                          <StickyNote className="h-5 w-5 text-yellow-600" />
                                        </div>
                                        <h4 className="font-bold text-gray-800">Observações Importantes</h4>
                                      </div>
                                      <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                                        <p className="text-gray-700 text-sm whitespace-pre-wrap">
                                          {studyPlan.notes || "Nenhuma observação adicionada."}
                                        </p>
                                      </div>
                                    </div>

                                    <div className="pt-4 border-t border-gray-200">
                                      <button 
                                        onClick={() => handleEditPlan(classItem.id)}
                                        className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-lg transition-all duration-300 text-sm font-semibold shadow-md hover:shadow-lg"
                                        data-testid={`button-edit-plan-${classItem.id}`}
                                      >
                                        ✏️ Editar Planejamento
                                      </button>
                                    </div>
                                  </>
                                ) : (
                                  <>
                                    {/* Editing Mode */}
                                    <div className="space-y-6">
                                      <div>
                                        <label className="block text-sm font-bold text-gray-800 mb-3">
                                          📚 O que estudar ANTES da aula
                                        </label>
                                        <textarea
                                          value={planData.preStudy}
                                          onChange={(e) => setPlanData({...planData, preStudy: e.target.value})}
                                          placeholder="Ex: Ler capítulo 3 do livro de Anatomia, revisar slides da aula anterior..."
                                          className="w-full p-4 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none transition-all duration-300 resize-none"
                                          rows={3}
                                        />
                                      </div>

                                      <div>
                                        <label className="block text-sm font-bold text-gray-800 mb-3">
                                          ✅ O que revisar DEPOIS da aula
                                        </label>
                                        <textarea
                                          value={planData.postStudy}
                                          onChange={(e) => setPlanData({...planData, postStudy: e.target.value})}
                                          placeholder="Ex: Fazer exercícios do capítulo, resumir pontos principais, criar flashcards..."
                                          className="w-full p-4 border border-gray-300 rounded-lg focus:border-green-500 focus:ring-2 focus:ring-green-200 focus:outline-none transition-all duration-300 resize-none"
                                          rows={3}
                                        />
                                      </div>

                                      <div>
                                        <label className="block text-sm font-bold text-gray-800 mb-3">
                                          📖 Materiais e Referências
                                        </label>
                                        <textarea
                                          value={planData.resources}
                                          onChange={(e) => setPlanData({...planData, resources: e.target.value})}
                                          placeholder="Ex: Livro Sobotta, artigo sobre sistema cardiovascular, vídeo aula YouTube..."
                                          className="w-full p-4 border border-gray-300 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 focus:outline-none transition-all duration-300 resize-none"
                                          rows={3}
                                        />
                                      </div>

                                      <div>
                                        <label className="block text-sm font-bold text-gray-800 mb-3">
                                          📝 Observações Importantes
                                        </label>
                                        <textarea
                                          value={planData.notes}
                                          onChange={(e) => setPlanData({...planData, notes: e.target.value})}
                                          placeholder="Ex: Prova na próxima semana, levar jaleco para laboratório..."
                                          className="w-full p-4 border border-gray-300 rounded-lg focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 focus:outline-none transition-all duration-300 resize-none"
                                          rows={2}
                                        />
                                      </div>

                                      <div className="flex gap-3 pt-4 border-t border-gray-200">
                                        <button 
                                          onClick={() => handleSavePlan(classItem.id)}
                                          disabled={updateStudyPlanMutation.isPending}
                                          className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-lg transition-all duration-300 text-sm font-semibold shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                                          data-testid={`button-save-plan-${classItem.id}`}
                                        >
                                          💾 Salvar
                                        </button>
                                        <button 
                                          onClick={handleCancelEdit}
                                          className="px-6 py-3 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition-all duration-300 text-sm font-semibold"
                                          data-testid={`button-cancel-plan-${classItem.id}`}
                                        >
                                          ❌ Cancelar
                                        </button>
                                      </div>
                                    </div>
                                  </>
                                )}
                              </div>
                            </CollapsibleContent>
                          </div>
                        </Collapsible>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
    </div>
  );
}