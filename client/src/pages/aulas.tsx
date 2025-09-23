import { useState, lazy, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Calendar, Clock, MapPin, User, BookOpen, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LoadingSpinner, LoadingCard, LoadingSkeleton, EmptyState } from '@/components/ui/loading';
import { ErrorBoundary } from '@/components/error-boundary';

// Lazy loading do modal para melhor performance
const LessonModal = lazy(() => import("@/components/modals/lesson-modal"));

interface Lesson {
  id: string;
  title: string;
  description?: string;
  subject: {
    id: string;
    name: string;
    color: string;
  };
  professor?: {
    id: string;
    name: string;
  };
  date: string;
  startTime: string;
  endTime: string;
  location?: string;
  type: string;
  attended: boolean;
  createdAt: string;
  updatedAt: string;
}

interface LessonStats {
  total: number;
  attended: number;
  pending: number;
  thisWeek: number;
  byType: {
    [key: string]: number;
  };
}

export default function Aulas() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Buscar aulas
  const { data: lessons = [], isLoading, error } = useQuery<Lesson[]>({
    queryKey: ["/api/lessons"],
    queryFn: () => apiRequest("GET", "/api/lessons"),
  });

  // Buscar estatísticas
  const { data: stats } = useQuery<LessonStats>({
    queryKey: ["/api/lessons/stats"],
    queryFn: () => apiRequest("GET", "/api/lessons/stats"),
  });

  // Mutation para deletar aula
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
        description: "Aula removida com sucesso!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao remover aula",
        variant: "destructive",
      });
    },
  });

  const handleAddLesson = () => {
    setSelectedLesson(null);
    setIsModalOpen(true);
  };

  const handleEditLesson = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setIsModalOpen(true);
  };

  const handleDeleteLesson = (lesson: Lesson) => {
    if (confirm(`Tem certeza que deseja remover a aula "${lesson.title}"?`)) {
      deleteLessonMutation.mutate(lesson.id);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const formatTime = (time: string) => {
    return time.substring(0, 5); // Remove seconds if present
  };

  const getTypeColor = (type: string) => {
    const colors = {
      'Teórica': 'bg-blue-100 text-blue-800',
      'Prática': 'bg-green-100 text-green-800',
      'Seminário': 'bg-purple-100 text-purple-800',
      'Laboratório': 'bg-orange-100 text-orange-800',
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        {/* Header Skeleton */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <LoadingSkeleton lines={1} className="w-32 h-8" />
            <LoadingSkeleton lines={1} className="w-80 h-5 mt-1" />
          </div>
          <LoadingSkeleton lines={1} className="w-40 h-10" />
        </div>

        {/* Stats Cards Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <LoadingCard key={index} />
          ))}
        </div>

        {/* Lessons List Skeleton */}
        <div className="space-y-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <LoadingCard key={index} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center text-red-600">
          Erro ao carregar aulas. Tente novamente.
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Aulas</h1>
          <p className="text-gray-600 mt-1">
            Gerencie suas aulas e cronograma de estudos
          </p>
        </div>
        <Button onClick={handleAddLesson} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Nova Aula
        </Button>
      </div>

      {/* Estatísticas */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Aulas</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Assistidas</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.attended}</div>
              <p className="text-xs text-muted-foreground">
                {stats.total > 0 ? Math.round((stats.attended / stats.total) * 100) : 0}% do total
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pendentes</CardTitle>
              <XCircle className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{stats.pending}</div>
              <p className="text-xs text-muted-foreground">
                {stats.total > 0 ? Math.round((stats.pending / stats.total) * 100) : 0}% do total
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Esta Semana</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.thisWeek}</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Lista de Aulas */}
      <Card>
        <CardHeader>
          <CardTitle>Suas Aulas</CardTitle>
        </CardHeader>
        <CardContent>
          {lessons.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Nenhuma aula cadastrada
              </h3>
              <p className="text-gray-600 mb-4">
                Comece adicionando suas primeiras aulas ao cronograma.
              </p>
              <Button onClick={handleAddLesson}>
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Primeira Aula
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {lessons.map((lesson) => (
                <Card key={lesson.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-2">{lesson.title}</CardTitle>
                        <div className="flex items-center gap-2 mb-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: lesson.subject.color }}
                          />
                          <span className="text-sm font-medium">{lesson.subject.name}</span>
                        </div>
                        <Badge className={getTypeColor(lesson.type)}>
                          {lesson.type}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1">
                        {lesson.attended ? (
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        ) : (
                          <XCircle className="h-5 w-5 text-orange-600" />
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>{formatDate(lesson.date)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        <span>{formatTime(lesson.startTime)} - {formatTime(lesson.endTime)}</span>
                      </div>
                      {lesson.location && (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          <span>{lesson.location}</span>
                        </div>
                      )}
                      {lesson.professor && (
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4" />
                          <span>{lesson.professor.name}</span>
                        </div>
                      )}
                    </div>
                    {lesson.description && (
                      <p className="text-sm text-gray-600 mt-3 line-clamp-2">
                        {lesson.description}
                      </p>
                    )}
                    <div className="flex gap-2 mt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditLesson(lesson)}
                        className="flex-1"
                      >
                        Editar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteLesson(lesson)}
                        className="flex-1 text-red-600 hover:text-red-700"
                      >
                        Remover
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal */}
      {isModalOpen && (
        <ErrorBoundary>
          <Suspense fallback={<LoadingSpinner size="lg" />}>
            <LessonModal
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              lesson={selectedLesson}
            />
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
}