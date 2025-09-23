import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Calendar, Clock, MapPin } from "lucide-react";
import type { ClassWithSubject } from "@shared/schema";
import ClassModal from "@/components/modals/class-modal";
import { apiRequestJson } from "@/lib/queryClient";
import { LoadingSpinner, LoadingCard, LoadingSkeleton, EmptyState } from '@/components/ui/loading';

const DAYS_OF_WEEK = [
  { name: "Segunda", color: "bg-aulas-light border-aulas-light" },
  { name: "Terça", color: "bg-sucesso-light border-sucesso-light" },
  { name: "Quarta", color: "bg-tarefas-light border-tarefas-light" },
  { name: "Quinta", color: "bg-eventos-light border-eventos-light" },
  { name: "Sexta", color: "bg-aulas-light border-aulas-light" },
  { name: "Sábado", color: "bg-clean-tertiary border-clean-tertiary" },
  { name: "Domingo", color: "bg-clean-tertiary border-clean-tertiary" },
];

export default function Cronograma() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState<ClassWithSubject | null>(null);
  
  const { data: classes, isLoading } = useQuery<ClassWithSubject[]>({
    queryKey: ['/api/schedule'],
    queryFn: () => apiRequestJson<ClassWithSubject[]>("GET", "/api/schedule"),
  });

  const getClassesForDay = (dayName: string) => {
    return classes?.filter((c: ClassWithSubject) => c.dayOfWeek === dayName).sort((a: ClassWithSubject, b: ClassWithSubject) => 
      a.startTime.localeCompare(b.startTime)
    ) || [];
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Aula Expositiva':
        return 'bg-aulas-light color-aulas border-aulas-light';
      case 'Laboratório':
        return 'bg-sucesso-light color-sucesso border-sucesso-light';
      case 'SBE':
        return 'bg-eventos-light color-eventos border-eventos-light';
      case 'TBL':
        return 'bg-tarefas-light color-tarefas border-tarefas-light';
      default:
        return 'bg-clean-tertiary text-secondary border-clean-tertiary';
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="cronograma-container">
        {/* Header Skeleton */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <LoadingSkeleton lines={1} className="w-80 h-8" />
            <LoadingSkeleton lines={1} className="w-96 h-5 mt-2" />
          </div>
          <LoadingSkeleton lines={1} className="w-40 h-12" />
        </div>

        {/* Schedule Grid Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {Array.from({ length: 7 }).map((_, index) => (
            <LoadingCard key={index} className="h-80" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="cronograma-container">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-primary">Cronograma de Aulas</h1>
              <p className="text-secondary mt-2">Visualize e gerencie seu cronograma semanal</p>
            </div>
            <Button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 bg-aulas hover:bg-aulas-dark text-white transition-colors"
              data-testid="button-add-class"
            >
              <Plus className="h-5 w-5" />
              Adicionar Aula
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {DAYS_OF_WEEK.map(day => {
              const dayClasses = getClassesForDay(day.name);
              
              return (
                <div key={day.name} className={`card-clean ${day.color} border-2 rounded-lg`}>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-white rounded-lg shadow-sm">
                          <Calendar className="h-5 w-5 text-primary" />
                        </div>
                        <h3 className="text-lg font-semibold text-primary">{day.name}</h3>
                      </div>
                      <Badge className="bg-white text-secondary text-xs px-2 py-1 rounded-full">
                        {dayClasses.length} aulas
                      </Badge>
                    </div>
                    <div className="space-y-3">
                      {dayClasses.length === 0 ? (
                        <div className="text-center py-8">
                          <div className="p-3 bg-white rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                            <Calendar className="h-8 w-8 text-secondary opacity-50" />
                          </div>
                          <p className="text-sm text-secondary">Nenhuma aula agendada</p>
                        </div>
                      ) : (
                        dayClasses.map((classItem: ClassWithSubject) => (
                          <div 
                            key={classItem.id}
                            className="bg-white rounded-lg p-4 shadow-sm border border-clean-tertiary hover:shadow-md transition-all duration-200"
                            data-testid={`class-card-${classItem.id}`}
                          >
                            <div className="flex items-start justify-between mb-3">
                              <h4 className="font-semibold text-primary">
                                {classItem.subject.name}
                              </h4>
                              <Badge className={`text-xs px-2 py-1 rounded-full ${getTypeColor(classItem.type)}`}> 
                                {classItem.type}
                              </Badge>
                            </div>
                            <div className="space-y-2 text-sm text-secondary mb-3">
                              <div className="flex items-center gap-2">
                                <div className="p-1 bg-clean-tertiary rounded">
                                  <Clock className="h-3 w-3" />
                                </div>
                                <span>{classItem.startTime} - {classItem.endTime}</span>
                              </div>
                              {classItem.location && (
                                <div className="flex items-center gap-2">
                                  <div className="p-1 bg-clean-tertiary rounded">
                                    <MapPin className="h-3 w-3" />
                                  </div>
                                  <span>{classItem.location}</span>
                                </div>
                              )}
                              {classItem.subject.code && (
                                <div className="text-xs text-secondary opacity-75">
                                  Código: {classItem.subject.code}
                                </div>
                              )}
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                onClick={() => { setSelectedClass(classItem); setIsModalOpen(true); }}
                                className="bg-aulas hover:bg-aulas-dark text-white transition-colors text-xs px-3 py-1"
                              >
                                Editar
                              </Button>
                              <Button 
                                size="sm" 
                                onClick={() => { setSelectedClass(classItem); setIsModalOpen(true); }}
                                className="bg-tarefas hover:bg-tarefas-dark text-white transition-colors text-xs px-3 py-1"
                              >
                                Remover
                              </Button>
                            </div>
                          </div>
                        ))
                       )}
                     </div>
                   </div>
                 </div>
               );
             })}
          </div>


      <ClassModal 
        isOpen={isModalOpen} 
        onClose={() => { setIsModalOpen(false); setSelectedClass(null); }} 
        classItem={selectedClass}
      />
    </div>
  );
}