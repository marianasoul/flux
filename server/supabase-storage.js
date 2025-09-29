import { supabase } from "../config/supabase.js";
import { randomUUID } from "crypto";

export class SupabaseStorage {
  
  // ===== USERS =====
  async getUsers() {
    const { data, error } = await supabase
      .from('users')
      .select('*');
    
    if (error) throw error;
    return data || [];
  }

  async getUserById(id) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data || undefined;
  }

  async getUserByEmail(email) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data || undefined;
  }

  async createUser(userData) {
    const user = {
      id: randomUUID(),
      ...userData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('users')
      .insert(user)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async updateUser(id, userData) {
    const { data, error } = await supabase
      .from('users')
      .update({ ...userData, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data || undefined;
  }

  async deleteUser(id) {
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', id);
    
    return !error;
  }

  // ===== SUBJECTS =====
  async getSubjects() {
    const { data, error } = await supabase
      .from('subjects')
      .select('*');
    
    if (error) throw error;
    return data || [];
  }

  async getSubjectById(id) {
    const { data, error } = await supabase
      .from('subjects')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data || undefined;
  }

  async createSubject(subjectData) {
    const subject = {
      id: randomUUID(),
      ...subjectData,
      created_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('subjects')
      .insert(subject)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async updateSubject(id, subjectData) {
    const { data, error } = await supabase
      .from('subjects')
      .update(subjectData)
      .eq('id', id)
      .select()
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data || undefined;
  }

  async deleteSubject(id) {
    const { error } = await supabase
      .from('subjects')
      .delete()
      .eq('id', id);
    
    return !error;
  }

  // ===== CLASSES =====
  async getClasses() {
    const { data, error } = await supabase
      .from('classes')
      .select(`
        *,
        subject:subjects(*)
      `);
    
    if (error) throw error;
    return data || [];
  }

  async getClassById(id) {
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

  async createClass(classData) {
    const classItem = {
      id: randomUUID(),
      ...classData,
      created_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('classes')
      .insert(classItem)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async updateClass(id, classData) {
    const { data, error } = await supabase
      .from('classes')
      .update(classData)
      .eq('id', id)
      .select()
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data || undefined;
  }

  async deleteClass(id) {
    const { error } = await supabase
      .from('classes')
      .delete()
      .eq('id', id);
    
    return !error;
  }

  async getClassesBySubject(subjectId) {
    const { data, error } = await supabase
      .from('classes')
      .select(`
        *,
        subject:subjects(*)
      `)
      .eq('subject_id', subjectId);
    
    if (error) throw error;
    return data || [];
  }

  // ===== TASKS =====
  async getTasks() {
    const { data, error } = await supabase
      .from('tasks')
      .select(`
        *,
        subject:subjects(*),
        class:classes(*)
      `);
    
    if (error) throw error;
    return data || [];
  }

  async getTaskById(id) {
    const { data, error } = await supabase
      .from('tasks')
      .select(`
        *,
        subject:subjects(*),
        class:classes(*)
      `)
      .eq('id', id)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data || undefined;
  }

  async createTask(taskData) {
    const task = {
      id: randomUUID(),
      ...taskData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('tasks')
      .insert(task)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async updateTask(id, taskData) {
    const { data, error } = await supabase
      .from('tasks')
      .update({ ...taskData, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data || undefined;
  }

  async deleteTask(id) {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id);
    
    return !error;
  }

  async getTasksBySubject(subjectId) {
    const { data, error } = await supabase
      .from('tasks')
      .select(`
        *,
        subject:subjects(*)
      `)
      .eq('subject_id', subjectId);
    
    if (error) throw error;
    return data || [];
  }

  // ===== GRADES =====
  async getGrades() {
    const { data, error } = await supabase
      .from('grades')
      .select(`
        *,
        subject:subjects(*)
      `);
    
    if (error) throw error;
    return data || [];
  }

  async getGradeById(id) {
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

  async createGrade(gradeData) {
    const grade = {
      id: randomUUID(),
      ...gradeData,
      created_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('grades')
      .insert(grade)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async updateGrade(id, gradeData) {
    const { data, error } = await supabase
      .from('grades')
      .update(gradeData)
      .eq('id', id)
      .select()
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data || undefined;
  }

  async deleteGrade(id) {
    const { error } = await supabase
      .from('grades')
      .delete()
      .eq('id', id);
    
    return !error;
  }

  async getGradesBySubject(subjectId) {
    const { data, error } = await supabase
      .from('grades')
      .select(`
        *,
        subject:subjects(*)
      `)
      .eq('subject_id', subjectId);
    
    if (error) throw error;
    return data || [];
  }

  async calculateSubjectAverage(subjectId) {
    const { data, error } = await supabase
      .from('grades')
      .select('value')
      .eq('subject_id', subjectId);

    if (error) throw error;
    if (!data || data.length === 0) return null;

    const sum = data.reduce((acc, grade) => acc + grade.value, 0);
    return sum / data.length;
  }

  // ===== STUDY PLANS =====
  async getStudyPlans() {
    const { data, error } = await supabase
      .from('study_plans')
      .select('*');
    
    if (error) throw error;
    return data || [];
  }

  async getStudyPlanById(id) {
    const { data, error } = await supabase
      .from('study_plans')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data || undefined;
  }

  async createStudyPlan(planData) {
    const studyPlan = {
      id: randomUUID(),
      ...planData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('study_plans')
      .insert(studyPlan)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async updateStudyPlan(id, planData) {
    const { data, error } = await supabase
      .from('study_plans')
      .update({ ...planData, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data || undefined;
  }

  async deleteStudyPlan(id) {
    const { error } = await supabase
      .from('study_plans')
      .delete()
      .eq('id', id);
    
    return !error;
  }

  async getStudyPlan(classId) {
    const { data, error } = await supabase
      .from('study_plans')
      .select('*')
      .eq('class_id', classId)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data || undefined;
  }

  async createOrUpdateStudyPlan(classId, planData) {
    // Verifica se já existe um plano para esta aula
    const existingPlan = await this.getStudyPlan(classId);
    
    if (existingPlan) {
      // Atualiza o plano existente
      const { data, error } = await supabase
        .from('study_plans')
        .update({ ...planData, updated_at: new Date() })
        .eq('class_id', classId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } else {
      // Cria um novo plano
      const plan = {
        id: randomUUID(),
        class_id: classId,
        ...planData,
        created_at: new Date(),
        updated_at: new Date(),
      };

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