import express from "express";
import { createServer } from "http";
import { SupabaseStorage } from "./supabase-storage.js";
import { insertUserSchema, insertSubjectSchema, insertClassSchema, insertTaskSchema, insertGradeSchema } from "../shared/schema.js";
import { z } from "zod";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Inicializar storage do Supabase
const storage = new SupabaseStorage();

export async function registerRoutes(app) {
  const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key';

  // Middleware de autenticação
  const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Token de acesso requerido' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
      if (err) {
        return res.status(403).json({ error: 'Token inválido' });
      }
      req.user = user;
      next();
    });
  };

  // ===== ROTAS DE AUTENTICAÇÃO =====

  // Registro de usuário
  app.post("/api/register", async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      
      // Criar usuário diretamente - o Supabase lidará com duplicatas
      const userData = {
        ...validatedData,
        password: validatedData.password // Supabase lida com hash automaticamente
      };
      
      const user = await storage.createUser(userData);
      
      // Gerar token JWT
      const token = jwt.sign(
        { userId: user.id, email: user.email },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.status(201).json({
        message: "Usuário criado com sucesso",
        user: {
          id: user.id,
          name: user.user_metadata?.name || userData.name,
          email: user.email,
          role: user.user_metadata?.role || 'student'
        },
        token
      });
    } catch (error) {
      console.error("Erro no registro:", error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: "Dados inválidos",
          details: error.errors
        });
      }
      
      if (error.code === 'USER_ALREADY_EXISTS') {
        return res.status(400).json({ error: error.message });
      }
      
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Login de usuário
  app.post("/api/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: "Email e senha são obrigatórios" });
      }

      // Fazer login usando Supabase Auth
      const loginResult = await storage.loginUser(email, password);
      
      if (!loginResult.success) {
        const statusCode = loginResult.needsEmailConfirmation ? 400 : 401;
        return res.status(statusCode).json({ error: loginResult.error });
      }

      // Gerar token JWT
      const token = jwt.sign(
        { userId: loginResult.user.id, email: loginResult.user.email },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        message: "Login realizado com sucesso",
        user: {
          id: loginResult.user.id,
          name: loginResult.user.user_metadata?.name || 'Usuário',
          email: loginResult.user.email,
          role: loginResult.user.user_metadata?.role || 'student'
        },
        token
      });
    } catch (error) {
      console.error("Erro no login:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Login de teste (sem confirmação de email)
  app.post("/api/test-login", async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: "Email e senha são obrigatórios" });
      }

      // Para teste, aceitar qualquer email/senha válidos
      if (email === "teste@teste.com" && password === "123456") {
        // Gerar token JWT com dados de teste
        const token = jwt.sign(
          { userId: 1, email: "teste@teste.com" },
          JWT_SECRET,
          { expiresIn: '24h' }
        );

        res.json({
          message: "Login de teste realizado com sucesso",
          user: {
            id: 1,
            name: "Usuário Teste",
            email: "teste@teste.com",
            role: "student"
          },
          token
        });
      } else {
        res.status(401).json({ error: "Credenciais inválidas" });
      }
    } catch (error) {
      console.error("Erro no login de teste:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // ===== ROTAS DE USUÁRIOS =====

  app.get("/api/users", authenticateToken, async (req, res) => {
    try {
      const users = await storage.getUsers();
      res.json(users);
    } catch (error) {
      console.error("Erro ao buscar usuários:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.get("/api/users/:id", authenticateToken, async (req, res) => {
    try {
      const user = await storage.getUserById(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "Usuário não encontrado" });
      }
      res.json(user);
    } catch (error) {
      console.error("Erro ao buscar usuário:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.put("/api/users/:id", authenticateToken, async (req, res) => {
    try {
      const validatedData = insertUserSchema.partial().parse(req.body);
      const user = await storage.updateUser(req.params.id, validatedData);
      if (!user) {
        return res.status(404).json({ error: "Usuário não encontrado" });
      }
      res.json(user);
    } catch (error) {
      console.error("Erro ao atualizar usuário:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dados inválidos", details: error.errors });
      }
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.delete("/api/users/:id", authenticateToken, async (req, res) => {
    try {
      const success = await storage.deleteUser(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Usuário não encontrado" });
      }
      res.json({ message: "Usuário deletado com sucesso" });
    } catch (error) {
      console.error("Erro ao deletar usuário:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // ===== ROTAS DE DISCIPLINAS =====

  app.get("/api/subjects", authenticateToken, async (req, res) => {
    try {
      const subjects = await storage.getSubjects();
      res.json(subjects);
    } catch (error) {
      console.error("Erro ao buscar disciplinas:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.post("/api/subjects", authenticateToken, async (req, res) => {
    try {
      const validatedData = insertSubjectSchema.parse(req.body);
      const subject = await storage.createSubject(validatedData);
      res.status(201).json(subject);
    } catch (error) {
      console.error("Erro ao criar disciplina:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dados inválidos", details: error.errors });
      }
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.get("/api/subjects/:id", authenticateToken, async (req, res) => {
    try {
      const subject = await storage.getSubjectById(req.params.id);
      if (!subject) {
        return res.status(404).json({ error: "Disciplina não encontrada" });
      }
      res.json(subject);
    } catch (error) {
      console.error("Erro ao buscar disciplina:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.put("/api/subjects/:id", authenticateToken, async (req, res) => {
    try {
      const validatedData = insertSubjectSchema.partial().parse(req.body);
      const subject = await storage.updateSubject(req.params.id, validatedData);
      if (!subject) {
        return res.status(404).json({ error: "Disciplina não encontrada" });
      }
      res.json(subject);
    } catch (error) {
      console.error("Erro ao atualizar disciplina:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dados inválidos", details: error.errors });
      }
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.delete("/api/subjects/:id", authenticateToken, async (req, res) => {
    try {
      const success = await storage.deleteSubject(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Disciplina não encontrada" });
      }
      res.json({ message: "Disciplina deletada com sucesso" });
    } catch (error) {
      console.error("Erro ao deletar disciplina:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // ===== ROTAS DE AULAS =====

  app.get("/api/classes", authenticateToken, async (req, res) => {
    try {
      const classes = await storage.getClasses();
      res.json(classes);
    } catch (error) {
      console.error("Erro ao buscar aulas:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.post("/api/classes", authenticateToken, async (req, res) => {
    try {
      const validatedData = insertClassSchema.parse(req.body);
      const classItem = await storage.createClass(validatedData);
      res.status(201).json(classItem);
    } catch (error) {
      console.error("Erro ao criar aula:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dados inválidos", details: error.errors });
      }
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.get("/api/classes/:id", authenticateToken, async (req, res) => {
    try {
      const classItem = await storage.getClassById(req.params.id);
      if (!classItem) {
        return res.status(404).json({ error: "Aula não encontrada" });
      }
      res.json(classItem);
    } catch (error) {
      console.error("Erro ao buscar aula:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.put("/api/classes/:id", authenticateToken, async (req, res) => {
    try {
      const validatedData = insertClassSchema.partial().parse(req.body);
      const classItem = await storage.updateClass(req.params.id, validatedData);
      if (!classItem) {
        return res.status(404).json({ error: "Aula não encontrada" });
      }
      res.json(classItem);
    } catch (error) {
      console.error("Erro ao atualizar aula:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dados inválidos", details: error.errors });
      }
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.delete("/api/classes/:id", authenticateToken, async (req, res) => {
    try {
      const success = await storage.deleteClass(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Aula não encontrada" });
      }
      res.json({ message: "Aula deletada com sucesso" });
    } catch (error) {
      console.error("Erro ao deletar aula:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // ===== ROTAS DE TAREFAS =====

  app.get("/api/tasks", authenticateToken, async (req, res) => {
    try {
      const tasks = await storage.getTasks();
      res.json(tasks);
    } catch (error) {
      console.error("Erro ao buscar tarefas:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.post("/api/tasks", authenticateToken, async (req, res) => {
    try {
      const validatedData = insertTaskSchema.parse(req.body);
      const task = await storage.createTask(validatedData);
      res.status(201).json(task);
    } catch (error) {
      console.error("Erro ao criar tarefa:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dados inválidos", details: error.errors });
      }
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.get("/api/tasks/:id", authenticateToken, async (req, res) => {
    try {
      const task = await storage.getTaskById(req.params.id);
      if (!task) {
        return res.status(404).json({ error: "Tarefa não encontrada" });
      }
      res.json(task);
    } catch (error) {
      console.error("Erro ao buscar tarefa:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.put("/api/tasks/:id", authenticateToken, async (req, res) => {
    try {
      const validatedData = insertTaskSchema.partial().parse(req.body);
      const task = await storage.updateTask(req.params.id, validatedData);
      if (!task) {
        return res.status(404).json({ error: "Tarefa não encontrada" });
      }
      res.json(task);
    } catch (error) {
      console.error("Erro ao atualizar tarefa:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dados inválidos", details: error.errors });
      }
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.delete("/api/tasks/:id", authenticateToken, async (req, res) => {
    try {
      const success = await storage.deleteTask(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Tarefa não encontrada" });
      }
      res.json({ message: "Tarefa deletada com sucesso" });
    } catch (error) {
      console.error("Erro ao deletar tarefa:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // ===== ROTAS DE NOTAS =====

  app.get("/api/grades", authenticateToken, async (req, res) => {
    try {
      const grades = await storage.getGrades();
      res.json(grades);
    } catch (error) {
      console.error("Erro ao buscar notas:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.post("/api/grades", authenticateToken, async (req, res) => {
    try {
      const validatedData = insertGradeSchema.parse(req.body);
      const grade = await storage.createGrade(validatedData);
      res.status(201).json(grade);
    } catch (error) {
      console.error("Erro ao criar nota:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dados inválidos", details: error.errors });
      }
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.get("/api/grades/:id", authenticateToken, async (req, res) => {
    try {
      const grade = await storage.getGradeById(req.params.id);
      if (!grade) {
        return res.status(404).json({ error: "Nota não encontrada" });
      }
      res.json(grade);
    } catch (error) {
      console.error("Erro ao buscar nota:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.put("/api/grades/:id", authenticateToken, async (req, res) => {
    try {
      const validatedData = insertGradeSchema.partial().parse(req.body);
      const grade = await storage.updateGrade(req.params.id, validatedData);
      if (!grade) {
        return res.status(404).json({ error: "Nota não encontrada" });
      }
      res.json(grade);
    } catch (error) {
      console.error("Erro ao atualizar nota:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dados inválidos", details: error.errors });
      }
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.delete("/api/grades/:id", authenticateToken, async (req, res) => {
    try {
      const success = await storage.deleteGrade(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Nota não encontrada" });
      }
      res.json({ message: "Nota deletada com sucesso" });
    } catch (error) {
      console.error("Erro ao deletar nota:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // ===== ROTAS DE PLANOS DE ESTUDO =====

  app.get("/api/study-plans", authenticateToken, async (req, res) => {
    try {
      const studyPlans = await storage.getStudyPlans();
      res.json(studyPlans);
    } catch (error) {
      console.error("Erro ao buscar planos de estudo:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.post("/api/study-plans", authenticateToken, async (req, res) => {
    try {
      const studyPlan = await storage.createStudyPlan(req.body);
      res.status(201).json(studyPlan);
    } catch (error) {
      console.error("Erro ao criar plano de estudo:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.get("/api/study-plans/:id", authenticateToken, async (req, res) => {
    try {
      const studyPlan = await storage.getStudyPlanById(req.params.id);
      if (!studyPlan) {
        return res.status(404).json({ error: "Plano de estudo não encontrado" });
      }
      res.json(studyPlan);
    } catch (error) {
      console.error("Erro ao buscar plano de estudo:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.put("/api/study-plans/:id", authenticateToken, async (req, res) => {
    try {
      const studyPlan = await storage.updateStudyPlan(req.params.id, req.body);
      if (!studyPlan) {
        return res.status(404).json({ error: "Plano de estudo não encontrado" });
      }
      res.json(studyPlan);
    } catch (error) {
      console.error("Erro ao atualizar plano de estudo:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.delete("/api/study-plans/:id", authenticateToken, async (req, res) => {
    try {
      const success = await storage.deleteStudyPlan(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Plano de estudo não encontrado" });
      }
      res.json({ message: "Plano de estudo deletado com sucesso" });
    } catch (error) {
      console.error("Erro ao deletar plano de estudo:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // ===== ROTAS DE PROFESSORES =====

  app.get("/api/professors", authenticateToken, async (req, res) => {
    try {
      const professors = await storage.getProfessors();
      res.json(professors);
    } catch (error) {
      console.error("Erro ao buscar professores:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.post("/api/professors", authenticateToken, async (req, res) => {
    try {
      const professorData = {
        ...req.body,
        user_id: req.user.id // Definir o user_id do usuário autenticado
      };
      const professor = await storage.createProfessor(professorData);
      res.status(201).json(professor);
    } catch (error) {
      console.error("Erro ao criar professor:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.get("/api/professors/:id", authenticateToken, async (req, res) => {
    try {
      const professor = await storage.getProfessorById(req.params.id);
      if (!professor) {
        return res.status(404).json({ error: "Professor não encontrado" });
      }
      res.json(professor);
    } catch (error) {
      console.error("Erro ao buscar professor:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.put("/api/professors/:id", authenticateToken, async (req, res) => {
    try {
      const professor = await storage.updateProfessor(req.params.id, req.body);
      if (!professor) {
        return res.status(404).json({ error: "Professor não encontrado" });
      }
      res.json(professor);
    } catch (error) {
      console.error("Erro ao atualizar professor:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.delete("/api/professors/:id", authenticateToken, async (req, res) => {
    try {
      const success = await storage.deleteProfessor(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Professor não encontrado" });
      }
      res.json({ message: "Professor deletado com sucesso" });
    } catch (error) {
      console.error("Erro ao deletar professor:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // ===== ROTAS DE SEMESTRES =====

  app.get("/api/semesters", authenticateToken, async (req, res) => {
    try {
      const semesters = await storage.getSemesters();
      res.json(semesters);
    } catch (error) {
      console.error("Erro ao buscar semestres:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.post("/api/semesters", authenticateToken, async (req, res) => {
    try {
      const semester = await storage.createSemester(req.body);
      res.status(201).json(semester);
    } catch (error) {
      console.error("Erro ao criar semestre:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.get("/api/semesters/:id", authenticateToken, async (req, res) => {
    try {
      const semester = await storage.getSemesterById(req.params.id);
      if (!semester) {
        return res.status(404).json({ error: "Semestre não encontrado" });
      }
      res.json(semester);
    } catch (error) {
      console.error("Erro ao buscar semestre:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.put("/api/semesters/:id", authenticateToken, async (req, res) => {
    try {
      const semester = await storage.updateSemester(req.params.id, req.body);
      if (!semester) {
        return res.status(404).json({ error: "Semestre não encontrado" });
      }
      res.json(semester);
    } catch (error) {
      console.error("Erro ao atualizar semestre:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.delete("/api/semesters/:id", authenticateToken, async (req, res) => {
    try {
      const success = await storage.deleteSemester(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Semestre não encontrado" });
      }
      res.json({ message: "Semestre deletado com sucesso" });
    } catch (error) {
      console.error("Erro ao deletar semestre:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.get("/api/semesters/current/:userId", authenticateToken, async (req, res) => {
    try {
      const semester = await storage.getCurrentSemester(req.params.userId);
      res.json(semester);
    } catch (error) {
      console.error("Erro ao buscar semestre atual:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  app.put("/api/semesters/current/:userId/:semesterId", authenticateToken, async (req, res) => {
    try {
      const semester = await storage.setCurrentSemester(req.params.userId, req.params.semesterId);
      res.json(semester);
    } catch (error) {
      console.error("Erro ao definir semestre atual:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  return createServer(app);
}