-- Script para remover constraints de chave estrangeira para user_id
-- Execute este script ANTES de aplicar o supabase-schema-compatible.sql

-- Remover constraints de chave estrangeira para user_id se existirem
DO $$
BEGIN
    -- Subjects table
    IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
               WHERE constraint_name = 'subjects_user_id_fkey' 
               AND table_name = 'subjects') THEN
        ALTER TABLE subjects DROP CONSTRAINT subjects_user_id_fkey;
        RAISE NOTICE 'Constraint subjects_user_id_fkey removida';
    END IF;
    
    -- Classes table
    IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
               WHERE constraint_name = 'classes_user_id_fkey' 
               AND table_name = 'classes') THEN
        ALTER TABLE classes DROP CONSTRAINT classes_user_id_fkey;
        RAISE NOTICE 'Constraint classes_user_id_fkey removida';
    END IF;
    
    -- Tasks table
    IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
               WHERE constraint_name = 'tasks_user_id_fkey' 
               AND table_name = 'tasks') THEN
        ALTER TABLE tasks DROP CONSTRAINT tasks_user_id_fkey;
        RAISE NOTICE 'Constraint tasks_user_id_fkey removida';
    END IF;
    
    -- Grades table
    IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
               WHERE constraint_name = 'grades_user_id_fkey' 
               AND table_name = 'grades') THEN
        ALTER TABLE grades DROP CONSTRAINT grades_user_id_fkey;
        RAISE NOTICE 'Constraint grades_user_id_fkey removida';
    END IF;
    
    -- Study_plans table
    IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
               WHERE constraint_name = 'study_plans_user_id_fkey' 
               AND table_name = 'study_plans') THEN
        ALTER TABLE study_plans DROP CONSTRAINT study_plans_user_id_fkey;
        RAISE NOTICE 'Constraint study_plans_user_id_fkey removida';
    END IF;
    
    RAISE NOTICE 'Todas as constraints de user_id foram verificadas e removidas se necessário';
END $$;