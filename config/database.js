import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

/**
 * Conecta ao banco de dados PostgreSQL
 * Configuração real para produção
 */
export const connectDB = async () => {
  try {
    console.log('🔄 Conectando ao banco de dados PostgreSQL...');
    
    // URL do banco de dados a partir das variáveis de ambiente
    const databaseUrl = process.env.DATABASE_URL || process.env.DB_URI;
    
    if (!databaseUrl) {
      if (process.env.NODE_ENV === 'development') {
        console.log('⚠️  Modo desenvolvimento: DATABASE_URL não configurada');
        console.log('📝 Para usar banco de dados real, configure DATABASE_URL no .env');
        console.log('🚀 Servidor continuará sem banco de dados');
        return { db: null, client: null };
      } else {
        throw new Error('DATABASE_URL ou DB_URI não configurada nas variáveis de ambiente');
      }
    }
    
    // Cria conexão com PostgreSQL
    const client = postgres(databaseUrl, {
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
      max: 10, // máximo de conexões
      idle_timeout: 20,
      connect_timeout: 10,
    });
    
    // Inicializa Drizzle ORM
    const db = drizzle(client);
    
    // Testa a conexão
    await client`SELECT 1`;
    
    console.log('✅ Conectado ao PostgreSQL');
    console.log('📊 Database: medstudios');
    console.log('🌐 Ambiente:', process.env.NODE_ENV || 'development');
    console.log('📍 Conexão estabelecida com sucesso');
    
    return { db, client };
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.log('⚠️  Modo desenvolvimento: Erro ao conectar ao banco');
      console.log('📝 Para usar banco de dados real, configure DATABASE_URL no .env');
      console.log('🚀 Servidor continuará sem banco de dados');
      return { db: null, client: null };
    } else {
      console.error('❌ Erro ao conectar ao banco de dados:', error.message);
      console.error('💡 Verifique se:');
      console.error('   - DATABASE_URL está configurada no .env');
      console.error('   - O banco PostgreSQL está rodando');
      console.error('   - As credenciais estão corretas');
      process.exit(1);
    }
  }
};