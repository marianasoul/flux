-- ===== SCHEMA DO MEDSTUDIOS PARA SUPABASE =====
-- Execute este script no SQL Editor do Supabase

-- Tabela de usuários
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  current_semester INTEGER DEFAULT 1,
  course VARCHAR(255) DEFAULT 'Medicina',
  university VARCHAR(255),
  bio TEXT,
  role VARCHAR(50) DEFAULT 'student',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de disciplinas/matérias
CREATE TABLE IF NOT EXISTS subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  code VARCHAR(50),
  color VARCHAR(7) DEFAULT '#2563EB',
  semester INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de aulas
CREATE TABLE IF NOT EXISTS classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  date DATE NOT NULL,
  start_time TIME,
  end_time TIME,
  location VARCHAR(255),
  type VARCHAR(50) DEFAULT 'Teórica',
  status VARCHAR(50) DEFAULT 'Agendada',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de tarefas
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  due_date DATE NOT NULL,
  priority VARCHAR(50) DEFAULT 'Média',
  status VARCHAR(50) DEFAULT 'Pendente',
  type VARCHAR(50) DEFAULT 'Estudo',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de notas
CREATE TABLE IF NOT EXISTS grades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  value DECIMAL(4,2) NOT NULL,
  max_value DECIMAL(4,2) DEFAULT 10.00,
  weight DECIMAL(3,2) DEFAULT 1.00,
  date DATE NOT NULL,
  type VARCHAR(50) DEFAULT 'Prova',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de professores
CREATE TABLE IF NOT EXISTS professors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  department TEXT NOT NULL,
  specialization TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de planos de estudo
CREATE TABLE IF NOT EXISTS study_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
  topics TEXT[],
  study_time INTEGER DEFAULT 60,
  difficulty VARCHAR(50) DEFAULT 'Médio',
  resources TEXT[],
  notes TEXT,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_subjects_user_id ON subjects(user_id);
CREATE INDEX IF NOT EXISTS idx_classes_subject_id ON classes(subject_id);
CREATE INDEX IF NOT EXISTS idx_tasks_subject_id ON tasks(subject_id);
CREATE INDEX IF NOT EXISTS idx_grades_subject_id ON grades(subject_id);
CREATE INDEX IF NOT EXISTS idx_professors_user_id ON professors(user_id);
CREATE INDEX IF NOT EXISTS idx_study_plans_class_id ON study_plans(class_id);

-- Políticas de segurança RLS (Row Level Security)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE professors ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_plans ENABLE ROW LEVEL SECURITY;

-- Políticas para usuários (cada usuário só vê seus próprios dados)
CREATE POLICY "Users can view own profile" ON users FOR SELECT USING (auth.uid()::text = id::text);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid()::text = id::text);

CREATE POLICY "Users can view own subjects" ON subjects FOR ALL USING (auth.uid()::text = user_id::text);
CREATE POLICY "Users can view own classes" ON classes FOR ALL USING (
  EXISTS (SELECT 1 FROM subjects WHERE subjects.id = classes.subject_id AND subjects.user_id::text = auth.uid()::text)
);
CREATE POLICY "Users can view own tasks" ON tasks FOR ALL USING (
  EXISTS (SELECT 1 FROM subjects WHERE subjects.id = tasks.subject_id AND subjects.user_id::text = auth.uid()::text)
);
CREATE POLICY "Users can view own grades" ON grades FOR ALL USING (
  EXISTS (SELECT 1 FROM subjects WHERE subjects.id = grades.subject_id AND subjects.user_id::text = auth.uid()::text)
);
CREATE POLICY "Users can view own professors" ON professors FOR ALL USING (auth.uid()::text = user_id::text);
CREATE POLICY "Users can view own study plans" ON study_plans FOR ALL USING (
  EXISTS (
    SELECT 1 FROM classes 
    JOIN subjects ON subjects.id = classes.subject_id 
    WHERE classes.id = study_plans.class_id AND subjects.user_id::text = auth.uid()::text
  )
);

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para atualizar updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_professors_updated_at BEFORE UPDATE ON professors FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_study_plans_updated_at BEFORE UPDATE ON study_plans FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Inserir dados de exemplo (opcional)
INSERT INTO users (id, name, email, password, phone, current_semester, course, university, bio, role) VALUES
('550e8400-e29b-41d4-a716-446655440000', 'João Silva', 'joao.silva@medstudios.com', '$2a$10$hashedpassword', '(11) 99999-9999', 6, 'Medicina', 'Universidade Federal', 'Estudante de medicina apaixonado por anatomia e fisiologia', 'student')
ON CONFLICT (email) DO NOTHING;

INSERT INTO subjects (id, user_id, name, code, color, semester) VALUES
('550e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440000', 'Anatomia', 'ANA001', '#2563EB', 6),
('550e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440000', 'Fisiologia', 'FIS001', '#DC2626', 6),
('550e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440000', 'Farmacologia', 'FAR001', '#059669', 6)
ON CONFLICT (id) DO NOTHING;