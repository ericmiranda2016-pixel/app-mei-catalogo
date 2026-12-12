# Catálogo MEI — Projeto para VS Code

Protótipo do app de catálogo para MEI (loja de demonstração **Lualinz**),
reorganizado a partir do HTML único exportado do Muse, sem mudar nada de
conteúdo, design, dados, preços ou comportamento — só a estrutura de pastas,
para editar no VS Code.

> **Versão exportada:** redesign combinado + polimento das referências de design
> (splash Lualinz, tokens unificados, marquee, bento, border beam, cards
> premium, validação visual, tour de boas-vindas e imagem de compartilhamento
> OG 1200×630), dezembro/2026. Publicado via GitHub Pages a partir deste
> repositório — o link público é o endereço do Pages.

## Estrutura de pastas

```
app-mei-vscode/
├── index.html                  # Estrutura da página + referências a css/js/assets
├── css/
│   └── style.css               # Todo o CSS (tokens, layout, animações, temas)
├── js/
│   └── app.js                  # Todo o JavaScript (vitrine, sacola, WhatsApp,
│                               # pagamento, planos, caixa, onboarding, lojista)
├── assets/
│   ├── *.webp                  # Fotos dos produtos e capas por tema/loja
│   ├── icon-192.png            # Ícone do app (192x192)
│   ├── icon-512.png            # Ícone do app (512x512)
│   ├── manifest.webmanifest    # Manifesto PWA
│   ├── sw.js                   # Service worker do PWA
│   ├── og-lualinz.jpg          # Imagem de compartilhamento (OG/Twitter, 1200×630)
│   └── fonts/
│       ├── archivo-latin.woff2
│       ├── archivo-latin-ext.woff2
│       ├── bricolage-latin.woff2
│       └── bricolage-latin-ext.woff2
├── DESIGN.md                   # Especificação viva da identidade (paleta,
│                               # tipografia, tokens, regras — ler antes de
│                               # redesenhar qualquer tela)
└── README.md                   # Este arquivo
```

### O que cada imagem é

| Arquivo | Uso |
|---|---|
| `conjunto-uva.webp`, `conjunto-rosa.webp`, `colar-perolas.webp`, `colar-verde-agua.webp`, `pulseiras-coloridas.webp`, `brinco-flor.webp` | Os 6 produtos da Lualinz |
| `tema-moda.webp`, `tema-hamburgueria.webp`, `tema-calcados.webp` | Capas dos temas Moda da Lu, Burger da Praça e Passo Certo |
| `bl-*.webp` | Tema Beleza / Studio Bella (capa, studio, skincare, sobrancelha, unhas) |
| `hb-*.webp` | Produtos da hamburgueria (smash, combo, fritas, shake) |
| `md-*.webp` | Produtos da Moda da Lu (vestidos, blusa, conjunto) |
| `cl-*.webp` | Produtos de calçados (tênis, bota, mocassim) |
| `sv-*.webp` | Serviços do Resolve Já (capa, chuveiro, vazamento, montagem, ferramentas) |

A foto das pulseiras (`pulseiras-coloridas.webp`) também é usada como marca
da splash e avatar da loja — é assim no protótipo original, não foi trocado.

## Como abrir no VS Code

1. Descompacte o zip e abra a pasta `app-mei-vscode` no VS Code
   (`Arquivo → Abrir Pasta...`).
2. **Recomendado:** instale a extensão **Live Server** (Ritwick Dey) e clique
   em **Go Live** no canto inferior direito. O app abre em
   `http://127.0.0.1:5500/`.
3. Sem Live Server também abre com duplo clique no `index.html`, mas o
   manifesto PWA e o service worker só funcionam servidos por HTTP — então
   prefira o Live Server (ou `python -m http.server` dentro da pasta).

Não precisa instalar nada além disso: não há build, npm nem dependências.
É HTML + CSS + JS puro.

## Como publicar (GitHub Pages)

Nenhum repositório foi criado — estes são só os passos para quando você
quiser publicar:

1. Crie um repositório novo no GitHub (ex.: `catalogo-mei`) e suba o conteúdo
   desta pasta (a raiz do repositório deve ser esta pasta: `index.html` na
   raiz).
2. Em **Settings → Pages**, escolha **Deploy from a branch**, branch `main`,
   pasta `/ (root)`.
3. O link fica `https://<seu-usuario>.github.io/catalogo-mei/`.

Atenção: o `manifest.webmanifest` tem `start_url` e `scope` como `"../"`,
herdados do protótipo. Se o app for publicado na raiz de um domínio próprio,
vale revisar esses dois campos — no GitHub Pages do jeito acima, funciona
como está.

## Regra de fonte única de verdade

**Edite o app em um lugar só por vez: ou aqui (VS Code/GitHub) ou no
protótipo do Muse — nunca os dois ao mesmo tempo.** Se mudar nos dois,
as versões divergem e uma delas se perde. Quando trocar de lugar, avise
qual é a fonte atual e exporte/importe a versão mais recente antes de
continuar.

## Observações da exportação

- **Service worker embutido:** o registro do service worker continua como
  `data:application/javascript;base64,...` dentro de `js/app.js`. Ele foi
  mantido embutido de propósito: extrair para um arquivo mudaria o escopo
  do registro e o comportamento de cache. O código tem `catch` e o app
  funciona igual com ou sem ele.
- **`icon-512.png` regenerado:** o HTML exportado só trazia o ícone de
  192x192 (usado nos dois lugares), mas o manifesto referencia também o de
  512x512. O `icon-512.png` foi gerado por upscale (Lanczos) a partir do
  `icon-192.png` original. Se tiver o ícone em alta resolução, substitua o
  arquivo.
- **Nada foi alterado:** paleta (vinho/dourado/folha), fontes, textos,
  dados da Lualinz, preços, planos, fluxos (vitrine → sacola → WhatsApp →
  pagamento Mercado Pago/Pix → planos/caixa) e a separação cliente × lojista
  são os mesmos do protótipo exportado. Verificação feita após a divisão:
  JS válido (`node --check`), CSS íntegro, 31 imagens WebP + 2 PNG
  decodificando, 4 fontes WOFF2 válidas e todas as 41 referências locais
  retornando HTTP 200 servido localmente.
