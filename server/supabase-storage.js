import { supabase } from "../config/supabase.js";
import { randomUUID } from "crypto";

export class SupabaseStorage {
  
  // ===== USERS =====
  // Métodos simplificados - não precisamos de getUsers, getUserById, updateUser, deleteUser
  // para o funcionamento básico de registro e login

  async loginUser(email, password) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password
      });
      
      if (error) {
        console.log('Erro no login:', error.message);
        
        if (error.message.includes('Email not confirmed')) {
          return { 
            success: false, 
            error: 'Email não confirmado. Verifique sua caixa de entrada e confirme seu email antes de fazer login.',
            needsEmailConfirmation: true 
          };
        }
        
        return { success: false, error: 'Credenciais inválidas' };
      }
      
      return { success: true, user: data.user };
    } catch (error) {
      console.error('Erro ao fazer login:', error);
      return { success: false, error: 'Erro interno do servidor' };
    }
  }

  // Métodos para usuários usando Auth API regular
  async getUserByEmail(email) {
    try {
      // Tentamos fazer signup para verificar se o email já existe
      // Se o email já existir, o Supabase retornará um erro específico
      const { data, error } = await supabase.auth.signUp({
        email: email,
        password: 'temp_password_for_check_only'
      });
      
      if (error) {
        // Se o erro indica que o usuário já existe
        if (error.message.includes('User already registered') || 
            error.message.includes('already been registered') ||
            error.message.includes('already registered')) {
          return { email: email, exists: true };
        }
        
        // Se é outro tipo de erro, assumimos que o usuário não existe
        console.log('Erro na verificação de email:', error.message);
        return null;
      }
      
      // Se chegou aqui, o signup foi bem-sucedido, mas não queremos manter este usuário
      // Vamos retornar null para indicar que o email está disponível
      return null;
    } catch (error) {
      console.error('Erro ao buscar usuário por email:', error);
      return null;
    }
  }

  async createUser(userData) {
    try {
      const { data, error } = await supabase.auth.signUp({
        email: userData.email,
        password: userData.password,
        options: {
          emailRedirectTo: undefined, // Não redirecionar
          emailConfirmation: false, // Desabilitar confirmação de email
          data: {
            name: userData.name,
            phone: userData.phone,
            current_semester: userData.current_semester,
            course: userData.course,
            university: userData.university,
            bio: userData.bio,
            role: userData.role || 'student'
          }
        }
      });
      
      if (error) {
        // Tratar erro de usuário já existente
        if (error.message.includes('User already registered') || 
            error.message.includes('already been registered') ||
            error.message.includes('already registered')) {
          const duplicateError = new Error('Usuário já existe com este email');
          duplicateError.code = 'USER_ALREADY_EXISTS';
          throw duplicateError;
        }
        throw error;
      }
      
      return data.user;
    } catch (error) {
      console.error('Erro ao criar usuário:', error);
      throw error;
    }
  }

  async getUsers() {
    try {
      // Como não temos uma tabela de usuários personalizada e não temos privilégios de admin,
      // retornamos uma mensagem informativa
      return { message: "Listagem de usuários requer privilégios de administrador" };
    } catch (error) {
      console.error('Erro ao buscar usuários:', error);
      throw error;
    }
  }

  async getUserById(id) {
    try {
      // Como não temos privilégios de admin, retornamos uma mensagem informativa
      return { message: "Busca de usuário por ID requer privilégios de administrador", id: id };
    } catch (error) {
      console.error('Erro ao buscar usuário:', error);
      throw error;
    }
  }

  async updateUser(id, userData) {
    try {
      const updateData = {
        user_metadata: {
          name: userData.name,
          phone: userData.phone,
          current_semester: userData.current_semester,
          course: userData.course,
          university: userData.university,
          bio: userData.bio,
          role: userData.role
        }
      };

      if (userData.email) {
        updateData.email = userData.email;
      }

      if (userData.password) {
        updateData.password = userData.password;
      }

      const { data, error } = await supabase.auth.admin.updateUserById(id, updateData);
      
      if (error) throw error;
      return data.user;
    } catch (error) {
      console.error('Erro ao atualizar usuário:', error);
      throw error;
    }
  }

  async deleteUser(id) {
    try {
      const { error } = await supabase.auth.admin.deleteUser(id);
      
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Erro ao deletar usuário:', error);
      throw error;
    }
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

  // ===== PROFESSORS =====
  
  async getProfessors() {
    try {
      const { data, error } = await supabase
        .from('professors')
        .select('*')
        .order('name');
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao buscar professores:', error);
      throw error;
    }
  }

  async getProfessorById(id) {
    try {
      const { data, error } = await supabase
        .from('professors')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao buscar professor:', error);
      throw error;
    }
  }

  async createProfessor(professorData) {
    try {
      const { data, error } = await supabase
        .from('professors')
        .insert(professorData)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar professor:', error);
      throw error;
    }
  }

  async updateProfessor(id, professorData) {
    try {
      const { data, error } = await supabase
        .from('professors')
        .update({ ...professorData, updated_at: new Date() })
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao atualizar professor:', error);
      throw error;
    }
  }

  async deleteProfessor(id) {
    try {
      const { error } = await supabase
        .from('professors')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Erro ao deletar professor:', error);
      throw error;
    }
  }

  // ===== SEMESTERS =====
  
  async getSemesters() {
    try {
      const { data, error } = await supabase
        .from('semesters')
        .select('*')
        .order('year', { ascending: false })
        .order('period', { ascending: false });
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao buscar semestres:', error);
      throw error;
    }
  }

  async getSemesterById(id) {
    try {
      const { data, error } = await supabase
        .from('semesters')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao buscar semestre:', error);
      throw error;
    }
  }

  async createSemester(semesterData) {
    try {
      const { data, error } = await supabase
        .from('semesters')
        .insert(semesterData)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar semestre:', error);
      throw error;
    }
  }

  async updateSemester(id, semesterData) {
    try {
      const { data, error } = await supabase
        .from('semesters')
        .update({ ...semesterData, updated_at: new Date() })
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao atualizar semestre:', error);
      throw error;
    }
  }

  async deleteSemester(id) {
    try {
      const { error } = await supabase
        .from('semesters')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Erro ao deletar semestre:', error);
      throw error;
    }
  }

  async getCurrentSemester(userId) {
    try {
      const { data, error } = await supabase
        .from('semesters')
        .select('*')
        .eq('user_id', userId)
        .eq('is_current', true)
        .single();
      
      if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows returned
      return data;
    } catch (error) {
      console.error('Erro ao buscar semestre atual:', error);
      throw error;
    }
  }

  async setCurrentSemester(userId, semesterId) {
    try {
      // Primeiro, remove o flag is_current de todos os semestres do usuário
      await supabase
        .from('semesters')
        .update({ is_current: false })
        .eq('user_id', userId);

      // Depois, define o semestre especificado como atual
      const { data, error } = await supabase
        .from('semesters')
        .update({ is_current: true, updated_at: new Date() })
        .eq('id', semesterId)
        .eq('user_id', userId)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao definir semestre atual:', error);
      throw error;
    }
  }
}