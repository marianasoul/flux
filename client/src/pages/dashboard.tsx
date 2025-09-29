import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  BookOpen, 
  CheckSquare, 
  Calendar, 
  Clock, 
  TrendingUp, 
  Users, 
  AlertCircle,
  Plus,
  ChevronRight,
  GraduationCap,
  X
} from "lucide-react";
import LessonModal from '@/components/modals/lesson-modal';
import TaskModal from '@/components/modals/task-modal';
import { LoadingSpinner, LoadingCard, LoadingSkeleton, EmptyState } from '@/components/ui/loading';
import { apiRequestJson } from "@/lib/queryClient";
import { format, isToday, isTomorrow, addDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Link } from "wouter";
import { useState } from "react";

interface DashboardStats {
  totalSubjects: number;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  totalLessons: number;
  attendedLessons: number;
  thisWeekLessons: number;
  averageGrade: number | null;
}

interface TaskWithSubject {
  id: string;
  title: string;
  description?: string;
  status: string;
  dueDate?: string;
  subject: {
    id: string;
    name: string;
    color: string;
  } | null;
}

interface ClassWithSubject {
  id: string;
  title: string;
  type: string;
  date: string;
  startTime: string;
  endTime: string;
  location?: string;
  subject: {
    id: string;
    name: string;
    color: string;
  };
}

export default function Dashboard() {
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showClassModal, setShowClassModal] = useState(false);

  const queryClient = useQueryClient();

  // Fetch dashboard stats
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["dashboard-stats"],
    queryFn: () => apiRequestJson("/api/dashboard/stats"),
  });

  // Fetch recent tasks
  const { data: recentTasks = [], isLoading: tasksLoading } = useQuery<TaskWithSubject[]>({
    queryKey: ["recent-tasks"],
    queryFn: async () => {
      const response = await apiRequestJson("/api/tasks");
      const tasks = response.filter((task: any) => task.status !== 'completed');
      
      return tasks.map((task: any) => ({
        ...task,
        subject: task.subject || null
      }));
    },
    select: (data) => {
      return data
        .filter(task => task.status !== 'completed')
        .sort((a, b) => {
          if (a.dueDate && b.dueDate) {
            return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
          }
          return a.dueDate ? -1 : 1;
        })
        .slice(0, 5);
    }
  });

  // Fetch upcoming classes
  const { data: upcomingClasses = [], isLoading: classesLoading } = useQuery<ClassWithSubject[]>({
    queryKey: ["upcoming-classes"],
    queryFn: () => apiRequestJson("/api/lessons"),
    select: (data: any[]) => {
      const today = new Date();
      return data.map((item: any) => ({
        id: item.id,
        title: item.title,
        type: item.type,
        date: item.date,
        startTime: item.startTime,
        endTime: item.endTime,
        location: item.location,
        subject: {
          id: item.subject.id,
          name: item.subject.name,
          color: item.subject.color
        }
      })).filter((classItem: any) => new Date(classItem.date) >= today)
        .sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .slice(0, 5);
    }
  });

  // Fetch subjects for quick actions
  const { data: subjects = [] } = useQuery({
    queryKey: ["subjects"],
    queryFn: () => apiRequestJson("/api/subjects"),
  });

  // Helper functions
  const getTaskStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-sucesso';
      case 'in_progress': return 'text-tarefas';
      default: return 'text-neutral-600';
    }
  };

  const getDateLabel = (dateString: string) => {
    const date = new Date(dateString);
    if (isToday(date)) return 'Hoje';
    if (isTomorrow(date)) return 'Amanhã';
    return format(date, 'dd/MM', { locale: ptBR });
  };

  const getTaskUrgency = (dueDate?: string) => {
    if (!dueDate) return 'normal';
    const due = new Date(dueDate);
    const today = new Date();
    const diffDays = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'overdue';
    if (diffDays <= 1) return 'urgent';
    if (diffDays <= 3) return 'soon';
    return 'normal';
  };

  if (statsLoading) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6 lg:space-y-8">
          {/* Header Skeleton */}
          <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4 lg:gap-6">
            <LoadingSkeleton lines={2} className="w-full lg:w-1/2" />
            <LoadingSkeleton lines={1} className="w-full lg:w-1/4" />
          </div>
          
          {/* Stats Cards Skeleton */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {Array.from({ length: 4 }).map((_, index) => (
              <LoadingCard key={index} />
            ))}
          </div>
          
          {/* Content Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            <LoadingCard />
            <LoadingCard />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6 lg:space-y-8">
        {/* Header Clean */}
        <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4 lg:gap-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 mb-2">Dashboard</h1>
            <p className="text-neutral-600">Visão geral do seu progresso acadêmico</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <button 
              onClick={() => setShowTaskModal(true)}
              className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              Nova Tarefa
            </button>
            <button 
              onClick={() => setShowClassModal(true)}
              className="btn-clean flex items-center justify-center gap-2 w-full sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              Nova Aula
            </button>
          </div>
        </div>

        {/* Stats Cards - Design Clean */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
            {/* Disciplinas */}
            <div className="card-clean p-3 lg:p-4">
              <div className="flex items-center justify-between">
                <div className="p-2 bg-aulas-light rounded-lg">
                  <BookOpen className="h-4 w-4 lg:h-5 lg:w-5 text-aulas" />
                </div>
                <div className="text-right">
                  <p className="text-lg lg:text-2xl font-bold text-neutral-900">{stats.totalSubjects}</p>
                  <p className="text-xs lg:text-sm text-neutral-600">Disciplinas</p>
                </div>
              </div>
            </div>

            {/* Tarefas */}
            <div className="card-clean p-3 lg:p-4">
              <div className="flex items-center justify-between">
                <div className="p-2 bg-tarefas-light rounded-lg">
                  <CheckSquare className="h-4 w-4 lg:h-5 lg:w-5 text-tarefas" />
                </div>
                <div className="text-right">
                  <p className="text-lg lg:text-2xl font-bold text-neutral-900">
                    {stats.completedTasks}/{stats.totalTasks}
                  </p>
                  <p className="text-xs lg:text-sm text-neutral-600">Tarefas</p>
                </div>
              </div>
            </div>

            {/* Aulas */}
            <div className="card-clean p-3 lg:p-4">
              <div className="flex items-center justify-between">
                <div className="p-2 bg-aulas-light rounded-lg">
                  <Calendar className="h-4 w-4 lg:h-5 lg:w-5 text-aulas" />
                </div>
                <div className="text-right">
                  <p className="text-lg lg:text-2xl font-bold text-neutral-900">
                    {stats.attendedLessons}/{stats.totalLessons}
                  </p>
                  <p className="text-xs lg:text-sm text-neutral-600">Aulas</p>
                </div>
              </div>
            </div>

            {/* Média Geral */}
            <div className="card-clean p-3 lg:p-4">
              <div className="flex items-center justify-between">
                <div className="p-2 bg-sucesso-light rounded-lg">
                  <TrendingUp className="h-4 w-4 lg:h-5 lg:w-5 text-sucesso" />
                </div>
                <div className="text-right">
                  <div className="text-lg lg:text-2xl font-bold text-neutral-900">
                    {stats.averageGrade ? stats.averageGrade.toFixed(1) : '--'}
                  </div>
                  <p className="text-xs lg:text-sm text-neutral-600">Média Geral</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-4">
          {/* Tarefas Pendentes */}
          <div className="card-clean">
            <div className="p-3 lg:p-4 border-b border-neutral-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-tarefas-light rounded-lg">
                    <CheckSquare className="h-4 w-4 text-tarefas" />
                  </div>
                  <h3 className="text-base lg:text-lg font-semibold text-neutral-900">Tarefas Pendentes</h3>
                </div>
                <Link href="/tarefas">
                  <button className="btn-clean text-xs lg:text-sm">
                    Ver todas
                    <ChevronRight className="h-3 w-3 lg:h-4 lg:w-4 ml-1" />
                  </button>
                </Link>
              </div>
            </div>
            <div className="p-3 lg:p-4">
              {tasksLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <LoadingSkeleton key={index} lines={2} />
                  ))}
                </div>
              ) : recentTasks.length === 0 ? (
                <EmptyState
                  title="Nenhuma tarefa pendente"
                  description="Todas as suas tarefas estão em dia!"
                  action={
                    <button onClick={() => setShowTaskModal(true)} className="btn-primary">
                      <Plus className="h-4 w-4 mr-2" />
                      Adicionar Tarefa
                    </button>
                  }
                />
              ) : (
                <div className="space-y-4">
                  {recentTasks.map(task => {
                    const urgency = getTaskUrgency(task.dueDate);
                    return (
                      <div key={task.id} className="p-4 rounded-lg border border-neutral-200 hover:border-tarefas-light hover:bg-neutral-50 transition-all duration-200">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-2">
                              <div 
                                className="w-3 h-3 rounded-full flex-shrink-0"
                                style={{ backgroundColor: task.subject?.color || '#6B7280' }}
                              />
                              <h4 className="font-medium text-neutral-900 truncate">{task.title}</h4>
                            </div>
                            {task.subject && (
                              <p className="text-sm text-neutral-600 mb-1">{task.subject.name}</p>
                            )}
                            <div className="flex items-center gap-3 text-sm text-neutral-600">
                              {task.subject && (
                                <span className="text-xs bg-neutral-100 px-2 py-1 rounded">{task.subject.name}</span>
                              )}
                              {task.dueDate && (
                                <div className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  <span>{getDateLabel(task.dueDate)}</span>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 ml-4">
                            {urgency === 'urgent' && (
                              <div className="p-1 bg-urgencia-light rounded">
                                <AlertCircle className="h-3 w-3 text-urgencia" />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Próximas Aulas */}
          <div className="card-clean">
            <div className="p-3 lg:p-4 border-b border-neutral-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-aulas-light rounded-lg">
                    <Calendar className="h-4 w-4 text-aulas" />
                  </div>
                  <h3 className="text-base lg:text-lg font-semibold text-neutral-900">Próximas Aulas</h3>
                </div>
                <Link href="/aulas">
                  <button className="btn-clean text-xs lg:text-sm">
                    Ver todas
                    <ChevronRight className="h-3 w-3 lg:h-4 lg:w-4 ml-1" />
                  </button>
                </Link>
              </div>
            </div>
            <div className="p-3 lg:p-4">
              {classesLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <LoadingSkeleton key={index} lines={2} />
                  ))}
                </div>
              ) : upcomingClasses.length === 0 ? (
                <EmptyState
                  title="Nenhuma aula agendada"
                  description="Você não tem aulas programadas para os próximos dias."
                  action={
                    <Link href="/aulas">
                      <button className="btn-clean">
                        <Plus className="h-4 w-4 mr-2" />
                        Adicionar Aula
                      </button>
                    </Link>
                  }
                />
              ) : (
                <div className="space-y-4">
                  {upcomingClasses.map(classItem => (
                    <div key={classItem.id} className="p-4 rounded-lg border border-neutral-200 hover:border-aulas-light hover:bg-neutral-50 transition-all duration-200">
                      <div className="flex items-start gap-4">
                        <div 
                          className="w-4 h-4 rounded-full mt-1 flex-shrink-0"
                          style={{ backgroundColor: classItem.subject.color }}
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-neutral-900 mb-1">{classItem.subject.name}</h4>
                          <p className="text-sm text-neutral-600 mb-2">{classItem.type}</p>
                          <div className="flex items-center gap-4 text-sm text-neutral-600">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              <span>{getDateLabel(classItem.date)}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              <span>{classItem.startTime} - {classItem.endTime}</span>
                            </div>
                            {classItem.location && (
                              <span className="text-xs bg-neutral-100 px-2 py-1 rounded">
                                {classItem.location}
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-aulas-light text-aulas">
                          {classItem.type}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Ações Rápidas - Design Clean */}
        <div className="card-clean">
          <div className="p-6 border-b border-neutral-200">
            <h3 className="text-lg font-semibold text-neutral-900">Ações Rápidas</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Link href="/disciplinas">
                <div className="p-6 rounded-lg border border-neutral-200 hover:border-aulas-light hover:bg-neutral-50 transition-all duration-200 text-center group">
                  <div className="p-3 bg-aulas-light rounded-lg w-fit mx-auto mb-3 group-hover:bg-aulas group-hover:text-white transition-colors">
                    <GraduationCap className="h-6 w-6 text-aulas group-hover:text-white" />
                  </div>
                  <span className="text-sm font-medium text-neutral-900">Disciplinas</span>
                </div>
              </Link>
              <Link href="/professores">
                <div className="p-6 rounded-lg border border-neutral-200 hover:border-sucesso-light hover:bg-neutral-50 transition-all duration-200 text-center group">
                  <div className="p-3 bg-sucesso-light rounded-lg w-fit mx-auto mb-3 group-hover:bg-sucesso group-hover:text-white transition-colors">
                    <Users className="h-6 w-6 text-sucesso group-hover:text-white" />
                  </div>
                  <span className="text-sm font-medium text-neutral-900">Professores</span>
                </div>
              </Link>
              <Link href="/notas">
                <div className="p-6 rounded-lg border border-neutral-200 hover:border-tarefas-light hover:bg-neutral-50 transition-all duration-200 text-center group">
                  <div className="p-3 bg-tarefas-light rounded-lg w-fit mx-auto mb-3 group-hover:bg-tarefas group-hover:text-white transition-colors">
                    <TrendingUp className="h-6 w-6 text-tarefas group-hover:text-white" />
                  </div>
                  <span className="text-sm font-medium text-neutral-900">Notas</span>
                </div>
              </Link>
              <Link href="/cronograma">
                <div className="p-6 rounded-lg border border-neutral-200 hover:border-aulas-light hover:bg-neutral-50 transition-all duration-200 text-center group">
                  <div className="p-3 bg-aulas-light rounded-lg w-fit mx-auto mb-3 group-hover:bg-aulas group-hover:text-white transition-colors">
                    <Calendar className="h-6 w-6 text-aulas group-hover:text-white" />
                  </div>
                  <span className="text-sm font-medium text-neutral-900">Cronograma</span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Nova Tarefa */}
      <TaskModal
        isOpen={showTaskModal}
        onClose={() => setShowTaskModal(false)}
      />

      {/* Modal Nova Aula */}
      <LessonModal
        isOpen={showClassModal}
        onClose={() => setShowClassModal(false)}
      />
    </div>
  );
}
