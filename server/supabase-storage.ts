import { type User, type Subject, type Class, type Task, type Grade, type StudyPlan, type InsertUser, type InsertSubject, type InsertClass, type InsertTask, type InsertGrade, type InsertStudyPlan, type ClassWithSubject, type TaskWithSubject, type GradeWithSubject, type SubjectWithStats } from "../shared/schema.ts";
import { supabase } from "../config/supabase.js";
import { randomUUID } from "crypto";
import type { IStorage } from "./storage.ts";

export class SupabaseStorage implements IStorage {
  
  // ===== USERS =====
  async getUsers(): Promise<User[]> {
    const { data, error } = await supabase
      .from('users')
      .select('*');
    
    if (error) throw error;
    return data || [];
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.getUserById(id);
  }

  async getUserById(id: string): Promise<User | undefined> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data || undefined;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const user: User = {
      id: randomUUID(),
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const { data, error } = await supabase
      .from('users')
      .insert(user)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateUser(id: string, userData: Partial<InsertUser>): Promise<User | undefined> {
    const { data, error } = await supabase
      .from('users')
      .update({ ...userData, updatedAt: new Date() })
      .eq('id', id)
      .select()
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data || undefined;
  }

  async deleteUser(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }

  // ===== SUBJECTS =====
  async getSubjects(): Promise<Subject[]> {
    const { data, error } = await supabase
      .from('subjects')
      .select('*');
    
    if (error) throw error;
    return data || [];
  }

  async getSubject(id: string): Promise<Subject | undefined> {
    const { data, error } = await supabase
      .from('subjects')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data || undefined;
  }

  async createSubject(subjectData: InsertSubject): Promise<Subject> {
    const subject: Subject = {
      id: randomUUID(),
      ...subjectData,
      createdAt: new Date(),
    };

    const { data, error } = await supabase
      .from('subjects')
      .insert(subject)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateSubject(id: string, subjectData: Partial<InsertSubject>): Promise<Subject | undefined> {
    const { data, error } = await supabase
      .from('subjects')
      .update(subjectData)
      .eq('id', id)
      .select()
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data || undefined;
  }

  async deleteSubject(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('subjects')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }

  async getSubjectsWithStats(): Promise<SubjectWithStats[]> {
    // Busca subjects com estatísticas calculadas
    const { data: subjects, error } = await supabase
      .from('subjects')
      .select('*');

    if (error) throw error;
    if (!subjects) return [];

    // Para cada subject, calcula as estatísticas
    const subjectsWithStats: SubjectWithStats[] = [];
    
    for (const subject of subjects) {
      const [classesCount, tasksCount, averageGrade] = await Promise.all([
        this.getClassCountBySubject(subject.id),
        this.getTaskCountBySubject(subject.id),
        this.calculateSubjectAverage(subject.id)
      ]);

      subjectsWithStats.push({
        ...subject,
        classesCount,
        tasksCount,
        averageGrade: averageGrade || 0
      });
    }

    return subjectsWithStats;
  }

  private async getClassCountBySubject(subjectId: string): Promise<number> {
    const { count, error } = await supabase
      .from('classes')
      .select('*', { count: 'exact', head: true })
      .eq('subjectId', subjectId);

    if (error) throw error;
    return count || 0;
  }

  private async getTaskCountBySubject(subjectId: string): Promise<number> {
    const { count, error } = await supabase
      .from('tasks')
      .select('*', { count: 'exact', head: true })
      .eq('subjectId', subjectId);

    if (error) throw error;
    return count || 0;
  }

  // ===== CLASSES =====
  async getClasses(): Promise<ClassWithSubject[]> {
    const { data, error } = await supabase
      .from('classes')
      .select(`
        *,
        subject:subjects(*)
      `);
    
    if (error) throw error;
    return data || [];
  }

  async getClass(id: string): Promise<ClassWithSubject | undefined> {
    const { data, error } = await supabase
      .from('classes')
      .select(`
        *,
        subject:subjects(*)
      `)
      .eq('id', id)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data || undefined;
  }

  async createClass(classData: InsertClass): Promise<Class> {
    const classObj: Class = {
      id: randomUUID(),
      ...classData,
      createdAt: new Date(),
    };

    const { data, error } = await supabase
      .from('classes')
      .insert(classObj)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateClass(id: string, classData: Partial<InsertClass>): Promise<Class | undefined> {
    const { data, error } = await supabase
      .from('classes')
      .update(classData)
      .eq('id', id)
      .select()
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data || undefined;
  }

  async deleteClass(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('classes')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }

  async getClassesBySubject(subjectId: string): Promise<ClassWithSubject[]> {
    const { data, error } = await supabase
      .from('classes')
      .select(`
        *,
        subject:subjects(*)
      `)
      .eq('subjectId', subjectId);
    
    if (error) throw error;
    return data || [];
  }

  // ===== TASKS =====
  async getTasks(): Promise<TaskWithSubject[]> {
    const { data, error } = await supabase
      .from('tasks')
      .select(`
        *,
        subject:subjects(*)
      `);
    
    if (error) throw error;
    return data || [];
  }

  async getTask(id: string): Promise<TaskWithSubject | undefined> {
    const { data, error } = await supabase
      .from('tasks')
      .select(`
        *,
        subject:subjects(*)
      `)
      .eq('id', id)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data || undefined;
  }

  async createTask(taskData: InsertTask): Promise<Task> {
    const task: Task = {
      id: randomUUID(),
      ...taskData,
      createdAt: new Date(),
    };

    const { data, error } = await supabase
      .from('tasks')
      .insert(task)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateTask(id: string, taskData: Partial<InsertTask>): Promise<Task | undefined> {
    const { data, error } = await supabase
      .from('tasks')
      .update(taskData)
      .eq('id', id)
      .select()
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data || undefined;
  }

  async deleteTask(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }

  async getTasksBySubject(subjectId: string): Promise<TaskWithSubject[]> {
    const { data, error } = await supabase
      .from('tasks')
      .select(`
        *,
        subject:subjects(*)
      `)
      .eq('subjectId', subjectId);
    
    if (error) throw error;
    return data || [];
  }

  async getTasksByStatus(status: 'Pendente' | 'Em Andamento' | 'Concluído'): Promise<TaskWithSubject[]> {
    const { data, error } = await supabase
      .from('tasks')
      .select(`
        *,
        subject:subjects(*)
      `)
      .eq('status', status);
    
    if (error) throw error;
    return data || [];
  }

  async getUrgentTasks(): Promise<TaskWithSubject[]> {
    const today = new Date();
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(today.getDate() + 3);

    const { data, error } = await supabase
      .from('tasks')
      .select(`
        *,
        subject:subjects(*)
      `)
      .lte('dueDate', threeDaysFromNow.toISOString())
      .neq('status', 'Concluído')
      .order('dueDate', { ascending: true });
    
    if (error) throw error;
    return data || [];
  }

  // ===== GRADES =====
  async getGrades(): Promise<GradeWithSubject[]> {
    const { data, error } = await supabase
      .from('grades')
      .select(`
        *,
        subject:subjects(*)
      `);
    
    if (error) throw error;
    return data || [];
  }

  async getGrade(id: string): Promise<GradeWithSubject | undefined> {
    const { data, error } = await supabase
      .from('grades')
      .select(`
        *,
        subject:subjects(*)
      `)
      .eq('id', id)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data || undefined;
  }

  async createGrade(gradeData: InsertGrade): Promise<Grade> {
    const grade: Grade = {
      id: randomUUID(),
      ...gradeData,
      createdAt: new Date(),
    };

    const { data, error } = await supabase
      .from('grades')
      .insert(grade)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateGrade(id: string, gradeData: Partial<InsertGrade>): Promise<Grade | undefined> {
    const { data, error } = await supabase
      .from('grades')
      .update(gradeData)
      .eq('id', id)
      .select()
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data || undefined;
  }

  async deleteGrade(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('grades')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }

  async getGradesBySubject(subjectId: string): Promise<GradeWithSubject[]> {
    const { data, error } = await supabase
      .from('grades')
      .select(`
        *,
        subject:subjects(*)
      `)
      .eq('subjectId', subjectId);
    
    if (error) throw error;
    return data || [];
  }

  async getRecentGrades(limit: number): Promise<GradeWithSubject[]> {
    const { data, error } = await supabase
      .from('grades')
      .select(`
        *,
        subject:subjects(*)
      `)
      .order('createdAt', { ascending: false })
      .limit(limit);
    
    if (error) throw error;
    return data || [];
  }

  async calculateSubjectAverage(subjectId: string): Promise<number | null> {
    const { data, error } = await supabase
      .from('grades')
      .select('value')
      .eq('subjectId', subjectId);

    if (error) throw error;
    if (!data || data.length === 0) return null;

    const sum = data.reduce((acc, grade) => acc + grade.value, 0);
    return sum / data.length;
  }

  async calculateOverallAverage(): Promise<number | null> {
    const { data, error } = await supabase
      .from('grades')
      .select('value');

    if (error) throw error;
    if (!data || data.length === 0) return null;

    const sum = data.reduce((acc, grade) => acc + grade.value, 0);
    return sum / data.length;
  }

  // ===== STUDY PLANS =====
  async getStudyPlans(): Promise<StudyPlan[]> {
    const { data, error } = await supabase
      .from('study_plans')
      .select('*');
    
    if (error) throw error;
    return data || [];
  }

  async getStudyPlan(classId: string): Promise<StudyPlan | undefined> {
    const { data, error } = await supabase
      .from('study_plans')
      .select('*')
      .eq('classId', classId)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data || undefined;
  }

  async createOrUpdateStudyPlan(classId: string, planData: Partial<InsertStudyPlan>): Promise<StudyPlan> {
    // Verifica se já existe um plano para esta aula
    const existingPlan = await this.getStudyPlan(classId);
    
    if (existingPlan) {
      // Atualiza o plano existente
      const { data, error } = await supabase
        .from('study_plans')
        .update({ ...planData, updatedAt: new Date() })
        .eq('classId', classId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } else {
      // Cria um novo plano
      const plan: StudyPlan = {
        id: randomUUID(),
        classId,
        ...planData,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as StudyPlan;

      const { data, error } = await supabase
        .from('study_plans')
        .insert(plan)
        .select()
        .single();

      if (error) throw error;
      return data;
    }
  }
}