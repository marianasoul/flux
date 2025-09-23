# Configuração do Banco de Dados - MedStudios

## Configuração Atual

O sistema foi atualizado para usar PostgreSQL com Drizzle ORM. Atualmente está rodando em modo de desenvolvimento com dados em memória.

## Para usar o banco de dados real (PostgreSQL)

### 1. Instalar PostgreSQL

**Windows:**
- Baixe e instale o PostgreSQL do site oficial: https://www.postgresql.org/download/windows/
- Durante a instalação, defina uma senha para o usuário `postgres`

**Alternativa - Usar Supabase (Recomendado para desenvolvimento):**
- Acesse https://supabase.com
- Crie uma conta gratuita
- Crie um novo projeto
- Copie a string de conexão do banco

### 2. Configurar variáveis de ambiente

Edite o arquivo `.env` com suas configurações:

```env
# Para PostgreSQL local
DATABASE_URL=postgresql://postgres:SUA_SENHA@localhost:5432/medstudios

# Para Supabase
DATABASE_URL=postgresql://postgres:[SUA_SENHA]@[SEU_HOST]:5432/postgres

# JWT Secret (obrigatório)
JWT_SECRET=sua-chave-secreta-aqui
```

### 3. Criar o banco de dados

**PostgreSQL local:**
```sql
CREATE DATABASE medstudios;
```

**Supabase:**
O banco já está criado, use a string de conexão fornecida.

### 4. Executar migrações

```bash
# Instalar dependências se necessário
npm install

# Executar migrações para criar as tabelas
npm run migrate
```

### 5. Reiniciar o servidor

```bash
npm start
```

## Estrutura do Banco

O sistema criará automaticamente as seguintes tabelas:
- `users` - Usuários do sistema
- `subjects` - Matérias
- `classes` - Aulas
- `tasks` - Tarefas
- `grades` - Notas

## Comandos Úteis

```bash
# Executar migrações
npm run migrate

# Iniciar servidor
npm start

# Iniciar cliente
npm run dev
```

## Troubleshooting

1. **Erro de conexão:** Verifique se o PostgreSQL está rodando e as credenciais estão corretas
2. **Tabelas não existem:** Execute `npm run migrate`
3. **JWT errors:** Verifique se `JWT_SECRET` está definido no `.env`

## Modo de Desenvolvimento

Enquanto não configurar o banco real, o sistema continuará usando dados em memória (sem persistência).