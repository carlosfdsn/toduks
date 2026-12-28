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
| Esquecimento de atividades importantes | Notificações locais no Android e no navegador, com antecedência configurável |
| Sensação de não estar avançando | Saldo, objetivos de recompensa e histórico de movimentações |
| Alternância entre dispositivos | Sincronização por conta, cópia local e backup JSON |

O aplicativo não impõe uma recompensa ou rotina específica. Você decide o que é importante e o que suas recompensas virtuais representam.

## Como o Toduks funciona

1. Crie uma tarefa e escolha uma ou mais categorias. O Toduks sugere categorias por palavras-chave do título.
2. Defina a prioridade e, opcionalmente, prazo, horário, lembrete, recorrência, descrição e subtarefas.
3. Conclua a tarefa para ganhar duks. O saldo, o histórico e a sequência são atualizados.
4. Crie uma recompensa na loja, informando o nome de algo que deseja conquistar, a categoria e seu valor em reais (BRL) ou diretamente em duks.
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
- Configurar prazo com data, hora e minuto opcionais. Novos prazos e inícios de repetição não podem anteceder o dia atual; tarefas atrasadas existentes são preservadas.
- Recorrências começam na data de criação ou no início futuro escolhido. Conclusões diárias são armazenadas por data; tarefas antigas recuperam a criação pelo identificador quando possível, ou pela evidência histórica disponível.
- Agendar notificações por data e hora ou X minutos/horas antes da tarefa, inclusive recorrente.
- Filtrar tarefas em todas, pendentes e concluídas.
- Agrupar automaticamente por data e ordenar por data, horário e, em caso de empate, prioridade. Tarefas sem horário ficam por último na mesma data.
- Reordenar manualmente dentro de cada grupo de datas, arrastando com o mouse, segurando por 600 ms em telas sensíveis ao toque ou usando os controles de teclado/botões. A reordenação manual não altera prazos nem prioridades.
- Criar categorias personalizadas ou utilizar sugestões por palavras-chave.

- Listas compactas com divisórias discretas, caixas de conclusão centralizadas, prazos na mesma linha, marcadores de prioridade e descrições visíveis. Ações aparecem ao passar o mouse ou focar pelo teclado no desktop e permanecem acessíveis no celular.

### Calendário, projetos e tarefas rápidas

- Calendário compacto mensal/semanal com agenda e progresso diário, pontos de prioridade, prazos de tarefas, recorrências, projetos e objetivos. No desktop, fica na parte inferior da coluna esquerda; pode ser minimizado ou ampliado. No celular, abra a visão ampliada pelo cabeçalho.
- Projetos com nome, descrição, cor, prazo, objetivos editáveis e progresso. Tarefas podem pertencer a um projeto e a um objetivo; as subtarefas continuam dentro da tarefa. Excluir um projeto ou objetivo desvincula, mas não apaga, as tarefas.
- Progresso do projeto calculado pelos objetivos e tarefas concluídos; subtarefas são exibidas separadamente. Uma tarefa recorrente conta quando possui uma conclusão registrada.
- Tarefas rápidas: clique no raio dentro do campo principal para ativar o modo rápido; escreva `Estudar amanhã às 15h !alta`, `Revisar sexta às 9` ou `Reunião 05/01 18:30`. A prévia mostra título, data, horário e prioridade. A interpretação é por regras locais, sem IA; texto não reconhecido permanece no título. Clique novamente no raio para voltar ao modo normal.
- Cronômetro abaixo do calendário: inicie, pause, retome ou zere o tempo decorrido. A contagem continua ao trocar de aba e recarregar; é salva por conta neste dispositivo, sem sincronização.
- Tour guiado de dez etapas no primeiro acesso por dispositivo, com opção de pular e rever em Configurações → Sobre.

### Gamificação e consistência

- Prévia dinâmica do valor da tarefa de acordo com a categoria e a prioridade.
- Loja de recompensas responsiva com 11 categorias (alimentação, hobbies, eletrônicos, entretenimento, educação e outras), ícones próprios e sugestões automáticas. Crie, edite, busque, filtre e ordene recompensas pessoais.
- Preços em reais ou diretamente em duks, progresso, inventário de recompensas resgatadas e histórico recente de resgates.
- Mapa de atividade de seis meses no estilo GitHub, sequência atual e recorde, acima do calendário na coluna esquerda do desktop. No celular, a coluna se adapta em uma pilha; a loja utiliza toda a largura disponível.
- Sons, animações e confetes opcionais na conclusão de tarefas.
- 12 conquistas permanentes com medalhas de bronze, prata e ouro, critérios, progresso, data de desbloqueio e aviso visual. Não alteram o saldo de duks.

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

O aplicativo web precisa de HTTPS para a instalação normal como PWA no celular. Para receber notificações locais com o aplicativo fechado no Android, instale o APK e conceda as permissões. O APK do GitHub é uma compilação de depuração (debug), não um aplicativo publicado na Google Play.

## Arquitetura e tecnologias

O Toduks utiliza React, Supabase para armazenamento autenticado e notificações locais do Android ou do navegador, sem servidor de lembretes.

```mermaid
flowchart LR
    U[Usuário] --> F["React / PWA / Android"]
    F <--> L[Armazenamento local]
    F <--> S["Supabase Auth + PostgreSQL"]
    F --> N["Notificações locais Android"]
    F --> B["Notificações do navegador"]
    N --> U
    B --> U
```

| Camada | Tecnologia | Responsabilidade |
| --- | --- | --- |
| Frontend | React 18, Vite | Interface, estado e fluxo de tarefas |
| Estilização | Tailwind CSS, Lucide, Framer Motion | Interface responsiva, ícones e animações |
| Regras de negócio | JavaScript | Duks, detecção de categorias, recorrência, ordenação e sequência |
| Autenticação | Supabase Auth | Gerenciamento de contas e sessões |
| Dados em nuvem | Supabase PostgreSQL / RLS | Dados JSONB por usuário e controle de acesso |
| Dados locais | localStorage, service worker | Cache da aplicação e cópia local dos dados |
| Lembretes | Capacitor Local Notifications, Notifications API | Agendamento nativo e notificações do navegador |
| Mobile | Capacitor / Android | Empacotamento para Android |
| Infraestrutura | Docker Compose, Nginx, GitHub Actions | Hospedagem própria, proxy reverso e compilação automática do APK |

### Dados e sincronização

O Supabase armazena uma linha por usuário em `public.toduks_data`, identificada por `user_id`, contendo o estado JSONB do aplicativo e `updated_at`. O estado inclui tarefas, recompensas, categorias, saldo, atividade da sequência, ordenação manual e histórico de movimentações.

O frontend salva uma cópia local e envia as alterações depois de um pequeno intervalo. Em caso de falha de conexão, mantém alterações pendentes e tenta novamente. Trata-se de sincronização por snapshots completos, e não de mesclagem em tempo real por registro: editar os mesmos dados simultaneamente em vários dispositivos pode gerar conflitos ou sobrescrever uma versão anterior.

As configurações de lembretes fazem parte das tarefas sincronizadas. Cada dispositivo agenda localmente; não há envio de e-mails de tarefas nem servidor de lembretes.

### Estrutura do repositório

```text
toduks/
├── src/
│   ├── App.jsx           Telas de tarefas e recompensas
│   ├── Shop.jsx          Recompensas por categoria e inventário
│   ├── shopRules.js      Categorias, preços e filtros da loja
│   ├── Auth.jsx          Autenticação e recuperação de senha
│   ├── Task.jsx          Cartões, editor de tarefas e subtarefas
│   ├── Calendar.jsx      Calendário e agenda
│   ├── Projects.jsx      Projetos e objetivos
│   ├── QuickTask.jsx     Prévia de tarefas rápidas
│   ├── Stopwatch.jsx     Cronômetro
│   ├── Tour.jsx          Tour de primeiro acesso
│   ├── Achievements.jsx  Conquistas e medalhas
│   ├── schedule.js       Datas e recorrências
│   ├── productivity.js   Regras de produtividade
│   ├── data.js           Regras de negócio e normalização dos dados
│   ├── reminderRules.js  Regras de agendamento
│   ├── notifications.js Notificações por dispositivo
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
├── tests/schedule.test.js  Testes de recorrência e calendário
├── tests/productivity.test.js  Testes de produtividade
├── tests/reminders.test.js  Testes de lembretes
├── tests/tasks.test.js   Testes das regras de negócio JavaScript
├── android/              Projeto Android com Capacitor
├── supabase.sql          Tabela de dados e políticas RLS
├── supabase-account.sql  Função de exclusão de conta
├── vite.config.js        Vite e PWA
├── compose.yaml          Serviços Docker locais
└── .github/workflows/    Automação de APK Android
```

## Desenvolvimento local

### Pré-requisitos

- Git.
- Node.js 24 recomendado (versão utilizada no fluxo de CI do Android) e npm.
- Um projeto Supabase.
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
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Preencha as variáveis com os dados do seu projeto:

| Arquivo | Variável | Finalidade |
| --- | --- | --- |
| `.env.local` | `VITE_SUPABASE_URL` | URL do projeto Supabase |
| `.env.local` | `VITE_SUPABASE_PUBLISHABLE_KEY` | Chave pública do cliente |

Não publique os arquivos locais de configuração.

### 4. Iniciar o frontend

```bash
npm run dev
```

Acesse [localhost:5173](http://localhost:5173/). Com o Supabase configurado, isso já permite utilizar tarefas e recompensas.

### 5. Executar com Docker

Depois de configurar o arquivo de ambiente:

```bash
docker compose --env-file .env.local up --build -d
docker compose --env-file .env.local logs -f
```

Abra [localhost:5173](http://localhost:5173/). O Nginx serve o frontend estático.

Para parar os serviços:

```bash
docker compose --env-file .env.local down
```


## Publicação e Android

### Publicação web

```bash
npm run build
npm run preview
```

O build do frontend é gerado em `dist/`. Configure as duas variáveis `VITE_SUPABASE_*` durante a compilação. Publique os arquivos estáticos em HTTPS e garanta que as URLs de redirecionamento do Supabase correspondam ao domínio publicado.

A hospedagem estática em HTTPS é suficiente para os lembretes do navegador enquanto a aba permanece aberta.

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

O wrapper nativo utiliza a mesma interface web e agenda notificações no sistema Android. A permissão de notificações é necessária; a permissão de alarmes exatos melhora a precisão.

## Testes

### Regras de negócio do frontend

```bash
npm ci
npm test
npm run build
```

A suíte Node cobre CRUD de subtarefas, recorrência, ordenação automática/manual, normalização dos horários, recompensas por prioridade, bônus de sequência, estornos de saldo, categorização, preços e segurança de resgates da loja e compatibilidade com dados antigos.

### Teste de lembretes

Os testes JavaScript verificam lembretes personalizados, antecedência em minutos e horas, virada de dia, repetição, conclusão e compatibilidade com dados antigos.

Teste manual: conceda a permissão, crie uma tarefa com prazo e antecedência, deixe outra aba ativa no PC e confirme a notificação do sistema; no Android, teste o APK com a tela bloqueada. Edite ou conclua a tarefa para verificar o reagendamento ou cancelamento.

## Segurança, privacidade e limitações

- As políticas Row Level Security do Supabase restringem as linhas de dados ao usuário autenticado proprietário. A chave publishable é destinada ao cliente; nunca exponha chaves secretas/service-role do Supabase.
- Dados de tarefas e recompensas também são mantidos localmente no dispositivo. Proteja dispositivos compartilhados, encerre a sessão quando necessário e exporte backups antes de zerar os dados.
- O cálculo atual das recompensas acontece no navegador. Os duks não são um livro-razão financeiro inviolável nem uma moeda transferível.
- A sincronização em nuvem grava snapshots completos, e não uma base colaborativa livre de conflitos. Evite alterações simultâneas e mantenha backups.
- O acesso offline precisa de uma aplicação previamente carregada e dados de conta disponíveis localmente; o primeiro login e a sincronização em nuvem dependem de conexão.
- O histórico de movimentações mantém até 200 registros. Exporte JSON para guardar seus próprios backups.
- Lembretes com horário utilizam o fuso do dispositivo registrado no momento da configuração. O arquivo JSON de lembretes e o worker foram projetados para uma instalação pequena, com instância única, e não um serviço distribuído de agendamento.
- **Android:** o APK agenda notificações locais mesmo com o app fechado, após abrir e sincronizar as tarefas. Alarmes exatos dependem das permissões e restrições do sistema. Tarefas recorrentes são agendadas por até 35 dias, com limite de 450 notificações pendentes; abra o app periodicamente.
- **PC e PWA:** permita notificações e mantenha a aba aberta, mesmo em segundo plano. Sem push remoto, fechar a aba ou suspender o navegador interrompe os lembretes; a entrega pode atrasar.
- A antecedência exige um prazo com horário (ou horário recorrente); lembretes personalizados sem horário usam 08:00. Os horários são locais ao dispositivo. Cada dispositivo pode notificar separadamente.
- Se houver uma instalação antiga com o serviço de e-mail, pare esse serviço; para Docker, use `docker compose --env-file .env.local up --build -d --remove-orphans`. E-mails de confirmação de conta e recuperação de senha continuam no Supabase.
- O preço real de cada recompensa é informado manualmente. O Toduks não compra automaticamente recompensas nem transfere dinheiro.
- O repositório não possui atualmente um arquivo de licença. A visibilidade pública, por si só, não estabelece autorização para redistribuir o código ou licenciá-lo novamente.

## Problemas comuns

| Sintoma | Ação sugerida |
| --- | --- |
| Aplicativo não carrega os dados ou não faz login | Confira URL e chave do Supabase, confirmação de e-mail, esquema e configurações de redirecionamento. |
| Alterações não aparecem em outro dispositivo | Reconecte-se, aguarde a sincronização, verifique o aviso de sincronização e exporte um backup se necessário. |
| Mudanças nas variáveis de ambiente não funcionam | Reinicie o Vite no desenvolvimento ou compile novamente o frontend publicado. |
| Lembrete não recebido | Confira prazo e horário, permissões de notificações e alarmes, e se a aba continua aberta no navegador. |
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
