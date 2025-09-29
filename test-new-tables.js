import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function testNewTables() {
  console.log('🔄 Testando tabelas professors e semesters...\n');
  
  try {
    // Testar tabela professors
    console.log('📋 Testando tabela professors...');
    const { data: professors, error: profError } = await supabase
      .from('professors')
      .select('*')
      .limit(1);
    
    if (profError) {
      console.log('❌ Erro na tabela professors:', profError.message);
      console.log('   Código do erro:', profError.code);
    } else {
      console.log('✅ Tabela professors acessível');
      console.log('   Registros encontrados:', professors.length);
    }
    
    // Testar tabela semesters
    console.log('\n📋 Testando tabela semesters...');
    const { data: semesters, error: semError } = await supabase
      .from('semesters')
      .select('*')
      .limit(1);
    
    if (semError) {
      console.log('❌ Erro na tabela semesters:', semError.message);
      console.log('   Código do erro:', semError.code);
    } else {
      console.log('✅ Tabela semesters acessível');
      console.log('   Registros encontrados:', semesters.length);
    }
    
    console.log('\n🎯 Resultado do teste:');
    if (!profError && !semError) {
      console.log('✅ Ambas as tabelas estão funcionando corretamente!');
    } else {
      console.log('❌ Algumas tabelas precisam ser criadas no Supabase');
      console.log('💡 Execute o arquivo supabase-schema-compatible.sql no SQL Editor do Supabase');
    }
    
  } catch (error) {
    console.error('❌ Erro geral:', error.message);
  }
}

testNewTables();