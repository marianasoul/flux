import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { testSupabaseConnection } from './config/supabase.js';
import { registerRoutes } from "./server/routes.js";

// Configurar dotenv
dotenv.config();

// Testar conexão com Supabase
testSupabaseConnection();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Middleware para processar JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir arquivos estáticos da pasta public
app.use(express.static(path.join(__dirname, 'public')));

// Servir assets do cliente (React build)
app.use('/assets', express.static(path.join(__dirname, 'client', 'dist', 'public', 'assets')));

// Rotas para servir páginas HTML estáticas
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/cronograma', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'cronograma.html'));
});

app.get('/agenda', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'agenda.html'));
});

app.get('/planejamento', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'planejamento.html'));
});

app.get('/progresso', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'progresso.html'));
});

app.get('/disciplinas', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'disciplinas.html'));
});

app.get('/professores', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'professores.html'));
});

app.get('/semestre', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'semestre.html'));
});

app.get('/perfil', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'perfil.html'));
});

// Registrar todas as rotas da API e iniciar servidor
registerRoutes(app).then(server => {
  server.listen(PORT, () => {
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
    console.log(`📱 Acesse: http://localhost:${PORT}`);
  });
}).catch(error => {
  console.error('Erro ao inicializar servidor:', error);
  process.exit(1);
});
