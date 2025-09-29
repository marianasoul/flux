import { z } from "zod";

// Schemas de validação para inserção de dados
export const insertUserSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
  phone: z.string().optional(),
  currentSemester: z.number().int().min(1).max(12).default(1),
  course: z.string().default('Medicina'),
  university: z.string().optional(),
  bio: z.string().optional(),
  role: z.enum(['student', 'admin']).default('student'),
});

export const insertSubjectSchema = z.object({
  name: z.string().min(1, "Nome da disciplina é obrigatório"),
  code: z.string().optional(),
  description: z.string().optional(),
  credits: z.number().int().min(0).default(0),
  user_id: z.number().int().min(1, "ID do usuário é obrigatório"),
});

export const insertClassSchema = z.object({
  title: z.string().min(1, "Título da aula é obrigatório"),
  description: z.string().optional(),
  subject_id: z.number().int().min(1, "ID da disciplina é obrigatório"),
  user_id: z.number().int().min(1, "ID do usuário é obrigatório"),
  date: z.string().optional(),
  start_time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Formato de hora inválido (HH:MM)"),
  end_time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Formato de hora inválido (HH:MM)"),
  location: z.string().optional(),
  type: z.string().default('lecture'),
  status: z.string().default('scheduled'),
});

export const insertTaskSchema = z.object({
  title: z.string().min(1, "Título da tarefa é obrigatório"),
  description: z.string().optional(),
  subject_id: z.number().int().optional(),
  user_id: z.number().int().min(1, "ID do usuário é obrigatório"),
  due_date: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  status: z.enum(['pending', 'in_progress', 'completed']).default('pending'),
  type: z.enum(['assignment', 'study', 'exam', 'project']).default('assignment'),
  estimated_hours: z.number().int().min(0).default(0),
});

export const insertGradeSchema = z.object({
  user_id: z.number().int().min(1, "ID do usuário é obrigatório"),
  subject_id: z.number().int().min(1, "ID da disciplina é obrigatório"),
  task_id: z.number().int().optional(),
  grade: z.number().min(0, "Nota não pode ser negativa"),
  max_grade: z.number().min(0.01, "Nota máxima deve ser maior que zero").default(100),
  weight: z.number().min(0.01, "Peso deve ser maior que zero").default(1),
  type: z.enum(['exam', 'assignment', 'quiz', 'project']).default('exam'),
  description: z.string().optional(),
  date_received: z.string().optional(),
});

export const insertProfessorSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  email: z.string().email("Email inválido").optional(),
  phone: z.string().optional(),
  department: z.string().optional(),
  specialization: z.string().optional(),
  bio: z.string().optional(),
  officeLocation: z.string().optional(),
  officeHours: z.string().optional(),
  userId: z.number().int().optional(),
});

export const insertStudyPlanSchema = z.object({
  title: z.string().min(1, "Título é obrigatório"),
  description: z.string().optional(),
  user_id: z.number().int().min(1, "ID do usuário é obrigatório"),
  subject_id: z.number().int().min(1, "ID da disciplina é obrigatório"),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
  total_hours: z.number().int().min(0).default(0),
  status: z.enum(['active', 'completed', 'paused']).default('active'),
});