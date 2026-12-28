# Toduks

<a href="https://toduks-app.vercel.app/"><img src="public/logo.svg" alt="Logo Toduks" width="160"></a>

**Transforme tarefas do dia a dia em progresso e recompense a si mesmo por suas conquistas.**

[English](README.md) · [Português (Brasil)](README.pt-BR.md)

[Acessar aplicativo](https://toduks-app.vercel.app/) · [Página de apresentação](https://toduks.vercel.app/) · [Versões para Android](https://github.com/carlosfdsn/toduks/releases) · [Reportar problema](https://github.com/carlosfdsn/toduks/issues)

Toduks é um gerenciador pessoal de tarefas gamificado que combina uma lista de afazeres, recompensas personalizáveis e um acompanhamento de consistência. Ele utiliza uma moeda virtual chamada **duks** para conectar a conclusão de tarefas a incentivos escolhidos pelo próprio usuário.

## Sumário

- [O problema](#o-problema)
- [A solução](#a-solução)
- [Como o Toduks funciona](#como-o-toduks-funciona)
- [Funcionalidades](#funcionalidades)
- [Como começar a usar](#como-começar-a-usar)
- [Arquitetura e tecnologias](#arquitetura-e-tecnologias)
- [Desenvolvimento local](#desenvolvimento-local)
- [Publicação e Android](#publicação-e-android)
- [Testes](#testes)
- [Segurança, privacidade e limitações](#segurança-privacidade-e-limitações)
- [Problemas comuns](#problemas-comuns)
- [Como contribuir](#como-contribuir)

## O problema

Uma lista de tarefas convencional ajuda a lembrar o que precisa ser feito, mas não necessariamente ajuda a manter a motivação para executar essas atividades.

A produtividade no dia a dia pode ser prejudicada por alguns problemas recorrentes:

- **Procrastinação:** tarefas com benefícios de longo prazo podem ser difíceis de iniciar quando suas recompensas não são imediatamente visíveis.
- **Prioridades concorrentes:** trabalho, estudos e atividades pessoais disputam o mesmo tempo disponível.
- **Falta de consistência:** concluir uma tarefa em um dia é mais fácil do que manter um hábito ao longo do tempo.
- **Progresso pouco visível:** marcar um checkbox é útil, mas nem sempre mostra como pequenas conquistas se acumulam.
- **Organização fragmentada:** tarefas, lembretes, objetivos e recompensas frequentemente ficam separados em ferramentas diferentes.

O Toduks foi desenvolvido para lidar com esses problemas por meio de um sistema pessoal e leve. A proposta não é afirmar que a gamificação resolve a procrastinação para todas as pessoas, mas tornar o progresso mais perceptível e incentivar a consistência sem complicar desnecessariamente o gerenciamento de tarefas.

## A solução

O Toduks reúne o planejamento de tarefas e um sistema de recompensas virtuais em uma única aplicação.

Em vez de apenas marcar uma tarefa como concluída, você ganha duks de acordo com sua categoria, prioridade e bônus de consistência. É possível acumular esses duks para conquistar recompensas definidas por você, como um café, um livro, um jogo ou tempo para um hobby.

| Problema | Como o Toduks procura resolvê-lo |
| --- | --- |
| Dificuldade de iniciar tarefas | Retorno imediato por meio de duks e progresso visível nas recompensas |
| Dificuldade de decidir o que fazer primeiro | Prioridades, prazos, ordenação cronológica e organização manual |
| Tarefas grandes parecem difíceis | Subtarefas editáveis e indicadores de progresso |
| Falta de consistência nas rotinas | Tarefas recorrentes, calendário de sequência e bônus de consistência |
| Esquecimento de atividades importantes | Lembretes por e-mail agendados, quando o serviço está ativo |
| Sensação de não estar avançando | Saldo, objetivos de recompensa e histórico de movimentações |
| Alternância entre dispositivos | Sincronização por conta, cópia local e backup JSON |

O aplicativo não impõe uma recompensa ou rotina específica. Você decide o que é importante e o que suas recompensas virtuais representam.

## Como o Toduks funciona

1. Crie uma tarefa e escolha uma ou mais categorias. O Toduks sugere categorias por palavras-chave do título.
2. Defina a prioridade e, opcionalmente, prazo, horário, lembrete, recorrência, descrição e subtarefas.
3. Conclua a tarefa para ganhar duks. O saldo, o histórico e a sequência são atualizados.
4. Crie uma recompensa na loja, informando o nome de algo que deseja conquistar e seu valor em reais (BRL).
5. Acumule duks suficientes e resgate a recompensa dentro do aplicativo.

### Economia dos duks

A conversão adotada é **R$ 1,00 = 1.000 duks**. Os duks são pontos virtuais, não dinheiro, criptomoeda, investimento ou meio de pagamento. Resgatar uma recompensa registra uma movimentação virtual; não compra um produto nem transfere dinheiro real.

Valores das categorias padrão:

| Categoria | Recompensa base |
| --- | ---: |
| Trabalho | 600 duks |
| Estudos | 400 duks |
| Pessoal | 150 duks |

Você pode criar categorias próprias com nome, palavras-chave e valor base personalizados. Se selecionar mais de uma categoria, o Toduks usa o maior valor entre elas, em vez de somá-las.

### Multiplicadores de prioridade

| Prioridade | Multiplicador | Trabalho | Estudos | Pessoal |
| --- | ---: | ---: | ---: | ---: |
| Baixa | 90% (−10%) | 540 | 360 | 135 |
| Média | 100% | 600 | 400 | 150 |
| Alta | 120% (+20%) | 720 | 480 | 180 |

Esses exemplos não incluem o bônus de sequência. A partir do sétimo dia consecutivo com pelo menos uma tarefa concluída, você recebe um **bônus adicional de 10%**.

```text
Duks recebidos = arredondar(maior valor de categoria × multiplicador de prioridade × multiplicador de sequência)
Multiplicador de sequência = 1,10 quando ativo; caso contrário, 1,00
```

Por exemplo, uma tarefa de estudos com prioridade alta vale 480 duks, ou 528 duks quando o bônus de sequência está ativo. O valor final é arredondado para um número inteiro.

Ao desmarcar uma tarefa concluída, o valor efetivamente creditado é estornado. Ao editar a prioridade ou categoria de uma tarefa concluída, a diferença é ajustada no saldo. Valores anteriormente creditados não são recalculados automaticamente apenas porque as regras de recompensa mudaram.

Subtarefas acompanham o progresso, mas não geram duks individuais.

### Exemplo: acumulando para uma recompensa

Uma recompensa com valor de R$ 2,00 custa 2.000 duks. Sem o bônus de sequência:

| Atividade | Duks |
| --- | ---: |
| 3 tarefas de trabalho com prioridade alta (3 × 720) | 2.160 |
| Resgate da recompensa | −2.000 |
| Saldo restante | 160 |

Você continua decidindo se e quando adquirir a recompensa no mundo real.

## Funcionalidades

### Gerenciamento de tarefas

- Criar, visualizar, editar, concluir, reabrir e excluir tarefas.
- Adicionar, editar, concluir, reabrir e excluir subtarefas de forma independente.
- Visualizar a descrição completa diretamente no cartão, sem precisar abri-lo.
- Definir prioridade baixa, média ou alta, com pequenos indicadores coloridos.
- Configurar prazo com data, hora e minuto opcionais.
- Agendar lembretes por e-mail com hora e minuto opcionais; escolher os dias da semana para tarefas recorrentes.
- Filtrar tarefas em todas, pendentes e concluídas.
- Agrupar automaticamente por data e ordenar por data, horário e, em caso de empate, prioridade. Tarefas sem horário ficam por último na mesma data.
- Reordenar manualmente dentro de cada grupo de datas, arrastando com o mouse, segurando por 600 ms em telas sensíveis ao toque ou usando os controles de teclado/botões. A reordenação manual não altera prazos nem prioridades.
- Criar categorias personalizadas ou utilizar sugestões por palavras-chave.

### Gamificação e consistência

- Prévia dinâmica do valor da tarefa de acordo com a categoria e a prioridade.
- Saldo de duks e loja de recompensas configuráveis.
- Progresso para conquistar recompensas e histórico de resgates.
- Calendário de atividade, sequência atual e maior sequência.
- Sons, animações e confetes opcionais na conclusão de tarefas.

### Conta, preferências e dados

- Cadastro, login, recuperação de senha e gerenciamento do perfil.
- Alteração de e-mail e senha, encerramento de sessões de outros dispositivos e exclusão da conta.
- Interface em português e inglês, temas claro/escuro/sistema e cores de destaque.
- Texto maior, volume de som, controle de animações, prioridade padrão e confirmação de exclusão opcional.
- Sincronização em nuvem via Supabase, com cópia local no navegador.
- PWA instalável com acesso offline aos dados em cache após a configuração inicial online.
- Exportação/importação JSON e opção de zerar progresso.

## Como começar a usar

### Aplicativo web

1. Acesse [toduks-app.vercel.app](https://toduks-app.vercel.app/).
2. Crie uma conta ou entre com seu login.
3. Adicione a primeira tarefa e escolha uma categoria.
4. Crie uma recompensa na loja e comece a acumular duks.

### Instalação como aplicativo

| Plataforma | Instalação |
| --- | --- |
| Android | Abra o app web no Chrome e escolha Instalar app/Adicionar à tela inicial, ou baixe um APK de depuração em [GitHub Releases](https://github.com/carlosfdsn/toduks/releases). |
| iPhone/iPad | Abra no Safari e selecione Compartilhar → Adicionar à Tela de Início. |
| Computador | Use a opção de instalação em um navegador compatível, como Chrome ou Edge. |

O aplicativo web precisa de HTTPS para a instalação normal como PWA no celular. A instalação do PWA ou APK não inicia automaticamente o servidor de lembretes. O APK do GitHub é uma compilação de depuração (debug), não um aplicativo publicado na Google Play.

## Arquitetura e tecnologias

O Toduks utiliza React no frontend, Supabase para armazenamento autenticado em nuvem e um serviço Python separado para o envio agendado de e-mails.

```mermaid
flowchart LR
    U[Usuário] --> F["React / PWA / Android"]
    F <--> L[Armazenamento local]
    F <--> S["Supabase Auth + PostgreSQL"]
    F -->|"PUT /api/reminders"| API[FastAPI]
    API -->|Valida token de acesso| S
    API <--> J["reminders.json"]
    API --> W["Worker: verifica a cada minuto"]
    W --> SMTP[E-mail via SMTP]
    SMTP --> U
```

| Camada | Tecnologia | Responsabilidade |
| --- | --- | --- |
| Frontend | React 18, Vite | Interface, estado e fluxo de tarefas |
| Estilização | Tailwind CSS, Lucide, Framer Motion | Interface responsiva, ícones e animações |
| Regras de negócio | JavaScript | Duks, detecção de categorias, recorrência, ordenação e sequência |
| Autenticação | Supabase Auth | Gerenciamento de contas e sessões |
| Dados em nuvem | Supabase PostgreSQL / RLS | Dados JSONB por usuário e controle de acesso |
| Dados locais | localStorage, service worker | Cache da aplicação e cópia local dos dados |
| Lembretes | Python, FastAPI, Uvicorn, SMTP | API, agendamento e envio de e-mails |
| Mobile | Capacitor / Android | Empacotamento para Android |
| Infraestrutura | Docker Compose, Nginx, GitHub Actions | Hospedagem própria, proxy reverso e compilação automática do APK |

### Dados e sincronização

O Supabase armazena uma linha por usuário em `public.toduks_data`, identificada por `user_id`, contendo o estado JSONB do aplicativo e `updated_at`. O estado inclui tarefas, recompensas, categorias, saldo, atividade da sequência, ordenação manual e histórico de movimentações.

O frontend salva uma cópia local e envia as alterações depois de um pequeno intervalo. Em caso de falha de conexão, mantém alterações pendentes e tenta novamente. Trata-se de sincronização por snapshots completos, e não de mesclagem em tempo real por registro: editar os mesmos dados simultaneamente em vários dispositivos pode gerar conflitos ou sobrescrever uma versão anterior.

O serviço de lembretes armazena separadamente os agendamentos, e-mails de destinatários e identificadores de envio em um arquivo JSON. O Docker Compose configura um volume persistente para esse serviço.

### Estrutura do repositório

```text
toduks/
├── src/
│   ├── App.jsx           Telas de tarefas e recompensas
│   ├── Auth.jsx          Autenticação e recuperação de senha
│   ├── Task.jsx          Cartões, editor de tarefas e subtarefas
│   ├── data.js           Regras de negócio e normalização dos dados
│   ├── touchReorder.js   Reordenação por toque prolongado
│   ├── cloud.js          Cópia local e sincronização em nuvem
│   ├── supabase.js       Cliente Supabase
│   ├── Streak.jsx        Seletor de recorrência e calendário de sequência
│   ├── History.jsx       Histórico de duks
│   ├── Profile.jsx       Gerenciamento de conta
│   ├── Settings.jsx      Preferências, categorias e backup
│   ├── i18n.js           Traduções em português e inglês
│   ├── Install.jsx       Instruções de instalação do PWA
│   ├── prefs.js          Preferências do dispositivo
│   └── ui.jsx            Componentes de interface compartilhados
├── public/               Logo, ícone de duks e ícones do PWA
├── landing/              Página de apresentação do produto
├── server/
│   ├── main.py           API e worker de agendamento de lembretes
│   ├── test_reminders.py Testes do serviço de lembretes
│   ├── pyproject.toml    Dependências Python
│   └── uv.lock           Dependências Python bloqueadas
├── tests/tasks.test.js   Testes das regras de negócio JavaScript
├── android/              Projeto Android com Capacitor
├── supabase.sql          Tabela de dados e políticas RLS
├── supabase-account.sql  Função de exclusão de conta
├── vite.config.js        Vite, PWA e proxy de desenvolvimento
├── compose.yaml          Serviços Docker locais
└── .github/workflows/    Automação de APK Android
```

## Desenvolvimento local

### Pré-requisitos

- Git.
- Node.js 24 recomendado (versão utilizada no fluxo de CI do Android) e npm.
- Python 3.11+ e [uv](https://docs.astral.sh/uv/) para lembretes por e-mail ou testes Python.
- Um projeto Supabase.
- Uma conta SMTP com senha de aplicativo para lembretes por e-mail.
- Docker e Docker Compose apenas se utilizar contêineres.

### 1. Clonar o repositório

```bash
git clone https://github.com/carlosfdsn/toduks.git
cd toduks
npm ci
```

### 2. Configurar o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com/).
2. No SQL Editor de um projeto novo, execute [supabase.sql](supabase.sql) para criar a tabela de dados e as políticas de Row Level Security.
3. Execute [supabase-account.sql](supabase-account.sql) para habilitar a função autenticada de exclusão de conta.
4. Em Authentication → URL Configuration, defina `http://localhost:5173` como Site URL para desenvolvimento e configure as URLs de produção/redirecionamento que utilizar.
5. Obtenha a URL do projeto e a chave publishable. Mantenha a confirmação por e-mail habilitada em produção.

Não execute novamente o script inicial de criação da tabela em uma base existente sem verificar o esquema atual.

### 3. Criar os arquivos de ambiente

Linux/macOS/Git Bash:

```bash
cp .env.example .env.local
cp server/.env.example server/.env
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
Copy-Item server/.env.example server/.env
```

Preencha as variáveis com os dados do seu projeto:

| Arquivo | Variável | Finalidade |
| --- | --- | --- |
| `.env.local` | `VITE_SUPABASE_URL` | URL do projeto Supabase |
| `.env.local` | `VITE_SUPABASE_PUBLISHABLE_KEY` | Chave pública do cliente |
| `server/.env` | `SUPABASE_URL` | Mesma URL do projeto |
| `server/.env` | `SUPABASE_PUBLISHABLE_KEY` | Mesma chave publishable |
| `server/.env` | `SMTP_USER` | E-mail remetente |
| `server/.env` | `SMTP_PASSWORD` | Senha de aplicativo SMTP |
| `server/.env` | `SMTP_HOST` | Opcional, padrão `smtp.gmail.com` (SSL, porta 465) |
| `server/.env` | `SEND_HOUR` | Hora padrão para lembretes sem horário (8) |
| `server/.env` | `DB_PATH` | Caminho opcional do arquivo JSON de lembretes |

No Gmail, utilize uma senha de aplicativo quando sua conta oferecer esse recurso, e não a senha comum da conta. Não publique esses arquivos locais de configuração.

### 4. Iniciar o frontend

```bash
npm run dev
```

Acesse [localhost:5173](http://localhost:5173/). Com o Supabase configurado, isso já permite utilizar tarefas e recompensas.

### 5. Iniciar o serviço de lembretes (opcional)

Em outro terminal:

```bash
cd server
uv sync --locked
uv run --env-file .env uvicorn main:app --host 127.0.0.1 --port 8000
```

O proxy de desenvolvimento do Vite encaminha requisições de `/api` ao serviço FastAPI local. A API autentica o token de acesso do Supabase e obtém o destinatário a partir do e-mail do usuário autenticado.

### 6. Executar com Docker

Depois de configurar ambos os arquivos de ambiente:

```bash
docker compose --env-file .env.local up --build -d
docker compose --env-file .env.local logs -f
```

Acesse [localhost:5173](http://localhost:5173/). O frontend Nginx encaminha `/api` ao contêiner de lembretes. O fuso horário padrão do Docker é `America/Sao_Paulo`; altere `TZ` em `.env.local` quando necessário.

Para parar os serviços:

```bash
docker compose --env-file .env.local down
```

O volume Docker `reminders` preserva os dados de lembretes em reinicializações normais. Não remova esse volume a menos que pretenda excluir esses dados.

## Publicação e Android

### Publicação web

```bash
npm run build
npm run preview
```

O build do frontend é gerado em `dist/`. Configure as duas variáveis `VITE_SUPABASE_*` durante a compilação. Publique os arquivos estáticos em HTTPS e garanta que as URLs de redirecionamento do Supabase correspondam ao domínio publicado.

A prévia local serve para verificar o build do frontend, não como serviço de lembretes em produção. A hospedagem estática isolada não executa o worker FastAPI. Para habilitar e-mails em produção, execute esse serviço separadamente e encaminhe `/api/reminders` do frontend até ele por meio de um proxy reverso corretamente configurado.

### Desenvolvimento para Android

O repositório inclui um projeto Android com Capacitor (`com.carlosfdsn.toduks`, SDK mínimo 24). Para usar a mesma toolchain do CI, utilize Node.js 24, JDK 21, Android SDK 36 e Android build-tools 36.0.0.

```bash
npm ci
npm run build
npx cap sync android
cd android
chmod +x gradlew
./gradlew assembleDebug
```

No Windows, execute `gradlew.bat assembleDebug` na pasta Android. O APK gerado fica em `android/app/build/outputs/apk/debug/app-debug.apk`, considerando a raiz do repositório.

O GitHub Actions compila e publica um APK de depuração instalável em determinadas alterações da branch `main` ou em execuções manuais. Consulte o [workflow Android APK](.github/workflows/android-apk.yml) e as [releases](https://github.com/carlosfdsn/toduks/releases). Ao compilar a partir de um fork, configure as variáveis do repositório GitHub para a sua própria instância Supabase.

O wrapper nativo utiliza a mesma interface web. O caminho relativo atual da API de lembretes exige uma integração com backend acessível; o APK empacotado não fornece esse backend automaticamente.

## Testes

### Regras de negócio do frontend

```bash
npm ci
npm test
npm run build
```

A suíte Node cobre CRUD de subtarefas, recorrência, ordenação automática/manual, normalização dos horários, recompensas por prioridade, bônus de sequência, estornos de saldo e compatibilidade com dados antigos.

### Serviço Python de lembretes

```bash
cd server
uv sync --locked
uv run python -m unittest -v test_reminders
```

Os testes Python verificam agendamento por minuto e fuso horário, datas recorrentes, prevenção de duplicidade, reagendamento, validação e lembretes antigos. Utilizam dados armazenados simulados e não enviam e-mails reais.

Para verificar manualmente, crie uma tarefa, altere sua prioridade, conclua e reabra, reordene tarefas, recarregue a aplicação e confira saldo e persistência. Valide o envio SMTP real separadamente no servidor configurado.

## Segurança, privacidade e limitações

- As políticas Row Level Security do Supabase restringem as linhas de dados ao usuário autenticado proprietário. A chave publishable é destinada ao cliente; nunca exponha chaves secretas/service-role do Supabase ou credenciais SMTP.
- Dados de tarefas e recompensas também são mantidos localmente no dispositivo. Proteja dispositivos compartilhados, encerre a sessão quando necessário e exporte backups antes de zerar os dados.
- O cálculo atual das recompensas acontece no navegador. Os duks não são um livro-razão financeiro inviolável nem uma moeda transferível.
- A sincronização em nuvem grava snapshots completos, e não uma base colaborativa livre de conflitos. Evite alterações simultâneas e mantenha backups.
- O acesso offline precisa de uma aplicação previamente carregada e dados de conta disponíveis localmente; o primeiro login e a sincronização em nuvem dependem de conexão.
- O histórico de movimentações mantém até 200 registros. Exporte JSON para guardar seus próprios backups.
- Os lembretes atuais são **por e-mail**, não notificações push nativas. O worker FastAPI precisa estar online, com SMTP funcional e os agendamentos sincronizados. A verificação ocorre a cada minuto; a entrega pode acontecer pouco depois do horário escolhido. Lembretes antigos sem horário utilizam a hora padrão do servidor. Lembretes únicos atrasados podem ser enviados quando o servidor voltar.
- Lembretes com horário utilizam o fuso do dispositivo registrado no momento da configuração. O arquivo JSON de lembretes e o worker foram projetados para uma instalação pequena, com instância única, e não um serviço distribuído de agendamento.
- O preço real de cada recompensa é informado manualmente. O Toduks não compra automaticamente recompensas nem transfere dinheiro.
- O repositório não possui atualmente um arquivo de licença. A visibilidade pública, por si só, não estabelece autorização para redistribuir o código ou licenciá-lo novamente.

## Problemas comuns

| Sintoma | Ação sugerida |
| --- | --- |
| Aplicativo não carrega os dados ou não faz login | Confira URL e chave do Supabase, confirmação de e-mail, esquema e configurações de redirecionamento. |
| Alterações não aparecem em outro dispositivo | Reconecte-se, aguarde a sincronização, verifique o aviso de sincronização e exporte um backup se necessário. |
| Mudanças nas variáveis de ambiente não funcionam | Reinicie o Vite no desenvolvimento ou compile novamente o frontend publicado. |
| Lembrete por e-mail não recebido | Confira data e hora, disponibilidade do backend, rota `/api`, credenciais SMTP e caixa de spam. Consulte os logs do servidor. |
| A exclusão de conta pede configuração | Execute `supabase-account.sql` no projeto configurado. |
| A instalação como PWA não está disponível | Use navegador compatível e HTTPS; verifique se o aplicativo já está instalado. |
| APK Android desatualizado | Consulte o último workflow concluído e as releases; alterações somente no README não disparam novo build de APK. |

## Como contribuir

Ideias, relatos de erros e sugestões construtivas são bem-vindos por meio das [Issues do GitHub](https://github.com/carlosfdsn/toduks/issues).

Ao propor uma mudança, explique o problema, o resultado esperado, os casos de teste relevantes e qualquer impacto nos dados armazenados. Mantenha as documentações em português e inglês equivalentes e execute os testes antes de abrir um pull request.

Possíveis evoluções futuras, **ainda não implementadas**, incluem melhor tratamento de conflitos de sincronização, novas visualizações de tarefas, notificações nativas e armazenamento e entrega de lembretes mais robustos.

## Autor

Desenvolvido por [carlosfdsn](https://github.com/carlosfdsn).

[Repositório Toduks](https://github.com/carlosfdsn/toduks) · [Issues](https://github.com/carlosfdsn/toduks/issues) · [Releases](https://github.com/carlosfdsn/toduks/releases)
