import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkConstraints() {
    console.log('🔍 Verificando constraints do banco de dados...\n');
    
    try {
        // Verificar se conseguimos inserir dados de teste
        console.log('🧪 Testando inserção direta...');
        
        const testData = {
            name: 'Teste Direto',
            code: 'DIRECT001',
            description: 'Teste de inserção direta',
            credits: 1,
            user_id: 999 // ID que não existe na tabela users
        };
        
        const { data: insertResult, error: insertError } = await supabase
            .from('subjects')
            .insert(testData)
            .select();
            
        if (insertError) {
            console.log(`  ❌ Erro na inserção: ${insertError.message}`);
            console.log(`  📝 Código do erro: ${insertError.code}`);
            console.log(`  📋 Detalhes: ${insertError.details}`);
            
            // Se há erro de constraint, significa que ainda existe uma FK
            if (insertError.message.includes('foreign key constraint')) {
                console.log('\n⚠️  PROBLEMA IDENTIFICADO:');
                console.log('   O banco ainda possui constraints de chave estrangeira para user_id');
                console.log('   Isso significa que o schema compatível não foi aplicado corretamente');
                console.log('\n💡 SOLUÇÃO:');
                console.log('   1. Execute o script supabase-schema-compatible.sql no Supabase');
                console.log('   2. Ou remova manualmente as constraints existentes');
            }
        } else {
            console.log(`  ✅ Inserção bem-sucedida!`);
            console.log('   O banco está configurado corretamente');
            
            // Limpar dados de teste
            await supabase.from('subjects').delete().eq('code', 'DIRECT001');
            console.log(`  🧹 Dados de teste removidos`);
        }
        
    } catch (error) {
        console.error('❌ Erro geral:', error.message);
    }
}

checkConstraints();