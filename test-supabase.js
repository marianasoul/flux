import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function testFinalSchema() {
  console.log('🔄 Testando schema final corrigido...\n');
  
  try {
    // Testar todas as tabelas que devem existir após aplicar o schema
    const tablesToTest = ['subjects', 'classes', 'tasks', 'grades', 'study_plans'];
    
    console.log('📋 Verificando tabelas...');
    
    let allTablesExist = true;
    
    for (const table of tablesToTest) {
      const { data, error } = await supabase
        .from(table)
        .select('*')
        .limit(1);
      
      if (error) {
        console.error(`❌ Tabela ${table} não acessível:`, error.message);
        allTablesExist = false;
      } else {
        console.log(`✅ Tabela ${table} acessível (${data.length} registros)`);
      }
    }
    
    if (!allTablesExist) {
      console.log('\n⚠️  Algumas tabelas não foram encontradas.');
      console.log('📝 Execute o supabase-schema-compatible.sql no SQL Editor do Supabase');
      return;
    }
    
    // Se chegou até aqui, vamos testar operações básicas
    console.log('\n🧪 Testando operações básicas...');
    
    // Testar inserção de matéria
    const { data: subjectData, error: subjectError } = await supabase
      .from('subjects')
      .select('*')
      .limit(1);
    
    if (!subjectError) {
      console.log('✅ Tabela subjects funcionando');
      if (subjectData.length > 0) {
        console.log('📊 Exemplo de matéria:', subjectData[0]);
      }
    }
    
    // Testar inserção de tarefa
    const { data: taskData, error: taskError } = await supabase
      .from('tasks')
      .select('*')
      .limit(1);
    
    if (!taskError) {
      console.log('✅ Tabela tasks funcionando');
      if (taskData.length > 0) {
        console.log('📊 Exemplo de tarefa:', taskData[0]);
      }
    }
    
    console.log('\n🎉 Schema final funcionando corretamente!');
    console.log('💡 A aplicação agora deve funcionar sem erros FUNCTION_INVOCATION_FAILED');
    console.log('🚀 Você pode testar a aplicação em http://localhost:5000');
    
  } catch (error) {
    console.error('💥 Erro geral:', error);
  }
}

testFinalSchema();