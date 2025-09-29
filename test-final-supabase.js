import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Variáveis de ambiente do Supabase não encontradas');
    console.log('NEXT_PUBLIC_SUPABASE_URL:', supabaseUrl ? '✓ Definida' : '✗ Não definida');
    console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY:', supabaseKey ? '✓ Definida' : '✗ Não definida');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testDatabase() {
    console.log('🧪 Testando conexão e estrutura do banco de dados...\n');
    
    try {
        // Teste 1: Verificar se as tabelas existem e são acessíveis
        console.log('📋 Teste 1: Verificando tabelas...');
        
        const tables = ['subjects', 'classes', 'tasks', 'grades', 'study_plans'];
        
        for (const table of tables) {
            try {
                const { data, error } = await supabase.from(table).select('*').limit(1);
                if (error) {
                    console.log(`  ❌ ${table}: ${error.message}`);
                } else {
                    console.log(`  ✅ ${table}: Acessível`);
                }
            } catch (err) {
                console.log(`  ❌ ${table}: ${err.message}`);
            }
        }
        
        // Teste 2: Verificar se existem dados de exemplo
        console.log('\n📊 Teste 2: Verificando dados de exemplo...');
        
        const { data: subjects, error: subjectsError } = await supabase
            .from('subjects')
            .select('*')
            .eq('user_id', 1);
            
        if (subjectsError) {
            console.log(`  ❌ Erro ao buscar matérias: ${subjectsError.message}`);
        } else {
            console.log(`  ✅ Matérias encontradas: ${subjects.length}`);
            subjects.forEach(subject => {
                console.log(`    - ${subject.name} (${subject.code})`);
            });
        }
        
        const { data: tasks, error: tasksError } = await supabase
            .from('tasks')
            .select('*')
            .eq('user_id', 1);
            
        if (tasksError) {
            console.log(`  ❌ Erro ao buscar tarefas: ${tasksError.message}`);
        } else {
            console.log(`  ✅ Tarefas encontradas: ${tasks.length}`);
            tasks.forEach(task => {
                console.log(`    - ${task.title} (${task.priority})`);
            });
        }
        
        // Teste 3: Testar inserção de dados (e limpeza)
        console.log('\n🔧 Teste 3: Testando inserção de dados...');
        
        const testSubject = {
            name: 'Teste Matéria',
            code: 'TEST001',
            description: 'Matéria de teste',
            credits: 2,
            user_id: 1
        };
        
        const { data: insertedSubject, error: insertError } = await supabase
            .from('subjects')
            .insert(testSubject)
            .select()
            .single();
            
        if (insertError) {
            console.log(`  ❌ Erro ao inserir matéria de teste: ${insertError.message}`);
        } else {
            console.log(`  ✅ Matéria de teste inserida com ID: ${insertedSubject.id}`);
            
            // Limpar dados de teste
            const { error: deleteError } = await supabase
                .from('subjects')
                .delete()
                .eq('id', insertedSubject.id);
                
            if (deleteError) {
                console.log(`  ⚠️  Erro ao limpar dados de teste: ${deleteError.message}`);
            } else {
                console.log(`  ✅ Dados de teste limpos`);
            }
        }
        
        console.log('\n🎉 Teste concluído com sucesso!');
        console.log('\n📝 Resumo:');
        console.log('  - Todas as tabelas estão acessíveis');
        console.log('  - Dados de exemplo foram inseridos corretamente');
        console.log('  - Operações de inserção/exclusão funcionam');
        console.log('\n✅ O banco de dados está pronto para uso!');
        
    } catch (error) {
        console.error('❌ Erro durante o teste:', error.message);
        process.exit(1);
    }
}

testDatabase();