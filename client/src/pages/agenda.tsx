import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { addDays, format, startOfWeek, isSameDay, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, ChevronRight, Calendar, Clock, MapPin, CheckSquare, BookOpen, AlertTriangle } from "lucide-react";
import type { ClassWithSubject, TaskWithSubject } from "@shared/schema";
import { formatRelativeDate } from "@/lib/date-utils";
import { apiRequest } from "@/lib/queryClient";

// Horários otimizados - apenas horário comercial/acadêmico
const HOURS = Array.from({ length: 10 }, (_, i) => i + 8); // 8h às 17h

export default function Agenda() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<"day" | "week">("week");
  
  const { data: classes } = useQuery<ClassWithSubject[]>({
    queryKey: ['/api/classes'],
    queryFn: () => apiRequest("GET", "/api/classes"),
  });

  const { data: tasks } = useQuery<TaskWithSubject[]>({
    queryKey: ['/api/tasks'],
    queryFn: () => apiRequest("GET", "/api/tasks"),
  });

  // Get start of current week (Monday)
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const getDayName = (date: Date, index: number) => {
    const dayNames = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
    return dayNames[index];
  };

  const getClassesForDay = (date: Date) => {
    const dayIndex = date.getDay();
    const dayNames = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
    const dayName = dayNames[dayIndex];
    
    return classes?.filter(c => c.dayOfWeek === dayName).sort((a, b) => 
      a.startTime.localeCompare(b.startTime)
    ) || [];
  };

  const getTasksForDay = (date: Date) => {
    return tasks?.filter(task => {
      if (!task.dueDate) return false;
      const taskDate = typeof task.dueDate === 'string' ? parseISO(task.dueDate) : task.dueDate;
      return isSameDay(taskDate, date);
    }).sort((a, b) => {
      if (a.status !== b.status) {
        const statusOrder = { 'Pendente': 0, 'Em Andamento': 1, 'Concluído': 2 };
        return statusOrder[a.status as keyof typeof statusOrder] - statusOrder[b.status as keyof typeof statusOrder];
      }
      return a.title.localeCompare(b.title);
    }) || [];
  };

  const getClassAtTime = (date: Date, hour: number) => {
    const dayClasses = getClassesForDay(date);
    return dayClasses.find(c => {
      const startHour = parseInt(c.startTime.split(':')[0]);
      const endHour = parseInt(c.endTime.split(':')[0]);
      return hour >= startHour && hour < endHour;
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pendente':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Em Andamento':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Concluído':
        return 'bg-green-50 text-green-700 border-green-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => addDays(prev, direction === 'next' ? 7 : -7));
  };

  const navigateDay = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => addDays(prev, direction === 'next' ? 1 : -1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  if (viewMode === "day") {
    const dayClasses = getClassesForDay(currentDate);
    const dayTasks = getTasksForDay(currentDate);

    return (
      <div className="space-y-4" data-testid="agenda-container">
        {/* Header Compacto */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 bg-white p-4 rounded-lg border">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Agenda Diária</h1>
            <p className="text-gray-600 text-sm">
              {format(currentDate, "EEEE, dd 'de' MMMM", { locale: ptBR })}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={goToToday} variant="outline" size="sm">Hoje</Button>
            <Button onClick={() => navigateDay('prev')} variant="outline" size="sm">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button onClick={() => navigateDay('next')} variant="outline" size="sm">
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Select value={viewMode} onValueChange={(value: "day" | "week") => setViewMode(value)}>
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="day">Dia</SelectItem>
                <SelectItem value="week">Semana</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Classes Compactas */}
          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Calendar className="h-4 w-4" />
                Aulas do Dia
              </CardTitle>
            </CardHeader>
            <CardContent>
              {dayClasses.length === 0 ? (
                <div className="text-center py-6">
                  <Calendar className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                  <p className="text-gray-500 text-sm">Nenhuma aula para hoje</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {dayClasses.map(classItem => (
                    <Card key={classItem.id} className="border-l-4 hover:shadow-sm transition-shadow" style={{ borderLeftColor: classItem.subject.color }}>
                      <CardContent className="p-3">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h4 className="font-semibold text-base mb-1">{classItem.subject.name}</h4>
                            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                <span>{classItem.startTime} - {classItem.endTime}</span>
                              </div>
                              {classItem.location && (
                                <div className="flex items-center gap-1">
                                  <MapPin className="h-3 w-3" />
                                  <span>{classItem.location}</span>
                                </div>
                              )}
                            </div>
                          </div>
                          <Badge variant="secondary" className="text-xs">{classItem.type}</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Tarefas Compactas */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <CheckSquare className="h-4 w-4" />
                Tarefas do Dia
              </CardTitle>
            </CardHeader>
            <CardContent>
              {dayTasks.length === 0 ? (
                <div className="text-center py-6">
                  <CheckSquare className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                  <p className="text-gray-500 text-sm">Nenhuma tarefa para hoje</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {dayTasks.map(task => (
                    <Card key={task.id} className={`border hover:shadow-sm transition-shadow ${getStatusColor(task.status)}`}>
                      <CardContent className="p-3">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-sm mb-1">{task.title}</h4>
                            {task.subject && (
                              <div className="flex items-center gap-1">
                                <div 
                                  className="w-2 h-2 rounded-full"
                                  style={{ backgroundColor: task.subject.color }}
                                />
                                <span className="text-xs text-gray-600">{task.subject.name}</span>
                              </div>
                            )}
                          </div>
                          <Badge variant="secondary" className="text-xs">
                            {task.status}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Week View Otimizada
  return (
    <div className="space-y-4" data-testid="agenda-container">
      {/* Header Compacto */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 bg-white p-4 rounded-lg border">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Agenda Semanal</h1>
          <p className="text-gray-600 text-sm">
            {format(weekStart, "dd 'de' MMM", { locale: ptBR })} - {format(addDays(weekStart, 6), "dd 'de' MMM 'de' yyyy", { locale: ptBR })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={goToToday} variant="outline" size="sm">Esta Semana</Button>
          <Button onClick={() => navigateWeek('prev')} variant="outline" size="sm">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button onClick={() => navigateWeek('next')} variant="outline" size="sm">
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Select value={viewMode} onValueChange={(value: "day" | "week") => setViewMode(value)}>
            <SelectTrigger className="w-24">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Dia</SelectItem>
              <SelectItem value="week">Semana</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Grid Semanal Compacto */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <div className="min-w-[700px]">
              {/* Header Row */}
              <div className="grid grid-cols-8 border-b bg-gray-50">
                <div className="p-2 border-r">
                  <span className="text-xs font-medium text-gray-600">Horário</span>
                </div>
                {weekDays.map((day, index) => {
                  const isToday = isSameDay(day, new Date());
                  return (
                    <div key={day.toISOString()} className={`p-2 border-r text-center ${isToday ? 'bg-blue-50' : ''}`}>
                      <div className="text-xs font-medium text-gray-900">
                        {getDayName(day, index)}
                      </div>
                      <div className={`text-xs ${isToday ? 'text-blue-600 font-semibold' : 'text-gray-500'}`}>
                        {format(day, "dd/MM")}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Time Slots Compactos */}
              {HOURS.map(hour => (
                <div key={hour} className="grid grid-cols-8 border-b last:border-b-0">
                  <div className="p-2 border-r bg-gray-50 text-center">
                    <span className="text-xs text-gray-600">{hour}:00</span>
                  </div>
                  {weekDays.map((day) => {
                    const classAtTime = getClassAtTime(day, hour);
                    const isToday = isSameDay(day, new Date());
                    
                    return (
                      <div 
                        key={day.toISOString()} 
                        className={`p-1 border-r min-h-[45px] ${isToday ? 'bg-blue-25' : ''}`}
                      >
                        {classAtTime && (
                          <div 
                            className="rounded p-1.5 text-xs text-white font-medium shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                            style={{ backgroundColor: classAtTime.subject.color }}
                          >
                            <div className="font-semibold truncate">{classAtTime.subject.name}</div>
                            <div className="opacity-90 truncate">{classAtTime.type}</div>
                            {classAtTime.location && (
                              <div className="opacity-75 flex items-center gap-1 mt-0.5">
                                <MapPin className="h-2.5 w-2.5 flex-shrink-0" />
                                <span className="truncate text-xs">{classAtTime.location}</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tarefas da Semana Compactas */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <CheckSquare className="h-4 w-4" />
            Tarefas da Semana
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
            {weekDays.map((day, index) => {
              const dayTasks = getTasksForDay(day);
              const isToday = isSameDay(day, new Date());
              
              return (
                <Card key={day.toISOString()} className={`${isToday ? 'border-blue-200 bg-blue-50' : 'hover:shadow-sm transition-shadow'}`}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs">
                      {getDayName(day, index)}
                      <div className="text-xs font-normal text-gray-500">
                        {format(day, "dd/MM")}
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {dayTasks.length === 0 ? (
                      <p className="text-xs text-gray-500 text-center py-1">Nenhuma tarefa</p>
                    ) : (
                      <div className="space-y-1">
                        {dayTasks.slice(0, 2).map(task => (
                          <div key={task.id} className="text-xs">
                            <div className="flex items-center gap-1">
                              {task.subject && (
                                <div 
                                  className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                                  style={{ backgroundColor: task.subject.color }}
                                />
                              )}
                              <span className="truncate flex-1" title={task.title}>{task.title}</span>
                            </div>
                          </div>
                        ))}
                        {dayTasks.length > 2 && (
                          <p className="text-xs text-gray-500">+{dayTasks.length - 2} mais</p>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}