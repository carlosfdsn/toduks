# Toduks

[English](README.md) | **Português**

**Links:** [Landing page](https://toduks.vercel.app/) · [Aplicativo](https://toduks-app.vercel.app/)

To-Do gamificado: concluir tarefas rende duks, que viram recompensas escolhidas por você (R$ 1,00 = 1.000 duks).

## Funcionalidades

**Tarefas**
- Vencimento com hora e minuto opcionais, prioridade, descrição e subtarefas
- Repetição por dia da semana e lembretes por e-mail com hora e minuto opcionais
- Ordenação automática por data e horário, ou manual arrastando (segure por 600 ms no celular)
- Descrição completa diretamente no cartão da tarefa
- Janela da tarefa com modos de leitura e edição
- Categoria detectada por palavras-chave, além de categorias personalizadas

**Gamificação**
- Recompensas por prioridade: baixa −10%, média normal, alta +20%; o bônus de sequência é acumulado.
- Loja de recompensas e histórico de duks
- Mapa de sequência e bônus de +10% a partir do 7º dia seguido

**Conta e configurações**
- Cadastro, login e recuperação de senha
- Nome, troca de e-mail e senha, sair dos outros aparelhos e excluir a conta
- Tema claro, escuro ou do sistema, cor de destaque, texto maior, sons e animações

**Dados**
- Sincronização na nuvem, com cópia no navegador
- PWA instalável que abre offline
- Exportar e importar em JSON

## Tecnologias
React 18, Vite, Tailwind CSS, Framer Motion, Supabase (autenticação e banco) e FastAPI (lembretes).

## Configuração

### 1. Supabase
Crie um projeto em [supabase.com](https://supabase.com) e depois:

1. No SQL Editor, rode `supabase.sql` (tabela de dados e regras de acesso).
2. Rode `supabase-account.sql` (exclusão de conta).
3. Em Authentication > URL Configuration, use `http://localhost:5173` como Site URL.
4. Opcional: em Authentication > Sign In / Providers > Email, desligue **Confirm email** para testar localmente. Mantenha ligado se publicar o app.

### 2. Variáveis de ambiente

    cp .env.example .env.local
    cp server/.env.example server/.env

| Arquivo | Variável | Valor |
|---|---|---|
| `.env.local` | `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` | Botão Connect do projeto |
| `server/.env` | `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | Os mesmos valores, sem `VITE_` |
| `server/.env` | `SMTP_USER`, `SMTP_PASSWORD` | E-mail remetente e a senha de app |
| `server/.env` | `SEND_HOUR` | Hora padrão para lembretes sem horário específico (padrão 8) |

## Como rodar

### Sem Docker
Requer Node 20+, Python 3.11+ e [uv](https://docs.astral.sh/uv/).

    npm install
    npm run dev

O app abre em http://localhost:5173. Para os lembretes por e-mail, em outro terminal:

    cd server
    uv run --env-file .env uvicorn main:app

### Com Docker

    docker compose --env-file .env.local up --build -d

Para parar: `docker compose --env-file .env.local down`. O fuso padrão é `America/Sao_Paulo`; para mudar, adicione `TZ=Seu/Fuso` no `.env.local`.

### Testar o PWA

    npm run build
    npm run preview

Abra http://localhost:4173. Para instalar no celular, o app precisa estar publicado com HTTPS.

## Lembretes por e-mail
O lembrete vai para o e-mail da conta logada; `SMTP_USER` é só o remetente. Os e-mails só saem com o servidor ligado, e os lembretes únicos atrasados são enviados quando ele voltar. Lembretes com horário usam o fuso do aparelho no momento da configuração; os sem horário usam SEND_HOUR. O serviço verifica os lembretes a cada minuto, portanto a entrega pode ocorrer pouco depois do minuto escolhido. Atualize também o servidor FastAPI para ativar os horários.

## Estrutura do projeto

    src/
      App.jsx        tela principal, tarefas e loja
      Auth.jsx       login, cadastro e recuperação de senha
      Task.jsx       card e janela da tarefa
      Settings.jsx   seções das configurações
      Profile.jsx    gerenciamento da conta
      History.jsx    histórico de duks
      Streak.jsx     mapa de sequência e dias de repetição
      data.js        regras de negócio e categorias padrão
      cloud.js       sincronização com o Supabase
      prefs.js       preferências do aparelho
      ui.jsx         componentes compartilhados
    server/main.py   API de lembretes

## Segurança
- A chave publishable é pública por design; os dados são protegidos por Row Level Security. Nunca coloque uma chave secret ou `service_role` no front-end.
- Não faça commit de `.env.local` nem de `server/.env`.
- Saldo e recompensas são calculados no navegador, então o usuário consegue adulterar os próprios valores.

## Problemas comuns

| Problema | Solução |
|---|---|
| "Não foi possível carregar seus dados" | Rode o `supabase.sql` e confira URL e chave |
| "Faltam no .env" | Preencha as variáveis citadas no `server/.env` |
| A exclusão de conta pede configuração | Rode o `supabase-account.sql` |
| Mudança no `.env.local` não faz efeito | Reinicie o `npm run dev` |
