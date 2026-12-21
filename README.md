# Catálogo MEI

Vitrine e painel enxutos para MEI vender pelo WhatsApp, demonstrados com a
loja **Lualinz**. Publicado via GitHub Pages a partir deste repositório.

## Como funciona

- **Vitrine** (`/` ou `?catalogo`): busca, categorias, grade de produtos,
  sacola e pedido estruturado no WhatsApp da loja.
- **Painel** (`#painel`): Hoje, Produtos, Pedidos, Caixa e Minha loja
  (link por nome da loja, copiar, compartilhar, mensagem pronta).
- Os dados persistem no aparelho (`localStorage`). Conta na nuvem, link
  público por loja e pagamento confirmado automaticamente são a Onda 2 —
  nada disso é simulado como se fosse real.

## Estrutura

```
index.html                  # App inteiro (vitrine + painel), mobile-first
guia.html                   # Guia de uso
404.html                    # Página de erro com identidade
assets/                     # Fotos, ícones, manifest PWA, service worker, fontes
DESIGN.md                   # Identidade e regras de design
```

Histórico: em 20/12/2026 o app foi reconstruído enxuto (Pacote 1) a partir
de engenharia reversa de Stoqui, Kyte, Vendizap e Nuvemshop — uma tela, uma
ação principal, zero texto de bastidor na interface.
