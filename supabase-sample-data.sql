-- Script para inserir dados de exemplo de forma segura
-- Execute este script APÓS aplicar o supabase-schema-compatible.sql

-- IMPORTANTE: A tabela 'users' é gerenciada pelo sistema de autenticação do Supabase
-- Não podemos inserir dados diretamente nela devido ao Row Level Security (RLS)
-- Vamos usar um user_id fixo (1) para os dados de exemplo

DO $$
DECLARE
    sample_user_id BIGINT := 1; -- ID fixo para dados de exemplo
    subject_anat_id BIGINT;
    subject_fisio_id BIGINT;
    subject_bioq_id BIGINT;
BEGIN
    RAISE NOTICE 'Usando user_id fixo: %', sample_user_id;
    
    -- Inserir matérias usando o ID do usuário (sem ON CONFLICT para evitar problemas)
    -- Verificar se já existem antes de inserir
    
    -- Anatomia
    SELECT id INTO subject_anat_id FROM subjects WHERE code = 'ANAT101' AND user_id = sample_user_id;
    IF subject_anat_id IS NULL THEN
        INSERT INTO subjects (name, code, description, credits, user_id) 
        VALUES ('Anatomia Humana', 'ANAT101', 'Estudo da estrutura do corpo humano', 6, sample_user_id)
        RETURNING id INTO subject_anat_id;
        RAISE NOTICE 'Matéria Anatomia criada com ID: %', subject_anat_id;
    ELSE
        RAISE NOTICE 'Matéria Anatomia já existe com ID: %', subject_anat_id;
    END IF;
    
    -- Fisiologia
    SELECT id INTO subject_fisio_id FROM subjects WHERE code = 'FISIO101' AND user_id = sample_user_id;
    IF subject_fisio_id IS NULL THEN
        INSERT INTO subjects (name, code, description, credits, user_id) 
        VALUES ('Fisiologia', 'FISIO101', 'Estudo das funções dos órgãos e sistemas', 6, sample_user_id)
        RETURNING id INTO subject_fisio_id;
        RAISE NOTICE 'Matéria Fisiologia criada com ID: %', subject_fisio_id;
    ELSE
        RAISE NOTICE 'Matéria Fisiologia já existe com ID: %', subject_fisio_id;
    END IF;
    
    -- Bioquímica
    SELECT id INTO subject_bioq_id FROM subjects WHERE code = 'BIOQ101' AND user_id = sample_user_id;
    IF subject_bioq_id IS NULL THEN
        INSERT INTO subjects (name, code, description, credits, user_id) 
        VALUES ('Bioquímica', 'BIOQ101', 'Estudo dos processos químicos nos organismos vivos', 4, sample_user_id)
        RETURNING id INTO subject_bioq_id;
        RAISE NOTICE 'Matéria Bioquímica criada com ID: %', subject_bioq_id;
    ELSE
        RAISE NOTICE 'Matéria Bioquímica já existe com ID: %', subject_bioq_id;
    END IF;
    
    -- Inserir tarefas usando os IDs das matérias
    -- Verificar se já existem antes de inserir
    
    IF NOT EXISTS (SELECT 1 FROM tasks WHERE title = 'Estudar sistema cardiovascular' AND user_id = sample_user_id) THEN
        INSERT INTO tasks (title, description, subject_id, user_id, due_date, priority, type) 
        VALUES ('Estudar sistema cardiovascular', 'Revisar anatomia e fisiologia do coração', 
                subject_anat_id, sample_user_id, CURRENT_DATE + INTERVAL '7 days', 'high', 'study');
        RAISE NOTICE 'Tarefa "Estudar sistema cardiovascular" criada';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM tasks WHERE title = 'Prova de Bioquímica' AND user_id = sample_user_id) THEN
        INSERT INTO tasks (title, description, subject_id, user_id, due_date, priority, type) 
        VALUES ('Prova de Bioquímica', 'Prova sobre metabolismo de carboidratos', 
                subject_bioq_id, sample_user_id, CURRENT_DATE + INTERVAL '14 days', 'high', 'exam');
        RAISE NOTICE 'Tarefa "Prova de Bioquímica" criada';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM tasks WHERE title = 'Relatório de laboratório' AND user_id = sample_user_id) THEN
        INSERT INTO tasks (title, description, subject_id, user_id, due_date, priority, type) 
        VALUES ('Relatório de laboratório', 'Relatório do experimento de pressão arterial', 
                subject_fisio_id, sample_user_id, CURRENT_DATE + INTERVAL '3 days', 'medium', 'assignment');
        RAISE NOTICE 'Tarefa "Relatório de laboratório" criada';
    END IF;
    
    RAISE NOTICE 'Dados de exemplo inseridos com sucesso!';
END $$;