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
  userId: z.string().uuid("ID do usuário inválido"),
  name: z.string().min(1, "Nome da disciplina é obrigatório"),
  code: z.string().optional(),
  color: z.string().default('#2563EB'),
  semester: z.number().int().min(1).max(12),
});

export const insertClassSchema = z.object({
  subjectId: z.string().uuid("ID da disciplina inválido"),
  dayOfWeek: z.enum(['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Formato de hora inválido (HH:MM)"),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Formato de hora inválido (HH:MM)"),
  type: z.enum(['Aula Expositiva', 'Laboratório', 'SBE', 'TBL']),
  location: z.string().optional(),
});

export const insertTaskSchema = z.object({
  userId: z.string().uuid("ID do usuário inválido"),
  title: z.string().min(1, "Título da tarefa é obrigatório"),
  description: z.string().optional(),
  subjectId: z.string().uuid().optional(),
  classId: z.string().uuid().optional(),
  status: z.enum(['Pendente', 'Em Andamento', 'Concluído']).default('Pendente'),
  dueDate: z.string().datetime().optional(),
});

export const insertGradeSchema = z.object({
  userId: z.string().uuid("ID do usuário inválido"),
  subjectId: z.string().uuid("ID da disciplina inválido"),
  examName: z.string().min(1, "Nome da avaliação é obrigatório"),
  score: z.number().min(0, "Nota não pode ser negativa"),
  maxScore: z.number().min(0.01, "Nota máxima deve ser maior que zero").default(10),
  weight: z.number().min(0.01, "Peso deve ser maior que zero").default(1),
  examDate: z.string().datetime(),
});

export const insertStudyPlanSchema = z.object({
  classId: z.string().uuid("ID da aula inválido"),
  preStudy: z.string().optional(),
  postStudy: z.string().optional(),
  resources: z.string().optional(),
  notes: z.string().optional(),
});