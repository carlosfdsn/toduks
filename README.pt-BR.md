# Toduks

[English](README.md) | **Português**

To-Do gamificado: concluir tarefas rende duks, que viram recompensas (R$ 1,00 = 1.000 duks).

## Funcionalidades
- Tarefas com categorias, recorrência e sequência de dias
- Loja de recompensas
- Vencimento, prioridade e subtarefas
- Categorias personalizadas
- Histórico de duks e bônus de +10% após 7 dias seguidos
- PWA instalável que abre offline
- Exportar e importar em JSON
- Login e recuperação de senha com Supabase
- Sincronização na nuvem, com cópia no navegador
- Lembretes por e-mail com FastAPI
- Tema claro e escuro, sons e animações

## Configuração (Supabase)
1. Copie `.env.example` para `.env.local` e preencha a URL e a chave publishable (botão Connect do projeto).
2. Copie `server/.env.example` para `server/.env` e preencha os dados de SMTP e do Supabase.
3. No SQL Editor, rode `supabase.sql` uma vez.
4. Em Authentication > URL Configuration, use `http://localhost:5173` como Site URL.

## Rodar com Docker
    docker compose --env-file .env.local up --build -d

Abra http://localhost:5173. Para parar: `docker compose --env-file .env.local down`.

O fuso padrão é `America/Sao_Paulo`. Para mudar, adicione `TZ=Seu/Fuso` no `.env.local`.

## Rodar sem Docker
Requer Node 20+, Python 3.11+ e [uv](https://docs.astral.sh/uv/).

    npm install
    npm run dev

Em outro terminal:

    cd server
    uv run --env-file .env uvicorn main:app

## Lembretes por e-mail
O lembrete vai para o e-mail da conta logada. `SMTP_USER` é só o remetente. Os e-mails só saem com o servidor ligado.

## Onde mexer
Em `src/App.jsx`:
- `fetchPrice`: espaço reservado para uma futura API de preços

As categorias padrão ficam em `DEFAULT_CATS` (`src/data.js`).
