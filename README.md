# Toduks

To-Do gamificado: concluir tarefas rende duks, que viram recompensas (R$ 1,00 = 1.000 duks).

## Rodar (Node 20+)
    npm install
    npm run dev      # http://localhost:5173
    npm run build    # gera dist/

Animações: framer-motion e canvas-confetti.

## Onde mexer (src/App.jsx)
- `CATS`: categorias, valores e palavras-chave
- `SEED`: dados de exemplo
- `fetchPrice`: integração futura com a API Python (o botão de adicionar ainda exige preço)

Dados no Supabase, com cópia no localStorage.

## Dados na nuvem
No painel do Supabase, abra o SQL Editor e rode `supabase.sql` uma vez.

## Lembretes por e-mail
    cd server
    cp .env.example .env   # preencha
    uv run --env-file .env uvicorn main:app

Deixe rodando junto com `npm run dev`. Os e-mails só saem com o servidor ligado; atrasados são enviados quando ele voltar.

## Login (Supabase)
    cp .env.example .env.local   # URL e chave publishable (botão Connect do projeto)
No painel, em Authentication > URL Configuration, use http://localhost:5173 como Site URL.

O lembrete vai para o e-mail da conta logada. `SMTP_USER` é só o remetente.
