# 🔧 Instruções para Configurar o Supabase

## ❌ **Problema Identificado**
A aplicação estava falhando com erro `FUNCTION_INVOCATION_FAILED` devido a múltiplos problemas:

1. **Tabelas faltantes** no banco de dados Supabase
2. **Incompatibilidade de tipos** (UUID vs BIGINT)
3. **Conflitos com a tabela users** (gerenciada pelo sistema de autenticação)

### 📋 **Tabelas Faltantes:**
- `subjects` (matérias)
- `classes` (aulas) 
- `tasks` (tarefas)
- `grades` (notas)
- `study_plans` (planos de estudo)

### 🔍 **Causa do Problema:**
1. O banco de dados Supabase contém apenas a tabela `users` (gerenciada pelo sistema de autenticação)
2. A tabela `users` tem Row Level Security (RLS) ativado e não permite inserções diretas
3. A tabela `users` não possui as colunas `username`, `email`, etc. que o código esperava
4. Havia incompatibilidade entre tipos UUID (schema original) e BIGINT (estrutura existente)

## ✅ **Solução Implementada**

Para resolver esses problemas, foram criados arquivos corrigidos:

### 1. **Remoção de Constraints** (`remove-user-constraints.sql`)
- ✅ Remove constraints de chave estrangeira existentes para `user_id`
- ✅ Verifica e remove constraints em todas as tabelas
- ✅ **EXECUTE PRIMEIRO** antes de aplicar o schema compatível

### 2. **Schema Compatível** (`supabase-schema-compatible.sql`)
- ✅ Usa tipos `BIGINT` em vez de `UUID` para compatibilidade
- ✅ Remove chaves estrangeiras para a tabela `users` 
- ✅ Mantém todas as outras funcionalidades (triggers, índices, etc.)
- ✅ Estrutura independente do sistema de autenticação do Supabase
- ✅ Inclui verificações `IF NOT EXISTS` para triggers

### 3. **Dados de Exemplo Seguros** (`supabase-sample-data.sql`)
- ✅ Não tenta inserir dados na tabela `users`
- ✅ Usa um `user_id` fixo (1) para dados de exemplo
- ✅ Verifica existência antes de inserir (evita duplicatas)
- ✅ Remove uso de `ON CONFLICT` que causava erros
- ✅ Inclui verificações de segurança e logs informativos

## Como Resolver

Execute os seguintes passos **EM ORDEM EXATA**:

### 1. Remover Constraints Antigas (PRIMEIRO)
```sql
-- No SQL Editor do Supabase, execute:
-- Arquivo: remove-user-constraints.sql
```

### 2. Aplicar o Schema Corrigido
```sql
-- No SQL Editor do Supabase, execute:
-- Arquivo: supabase-schema-compatible.sql
```

### 3. Inserir Dados de Exemplo
```sql
-- No SQL Editor do Supabase, execute:
-- Arquivo: supabase-sample-data.sql
```

### 4. Verificar se Funcionou
- A aplicação deve funcionar sem erros `FUNCTION_INVOCATION_FAILED`
- Você deve ver dados de exemplo nas tabelas
- As operações CRUD devem funcionar normalmente

### 5. Teste de Verificação (Opcional)
```bash
# Execute para verificar se tudo está funcionando:
node test-final-supabase.js
```

### Passo Adicional: Acessar o Painel do Supabase
1. Acesse https://supabase.com
2. Faça login na sua conta
3. Selecione o projeto Flux
4. No painel lateral esquerdo, clique em "SQL Editor"
5. Clique em "New query" para criar uma nova consulta

**IMPORTANTE:** 
- Use o arquivo `supabase-schema-compatible.sql` em vez do `supabase-schema-simple.sql` porque ele usa BIGINT para IDs
- Execute primeiro o schema, depois os dados de exemplo
- Os dados de exemplo são opcionais, mas ajudam a testar a aplicação

### Passo 5: Verificar se Funcionou
Após executar o SQL, execute este comando no terminal para verificar:

```bash
node test-supabase.js
```

Você deve ver todas as tabelas marcadas como "✅ já existe".

## Arquivo de Schema
O arquivo `supabase-schema-compatible.sql` contém:
- Definições de todas as tabelas necessárias usando BIGINT para IDs
- Relacionamentos entre tabelas (foreign keys) compatíveis
- Índices para performance
- Triggers para atualização automática de timestamps
- Dados de exemplo para testar
- Compatibilidade com a estrutura existente da tabela `users`

## Próximos Passos
Após aplicar o schema:
1. As tabelas serão criadas
2. A aplicação poderá acessar todas as funcionalidades
3. Os endpoints da API funcionarão corretamente
4. O erro FUNCTION_INVOCATION_FAILED será resolvido

## Observações
- O schema foi simplificado removendo as políticas RLS (Row Level Security)
- Isso permite que a aplicação funcione com JWT customizado
- As tabelas usam nomes em inglês conforme esperado pelo código