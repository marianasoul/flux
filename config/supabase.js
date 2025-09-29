import { createClient } from '@supabase/supabase-js';

/**
 * Configuração do cliente Supabase
 * Conecta ao banco PostgreSQL via Supabase
 */

// URL e chave do Supabase a partir das variáveis de ambiente
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://wwqxmzpvdgrhwxcbifft.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind3cXhtenB2ZGdyaHd4Y2JpZmZ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYxNjY3ODIsImV4cCI6MjA3MTc0Mjc4Mn0.nR9PQRjG3FDyagO8ZZCKW1EuYGiD_gdBlB_nbvK5eWM';

if (!supabaseUrl) {
  console.warn('⚠️  NEXT_PUBLIC_SUPABASE_URL não configurada, usando URL padrão');
}

if (!supabaseServiceKey) {
  console.warn('⚠️  SUPABASE_SERVICE_ROLE_KEY não configurada, usando chave anônima');
}

// Cria cliente Supabase
export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

/**
 * Testa a conexão com o Supabase
 */
export const testSupabaseConnection = async () => {
  try {
    console.log('🔄 Testando conexão com Supabase...');
    
    // Testa conexão básica usando tabela subjects
    const { data, error } = await supabase
      .from('subjects')
      .select('count')
      .limit(1);
    
    if (error && error.code !== 'PGRST116') { // PGRST116 = tabela não existe (ok para primeira execução)
      throw error;
    }
    
    console.log('✅ Conectado ao Supabase');
    console.log('🌐 URL:', supabaseUrl);
    console.log('📍 Conexão estabelecida com sucesso');
    
    return true;
  } catch (error) {
    console.error('❌ Erro ao conectar ao Supabase:', error.message);
    console.error('💡 Verifique se:');
    console.error('   - NEXT_PUBLIC_SUPABASE_URL está configurada');
    console.error('   - SUPABASE_SERVICE_ROLE_KEY está configurada');
    console.error('   - As credenciais estão corretas');
    
    if (process.env.NODE_ENV === 'development') {
      console.log('⚠️  Modo desenvolvimento: Continuando sem Supabase');
      return false;
    } else {
      process.exit(1);
    }
  }
};