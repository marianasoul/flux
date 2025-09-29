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
      
      // Verificar se o usuário já existe
      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ error: "Usuário já existe com este email" });
      }

      // Hash da senha
      const hashedPassword = await bcrypt.hash(validatedData.password, 10);
      
      // Criar usuário
      const userData = {
        ...validatedData,
        password: hashedPassword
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
        user: { id: user.id, name: user.name, email: user.email },
        token
      });
    } catch (error) {
      console.error("Erro no registro:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dados inválidos", details: error.errors });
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

      // Buscar usuário
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "Credenciais inválidas" });
      }

      // Verificar senha
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Credenciais inválidas" });
      }

      // Gerar token JWT
      const token = jwt.sign(
        { userId: user.id, email: user.email },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        message: "Login realizado com sucesso",
        user: { id: user.id, name: user.name, email: user.email },
        token
      });
    } catch (error) {
      console.error("Erro no login:", error);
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

  return createServer(app);
}