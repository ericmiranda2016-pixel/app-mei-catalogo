# DESIGN.md — Identidade do Catálogo MEI (loja Lualinz)

Documento vivo de design do protótipo. Toda tela nova ou redesenhada nasce
destas regras — é o que impede o app de voltar a parecer um template genérico.

## Marca

- Loja de demonstração: **Lualinz** — bijuterias artesanais de miçangas e
  cristais, feitas à mão por Luiza Pereira em Salvador · BA.
- Tom: artesanal, caloroso e profissional. Nada de desconto, ranking ou
  promessa que a loja não tenha de verdade.

## Paleta (não mudar)

| Token | Claro | Uso |
|---|---|---|
| `--vinho` / `--vinho-deep` | #63284a / #47203a | Ação principal, capa, marca |
| `--gold` | #a87c24 | Detalhes, contas de miçanga, destaques |
| `--folha` | #2c5a43 | Preço, sucesso, confirmações |
| `--paper` | #f6f3ee (creme) | Fundo da página |
| `--surface` | #ffffff | Cartões e folhas |
| `--ink` | #211c16 | Texto principal |

Modo escuro acompanha o sistema (`prefers-color-scheme`), com os sólidos de
vinho/folha usando tinta escura para manter o contraste.

## Tipografia

- **Bricolage Grotesque** — títulos, preços e números (display).
- **Archivo** — texto corrido e interface.
- Números sempre tabulares (`font-variant-numeric: tabular-nums`).

## Tokens (escala única — espírito ShadCN)

- Espaçamento: `--sp-1` 4px · `--sp-2` 8px · `--sp-3` 12px · `--sp-4` 16px ·
  `--sp-5` 24px · `--sp-6` 32px · `--sp-7` 48px.
- Raios: `--r-card` 20px (cartões e capa) · `--r-ctrl` 16px (CTAs
  principais) · 14px (busca, campos e CTAs de largura total) · 12px
  (botões secundários, abas e segmentados). O raio totalmente
  arredondado (999px) fica só onde é padrão de app: chips de categoria,
  selos de status, barras de progresso e o interruptor.
- Sombras: `--shadow-card`, `--shadow-card-hover`, `--shadow-pop` — sempre
  em camadas suaves, nunca brilho colorido.
- Movimento: `--m-fast` 120ms (ações repetidas) · `--m-med` 220ms (folhas e
  overlays) · `--m-slow` 350ms (entradas) · `--ease-out` e `--ease-spring`
  (spring só em sucesso e destaque). Tudo desligado em
  `prefers-reduced-motion`.

## Componentes e efeitos (CSS/JS puro, sem biblioteca)

- **Splash de marca** ao abrir: logo + nome com fade/scale, some sozinha
  em ~1s e nunca atrasa a vitrine.
- **Marquee fino** sob a capa com os fatos reais da loja (pronta entrega,
  encomendas em 3 a 5 dias úteis, Pix/cartão, entrega local).
- **Bento**: entrega + banner lado a lado no desktop; informações da loja
  em dois cartões com papéis distintos (vinho × dourado).
- **Border beam** dourado percorrendo a borda do plano recomendado
  (Completo), nos Planos e no onboarding.
- **H1 animado**: palavras do nome da loja sobem em cascata.
- **Cartão de produto premium**: sombra em camadas, véu de vinho na foto,
  botão rápido **+** sobre a foto, alerta de estoque real (“Só restam X”)
  e detalhes completos sob demanda no **Ver**.
- **Validação visual**: campo inválido = borda vermelha + mensagem;
  válido = contorno de folha. Busca com spinner, contagem de resultados
  e botão de limpar. Botões de envio mostram loading e travam duplo toque.
- **Tour da cliente** na primeira visita: 3 passos (vitrine → sacola →
  WhatsApp), flutuante, dispensável e sem bloquear a navegação.

## Sem cara de IA (limpeza de 12/12/2026)

- **Ícones, não emojis**: a interface usa ícones SVG próprios de traço
  (sprite no início do body, classe `.ic`, mesmo estilo dos ícones da
  capa). Emoji só dentro do texto das mensagens que saem do app
  (WhatsApp, Instagram e e-mail da lojista), onde gente de verdade usa.
- **Texto de gente**: sem travessão nos textos visíveis. Título e rótulo
  ganham dois-pontos, o resto ganha vírgula. O `—` que sobra é só o
  placeholder de "sem dado" e os comentários de código.
- **Cor sólida, não gradiente**: capa, banner, splash, plano atual,
  caixa e cartão de informações usam o vinho/folha profundo sólido.
  Gradiente só com função: véu de legibilidade sobre foto real, faixas
  duras da barrinha da loja, textura de miçangas e o feixe dourado do
  plano recomendado.

## Regras que não quebram

- Separação cliente × lojista: a cliente vê só venda; gestão, plano e
  bastidores vivem na barra lateral da lojista.
- Sacola compartilhada entre os empreendimentos do mesmo MEI (Moda da Lu).
- Fluxo: vitrine → busca/filtro → sacola → WhatsApp → pagamento
  (Mercado Pago/Pix) → planos/caixa.
- Celular primeiro: 360/390px sem overflow, produtos acima da dobra,
  alvos de toque de no mínimo 44px.

## Conta do lojista separada do catálogo (12/12/2026)

- **Porta inicial com duas entradas:** "Ver catálogo" (cliente, demonstração
  Lualinz) e "Sou lojista" (conta). Link com `?catalogo` abre a vitrine
  direto, para bio e QR code; `?lojista` abre a entrada da conta.
- **Conta nesta fase é demonstração honesta:** criar conta e entrar com
  e-mail e senha guardados só neste aparelho, senha como hash com sal,
  nunca em texto claro. Conta real, de qualquer celular, é a Onda 2
  (Supabase). Painel sem login cai na tela de entrada; sair da conta
  volta à porta e a vitrine volta à demonstração.
- **Catálogo do lojista:** produtos criados, editados e excluídos no
  painel persistem no aparelho e são a vitrine pública dele, com pedido
  no WhatsApp cadastrado. Cor principal sai da logo ou da paleta curada
  de 6 cores; capa pode ser foto própria. Sem produtos, estado vazio
  próprio ("Catálogo nascendo"), sem fingir vitrine cheia.
