# EcoFit — aplicativo (React Native / Expo)

Aplicativo de agendamento de sessões de massoterapia corporativa. Porte do front-end web
(`frontend-bb-massoterapia-frontend-ecofit`, Next.js) para React Native, ligado à API
[`bb-massoterapia-ai`](https://bb-massoterapia-ai.onrender.com/docs) (FastAPI).

Diferente da versão web, **este app não tem dados simulados**: ele fala sempre com a API real.

---

## 1. Rodar no VS Code

### O que instalar antes

| Ferramenta | Como conferir |
|---|---|
| Node.js 20 ou mais novo | `node -v` |
| Um celular com o app **Expo Go** (Android ou iOS) | loja do aparelho |

Não é preciso Android Studio nem Xcode para desenvolver: o Expo Go roda o app no seu próprio celular.

### Extensões recomendadas no VS Code

- **ESLint**
- **Tailwind CSS IntelliSense** — completa as classes (`bg-brand-blue`, `text-ink-secondary`…).
  Para funcionar em arquivos `.tsx` de React Native, acrescente em `.vscode/settings.json`:
  ```json
  { "tailwindCSS.classAttributes": ["class", "className", "textClassName"] }
  ```
- **Expo Tools**

### Passos

```bash
cd mobile
npm install
npm start
```

O terminal abre o Metro e mostra um QR Code:

- **Android:** abra o Expo Go e escaneie o QR Code.
- **iPhone:** escaneie com a câmera; o iOS abre no Expo Go.

O celular e o computador precisam estar **na mesma rede Wi-Fi**. Se a rede bloquear a conexão
(Wi-Fi corporativo costuma bloquear), rode `npx expo start --tunnel`.

Scripts disponíveis:

| Comando | O que faz |
|---|---|
| `npm start` | Metro + QR Code |
| `npm run android` | abre no emulador/aparelho Android conectado |
| `npm run ios` | abre no simulador iOS (só em macOS) |
| `npm run typecheck` | checagem de tipos |
| `npm run bundle:check` | gera o bundle de produção; falha se algum import estiver quebrado |

Durante o desenvolvimento, `r` recarrega e `j` abre o depurador no terminal do Metro.

---

## 2. Conectar com o back-end

### 2.1 Suba a API

No repositório `bb-massoterapia-ai`:

```bash
python -m venv .venv
.venv\Scripts\activate          # Windows; Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env          # Linux/macOS: cp .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Preencha no `.env`: `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `JWT_SECRET_KEY` e, para o chat,
`GOOGLE_API_KEY`.

**`--host 0.0.0.0` é obrigatório.** Sem isso o uvicorn só aceita conexões da própria máquina e o
celular não alcança a API.

Confira em `http://localhost:8000/health` e `http://localhost:8000/health/db`.

### 2.2 Descubra o IP da sua máquina

Dentro do aplicativo, `localhost` é o **próprio celular** — não o seu computador. Use o IPv4 da máquina:

- **Windows:** `ipconfig` → "Endereço IPv4" (algo como `192.168.0.10`)
- **macOS:** `ipconfig getifaddr en0`
- **Linux:** `hostname -I`

| De onde o app roda | Endereço da API |
|---|---|
| Celular com Expo Go | `http://<IPv4 da máquina>:8000` |
| Emulador Android | `http://10.0.2.2:8000` |
| Simulador iOS | `http://localhost:8000` |
| Produção | `https://bb-massoterapia-ai.onrender.com` |

### 2.3 Aponte o app para a API

Crie o arquivo `.env` na pasta `mobile` (há um `.env.example` como modelo):

```bash
EXPO_PUBLIC_API_URL=http://192.168.0.10:8000
EXPO_PUBLIC_LOGIN_EMAIL_DOMAIN=
```

Depois de mudar o `.env`, **reinicie o Metro limpando o cache**: `npx expo start --clear`.
Variáveis `EXPO_PUBLIC_*` entram no bundle na hora da compilação, não em tempo de execução.

Sem `.env`, vale o valor de `extra.apiUrl` no `app.json` — hoje a **API publicada**,
`https://bb-massoterapia-ai.onrender.com`, cuja documentação interativa (Swagger) fica em
[`/docs`](https://bb-massoterapia-ai.onrender.com/docs). O `.env` existe justamente para apontar o
app para um back-end local durante o desenvolvimento.

> O app segue o contrato da **API publicada** (`0.3.0`) e só usa endpoints que existem nela. Por isso
> não há remarcação de sessão (`PATCH /agendamentos/{id}/horario` não existe lá) nem cadastro/edição
> de massoterapeuta (`PATCH /massoterapeutas/{id}` não existe, e a ficha não tem foto nem
> especialidade). A tela de Massoterapeutas é somente leitura.

### 2.4 Faça o primeiro login

O back-end exige **e-mail** em `POST /auth/login`; o design pede matrícula. Enquanto isso não for
resolvido, há dois caminhos:

- deixe `EXPO_PUBLIC_LOGIN_EMAIL_DOMAIN` vazio e **digite o e-mail** no campo "Matrícula"; ou
- defina `EXPO_PUBLIC_LOGIN_EMAIL_DOMAIN=suaempresa.com.br` e digite só a matrícula — o app monta
  `matricula@suaempresa.com.br`.

Para criar a conta de um colaborador, use `POST /auth/colaboradores` no Swagger (`/docs`),
autenticado como admin.

### 2.5 Antes de usar o app: aplique as migrações

No Supabase, aplique as migrações até a **009**, nesta ordem. As 006, 007 e 008 são do back-end
(remoção do perfil institucional, agenda automática e verificação de prontidão); a **009** é a
remarcação transacional.

Sem a 009, a RPC `remarcar_agendamento` não existe e `PATCH /agendamentos/{id}/horario` falha.

Depois de subir a API, confira `http://<sua API>/ready`. A agenda é gerada automaticamente numa
janela de 31 dias quando a API sobe; enquanto isso não termina, agendar, cancelar e remarcar
devolvem **503** com `Retry-After: 60`, e o app mostra "Tente novamente".

### Quando algo não conecta

| Sintoma | Causa provável |
|---|---|
| "Não foi possível concluir…" em toda tela | `EXPO_PUBLIC_API_URL` errada, ou uvicorn sem `--host 0.0.0.0` |
| Funciona no navegador do PC, não no celular | usou `localhost` em vez do IPv4 |
| Primeira chamada demora ~50s em produção | o plano gratuito do Render hiberna; é esperado |
| "Sua sessão expirou" depois de um tempo | o JWT dura 60 min e não há renovação automática (A VALIDAR) |
| Mudou o `.env` e nada aconteceu | falta `npx expo start --clear` |

### 2.6 A agenda é automática

O back-end gera a agenda sozinho: ao subir, e depois de hora em hora, ele cria as vagas de uma
janela de 31 dias numa **grade fixa**, só em dias úteis que não sejam feriado nacional:

```
09:40  10:10  10:40  11:10        (manhã)
13:00  13:30  14:00  14:30  15:00  15:30   (tarde)
```

São 10 intervalos de 30 minutos por dia. O banco valida isso por trigger, então nenhum horário fora
dessa grade é aceito — nem pelo app, nem pelo Swagger.

Consequências no app:

- **Criar horário** continua existindo, mas agora oferece só os 10 intervalos da grade, e a data é
  limitada à janela de 31 dias. Como a agenda já se gerou sozinha, a criação manual normalmente
  devolve "Este intervalo já está cadastrado" — ela só serve com `AGENDA_GERACAO_AUTOMATICA=false`
  ou se a geração falhou em algum dia.
- **Bloquear horário** é hoje a ação principal da administração.
- A **duração da sessão** passou a ser 30 minutos (vem da própria vaga, não é fixada no app).

---

## 3. Como o projeto está organizado

```text
app/                                 rotas (Expo Router — um arquivo por tela)
├── _layout.tsx                      providers, retomada de sessão e guarda de rotas
├── login.tsx
├── (colaborador)/                   header do colaborador
│   ├── index.tsx                    "/"
│   ├── agendamento.tsx  chat.tsx  historico.tsx
│   ├── proximo-agendamento.tsx  confirmacao.tsx  cancelamento.tsx  remarcacao.tsx
│   └── _layout.tsx
└── admin/
    ├── login.tsx                    FORA de (painel), para não haver laço de redirecionamento
    └── (painel)/                    header admin
        ├── agenda.tsx  massoterapeutas.tsx
        └── horarios/index.tsx  horarios/novo.tsx  horarios/[id]/editar.tsx

src/
├── components/{ui,layout,icons}      reescritos para React Native
├── features/{auth,scheduling,appointments,admin,chat,home}/
│   ├── components/                   telas (reescritas)
│   ├── services/                     adapters de API (iguais aos da web)
│   ├── hooks/ types/ schemas.ts      iguais aos da web
│   └── derive.ts                     derivações puras (agenda, histórico, sugestões)
└── lib/
    ├── api/                          cliente HTTP, DTOs, token, config
    └── clock, dates, errors, plural, cn
```

Fluxo de dados, igual ao da web: **tela → hook → service (interface) → adapter de API**.
Regra de negócio nunca vive na tela.

### O que veio da web sem alteração

A camada de dados inteira: interfaces de serviço, adapters de API, DTOs, cliente HTTP, hooks do
TanStack Query, tipos, schemas Zod, formatação de datas, mensagens de erro e as derivações puras
(`derive.ts`). Isso é o grosso das regras, e é por isso que o comportamento é o mesmo nas duas
plataformas.

### O que foi reescrito, e por quê

| Peça | Web | Aqui |
|---|---|---|
| Rotas | Next.js App Router | Expo Router (mesmos caminhos) |
| Guarda de rota | `proxy.ts` (servidor) | `app/_layout.tsx`, com a MESMA função `resolveRedirect()` |
| Sessão | cookie `ecofit_session` | memória + `expo-secure-store` para o JWT |
| Estilo | Tailwind CSS 4 | NativeWind 4 (mesmos tokens, mesmas classes) |
| Elementos | `div`/`button`/`input` | `View`/`Pressable`/`TextInput` |
| Ícones | SVG inline | `react-native-svg` (mesma geometria) |
| `<input type="date">` | o navegador resolve | seletor nativo (`@react-native-community/datetimepicker`) |
| `<select>` | elemento nativo | folha de opções (`Modal`) |
| Rolagem | a janela | `ScrollView` por tela |
| Grades `auto-fit` | CSS Grid | `flex-wrap` com base percentual |
| PWA / manifest / skip link | existiam | não se aplicam |
| Camada de mock | padrão | removida: o app é só API |

### Diferenças de layout assumidas (telas de 375px)

Nenhuma cor, raio, tamanho de texto ou espaçamento do design foi alterado. O que mudou é arranjo,
porque o design foi feito para desktop:

- **Hero do próximo agendamento:** o botão VER DETALHES vai abaixo do texto, não à direita.
- **Atalhos da Home:** uma coluna em vez de três.
- **Ações de formulário:** empilhadas (ação principal em cima), não lado a lado à direita.
- **Navegação do header:** segunda linha, rolável na horizontal.
- **Gestão de horários:** dias empilhados em vez de grade de colunas.

### Fontes

O design usa **Poppins** (títulos) e **Inter** (texto). Hoje o app usa a fonte do sistema.

Motivo: no React Native cada peso é um arquivo separado e `font-bold` não escolhe o arquivo sozinho
como no navegador. O `h1` do design mistura peso normal e bold na mesma linha — com uma família de
um só arquivo, sairia tudo no mesmo peso, o que é pior do que usar a fonte do sistema (que respeita
os pesos). Cor, espaçamento, raio e tamanhos são os do design.

Para trocar depois:

```bash
npx expo install expo-font @expo-google-fonts/poppins @expo-google-fonts/inter
```

Carregue os pesos com `useFonts` em `app/_layout.tsx` (400, 600 e 700 de cada família), troque em
`tailwind.config.js` `fontFamily.display`/`fontFamily.sans` por utilidades POR PESO
(ex.: `display`, `display-bold`) e use essas classes nos títulos, em vez de `font-display font-bold`.

---

## 4. Pendências herdadas do contrato da API

Estão todas registradas no código, no ponto onde ficam isoladas:

| Assunto | Situação |
|---|---|
| Login por matrícula | a API exige e-mail; resolvido por `EXPO_PUBLIC_LOGIN_EMAIL_DOMAIN` |
| Massoterapeuta do horário | `POST /horarios` não aceita o campo; o valor é descartado |
| Trocar massoterapeuta de um horário | não existe endpoint: a ação falha com `NOT_SUPPORTED` |
| Motivo do bloqueio | `POST /horarios/bloqueios` exige `motivo`; o design não tem o campo, então o app envia "Bloqueado pela administração" |
| Desbloquear | `DELETE /horarios/bloqueios/{id}` existe, mas o design não prevê a ação |
| Capacidade da vaga | definida pelo back-end (`AGENDA_CAPACIDADE`), não pelo formulário |
| Observações do agendamento | `POST /agendamentos` não tem o campo |
| Local da sessão e especialidade | não existem na API; textos fixos |
| Status `FALTOU` | o design não tem esse estado; exibido como cancelada |
| Renovação do JWT | não há refresh token |
| Feriados | a janela de dias úteis é calculada no app (seg–sex) |
