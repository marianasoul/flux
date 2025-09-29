import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, decimal, bigserial, bigint, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const taskStatusEnum = pgEnum('task_status', ['Pendente', 'Em Andamento', 'Concluído']);
export const classTypeEnum = pgEnum('class_type', ['Aula Expositiva', 'Laboratório', 'SBE', 'TBL']);
export const dayOfWeekEnum = pgEnum('day_of_week', ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']);
export const userRoleEnum = pgEnum('user_role', ['student', 'admin']);

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  phone: text("phone"),
  currentSemester: integer("current_semester").default(1),
  course: text("course").default('Medicina'),
  university: text("university"),
  bio: text("bio"),
  role: userRoleEnum("role").notNull().default('student'),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Subjects table
export const subjects = pgTable("subjects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text("name").notNull(),
  code: text("code"),
  color: text("color").notNull().default('#2563EB'),
  semester: integer("semester").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Classes table (fixed weekly schedule)
export const classes = pgTable("classes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  subjectId: varchar("subject_id").notNull().references(() => subjects.id, { onDelete: 'cascade' }),
  dayOfWeek: dayOfWeekEnum("day_of_week").notNull(),
  startTime: text("start_time").notNull(), // Format: "HH:MM"
  endTime: text("end_time").notNull(), // Format: "HH:MM"
  type: classTypeEnum("type").notNull(),
  location: text("location"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Tasks table (dynamic study tasks)
export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: text("title").notNull(),
  description: text("description"),
  subjectId: varchar("subject_id").references(() => subjects.id, { onDelete: 'cascade' }),
  classId: varchar("class_id").references(() => classes.id, { onDelete: 'set null' }),
  status: taskStatusEnum("status").notNull().default('Pendente'),
  dueDate: timestamp("due_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Grades table
export const grades = pgTable("grades", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  subjectId: varchar("subject_id").notNull().references(() => subjects.id, { onDelete: 'cascade' }),
  examName: text("exam_name").notNull(),
  score: decimal("score", { precision: 4, scale: 2 }).notNull(),
  maxScore: decimal("max_score", { precision: 4, scale: 2 }).notNull().default('10.00'),
  weight: decimal("weight", { precision: 5, scale: 2 }).notNull().default('1.00'), // Weight as percentage
  examDate: timestamp("exam_date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Professors table
export const professors = pgTable("professors", {
  id: bigserial("id", { mode: "bigint" }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }),
  phone: varchar("phone", { length: 20 }),
  department: varchar("department", { length: 255 }),
  specialization: text("specialization"),
  bio: text("bio"),
  officeLocation: varchar("office_location", { length: 255 }),
  officeHours: text("office_hours"),
  userId: bigint("user_id", { mode: "bigint" }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Study Plans table
export const studyPlans = pgTable("study_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  classId: varchar("class_id").notNull().references(() => classes.id, { onDelete: 'cascade' }),
  preStudy: text("pre_study"),
  postStudy: text("post_study"),
  resources: text("resources"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSubjectSchema = createInsertSchema(subjects).omit({
  id: true,
  createdAt: true,
});

export const insertClassSchema = createInsertSchema(classes).omit({
  id: true,
  createdAt: true,
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertGradeSchema = createInsertSchema(grades).omit({
  id: true,
  createdAt: true,
});

export const insertProfessorSchema = createInsertSchema(professors).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStudyPlanSchema = createInsertSchema(studyPlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Type exports
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertSubject = z.infer<typeof insertSubjectSchema>;
export type InsertClass = z.infer<typeof insertClassSchema>;
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type InsertGrade = z.infer<typeof insertGradeSchema>;
export type InsertProfessor = z.infer<typeof insertProfessorSchema>;
export type InsertStudyPlan = z.infer<typeof insertStudyPlanSchema>;

export type User = typeof users.$inferSelect;
export type Subject = typeof subjects.$inferSelect;
export type Class = typeof classes.$inferSelect;
export type Task = typeof tasks.$inferSelect;
export type Grade = typeof grades.$inferSelect;
export type Professor = typeof professors.$inferSelect;
export type StudyPlan = typeof studyPlans.$inferSelect;

// Extended types for API responses
export type ClassWithSubject = Class & {
  subject: Subject;
};

export type TaskWithSubject = Task & {
  subject: Subject | null;
  class: Class | null;
};

export type GradeWithSubject = Grade & {
  subject: Subject;
};

export type SubjectWithStats = Subject & {
  completedTasks: number;
  totalTasks: number;
  averageGrade: number | null;
  weeklyClasses: number;
};
