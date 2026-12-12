
      "use strict";

      /* ---------- Dados de demonstração ---------- */
      var PRODUCTS = [
        {
          id: "uva",
          name: "Conjunto Uva",
          cat: "Conjuntos",
          price: 80.00,
          img: "assets/conjunto-uva.webp",
          alt: "Ilustração do Conjunto Uva: colar e pulseira de cristais roxos e verdes com fechos dourados",
          desc: "Colar e pulseira de cristais roxos e verdes inspirados em cacho de uva, com fecho lagosta dourado. O conjunto mais pedido da loja.",
          stock: 2,
          badge: "Mais vendido",
          active: true
        },
        {
          id: "borboleta",
          name: "Conjunto Borboleta Rosa",
          cat: "Conjuntos",
          price: 80.00,
          img: "assets/conjunto-rosa.webp",
          alt: "Ilustração do Conjunto Borboleta Rosa: colar e brincos de cristais rosas e pérolas com pingentes dourados de borboleta e flor",
          desc: "Colar e brincos de cristais rosas intercalados com pérolas, pingentes dourados de borboleta e flor. Delicado, combina com tudo.",
          stock: 5,
          badge: "",
          active: true
        },
        {
          id: "perolas",
          name: "Colar Pérolas e Dourado",
          cat: "Colares",
          price: 65.00,
          img: "assets/colar-perolas.webp",
          alt: "Ilustração do Colar Pérolas e Dourado: colar de pérolas brancas com miçangas douradas",
          desc: "Pérolas brancas intercaladas com miçangas douradas e fecho dourado. Clássico para festa ou para o dia a dia arrumado.",
          stock: 4,
          badge: "",
          active: true
        },
        {
          id: "verde-agua",
          name: "Colar Verde-Água",
          cat: "Colares",
          price: 55.00,
          img: "assets/colar-verde-agua.webp",
          alt: "Ilustração do Colar Verde-Água: colar de cristais verde-água com miçangas douradas e fecho dourado",
          desc: "Cristais verde-água em degradê com miçangas douradas entre eles. Leve, fresco e com a cara do verão de Salvador.",
          stock: 6,
          badge: "Novo",
          active: true
        },
        {
          id: "pulseiras",
          name: "Trio de Pulseiras Coloridas",
          cat: "Pulseiras",
          price: 35.00,
          img: "assets/pulseiras-coloridas.webp",
          alt: "Ilustração do Trio de Pulseiras Coloridas: três pulseiras de miçangas pequenas em tons de coral, turquesa e mostarda",
          desc: "Três pulseiras de miçangas pequenas em coral, turquesa e mostarda, com separadores dourados. Para usar juntas ou separadas.",
          stock: 8,
          badge: "",
          active: true
        },
        {
          id: "brinco-flor",
          name: "Brinco Flor de Cristal",
          cat: "Brincos",
          price: 30.00,
          img: "assets/brinco-flor.webp",
          alt: "Ilustração do Brinco Flor de Cristal: par de brincos em formato de flor de cristais brancos e lilás com pérola no centro",
          desc: "Par de brincos em formato de flor, cristais brancos e lilás com pérolinha no centro e gancho dourado.",
          stock: 3,
          badge: "",
          active: true
        }
      ];

      var CATEGORIES = ["Todos", "Conjuntos", "Colares", "Pulseiras", "Brincos"];
      var STATUS_FLOW = { novo: "preparando", preparando: "pronto", pronto: "entregue", entregue: null };
      var STATUS_LABEL = { novo: "Novo", preparando: "Preparando", pronto: "Pronto para entrega", entregue: "Entregue" };
      var STATUS_STEPS = ["novo", "preparando", "pronto", "entregue"];

      /* Contatos de demonstração das clientes (no app real vêm do cadastro do pedido) */
      var CONTACTS = {
        "Mariana S.": { phone: "5571999991042", email: "mariana@exemplo.com.br" },
        "Beatriz L.": { phone: "5571999991041", email: "beatriz@exemplo.com.br" },
        "Camila R.": { phone: "5571999991040", email: "camila@exemplo.com.br" }
      };

      var orders = [
        {
          id: 1042, when: "Hoje, 09:12", customer: "Mariana S.", delivery: "Entrega local",
          items: [ { name: "Conjunto Uva", qty: 1, price: 80.00 } ], status: "preparando", paid: false, origin: "whatsapp"
        },
        {
          id: 1041, when: "Hoje, 08:47", customer: "Beatriz L.", delivery: "Retirada",
          items: [ { name: "Trio de Pulseiras Coloridas", qty: 2, price: 35.00 } ], status: "novo", paid: false, origin: "whatsapp"
        },
        {
          id: 1038, when: "Ontem, 16:20", customer: "Camila R.", delivery: "Entrega local",
          items: [ { name: "Colar Verde-Água", qty: 1, price: 55.00 }, { name: "Brinco Flor de Cristal", qty: 1, price: 30.00 } ], status: "pronto", paid: true, origin: "direct"
        },
        {
          id: 1031, when: "Semana passada", customer: "Mariana S.", delivery: "Retirada",
          items: [ { name: "Colar Pérolas e Dourado", qty: 1, price: 65.00 } ], status: "entregue", paid: true, origin: "direct"
        }
      ];

      /* ---------- ESTADO CENTRAL — fonte única de verdade ----------
         Plano (selecionado/ativo) e situação do MEI vivem SÓ neste objeto.
         Perfil, Onboarding, Planos, barra do painel, Caixa e Fiscal leem
         daqui — nunca de textos soltos ou de estados paralelos na tela. */
      var AppState = {
        planSelected: null,
        planActive: null,
        mei: { kind: "unknown", doc: "", guidedStarted: false, guidedCnpj: "" }
        /* kind: unknown | cnpj | cnpj-guided | guided | pf */
      };

      /* ---------- CAMADA DE DADOS — Storage Adapter (preparação para a Onda 2) ----------
         Hoje TODAS as telas leem e escrevem variáveis em memória nesta página:
         AppState (plano + MEI), cart/profileCarts (sacolas por perfil),
         businessProducts/PRODUCTS (catálogos por negócio), caixaTx (caixa),
         orders, encomendas e os campos dos formulários (sf-*, cad-*, pf-*).
         Nada disso persiste: recarregar a página volta tudo à demonstração —
         é o acoplamento nº 1 com a sessão do navegador.
         Este adaptador é a costura única por onde a Onda 2 troca a memória
         por Supabase/Firebase + API oficial do WhatsApp + webhooks do
         Mercado Pago, sem refazer tela nenhuma: basta trocar a implementação
         de read/write/remove por chamadas autenticadas ao banco. */
      var StoreAdapter = {
        mode: "memory",
        _mem: {},
        read: function (key, fallback) { return Object.prototype.hasOwnProperty.call(this._mem, key) ? this._mem[key] : fallback; },
        write: function (key, value) { this._mem[key] = value; return value; },
        remove: function (key) { delete this._mem[key]; }
      };
      function meiInfo() {
        var m = AppState.mei;
        if (m.kind === "cnpj-guided") return { identified: true, isMei: true, kind: m.kind, label: "MEI ativo, CNPJ " + m.doc + " aberto pela abertura guiada e conferido no app", short: "MEI ativo ✓ · CNPJ da abertura guiada" };
        if (m.kind === "cnpj") return { identified: true, isMei: true, kind: m.kind, label: "MEI ativo, CNPJ " + m.doc + " cadastrado e conferido no app", short: "MEI ativo ✓" };
        if (m.kind === "guided") return { identified: true, isMei: false, kind: m.kind, label: "CPF identificado, abertura de MEI guiada em andamento (CNPJ ainda não emitido)", short: "Abertura de MEI em andamento" };
        if (m.kind === "pf") return { identified: true, isMei: false, kind: m.kind, label: "Pessoa física (só CPF" + (m.doc ? " " + m.doc : "") + "), sem MEI ativo", short: "Pessoa física (só CPF)" };
        return { identified: false, isMei: false, kind: "unknown", label: "Cadastro a identificar, CNPJ/CPF ainda não informado", short: "A identificar, CNPJ ou CPF" };
      }
      function diaZeroEligible() { return AppState.mei.kind === "cnpj-guided" && !!AppState.mei.guidedCnpj; }
      /* Mensagem única da trava do Dia Zero — usada na seleção e na ativação em Planos (e na escolha do onboarding). */
      var DIA_ZERO_BLOCK_MSG = "Dia Zero só para CNPJ novo aberto pela abertura guiada, complete a abertura guiada do MEI primeiro";
      function storeWaNumber() {
        if (typeof merchant !== "undefined" && merchant && merchant.session && merchant.whatsapp) {
          var mv = String(merchant.whatsapp).replace(/\D/g, "");
          if (mv.length >= 10) return mv.indexOf("55") === 0 ? mv : "55" + mv;
        }
        var v = "";
        var a = document.getElementById("sf-wa"); if (a) v = String(a.value || "").replace(/\D/g, "");
        if (v.length < 10) { var b = document.getElementById("cad-wa"); if (b) v = String(b.value || "").replace(/\D/g, ""); }
        if (v.length < 10) return "5571999990000";
        return v.indexOf("55") === 0 ? v : "55" + v;
      }
      function syncFooter() {
        var big = document.getElementById("footer-big-name");
        var nameEl = document.getElementById("store-name-display");
        if (big && nameEl && nameEl.textContent.trim()) big.textContent = nameEl.textContent.trim();
        var wa = document.getElementById("footer-wa");
        if (wa) wa.href = "https://wa.me/" + storeWaNumber() + "?text=" + encodeURIComponent("Olá! Vim pelo catálogo e quero fazer um pedido.");
      }
      function suggestPayLink(derived) {
        var field = document.getElementById("pf-link");
        var cur = field ? field.value.trim() : (typeof payLink !== "undefined" ? payLink : "");
        if (cur) { payLink = cur; return false; }
        payLink = derived; if (field) field.value = derived; return true;
      }
      function renderMeiDoc() {
        var info = meiInfo();
        var line = document.getElementById("doc-mei-line"); if (line) line.textContent = info.short;
        var det = document.getElementById("doc-mei-detail");
        if (det) {
          det.textContent = info.isMei
            ? "CNPJ cadastrado e conferido no app. Quem já tem CNPJ não precisa da abertura guiada, o certificado fica na seção “Comece por aqui”."
            : info.kind === "guided"
              ? "Você está na abertura guiada: o CNPJ ainda não saiu, então o app ainda não afirma MEI ativo. Quando o CNPJ nascer, cadastra ele em “Comece por aqui” e esta situação atualiza sozinha."
              : info.kind === "pf"
                ? "Você segue como pessoa física, só com o CPF, sem MEI ativo por enquanto. DAS, limite de R$ 81 mil e DASN só passam a valer quando você formalizar; a abertura guiada continua em “Comece por aqui”."
                : "Ainda não identificamos CNPJ nem CPF neste cadastro, por isso o app não afirma MEI ativo. Identifica na seção “Comece por aqui” e esta situação atualiza sozinha.";
        }
      }

      /* ---------- Cobrança automática: registro de eventos (simulação) ----------
         No app real, quem gera estes eventos é o webhook da plataforma de
         pagamento e a API oficial do WhatsApp. No protótipo, eles são
         registrados aqui para o fluxo ficar observável no painel. */
      var autoLog = [
        { icon: "chat", title: "Cobrança automática disparada", text: "Pedido #1041 de Beatriz L. (R$ 70,00): link de pagamento + Pix copia e cola enviados automaticamente no WhatsApp dela, logo que o pedido chegou. (Envio simulado no protótipo.)", when: "Hoje, 08:47" },
        { icon: "bolt", title: "Pagamento confirmado automaticamente", text: "Pedido #1038 de Camila R. (R$ 85,00): ela pagou direto no link da loja; a plataforma confirmou e o pedido foi marcado como pago e colocado em preparação sozinho. (Webhook simulado no protótipo.)", when: "Ontem, 16:20" }
      ];
      function renderAutoLog() {
        var box = $("auto-log");
        if (!box) return;
        if (!autoLog.length) {
          box.innerHTML = '<p class="log-empty">Nenhuma automação ainda. Fecha um pedido na Visão da cliente, pagando direto ou mandando pelo WhatsApp, e o evento aparece aqui.</p>';
          return;
        }
        box.innerHTML = autoLog.map(function (e) {
          return '<div class="log-item"><span class="log-ico" aria-hidden="true">' + iconSvg(e.icon) + '</span><div><b>' + esc(e.title) + "</b><p>" + esc(e.text) + '</p><span class="log-when">' + esc(e.when) + "</span></div></div>";
        }).join("");
      }
      function logEvent(icon, title, text) {
        autoLog.unshift({ icon: icon, title: title, text: text, when: "Agora mesmo" });
        renderAutoLog();
      }
      function autoChargeText(o) {
        return "Oi, " + o.customer + "! Recebemos teu pedido #" + o.id + " da " + storeName + " (" + fmt(orderTotal(o)) + ") 🎉\n\nPara pagar é rapidinho:\n👉 Link de pagamento: " + payLink + (pixCode ? "\nOu no Pix copia e cola:\n" + pixCode : "") + "\n\nAssim que o pagamento cair, teu pedido entra em preparação automaticamente. Obrigada!";
      }
      /* ---------- Caixa simples com Pix ----------
         Movimentações do mês da lojista. No app real, toda venda paga pelo
         catálogo (Pix ou link) entra aqui sozinha via webhook; aqui no
         protótipo a lista começa com lançamentos de demonstração coerentes
         com as vendas do painel e aceita lançamentos manuais na hora. */
      var DAS_RESERVA = 82.05;
      var caixaTx = [
        { type: "in", desc: "Pedido #1042, Mariana S. (sinal Pix)", value: 40.00, method: "Pix", when: "Hoje" },
        { type: "in", desc: "Pix recebido, venda no balcão", value: 80.00, method: "Pix", when: "Hoje" },
        { type: "in", desc: "Pedido #1038, Camila R. pago no link", value: 85.00, method: "Link / cartão", when: "Ontem" },
        { type: "in", desc: "Pix recebido, encomenda de aniversário", value: 160.00, method: "Pix", when: "Esta semana" },
        { type: "in", desc: "Vendas do catálogo, link de pagamento", value: 275.00, method: "Link / cartão", when: "Esta semana" },
        { type: "out", desc: "Compra de miçangas, cristais e fechos", value: 118.50, method: "Pix", when: "Esta semana" },
        { type: "out", desc: "Embalagens e caixinhas de presente", value: 42.00, method: "Pix", when: "Esta semana" },
        { type: "out", desc: "Reserva do DAS do MEI (vence dia 20)", value: 82.05, method: "Boleto", when: "Esta semana" }
      ];
      var txType = "in";
      function caixaTotals() {
        var tin = 0, tout = 0, pix = 0, pixToday = 0;
        caixaTx.forEach(function (t) {
          if (t.type === "in") { tin += t.value; if (t.method === "Pix") { pix += t.value; if (t.when === "Hoje") pixToday += t.value; } }
          else { tout += t.value; }
        });
        return { in: tin, out: tout, saldo: tin - tout, pix: pix, pixToday: pixToday };
      }
      function diasRestantesMes() {
        var now = new Date();
        var last = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        /* Dias que faltam até fechar o mês CONTANDO hoje: é sobre eles que o
           saldo se divide (hoje também é dia de gastar). Em dezembro, no dia 6,
           são 26 (31 − 6 + 1). No último dia do mês o resultado é 1 — nunca 0,
           então a divisão do “posso gastar hoje” nunca divide por zero
           (auditoria 09/12: antes hoje ficava fora da conta e o penúltimo dia
           dividia o saldo por 1, liberando o mês inteiro em um dia só). */
        return Math.max(1, last - now.getDate() + 1);
      }
      /* Fonte única do valor do DAS: a atividade escolhida na seção Fiscal
         (Comércio R$ 82,05 · Serviços R$ 86,05 · Ambos R$ 87,05) manda na
         reserva do Caixa, na IA e nos textos — antes o Caixa usava sempre
         R$ 82,05 fixo e divergia do Fiscal quando a atividade era Serviços. */
      function dasReservaAtual() {
        try { return dasCurrent().total; } catch (e) { return DAS_RESERVA; }
      }
      function renderCaixa() {
        var list = $("tx-list"); if (!list) return;
        var tot = caixaTotals();
        var dias = diasRestantesMes();
        var now = new Date();
        var monthName = now.toLocaleDateString("pt-BR", { month: "long" });
        $("caixa-month-label").textContent = monthName;
        $("caixa-saldo").textContent = fmt(tot.saldo);
        $("caixa-saldo-sub").textContent = tot.saldo >= 0
          ? "Você já recebeu " + fmt(tot.in) + " e gastou " + fmt(tot.out) + " neste mês. É esse saldo que manda no seu gasto de hoje."
          : "Atenção: as saídas passaram das entradas neste mês. Segura os gastos até entrar venda nova.";
        var disponivel = Math.max(0, tot.saldo - dasReservaAtual());
        var podeHoje = dias > 0 ? disponivel / dias : 0;
        /* Se o DAS já está lançado como saída, não reserva duas vezes */
        var dasLancado = caixaTx.some(function (t) { return t.type === "out" && t.desc.toLowerCase().indexOf("das") !== -1; });
        if (dasLancado) { disponivel = Math.max(0, tot.saldo); podeHoje = disponivel / dias; }
        $("gasto-hoje-value").textContent = fmt(podeHoje);
        $("gasto-hoje-explain").textContent = tot.saldo <= 0
          ? "Saldo zerado ou negativo: hoje o ideal é não gastar nada do caixa, só o essencial do negócio."
          : (dasLancado
            ? "Seu saldo de " + fmt(tot.saldo) + " (DAS já reservado nas saídas) dividido pelos " + dias + " dias que faltam até fechar " + monthName + ", contando hoje. Gastando até aqui por dia, você fecha o mês no azul."
            : "Seu saldo de " + fmt(tot.saldo) + ", menos " + fmt(dasReservaAtual()) + " reservados para o DAS, dividido pelos " + dias + " dias que faltam até fechar " + monthName + ", contando hoje.");
        $("caixa-in").textContent = fmt(tot.in);
        $("caixa-out").textContent = fmt(tot.out);
        $("caixa-pix").textContent = fmt(tot.pix);
        $("caixa-pix-sub").textContent = "no mês · " + fmt(tot.pixToday) + " hoje";
        $("caixa-days").textContent = dias + (dias === 1 ? " dia" : " dias");
        $("caixa-reserva-label").textContent = fmt(dasReservaAtual());
        $("tx-count-label").textContent = caixaTx.length + (caixaTx.length === 1 ? " lançamento" : " lançamentos");
        list.innerHTML = caixaTx.map(function (t) {
          var isIn = t.type === "in";
          return '<div class="tx-item"><span class="tx-ico ' + (isIn ? "in" : "out") + '" aria-hidden="true">' + (isIn ? "↗" : "↘") + '</span>' +
            '<div class="tx-info"><b>' + esc(t.desc) + (t.method === "Pix" ? '<span class="tx-tag pix">Pix</span>' : '<span class="tx-tag">' + esc(t.method) + "</span>") + "</b><span>" + esc(t.when) + (isIn ? " · entrada" : " · saída") + "</span></div>" +
            '<div class="tx-value ' + (isIn ? "in" : "out") + '">' + (isIn ? "+ " : "− ") + fmt(t.value) + "</div></div>";
        }).join("");
      }
      function addCaixaEntrada(desc, value, method) {
        caixaTx.unshift({ type: "in", desc: desc, value: value, method: method || "Pix", when: "Hoje" });
        renderCaixa();
      }
      var nextOrderId = 1043;
      var monthSales = 640.00;

      /* ---------- Etapa 1: pagamento e compartilhamento ---------- */
      var CATALOG_LINK = "https://catalogo.lualinz.com.br";
      var payLink = "https://link.mercadopago.com.br/lualinz";
      var pixCode = "00020126580014BR.GOV.BCB.PIX0136lualinz-demonstracao-4f2a-9c1e-exemplo5204000053039865802BR5913LUALINZ LOJA6009SALVADOR62070503***6304DEMO";
      var newPhotoData = null;
      var FALLBACK_IMGS = ["assets/conjunto-uva.webp", "assets/conjunto-rosa.webp", "assets/colar-perolas.webp", "assets/colar-verde-agua.webp", "assets/pulseiras-coloridas.webp", "assets/brinco-flor.webp"];

      /* ---------- Personalização por tipo de negócio ---------- */
      var ORIGINAL_PRODUCTS = PRODUCTS;
      var storeName = "Lualinz";
      var registeredCatLabel = null; // categoria escolhida/escrita no cadastro — vale sobre o rótulo do tema-base
      var currentThemeId = "bijuterias";
      var currentLayout = "grade";
      var slugManual = false;
      var THEMES = {
        bijuterias: {
          label: "Bijuterias e artesanato", storeName: "Lualinz", slug: "lualinz", avatar: "L",
          heroImg: "assets/conjunto-uva.webp", avatarImg: "assets/pulseiras-coloridas.webp",
          segment: "Bijuterias artesanais", eyebrow: "Loja oficial",
          bio: "Bijuterias artesanais de miçangas e cristais, feitas à mão em Salvador. Peças únicas, sob encomenda e a pronta entrega.",
          city: "Salvador · BA", cityShort: "Salvador, BA", hours: "Seg a sáb · 9h às 18h", insta: "@lualinz",
          about: "Marca de bijuterias artesanais feitas à mão por Luiza Pereira, em Salvador. Cada conjunto é montado um a um, com cristais, miçangas, pérolas e acabamentos dourados. Trabalha com pronta entrega e encomendas para festas, presentes e uso diário.",
          search: "Buscar no catálogo…", catalogCta: "Ver catálogo", itemWord: "produto",
          categories: ["Todos", "Conjuntos", "Colares", "Pulseiras", "Brincos"], products: null, coverImg: null,
          quick: [["Entrega", "Local em Salvador"], ["Retirada", "Combinar no WhatsApp"], ["Pagamento", "Pix, cartão e link de pagamento"], ["Encomendas", "3 a 5 dias úteis"]],
          palette: { vinho: "#6d2e4f", deep: "#522139", gold: "#b8892f", folha: "#2f5d46", name: "Vinho, dourado e verde-folha" },
          layout: "grade", extraLabel: "Detalhe do produto (material, fecho…)", extraPlaceholder: "Ex.: Cristais e fecho dourado", stockLabel: "Estoque",
          changes: ["Categorias de peças: conjuntos, colares, pulseiras e brincos", "Produto mostra material e tipo de fecho", "Encomendas personalizadas em destaque no topo", "Mesmo MEI da Moda da Lu: os dois empreendimentos dividem a sacola, com extrato separado por loja"]
        },
        hamburgueria: {
          label: "Hamburgueria e comida", storeName: "Burger da Praça", slug: "burger-da-praca", avatar: "B",
          heroImg: "assets/tema-hamburgueria.webp", avatarImg: "assets/hb-smash.webp",
          segment: "Hamburgueria artesanal", eyebrow: "Cardápio oficial",
          bio: "Smash burgers artesanais, fritas crocantes e milk-shakes. Peça pelo cardápio e receba em casa ou retire no balcão.",
          city: "Salvador · BA", cityShort: "Salvador, BA", hours: "Ter a dom · 18h às 23h", insta: "@burgerdapraca",
          about: "Hamburgueria de bairro em Salvador: smash na chapa, pão brioche da casa e molho secreto. O cardápio digital mostra ingredientes, tempo de preparo e adicionais, o pedido já chega montado no WhatsApp da cozinha.",
          search: "Buscar no cardápio…", catalogCta: "Ver cardápio", itemWord: "item",
          categories: ["Todos", "Lanches", "Combos", "Bebidas", "Sobremesas"], coverImg: "assets/tema-hamburgueria.webp",
          products: [
            { id: "hb1", name: "Smash Duplo da Casa", cat: "Lanches", price: 32.90, img: "assets/hb-smash.webp", alt: "Ilustração do Smash Duplo da Casa: burger com dois smash, cheddar, cebola caramelizada e picles", desc: "Dois smash de 90g, queijo cheddar, cebola caramelizada, picles e molho da casa no pão brioche.", meta: "2 smash 90g · cheddar · 25 min", stock: 20, badge: "Mais pedido", active: true },
            { id: "hb2", name: "Combo Praça Completo", cat: "Combos", price: 49.90, img: "assets/hb-combo.webp", alt: "Ilustração do Combo Praça Completo: burger, fritas e refrigerante lata na bandeja", desc: "Smash duplo + fritas rústicas + refrigerante lata. O combo que mais sai no fim de semana.", meta: "Burger + fritas + bebida · serve 1 pessoa", stock: 15, badge: "", active: true },
            { id: "hb3", name: "Fritas Rústicas c/ Cheddar", cat: "Combos", price: 22.90, img: "assets/hb-fritas.webp", alt: "Ilustração das Fritas Rústicas com Cheddar: cesta de fritas com cheddar derretido e bacon", desc: "Fritas rústicas com cheddar cremoso e bacon crocante por cima.", meta: "Cheddar e bacon · 15 min", stock: 18, badge: "", active: true },
            { id: "hb4", name: "Milk-shake de Chocolate", cat: "Sobremesas", price: 18.90, img: "assets/hb-shake.webp", alt: "Ilustração do Milk-shake de Chocolate: copo alto com chantilly", desc: "Milk-shake cremoso de chocolate com chantilly, 400 ml.", meta: "400 ml · feito na hora", stock: 12, badge: "Novo", active: true }
          ],
          quick: [["Entrega", "Delivery 30–45 min"], ["Retirada", "Balcão · 15 min"], ["Pagamento", "Pix, cartão e link de pagamento"], ["Taxa de entrega", "A partir de R$ 5,00"]],
          palette: { vinho: "#c1272d", deep: "#7f1d1d", gold: "#d97706", folha: "#c2410c", name: "Vermelho, mostarda e marrom" },
          layout: "lista", extraLabel: "Ingredientes e adicionais", extraPlaceholder: "Ex.: Sem cebola · adicional de bacon +R$ 6", stockLabel: "Disponível hoje (un.)",
          changes: ["O catálogo vira cardápio, em lista, leitura rápida no celular", "Produto mostra ingredientes, adicionais e tempo de preparo", "Delivery e tempo de entrega ganham destaque no topo", "Cada item do cardápio com sua própria imagem", "CNPJ próprio: catálogo e sacola separados dos outros negócios"]
        },
        moda: {
          label: "Moda e roupas", storeName: "Moda da Lu", slug: "moda-da-lu", avatar: "M",
          heroImg: "assets/tema-moda.webp", avatarImg: "assets/md-vestido-floral.webp",
          segment: "Moda feminina", eyebrow: "Loja oficial",
          bio: "Roupas femininas leves para o calor de Salvador: vestidos, conjuntos e blusas com caimento confortável e troca fácil.",
          city: "Salvador · BA", cityShort: "Salvador, BA", hours: "Seg a sáb · 9h às 19h", insta: "@modadalu",
          about: "Loja de moda feminina em Salvador com peças selecionadas em tamanhos do P ao GG. Cada produto mostra tamanhos e cores disponíveis, e a troca de tamanho é combinada direto no WhatsApp, sem burocracia.",
          search: "Buscar peças…", catalogCta: "Ver coleção", itemWord: "peça",
          categories: ["Todos", "Vestidos", "Conjuntos", "Blusas", "Saias"], coverImg: "assets/tema-moda.webp",
          products: [
            { id: "md1", name: "Vestido Floral Terracota", cat: "Vestidos", price: 119.90, img: "assets/md-vestido-floral.webp", alt: "Ilustração do Vestido Floral Terracota no cabide: midi floral com manga bufante curta", desc: "Vestido midi floral em viscose leve, manga bufante curta e cintura marcada.", meta: "Tamanhos P, M, G · 2 cores", stock: 7, badge: "Coleção nova", active: true },
            { id: "md2", name: "Blusa Verde Sálvia", cat: "Blusas", price: 69.90, img: "assets/md-blusa.webp", alt: "Ilustração da Blusa Verde Sálvia no cabide: manga bufante e botões frontais", desc: "Blusa em tecido leve com manga bufante e botões frontais. Combina com saia, short e calça.", meta: "Tamanhos P ao GG · 3 cores", stock: 10, badge: "", active: true },
            { id: "md3", name: "Conjunto Listrado Verão", cat: "Conjuntos", price: 139.90, img: "assets/md-conjunto-listrado.webp", alt: "Ilustração do Conjunto Listrado Verão: camisa e short listrados em verde e branco", desc: "Camisa listrada + short em tecido fresco. Conjunto pronto para o dia a dia e para a praia.", meta: "Tamanhos M e G · listrado verde", stock: 5, badge: "", active: true },
            { id: "md4", name: "Vestido Longo Estampado", cat: "Vestidos", price: 149.90, img: "assets/md-vestido-longo.webp", alt: "Ilustração do Vestido Longo Estampado no cabide: transpassado com estampa de folhas", desc: "Vestido longo estampado com decote transpassado e fenda lateral discreta.", meta: "Tamanhos P, M, G, GG", stock: 4, badge: "", active: true }
          ],
          quick: [["Entrega", "Local e Correios"], ["Troca", "Troca de tamanho em 7 dias"], ["Pagamento", "Pix, cartão e link de pagamento"], ["Provador", "Vídeo da peça no WhatsApp"]],
          palette: { vinho: "#9a3b26", deep: "#6d2a1a", gold: "#b07d4f", folha: "#5a7d5a", name: "Terracota, sálvia e areia" },
          layout: "grade", extraLabel: "Tamanhos e cores disponíveis", extraPlaceholder: "Ex.: P, M, G · terracota e verde", stockLabel: "Estoque (peças)",
          changes: ["Produto mostra tamanhos e cores antes do preço", "Troca de tamanho ganha destaque no topo da loja", "Categorias viram coleções: vestidos, conjuntos, blusas…", "Cada peça com sua própria imagem na vitrine", "Mesmo MEI da Lualinz: os dois empreendimentos dividem a sacola, com extrato separado por loja"]
        },
        calcados: {
          label: "Calçados", storeName: "Passo Certo", slug: "passo-certo", avatar: "P",
          heroImg: "assets/tema-calcados.webp", avatarImg: "assets/cl-tenis-laranja.webp",
          segment: "Calçados e tênis", eyebrow: "Loja oficial",
          bio: "Tênis, sandálias e sapatos para o dia a dia, com numeração do 34 ao 43 e troca de número garantida.",
          city: "Salvador · BA", cityShort: "Salvador, BA", hours: "Seg a sáb · 9h às 19h", insta: "@passocerto.ssa",
          about: "Loja de calçados em Salvador focada em conforto: cada modelo mostra a numeração disponível e a forma (normal ou larga). Errou o número? A troca do primeiro par é combinada no WhatsApp sem custo local.",
          search: "Buscar modelo ou número…", catalogCta: "Ver modelos", itemWord: "modelo",
          categories: ["Todos", "Tênis", "Sandálias", "Sapatos", "Infantil"], coverImg: "assets/tema-calcados.webp",
          products: [
            { id: "cl1", name: "Tênis Urbano Laranja", cat: "Tênis", price: 189.90, img: "assets/cl-tenis-laranja.webp", alt: "Ilustração do Tênis Urbano Laranja: tênis laranja de solado branco alto em prateleira azul-marinho", desc: "Tênis urbano leve com solado macio para o dia inteiro. Cabedal respirável.", meta: "Nº 37 ao 43 · laranja e azul-marinho", stock: 9, badge: "Mais vendido", active: true },
            { id: "cl2", name: "Tênis Casual Azul-Marinho", cat: "Tênis", price: 159.90, img: "assets/cl-tenis-azul.webp", alt: "Ilustração do Tênis Casual Azul-Marinho: tênis azul-marinho com faixa laranja em prateleira", desc: "Casual de uso diário, fácil de limpar e com palmilha confortável.", meta: "Nº 34 ao 42 · azul-marinho", stock: 11, badge: "", active: true },
            { id: "cl3", name: "Bota Cano Curto", cat: "Sapatos", price: 219.90, img: "assets/cl-bota.webp", alt: "Ilustração da Bota Cano Curto: bota azul-marinho de cadarço laranja em prateleira", desc: "Bota de cano curto com cadarço, solado tratorado leve e forro macio.", meta: "Nº 38 ao 43 · forma normal", stock: 6, badge: "", active: true },
            { id: "cl4", name: "Mocassim Confort", cat: "Sapatos", price: 139.90, img: "assets/cl-mocassim.webp", alt: "Ilustração do Mocassim Confort: mocassim azul-marinho com fivela e sola laranja", desc: "Mocassim sem cadarço, calce fácil, para trabalho e passeio.", meta: "Nº 37 ao 42 · azul-marinho", stock: 8, badge: "Novo", active: true }
          ],
          quick: [["Entrega", "Local e Correios"], ["Troca", "Troca de número em 7 dias"], ["Pagamento", "Pix, cartão e link de pagamento"], ["Numeração", "Do 34 ao 43"]],
          palette: { vinho: "#1e40af", deep: "#172554", gold: "#ea580c", folha: "#2563eb", name: "Azul-marinho e laranja" },
          layout: "grade", extraLabel: "Numeração e cor", extraPlaceholder: "Ex.: Nº 37 ao 43 · laranja", stockLabel: "Estoque (pares)",
          changes: ["Produto mostra numeração e cor em destaque", "Busca aceita número do calçado (ex.: 38)", "Troca de número ganha destaque no topo da loja", "Cada modelo com sua própria imagem, da pasta de imagens da categoria Calçados", "CNPJ próprio: catálogo e sacola separados dos outros negócios"]
        },
        beleza: {
          label: "Beleza e cosméticos", storeName: "Studio Bella", slug: "studio-bella", avatar: "S",
          heroImg: "assets/bl-capa.webp", avatarImg: "assets/bl-studio.webp",
          segment: "Beleza e bem-estar", eyebrow: "Loja e agendamento",
          bio: "Produtos de beleza selecionados e serviços com hora marcada: sobrancelha, unhas e cuidados com a pele em Salvador.",
          city: "Salvador · BA", cityShort: "Salvador, BA", hours: "Ter a sáb · 9h às 19h", insta: "@studiobella.ssa",
          about: "Studio de beleza em Salvador que vende produtos e agenda serviços pelo mesmo link: a cliente escolhe o produto ou o serviço, vê duração e preço e já chama no WhatsApp para marcar o horário.",
          search: "Buscar produto ou serviço…", catalogCta: "Ver produtos e serviços", itemWord: "item",
          categories: ["Todos", "Produtos", "Sobrancelha", "Unhas", "Pele"], coverImg: "assets/bl-capa.webp",
          products: [
            { id: "bl1", name: "Kit Skincare Dia a Dia", cat: "Produtos", price: 89.90, img: "assets/bl-skincare.webp", alt: "Ilustração do Kit Skincare Dia a Dia: pote de creme, frasco pump e sérum conta-gotas em tons de rosa e dourado", desc: "Sabonete facial, hidratante e protetor solar em kit para a rotina diária.", meta: "Kit com 3 itens · todos os tipos de pele", stock: 8, badge: "Queridinho", active: true },
            { id: "bl2", name: "Design de Sobrancelha", cat: "Sobrancelha", price: 45.00, img: "assets/bl-sobrancelha.webp", alt: "Ilustração do Design de Sobrancelha: espelho redondo, pincel e pinça dourados", desc: "Design personalizado conforme o formato do rosto, com acabamento na pinça.", meta: "40 min · agendar no WhatsApp", stock: 6, badge: "", active: true },
            { id: "bl3", name: "Esmaltação em Gel", cat: "Unhas", price: 70.00, img: "assets/bl-unhas.webp", alt: "Ilustração da Esmaltação em Gel: mãos com unhas rosas brilhantes ao lado de frascos de esmalte rosa", desc: "Esmaltação em gel com duração de até 3 semanas e cutilagem inclusa.", meta: "1h · agendar no WhatsApp", stock: 5, badge: "", active: true }
          ],
          quick: [["Atendimento", "Com hora marcada"], ["Agendamento", "Direto no WhatsApp"], ["Pagamento", "Pix, cartão e link de pagamento"], ["Local", "Atendimento em Salvador"]],
          palette: { vinho: "#9d174d", deep: "#831843", gold: "#b8860b", folha: "#be185d", name: "Rosa, vinho-rosé e dourado" },
          layout: "grade", extraLabel: "Duração / indicação", extraPlaceholder: "Ex.: 40 min · todos os tipos de pele", stockLabel: "Vagas / estoque",
          changes: ["Produtos e serviços moram no mesmo catálogo", "Serviço mostra duração e chama para agendar", "Categorias separam produto de atendimento", "Cada produto e serviço com sua própria imagem, da pasta de imagens da categoria Beleza", "CNPJ próprio: catálogo e sacola separados dos outros negócios"]
        },
        servicos: {
          label: "Serviços", storeName: "Resolve Já Serviços", slug: "resolve-ja", avatar: "R",
          heroImg: "assets/sv-capa.webp", avatarImg: "assets/sv-ferramentas.webp",
          segment: "Serviços e manutenção", eyebrow: "Orçamento rápido",
          bio: "Manutenção, instalações e pequenos reparos em Salvador. Escolha o serviço, veja o valor inicial e peça o orçamento no WhatsApp.",
          city: "Salvador · BA", cityShort: "Salvador, BA", hours: "Seg a sáb · 8h às 18h", insta: "@resolveja.ssa",
          about: "Prestador de serviços em Salvador com catálogo de orçamentos: cada serviço mostra valor inicial, duração média e o que está incluso. O cliente chama no WhatsApp já sabendo o serviço que quer, menos conversa perdida, mais serviço fechado.",
          search: "Buscar serviço…", catalogCta: "Ver serviços", itemWord: "serviço",
          categories: ["Todos", "Elétrica", "Hidráulica", "Montagem", "Limpeza"], coverImg: "assets/sv-capa.webp",
          products: [
            { id: "sv1", name: "Instalação de Chuveiro", cat: "Elétrica", price: 120.00, img: "assets/sv-chuveiro.webp", alt: "Ilustração da Instalação de Chuveiro: técnico de camisa verde-petróleo instalando chuveiro elétrico com chave inglesa", desc: "Instalação ou troca de chuveiro elétrico com teste e garantia do serviço por 90 dias.", meta: "1h · valor inicial, orçamento no local", stock: 4, badge: "Mais chamado", active: true },
            { id: "sv2", name: "Reparo de Vazamento", cat: "Hidráulica", price: 150.00, img: "assets/sv-vazamento.webp", alt: "Ilustração do Reparo de Vazamento: chave grifo vermelha apertando o sifão vazando embaixo da pia", desc: "Diagnóstico e reparo de vazamento em torneiras, descargas e sifões.", meta: "1h30 · visita de diagnóstico inclusa", stock: 4, badge: "", active: true },
            { id: "sv3", name: "Montagem de Móvel", cat: "Montagem", price: 100.00, img: "assets/sv-montagem.webp", alt: "Ilustração da Montagem de Móvel: montador parafusando um guarda-roupa de madeira com ferramentas ao redor", desc: "Montagem de guarda-roupa, rack, mesa e estante, por móvel, com ferramentas próprias.", meta: "Por móvel · agendar no WhatsApp", stock: 6, badge: "", active: true },
            { id: "sv4", name: "Revisão e Manutenção Preventiva", cat: "Montagem", price: 90.00, img: "assets/sv-ferramentas.webp", alt: "Ilustração da Revisão Preventiva: maleta de ferramentas aberta com furadeira, chaves e alicate organizados", desc: "Revisão geral da casa: apertos, ajustes, troca de resistência e checagem de tomadas e torneiras numa visita só.", meta: "2h · visita completa com checklist", stock: 3, badge: "Novo", active: true }
          ],
          quick: [["Atendimento", "Salvador e região"], ["Orçamento", "Resposta no mesmo dia"], ["Pagamento", "Pix e link de pagamento"], ["Garantia", "90 dias no serviço"]],
          palette: { vinho: "#0f766e", deep: "#134e4a", gold: "#0284c7", folha: "#0f766e", name: "Verde-petróleo e azul" },
          layout: "lista", extraLabel: "Duração e o que inclui", extraPlaceholder: "Ex.: 1h · garantia de 90 dias", stockLabel: "Vagas na semana",
          changes: ["Estoque vira vagas na agenda da semana", "Produto mostra duração e o que está incluso", "Layout em lista, como uma tabela de serviços", "Cada serviço com sua própria imagem, da pasta de imagens da categoria Serviços", "CNPJ próprio: catálogo e sacola separados dos outros negócios"]
        }
      };
      (function () {
        var metas = { uva: "Cristais roxo e verde · fecho dourado", borboleta: "Cristais rosas e pérolas · dourado", perolas: "Pérolas e miçangas douradas", "verde-agua": "Cristais verde-água · degradê", pulseiras: "Coral, turquesa e mostarda", "brinco-flor": "Cristais branco e lilás · pérola"};
        ORIGINAL_PRODUCTS.forEach(function (p) { if (metas[p.id]) p.meta = metas[p.id]; });
      })();
      /* ---------- Empreendimentos e perfis ----------
         Regra: cada negócio (CNPJ) tem catálogo, tema, link e sacola próprios.
         Exceção: dois empreendimentos do MESMO MEI no mesmo perfil dividem
         a sacola (uma compra só), com o extrato separado por nome de loja. */
      var PROFILES = {
        "mei-luiza": { owner: "Luiza Pereira", doc: "MEI", businesses: ["bijuterias", "moda"] },
        "cnpj-burger": { owner: "Burger da Praça", doc: "CNPJ próprio", businesses: ["hamburgueria"] },
        "cnpj-passo": { owner: "Passo Certo", doc: "CNPJ próprio", businesses: ["calcados"] },
        "cnpj-bella": { owner: "Studio Bella", doc: "CNPJ próprio", businesses: ["beleza"] },
        "cnpj-resolve": { owner: "Resolve Já Serviços", doc: "CNPJ próprio", businesses: ["servicos"] }
      };
      var THEME_PROFILE = { bijuterias: "mei-luiza", moda: "mei-luiza", hamburgueria: "cnpj-burger", calcados: "cnpj-passo", beleza: "cnpj-bella", servicos: "cnpj-resolve" };
      var currentProfileId = "mei-luiza";
      var profileCarts = {};      // profileId -> sacola daquele perfil (fica salva ao trocar de negócio)
      var businessProducts = {};  // themeId -> produtos daquele negócio (não se misturam nem se perdem)
      function renderProfileBar() {
        var bar = $("profile-bar");
        if (!bar) return;
        var prof = PROFILES[currentProfileId];
        if (!prof) { bar.innerHTML = ""; return; }
        var dual = prof.businesses.length > 1;
        var html = '<div class="pb-owner"><strong>' + esc(prof.doc) + " · " + esc(prof.owner) + "</strong><span>" +
          (dual
            ? "Este perfil tem 2 empreendimentos deste MEI. A sacola é uma só para os dois, e o extrato sai separado por loja."
            : "Este perfil tem 1 empreendimento. A sacola fica salva neste negócio, mesmo saindo e voltando.") +
          "</span></div>";
        if (dual) {
          html += '<div class="pb-tabs" role="group" aria-label="Empreendimentos deste perfil">';
          prof.businesses.forEach(function (bid) {
            html += '<button type="button" data-venture="' + bid + '" aria-pressed="' + (bid === currentThemeId ? "true" : "false") + '">' + esc(THEMES[bid].storeName) + "</button>";
          });
          html += "</div>";
        }
        bar.innerHTML = html;
        bar.querySelectorAll("[data-venture]").forEach(function (b) {
          b.addEventListener("click", function () { applyTheme(b.getAttribute("data-venture")); });
        });
      }
      /* ---------- Barra de empreendimentos do topo: depende do estilo da categoria ----------
         Regra (decisão do Eric): a barra NÃO é um seletor fixo de exemplos.
         Ela só aparece quando as duas condições se juntam:
           1) o perfil tem mais de um empreendimento cadastrado, e
           2) o estilo da categoria é Vitrine (vende produto) — o único estilo
              em que o mesmo MEI toca 2 lojas no mesmo perfil neste app.
         Estilo Cardápio (comida) e Agenda (serviço com horário) têm negócio
         único por perfil: a barra fica oculta e a loja abre direto. */
      var THEME_ICONS = { bijuterias: "ring", hamburgueria: "burger", moda: "dress", calcados: "shoe", beleza: "lipstick", servicos: "wrench" };
      var THEME_STYLES = { bijuterias: "vitrine", moda: "vitrine", calcados: "vitrine", hamburgueria: "cardapio", beleza: "agenda", servicos: "agenda" };
      function themeStyleOf(id) { return THEME_STYLES[id] || "vitrine"; }
      function renderThemeStrip() {
        var strip = $("theme-strip");
        if (!strip) return;
        var prof = PROFILES[currentProfileId];
        var show = !!prof && prof.businesses.length > 1 && themeStyleOf(currentThemeId) === "vitrine";
        if (!show) { strip.innerHTML = ""; strip.classList.add("hidden"); return; }
        strip.classList.remove("hidden");
        var html = '<span class="ts-label">Empreendimentos deste MEI:</span>';
        prof.businesses.forEach(function (bid) {
          html += '<button type="button" data-theme-btn="' + bid + '" aria-pressed="' + (bid === currentThemeId ? "true" : "false") + '"><span aria-hidden="true" style="display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--gold);margin-right:7px;vertical-align:1px"></span>' + esc(THEMES[bid].storeName) + "</button>";
        });
        html += '<span class="ts-note">Estilo Vitrine com 2 lojas do mesmo MEI, sacola compartilhada, extrato separado por loja.</span>';
        strip.innerHTML = html;
        strip.querySelectorAll("[data-theme-btn]").forEach(function (b) {
          b.addEventListener("click", function () { slugManual = false; applyTheme(b.getAttribute("data-theme-btn")); });
        });
        /* Na visão da cliente a barra vira a troca de loja publicada: sem o
           emoji-tema dos botões — um ponto na cor da loja no lugar (09/12). */
        if (document.body.classList.contains("client-mode")) {
          strip.querySelectorAll("[data-theme-btn]").forEach(function (b) {
            b.innerHTML = '<span aria-hidden="true" style="display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--gold);margin-right:7px;vertical-align:1px"></span>' + esc(THEMES[b.getAttribute("data-theme-btn")].storeName);
          });
        }
      }
      function slugify(s) {
        return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 32) || "minha-loja";
      }
      function updateCatalogLink() {
        var slug = slugify($("slug-input") ? $("slug-input").value : "lualinz");
        CATALOG_LINK = "https://meucatalogo.com.br/" + slug;
        var disp = $("catalog-link-display");
        if (disp) disp.textContent = CATALOG_LINK.replace("https://", "");
      }
      function applyTheme(id, silent) {
        var t = THEMES[id];
        if (!t) return;
        var prevTheme = currentThemeId;
        var prevProfile = currentProfileId;
        /* Guarda os produtos do negócio atual antes de trocar: catálogo de um negócio não se mistura com o de outro. */
        if (prevTheme && prevTheme !== id) businessProducts[prevTheme] = PRODUCTS;
        currentThemeId = id;
        storeName = t.storeName;
        var root = document.documentElement.style;
        root.setProperty("--vinho", t.palette.vinho);
        root.setProperty("--vinho-deep", t.palette.deep);
        root.setProperty("--gold", t.palette.gold);
        root.setProperty("--folha", t.palette.folha);
        if (!businessProducts[id]) businessProducts[id] = t.products ? t.products.slice() : ORIGINAL_PRODUCTS;
        PRODUCTS = businessProducts[id];
        CATEGORIES = t.categories.slice();
        /* Sacola: uma por perfil. Mesmo MEI (2 empreendimentos) = mesma sacola.
           CNPJ diferente = outra sacola, e a anterior fica salva no perfil dela. */
        currentProfileId = THEME_PROFILE[id] || id;
        if (!profileCarts[currentProfileId]) profileCarts[currentProfileId] = {};
        cart = profileCarts[currentProfileId];
        activeCat = "Todos"; searchTerm = ""; if ($("search")) $("search").value = "";
        /* Cabeçalho da loja */
        $("store-name-display").textContent = t.storeName;
        $("store-bio-display").textContent = t.bio;
        $("store-city-display").textContent = t.city;
        $("store-hours-display").textContent = t.hours;
        $("store-insta-display").textContent = t.insta;
        $("store-segment-display").textContent = t.segment;
        $("store-city-short").textContent = t.cityShort;
        /* Capa: foto real do tema sob o véu de vinho + avatar com foto da loja */
        var avImg = $("store-avatar-img"), avLetter = $("store-avatar-letter");
        if (avImg && avLetter) {
          if (t.avatarImg) { avImg.src = t.avatarImg; avImg.hidden = false; avLetter.hidden = true; }
          else { avImg.hidden = true; avLetter.hidden = false; avLetter.textContent = t.avatar; }
        }
        var coverPhoto = $("cover-photo");
        if (coverPhoto) {
          if (!t.heroImg) { coverPhoto.hidden = true; }
          else if (coverPhoto.getAttribute("src") === t.heroImg) { coverPhoto.hidden = false; }
          else if (reducedMotion()) { coverPhoto.src = t.heroImg; coverPhoto.hidden = false; }
          else {
            /* Continuidade: a foto antiga some em fade de 0,25s e a
               nova entra no lugar — sem corte seco entre temas. */
            coverPhoto.classList.add("fading");
            var nextHero = t.heroImg;
            setTimeout(function () {
              coverPhoto.src = nextHero; coverPhoto.hidden = false;
              coverPhoto.classList.remove("fading");
            }, 250);
          }
        }
        $("store-eyebrow").textContent = t.eyebrow;
        $("btn-cover-catalog").textContent = t.catalogCta;
        var ctEl = $("catalog-title"); if (ctEl) ctEl.textContent = t.catalogCta.replace(/^Ver\s+/, "");
        var pbEl = $("promo-banner"); if (pbEl) pbEl.hidden = id !== "bijuterias";
        $("search").setAttribute("placeholder", t.search);
        $("about-title").textContent = "Sobre a " + t.storeName;
        $("about-text").textContent = t.about;
        var ac = $("about-contact"); if (ac) ac.textContent = "WhatsApp e Instagram " + t.insta + " · " + t.hours;
        var fs = $("footer-store"); if (fs) fs.textContent = "Catálogo de demonstração da " + t.storeName + ", exemplo do tema " + t.label + " para o protótipo.";
        t.quick.forEach(function (q, i) {
          var l = $("qi-" + (i + 1) + "-label"), v = $("qi-" + (i + 1));
          if (l) l.textContent = q[0];
          if (v) v.textContent = q[1];
        });
        /* Painel: dados da loja, link e pagamento acompanham o tema */
        $("sf-name").value = t.storeName; $("sf-bio").value = t.bio; $("sf-city").value = t.city;
        $("sf-hours").value = t.hours; $("sf-insta").value = t.insta;
        var panelH = document.querySelector(".panel-head h2");
        if (panelH) panelH.textContent = "Painel da lojista: " + t.storeName;
        if (!slugManual) $("slug-input").value = t.slug;
        updateCatalogLink();
        suggestPayLink("https://link.mercadopago.com.br/" + slugify($("slug-input").value));
        refreshPayPreview();
        /* Formulário de produto: campos do segmento */
        $("np-extra-label").textContent = t.extraLabel;
        $("np-extra").setAttribute("placeholder", t.extraPlaceholder);
        $("np-stock-label").textContent = t.stockLabel;
        var catSel = $("np-cat");
        catSel.innerHTML = "";
        t.categories.slice(1).forEach(function (c) {
          var o = document.createElement("option"); o.textContent = c; catSel.appendChild(o);
        });
        if (id === "hamburgueria") FALLBACK_IMGS = ["assets/hb-smash.webp", "assets/hb-combo.webp", "assets/hb-fritas.webp", "assets/hb-shake.webp"];
        else if (id === "moda") FALLBACK_IMGS = ["assets/md-vestido-floral.webp", "assets/md-blusa.webp", "assets/md-conjunto-listrado.webp", "assets/md-vestido-longo.webp"];
        else if (id === "calcados") FALLBACK_IMGS = ["assets/cl-tenis-laranja.webp", "assets/cl-tenis-azul.webp", "assets/cl-bota.webp", "assets/cl-mocassim.webp"];
        else if (id === "beleza") FALLBACK_IMGS = ["assets/bl-skincare.webp", "assets/bl-sobrancelha.webp", "assets/bl-unhas.webp", "assets/bl-studio.webp"];
        else if (id === "servicos") FALLBACK_IMGS = ["assets/sv-chuveiro.webp", "assets/sv-vazamento.webp", "assets/sv-montagem.webp", "assets/sv-ferramentas.webp"];
        else if (t.coverImg) FALLBACK_IMGS = [t.coverImg];
        else FALLBACK_IMGS = ["assets/conjunto-uva.webp", "assets/conjunto-rosa.webp", "assets/colar-perolas.webp", "assets/colar-verde-agua.webp", "assets/pulseiras-coloridas.webp", "assets/brinco-flor.webp"];
        /* A prévia do cadastro de produto também nasce da pasta da categoria atual */
        var npPrev = $("np-preview");
        if (npPrev && !newPhotoData && PRODUCTS.length) npPrev.src = PRODUCTS[0].img;
        /* Cores e resumo das mudanças */
        $("theme-swatches").innerHTML = '<i style="background:' + t.palette.vinho + '"></i><i style="background:' + t.palette.gold + '"></i><i style="background:' + t.palette.folha + '"></i>';
        $("theme-palette-name").textContent = t.palette.name;
        $("theme-changes").innerHTML = "<strong>O que muda no tema " + esc(t.label) + ":</strong><ul>" + t.changes.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul>";
        /* Botões ativos */
        document.querySelectorAll("[data-theme-btn]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-theme-btn") === id ? "true" : "false"); });
        document.querySelectorAll("[data-biz]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-biz") === id ? "true" : "false"); });
        setLayout(t.layout, true);
        renderProfileBar();
        renderThemeStrip();
        renderCats(); renderGrid(); renderAdmin(); renderStats(); renderOrders(); renderCartbar();
        /* Identidade do lojista (cadastro + logo) vence o tema: reaplica por
           cima para a troca de tema não apagar a loja que ele cadastrou. */
        if (typeof applyMerchantBrand === "function") applyMerchantBrand();
        if (!silent) {
          var prof = PROFILES[currentProfileId];
          if (currentProfileId === prevProfile && prof && prof.businesses.length > 1) {
            toast("Mesmo MEI, dois empreendimentos: a sacola continua a mesma, e o extrato sai separado por loja.");
          } else if (currentProfileId !== prevProfile) {
            toast("Catálogo separado: outro negócio, outra sacola. A sacola anterior ficou salva no perfil dela.");
          } else {
            toast(t.storeName + " na vitrine, tema automático de " + t.label.toLowerCase() + ".");
          }
        }
      }
      function setLayout(layout, silent) {
        currentLayout = layout;
        var grid = $("grid");
        grid.classList.remove("layout-lista", "layout-destaque");
        if (layout !== "grade") grid.classList.add("layout-" + layout);
        document.querySelectorAll("[data-layout-btn]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-layout-btn") === layout ? "true" : "false"); });
        if (!silent) toast(layout === "lista" ? "Vitrine em lista: jeito cardápio." : layout === "destaque" ? "Vitrine com primeiro produto em destaque." : "Vitrine em grade.");
      }

      function payButtonHtml(total) {
        if (!payLink) return "";
        return '<a class="btn-pay" href="' + esc(payLink) + '" target="_blank" rel="noopener">Pagar agora · ' + fmt(total) + "</a>";
      }
      function pixBoxHtml() {
        if (!pixCode) return "";
        return '<div class="pix-box"><span class="pix-label">Ou pague com Pix copia e cola</span>' +
          '<div class="pix-row"><span class="pix-code">' + esc(pixCode) + '</span>' +
          '<button type="button" data-copy-pix>Copiar Pix</button></div></div>';
      }
      function paymentSectionHtml(total) {
        if (!payLink && !pixCode) return "";
        return '<div class="pay-section"><h3>Quer pagar agora, sem esperar?</h3>' +
          "<p>Compra direta no link de pagamento da loja, ou manda o pedido no WhatsApp e acerta com a lojista, como preferir.</p>" +
          payButtonHtml(total) + pixBoxHtml() + "</div>";
      }
      /* Checkout: caminho do pagamento direto. O botão "Já paguei" faz o papel
         do webhook da plataforma: confirma e o pedido já nasce pago + preparando. */
      function checkoutPayHtml(total) {
        if (!payLink && !pixCode) return "";
        return '<div class="pay-section"><h3><svg class="ic" aria-hidden="true"><use href="#i-bolt"/></svg> Ou paga agora, direto, sem conversar</h3>' +
          "<p>Paga no link da loja ou no Pix copia e cola. Assim que o pagamento cai, o pedido é marcado <strong>pago e em preparação</strong> automaticamente, a lojista nem precisa tocar nele.</p>" +
          payButtonHtml(total) + pixBoxHtml() +
          '<button type="button" class="btn-paid" id="btn-paid-direct">Já paguei: confirmar pagamento</button>' +
          '<p class="auto-note"><svg class="ic" aria-hidden="true"><use href="#i-flask"/></svg> No protótipo, este botão simula a confirmação automática. No app real, quem avisa o sistema é a própria plataforma de pagamento (webhook do Mercado Pago).</p></div>';
      }
      function wirePayment(scope) {
        scope.querySelectorAll("[data-copy-pix]").forEach(function (b) {
          b.addEventListener("click", function () { copyText(pixCode, "Pix copia e cola copiado. É só colar no app do banco."); });
        });
      }

      var cart = {}; // sacola do perfil ativo: "negócio:produto" -> qty (applyTheme aponta para profileCarts)
      var activeCat = "Todos";
      var searchTerm = "";
      var detailQty = 1;
      var detailId = null;

      /* ---------- Utilidades ---------- */
      function $(id) { return document.getElementById(id); }
      function fmt(v) {
        /* Guarda única de formatação: valor vazio, NaN ou infinito vira R$ 0,00
           em vez de "R$ NaN" na tela (auditoria 09/12). */
        var n = Number(v);
        if (!isFinite(n)) n = 0;
        return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
      }
      function productById(id) {
        for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i];
        return null;
      }
      /* Sacola do perfil: chave "negócio:produto" — assim o mesmo perfil pode
         guardar itens de dois empreendimentos do mesmo MEI sem misturar as lojas. */
      function cartKey(biz, id) { return biz + ":" + id; }
      function productInBiz(biz, id) {
        var list = businessProducts[biz] || [];
        for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
        return null;
      }
      function cartEntries() {
        var out = [];
        for (var k in cart) {
          var sep = k.indexOf(":");
          var biz = k.slice(0, sep), pid = k.slice(sep + 1);
          var p = productInBiz(biz, pid);
          if (!p) continue;
          out.push({ key: k, biz: biz, product: p, qty: cart[k], store: (typeof merchant !== "undefined" && merchant && merchant.session && merchant.name) ? merchant.name : (THEMES[biz] ? THEMES[biz].storeName : biz) });
        }
        return out;
      }
      function cartGroups() {
        var groups = [], byBiz = {};
        cartEntries().forEach(function (e) {
          if (!byBiz[e.biz]) { byBiz[e.biz] = { biz: e.biz, store: e.store, items: [], subtotal: 0 }; groups.push(byBiz[e.biz]); }
          byBiz[e.biz].items.push(e);
          byBiz[e.biz].subtotal += e.product.price * e.qty;
        });
        return groups;
      }
      function cartCount() {
        var n = 0; cartEntries().forEach(function (e) { n += e.qty; }); return n;
      }
      function cartTotal() {
        var t = 0; cartEntries().forEach(function (e) { t += e.product.price * e.qty; }); return t;
      }
      /* Icone SVG proprio (sprite no inicio do body), no lugar de emoji */
      function iconSvg(name) {
        return '<svg class="ic" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
      }
      function setIconText(el, name, text) {
        el.innerHTML = iconSvg(name) + " ";
        el.appendChild(document.createTextNode(text));
      }
      var toastTimer = null;
      function toast(msg, ms, icon) {
        var el = $("toast");
        if (icon) setIconText(el, icon, msg); else el.textContent = msg;
        el.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { el.classList.remove("show"); }, ms || 2400);
      }
      function esc(s) {
        return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
      }
      // URL de imagem segura: so https ou dataURL de imagem; o resto vira vazio.
      function imgSrc(u) {
        u = String(u || "");
        if (/^https:\/\//i.test(u) || /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(u) || /^assets\//.test(u)) return esc(u);
        return "";
      }

      /* ---------- Movimento: helpers (WAAPI + tokens CSS) ---------- */
      var reduceMotionMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
      function reducedMotion() { return reduceMotionMQ.matches; }
      /* Scroll suave só quando o sistema permite movimento */
      function smoothBehavior() { return reducedMotion() ? "auto" : "smooth"; }
      /* Bump no total + pop na barra da sacola a cada adição */
      function bumpCartbar() {
        var bar = $("cartbar"), total = $("cartbar-total");
        if (!bar || reducedMotion()) return;
        [bar, total].forEach(function (el) { if (el) el.classList.remove("pop", "bump"); });
        void bar.offsetWidth;
        bar.classList.add("pop");
        if (total) total.classList.add("bump");
        setTimeout(function () { bar.classList.remove("pop"); if (total) total.classList.remove("bump"); }, 380);
      }
      /* Voo curto em arco do card até a barra da sacola: clone da foto
         que sobe no meio do trajeto (curva) e pousa encolhendo na barra. */
      function flyToCart(sourceEl) {
        if (reducedMotion() || !sourceEl) return;
        var card = sourceEl.closest ? sourceEl.closest(".card") : null;
        var img = card ? card.querySelector(".card-img img") : null;
        var barBtn = document.querySelector(".cartbar button");
        if (!img || !barBtn || !$("cartbar").classList.contains("show")) return;
        var r = img.getBoundingClientRect(), t = barBtn.getBoundingClientRect();
        var size = Math.min(72, r.width);
        var clone = img.cloneNode();
        clone.className = "fly-dot";
        clone.setAttribute("aria-hidden", "true");
        clone.style.left = (r.left + r.width / 2 - size / 2) + "px";
        clone.style.top = (r.top + r.height / 2 - size / 2) + "px";
        clone.style.width = size + "px";
        clone.style.height = size + "px";
        document.body.appendChild(clone);
        var dx = (t.left + t.width / 2) - (r.left + r.width / 2);
        var dy = (t.top + t.height / 2) - (r.top + r.height / 2);
        var anim = clone.animate([
          { transform: "translate(0, 0) scale(1)", opacity: 1 },
          { transform: "translate(" + dx * 0.5 + "px, " + (dy * 0.5 - 64) + "px) scale(.55)", opacity: 1, offset: 0.55 },
          { transform: "translate(" + dx + "px, " + dy + "px) scale(.12)", opacity: .5 }
        ], { duration: 480, easing: "cubic-bezier(.22, 1, .36, 1)" });
        anim.onfinish = function () { clone.remove(); };
        setTimeout(function () { if (clone.parentNode) clone.remove(); }, 700);
      }
      /* Origem do toque: ripple nascendo do ponto exato do toque/clique
         nos CTAs principais (some sozinho; desligado sem movimento). */
      document.addEventListener("pointerdown", function (e) {
        if (reducedMotion()) return;
        var host = e.target.closest ? e.target.closest(".btn-add, .btn-wa, .btn-vinho, .btn-pay, .btn-paid, .sheet-cta button, .cartbar button") : null;
        if (!host || host.disabled) return;
        var rect = host.getBoundingClientRect();
        var d = Math.max(rect.width, rect.height) * 2.2;
        var ink = document.createElement("span");
        ink.className = "ripple-ink";
        ink.setAttribute("aria-hidden", "true");
        ink.style.width = d + "px"; ink.style.height = d + "px";
        ink.style.left = (e.clientX - rect.left - d / 2) + "px";
        ink.style.top = (e.clientY - rect.top - d / 2) + "px";
        host.appendChild(ink);
        setTimeout(function () { ink.remove(); }, 480);
      });

      /* ---------- Visão da cliente: categorias e grade ---------- */
      /* Ícone próprio por categoria (SVG em linha, traço) — a fileira de
         categorias fica em linha única com rolagem horizontal no mobile. */
      var CAT_ICON_PATHS = {
        "Todos": '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
        "Conjuntos": '<path d="M6 3h12l3 5.5L12 21 3 8.5 6 3Z"/><path d="M3 8.5h18"/><path d="m9.5 8.5 2.5 12 2.5-12"/>',
        "Colares": '<path d="M4 3.5c1.4 5.2 4.3 8.9 8 10.6 3.7-1.7 6.6-5.4 8-10.6"/><circle cx="12" cy="18" r="2.6"/>',
        "Pulseiras": '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="4" r="1.3" fill="currentColor" stroke="none"/><circle cx="20" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="20" r="1.3" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1.3" fill="currentColor" stroke="none"/>',
        "Brincos": '<path d="M12 2.5v3"/><path d="M12 5.5c2.9 3.3 4.6 5.8 4.6 8.3a4.6 4.6 0 1 1-9.2 0c0-2.5 1.7-5 4.6-8.3Z"/>',
        "Lanches": '<path d="M4 10.5a8 6.5 0 0 1 16 0Z"/><path d="M3.5 14.5h17"/><path d="M4 19c2 1.4 4 1.4 6 0s4-1.4 6 0 3.2 1.2 4.5.4"/>',
        "Combos": '<path d="M5 9h11l-1.2 11a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8Z"/><path d="M13.5 9 16 2.5"/>',
        "Bebidas": '<path d="M5.5 4h13l-1.4 16a1.8 1.8 0 0 1-1.8 1.6H8.7a1.8 1.8 0 0 1-1.8-1.6Z"/><path d="M6.6 10h10.8"/><path d="M13.5 4 15.8 1.8"/>',
        "Sobremesas": '<circle cx="12" cy="7" r="4"/><path d="M7.2 11h9.6L12 21.5Z"/>',
        "Vestidos": '<path d="M9.5 3c0 1.8.8 2.8 1.2 3.8L8.5 12h7L13.3 6.8c.4-1 1.2-2 1.2-3.8"/><path d="M8.5 12 6.8 21h10.4L15.5 12"/>',
        "Blusas": '<path d="M8.5 4 3.5 7l2 4 1.8-.9V20h9.4v-9.9l1.8.9 2-4-5-3a3.8 3.8 0 0 1-7 0Z"/>',
        "Tênis": '<path d="M2.5 16.5c5.2-.2 9.3-1.3 12.3-4.2l5.4 2.9c.7.4 1.1 1 1.1 1.8v2.5H2.5Z"/><path d="m14.8 12.3-2-3M17 13.6l-2.2-2.8"/>',
        "Sapatos": '<path d="M2.5 16.5c5.2-.2 9.3-1.3 12.3-4.2l5.4 2.9c.7.4 1.1 1 1.1 1.8v2.5H2.5Z"/><path d="m14.8 12.3-2-3M17 13.6l-2.2-2.8"/>',
        "Produtos": '<path d="M4.5 8h15l-1.2 12.2a1.8 1.8 0 0 1-1.8 1.6H7.5a1.8 1.8 0 0 1-1.8-1.6Z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/>',
        "Elétrica": '<path d="M13 2.5 4.5 14H11l-1.2 7.5L18.5 10H12Z"/>',
        "Hidráulica": '<path d="M12 3c3.4 3.9 5.8 7.1 5.8 10.3a5.8 5.8 0 1 1-11.6 0C6.2 10.1 8.6 6.9 12 3Z"/>',
        "Limpeza": '<path d="M12 3.5 13.7 8.8 19 10.5l-5.3 1.7L12 17.5l-1.7-5.3L5 10.5l5.3-1.7Z"/><path d="M18.5 16.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z"/>',
        "Sobrancelha": '<path d="M12 3.5 13.7 8.8 19 10.5l-5.3 1.7L12 17.5l-1.7-5.3L5 10.5l5.3-1.7Z"/>',
        "Unhas": '<path d="M12 3.5 13.7 8.8 19 10.5l-5.3 1.7L12 17.5l-1.7-5.3L5 10.5l5.3-1.7Z"/>',
        "Pele": '<path d="M12 3.5 13.7 8.8 19 10.5l-5.3 1.7L12 17.5l-1.7-5.3L5 10.5l5.3-1.7Z"/>'
      };
      var CAT_ICON_DEFAULT = '<path d="M3.5 3.5H12L20.5 12 12 20.5 3.5 12Z"/><circle cx="8.2" cy="8.2" r="1.5"/>';
      function catIcon(name) {
        var p = CAT_ICON_PATHS[name] || CAT_ICON_DEFAULT;
        return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>";
      }
      function renderCats() {
        var box = $("cats");
        box.innerHTML = "";
        CATEGORIES.forEach(function (c) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "cat";
          b.innerHTML = catIcon(c) + "<span>" + esc(c) + "</span>";
          b.setAttribute("aria-pressed", c === activeCat ? "true" : "false");
          b.addEventListener("click", function () {
            activeCat = c;
            renderCats();
            renderGrid();
          });
          box.appendChild(b);
        });
      }

      /* Fileira de destaques acima da grade: reaproveita os badges que os
         produtos já têm — "Mais vendido/pedido/chamado" vira o grupo
         Mais vendidos e qualquer outro selo vira Novidades. Sem ranking
         inventado: só entra produto com selo, ativo e com estoque. A
         fileira só aparece na home (sem busca nem filtro de categoria). */
      function renderHighlights() {
        var wrap = $("hl-wrap"), rail = $("hl-rail");
        if (!wrap || !rail) return;
        var badged = PRODUCTS.filter(function (p) { return p.active && p.badge && p.stock > 0; });
        if (activeCat !== "Todos" || searchTerm.trim() || !badged.length) {
          wrap.hidden = true; rail.innerHTML = ""; return;
        }
        badged.sort(function (a, b) {
          var ra = /mais/i.test(a.badge) ? 0 : 1, rb = /mais/i.test(b.badge) ? 0 : 1;
          return ra - rb;
        });
        rail.innerHTML = "";
        badged.forEach(function (p) {
          var group = /mais/i.test(p.badge) ? "Mais vendidos" : "Novidades";
          var b = document.createElement("button");
          b.type = "button";
          b.className = "hl-card";
          b.setAttribute("aria-label", group + ": " + p.name + ", ver detalhes");
          b.innerHTML = '<img src=\"' + imgSrc(p.img) + '" alt="" loading="lazy">' +
            '<span class="hl-info"><span class="hl-tag">' + group + '</span>' +
            '<span class="hl-name">' + esc(p.name) + '</span>' +
            '<span class="hl-price">' + fmt(p.price) + "</span></span>";
          b.addEventListener("click", function () { openProduct(p.id); });
          rail.appendChild(b);
        });
        wrap.hidden = false;
      }

      function renderGrid() {
        renderHighlights();
        var grid = $("grid");
        grid.innerHTML = "";
        var term = searchTerm.trim().toLowerCase();
        var visible = PRODUCTS.filter(function (p) {
          if (!p.active) return false;
          if (activeCat !== "Todos" && p.cat !== activeCat) return false;
          if (term && p.name.toLowerCase().indexOf(term) === -1 && p.cat.toLowerCase().indexOf(term) === -1) return false;
          return true;
        });
        var cc = $("catalog-count");
        if (cc) {
          var iw = (THEMES[currentThemeId] || {}).itemWord || "produto";
          var plur = { "produto": "produtos", "item": "itens", "peça": "peças", "modelo": "modelos", "serviço": "serviços" }[iw] || (iw + "s");
          cc.textContent = visible.length + " " + (visible.length === 1 ? iw : plur);
        }
        if (!visible.length) {
          var empty = document.createElement("div");
          empty.className = "empty";
          empty.innerHTML = PRODUCTS.length === 0
            ? "<strong>Catálogo nascendo.</strong><br>Esta loja ainda não cadastrou produtos. Volta daqui a pouco."
            : "<strong>Nada por aqui.</strong><br>Nenhum produto bate com essa busca. Tenta outra palavra ou limpa o filtro.";
          grid.appendChild(empty);
          return;
        }
        visible.forEach(function (p, idx) {
          var out = p.stock <= 0;
          var card = document.createElement("article");
          card.className = "card";
          card.style.setProperty("--d", Math.min(idx * 30, 180) + "ms");
          var badge = out
            ? '<span class="badge badge-out">Esgotado</span>'
            : (p.badge ? '<span class="badge">' + esc(p.badge) + "</span>" : "");
          card.innerHTML =
            '<div class="card-img"><img src="' + imgSrc(p.img) + '" alt="' + esc(p.alt) + '" loading="lazy">' + badge +
              '<button type="button" class="quick-add" data-quick="' + p.id + '" aria-label="Adicionar ' + esc(p.name) + ' direto à sacola"' + (out ? " disabled" : "") + ">+</button></div>" +
            '<div class="card-body">' +
              '<span class="card-cat">' + esc(p.cat) + "</span>" +
              '<span class="card-name">' + esc(p.name) + "</span>" +
              (p.stock > 0 && p.stock <= 2 ? '<span class="card-stock">Só restam ' + p.stock + (p.stock === 1 ? " unidade" : " unidades") + "</span>" : "") +
              (p.meta ? '<span class="card-meta">' + esc(String(p.meta).replace(/^[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\s]+/u, "")) + "</span>" : "") +
              '<span class="card-price">' + fmt(p.price) + "</span>" +
              '<div class="card-actions">' +
                '<button type="button" class="btn-add" data-add="' + p.id + '"' + (out ? " disabled" : "") + ">" + (out ? "Esgotado" : "Adicionar") + "</button>" +
                '<button type="button" class="btn-view" data-view="' + p.id + '" aria-label="Ver detalhes de ' + esc(p.name) + '">Ver</button>' +
              "</div>" +
            "</div>";
          grid.appendChild(card);
        });
        grid.querySelectorAll("[data-add]").forEach(function (b) {
          b.addEventListener("click", function () { addToCart(b.getAttribute("data-add"), 1, b); });
        });
        grid.querySelectorAll("[data-view]").forEach(function (b) {
          b.addEventListener("click", function () { openProduct(b.getAttribute("data-view")); });
        });
        grid.querySelectorAll("[data-quick]").forEach(function (b) {
          b.addEventListener("click", function () { addToCart(b.getAttribute("data-quick"), 1, b); });
        });
      }

      /* ---------- Sacola ---------- */
      var lastAddId = null, lastAddAt = 0;
      function addToCart(id, qty, sourceEl) {
        var p = productById(id);
        var key = cartKey(currentThemeId, id);
        var current = cart[key] || 0;
        if (current + qty > p.stock) {
          toast("Só tem " + p.stock + " unidade(s) de " + p.name + ".");
          return;
        }
        cart[key] = current + qty;
        renderCartbar();
        bumpCartbar();
        flyToCart(sourceEl);
        /* Frequência de uso: repetir o mesmo produto dentro de 2,5s
           não dispara toast de novo — só o contador, o bump e o pop
           da sacola atualizam. Toast só na primeira adição ou depois
           que a janela de 2,5s expira. */
        var now = Date.now();
        if (!(lastAddId === id && now - lastAddAt < 2500)) {
          toast(p.name + " (" + storeName + ") adicionado ao pedido.");
        }
        lastAddId = id; lastAddAt = now;
      }
      function setQty(key, qty) {
        var sep = key.indexOf(":");
        var p = productInBiz(key.slice(0, sep), key.slice(sep + 1));
        if (!p) { delete cart[key]; }
        else if (qty <= 0) { delete cart[key]; }
        else if (qty > p.stock) { toast("Estoque de " + p.name + ": " + p.stock + " unidade(s)."); return; }
        else cart[key] = qty;
        renderCartbar();
        renderCartSheet();
      }
      function renderCartbar() {
        var n = cartCount();
        var groups = cartGroups();
        $("cartbar").classList.toggle("show", n > 0 && !$("view-client").classList.contains("hidden"));
        $("cartbar-label").textContent = "Ver meu pedido · " + n + (n === 1 ? " item" : " itens") + (groups.length > 1 ? " · " + groups.length + " lojas" : "");
        $("cartbar-total").textContent = fmt(cartTotal());
      }

      function buildWaMessage(name, delivery) {
        var groups = cartGroups();
        var lines = [groups.length > 1
          ? "Olá! Fiz um pedido pelo catálogo (" + groups.length + " lojas do mesmo MEI):"
          : "Olá! Fiz um pedido pelo catálogo da " + storeName + ":", ""];
        groups.forEach(function (g) {
          lines.push("🏪 " + g.store);
          g.items.forEach(function (e) {
            lines.push("• " + e.qty + "x " + e.product.name + ", " + fmt(e.product.price * e.qty));
          });
          lines.push("Subtotal " + g.store + ": " + fmt(g.subtotal));
          lines.push("");
        });
        lines.push("Total geral: " + fmt(cartTotal()));
        lines.push("Nome: " + name);
        lines.push("Entrega: " + delivery);
        return lines.join("\n");
      }

      function renderCartSheet() {
        var sheet = $("sheet-cart");
        var keys = Object.keys(cart);
        if (!keys.length) {
          sheet.innerHTML =
            '<div class="sheet-head"><h2>Meu pedido</h2>' +
            '<button type="button" class="btn-close" data-close aria-label="Fechar">✕</button></div>' +
            '<p class="sheet-desc">Sua sacola está vazia. Volta na vitrine e escolhe uma peça que o pedido monta sozinho.</p>';
          wireClose(sheet);
          return;
        }
        var groups = cartGroups();
        var itemsHtml = groups.map(function (g) {
          var head = '<div class="cart-group-head"><b><svg class="ic" aria-hidden="true"><use href="#i-store"/></svg> ' + esc(g.store) + '</b><span>Subtotal: ' + fmt(g.subtotal) + "</span></div>";
          var rows = g.items.map(function (e) {
            var p = e.product, k = e.key;
            return '<div class="cart-item">' +
              '<img src=\"' + imgSrc(p.img) + '" alt="">' +
              '<div class="ci-info"><div class="ci-name">' + esc(p.name) + '</div>' +
              '<div class="ci-price">' + fmt(p.price) + " cada · " + esc(g.store) + "</div></div>" +
              '<div class="qty small">' +
                '<button type="button" data-dec="' + k + '" aria-label="Diminuir">−</button>' +
                "<output>" + e.qty + "</output>" +
                '<button type="button" data-inc="' + k + '" aria-label="Aumentar">+</button>' +
              "</div>" +
              '<button type="button" class="btn-remove" data-remove="' + k + '">Tirar</button>' +
            "</div>";
          }).join("");
          return head + rows;
        }).join("");
        sheet.innerHTML =
          '<div class="sheet-head"><h2>Meu pedido</h2>' +
          '<button type="button" class="btn-close" data-close aria-label="Fechar">✕</button></div>' +
          itemsHtml +
          (groups.length > 1 ? '<p class="sheet-desc" style="margin-top:12px">Uma compra só, com o extrato separado por loja, cada empreendimento recebe a sua parte do pedido.</p>' : "") +
          '<div class="total-row"><span>Total geral</span><strong>' + fmt(cartTotal()) + "</strong></div>" +
          '<div class="field"><label for="f-name">Seu nome</label>' +
          '<input id="f-name" type="text" autocomplete="name" placeholder="Ex.: Mariana Silva"></div>' +
          '<div class="field"><label for="f-phone">Seu WhatsApp (para avisos do pedido)</label>' +
          '<input id="f-phone" type="tel" autocomplete="tel" placeholder="Ex.: (71) 99999-0000"></div>' +
          '<div class="field"><label for="f-email">Seu e-mail (para novidades e promoções)</label>' +
          '<input id="f-email" type="email" autocomplete="email" placeholder="Ex.: voce@email.com"></div>' +
          '<div class="field"><label for="f-delivery">Como quer receber?</label>' +
          '<select id="f-delivery"><option>Entrega local</option><option>Retirada</option></select></div>' +
          '<div class="wa-preview"><span class="wp-title">Mensagem que vai para o WhatsApp da loja</span><span id="wa-text"></span></div>' +
          '<div class="sheet-actions">' +
            '<button type="button" class="btn btn-wa" id="btn-send-order"><svg class="ic" aria-hidden="true"><use href="#i-chat"/></svg> Enviar pedido pelo WhatsApp</button>' +
            '<button type="button" class="btn btn-line" id="btn-copy-msg">Copiar a mensagem</button>' +
          "</div>" +
          '<p class="pay-note-wa">Mandou pelo WhatsApp? Não precisa esperar a lojista responder: a <strong>cobrança chega sozinha</strong> para você, com o link de pagamento e o Pix copia e cola.</p>' +
          checkoutPayHtml(cartTotal());
        wireClose(sheet);
        wirePayment(sheet);
        var paidBtn = $("btn-paid-direct");
        if (paidBtn) paidBtn.addEventListener("click", function () {
          if (!validateOrderForm()) return;
          loadingThen(paidBtn, function () {
            sendOrder(nameInput.value.trim(), deliverySel.value, $("f-phone").value.trim(), $("f-email").value.trim(), "direct");
          });
        });
        var nameInput = $("f-name");
        var deliverySel = $("f-delivery");
        function refreshPreview() { $("wa-text").textContent = buildWaMessage(nameInput.value.trim() || "—", deliverySel.value); }
        nameInput.addEventListener("input", refreshPreview);
        deliverySel.addEventListener("change", refreshPreview);
        refreshPreview();
        /* ---------- Validação visual imediata + loading (redesign) ----------
           Cada campo marca na hora: borda e mensagem de erro enquanto
           digita/sai do campo; o envio valida tudo, foca o primeiro
           problema e mostra o spinner no botão antes de concluir. */
        function fieldMsg(input, ok, msg) {
          var f = input.closest(".field"); if (!f) return;
          var m = f.querySelector(".field-msg");
          if (!m) { m = document.createElement("span"); m.className = "field-msg"; f.appendChild(m); }
          f.classList.toggle("invalid", ok === false);
          f.classList.toggle("valid", ok === true);
          m.textContent = msg || "";
        }
        function validName() {
          var ok = nameInput.value.trim().length >= 2;
          fieldMsg(nameInput, ok, ok ? "" : "Escreve seu nome (mínimo 2 letras) para a lojista te atender.");
          return ok;
        }
        function validPhone() {
          var el = $("f-phone"); var d = el.value.replace(/\D/g, "");
          var ok = !d || d.length >= 10;
          fieldMsg(el, d ? ok : null, ok ? "" : "Confere o WhatsApp: DDD + número (10 ou 11 dígitos).");
          return ok;
        }
        function validEmail() {
          var el = $("f-email"); var v = el.value.trim();
          var ok = !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
          fieldMsg(el, v ? ok : null, ok ? "" : "Confere o e-mail, o formato é voce@email.com.");
          return ok;
        }
        function revalidateOnInput(input, fn) {
          input.addEventListener("input", function () {
            var f = input.closest(".field");
            if (f && f.classList.contains("invalid")) fn();
          });
        }
        nameInput.addEventListener("blur", validName);
        revalidateOnInput(nameInput, validName);
        var phoneInput = $("f-phone"), emailInput = $("f-email");
        phoneInput.addEventListener("blur", validPhone);
        revalidateOnInput(phoneInput, validPhone);
        emailInput.addEventListener("blur", validEmail);
        revalidateOnInput(emailInput, validEmail);
        function validateOrderForm() {
          var okN = validName(), okP = validPhone(), okE = validEmail();
          if (!okN) { nameInput.focus(); toast("Falta seu nome para fechar o pedido."); return false; }
          if (!okP) { phoneInput.focus(); toast("Confere seu WhatsApp antes de enviar."); return false; }
          if (!okE) { emailInput.focus(); toast("Confere seu e-mail antes de enviar."); return false; }
          return true;
        }
        function loadingThen(btn, fn) {
          if (!btn || btn.classList.contains("is-loading")) return;
          btn.classList.add("is-loading"); btn.disabled = true;
          setTimeout(function () {
            btn.classList.remove("is-loading"); btn.disabled = false;
            fn();
          }, reducedMotion() ? 60 : 480);
        }
        sheet.querySelectorAll("[data-inc]").forEach(function (b) {
          b.addEventListener("click", function () { setQty(b.getAttribute("data-inc"), (cart[b.getAttribute("data-inc")] || 0) + 1); });
        });
        sheet.querySelectorAll("[data-dec]").forEach(function (b) {
          b.addEventListener("click", function () { setQty(b.getAttribute("data-dec"), (cart[b.getAttribute("data-dec")] || 0) - 1); });
        });
        sheet.querySelectorAll("[data-remove]").forEach(function (b) {
          b.addEventListener("click", function () { setQty(b.getAttribute("data-remove"), 0); });
        });
        $("btn-copy-msg").addEventListener("click", function () {
          var text = buildWaMessage(nameInput.value.trim() || "—", deliverySel.value);
          copyText(text);
        });
        $("btn-send-order").addEventListener("click", function () {
          if (!validateOrderForm()) return;
          var btn = $("btn-send-order");
          loadingThen(btn, function () {
            sendOrder(nameInput.value.trim(), deliverySel.value, $("f-phone").value.trim(), $("f-email").value.trim(), "whatsapp");
          });
        });
      }

      function copyText(text, successMsg) {
        function done() { toast(successMsg || "Mensagem copiada. É só colar no WhatsApp."); }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { fallback(); });
        } else { fallback(); }
        function fallback() {
          var ta = document.createElement("textarea");
          ta.value = text;
          ta.style.position = "fixed"; ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand("copy"); done(); }
          catch (e) { toast("Não deu para copiar automaticamente."); }
          document.body.removeChild(ta);
        }
      }

      function sendOrder(name, delivery, phone, email, mode) {
        var isDirect = mode === "direct";
        var groups = cartGroups();
        var orderGroups = groups.map(function (g) {
          return {
            store: g.store, biz: g.biz, subtotal: g.subtotal,
            items: g.items.map(function (e) { return { name: e.product.name, qty: e.qty, price: e.product.price }; })
          };
        });
        var items = [];
        orderGroups.forEach(function (g) { g.items.forEach(function (it) { items.push(it); }); });
        var total = cartTotal();
        /* Pagamento direto: a confirmação da plataforma já marca pago + preparando.
           WhatsApp: o pedido nasce novo/pendente e a cobrança é disparada sozinha. */
        var order = {
          id: nextOrderId++, when: "Agora mesmo", customer: name,
          delivery: delivery, items: items, groups: orderGroups,
          status: isDirect ? "preparando" : "novo", paid: isDirect, origin: mode
        };
        var digits = String(phone || "").replace(/\D/g, "");
        if (digits || email) {
          CONTACTS[name] = {
            phone: digits ? (digits.indexOf("55") === 0 ? digits : "55" + digits) : (CONTACTS[name] ? CONTACTS[name].phone : ""),
            email: email || (CONTACTS[name] ? CONTACTS[name].email : "")
          };
        }
        orders.unshift(order);
        if (isDirect) {
          logEvent("bolt", "Pagamento confirmado automaticamente", "Pedido #" + order.id + " de " + name + " (" + fmt(total) + "): a plataforma confirmou o pagamento e o pedido já entrou como pago + preparando no painel, sem a lojista tocar em nada. (Webhook simulado pelo botão \"Já paguei\".)");
          addCaixaEntrada("Pedido #" + order.id + ", " + name + " pago direto", total, "Pix");
        } else {
          logEvent("chat", "Cobrança automática disparada", "Pedido #" + order.id + " de " + name + " (" + fmt(total) + ") chegou pelo WhatsApp: link de pagamento + Pix copia e cola enviados automaticamente para a cliente. (Envio simulado no protótipo.)");
        }
        monthSales += total;
        cartEntries().forEach(function (e) { e.product.stock -= e.qty; });
        var msg = buildWaMessage(name, delivery);
        var waUrl = isDirect ? "" : waLink(storeWaNumber(), msg);
        if (!isDirect) { try { window.open(waUrl, "_blank"); } catch (e) {} }
        profileCarts[currentProfileId] = {};
        cart = profileCarts[currentProfileId];
        renderCartbar();
        renderGrid();
        renderOrders();
        renderStats();
        renderAdmin();
        closeOverlay($("overlay-cart"));
        var sheet = $("sheet-success");
        if (isDirect) {
          sheet.innerHTML =
            '<div class="center"><div class="success-icon" aria-hidden="true">✓</div>' +
            "<h2>Pagamento confirmado ✓</h2>" +
            '<p class="sheet-desc">O pedido #' + order.id + " já entrou <strong>pago e em preparação</strong>, a confirmação foi automática, do jeito que o webhook da plataforma faz no app real. A lojista já está vendo no painel, sem precisar marcar nada.</p></div>" +
            '<div class="wa-preview"><span class="wp-title">Resumo do pedido</span>' + esc(msg) + "</div>" +
            '<p class="auto-note">Confere na <strong>Visão da lojista</strong>: o pedido aparece com o selo "pago ✓", na etapa Preparando, e o evento ficou registrado em "Cobrança automática".</p>' +
            '<div class="sheet-actions">' +
              '<button type="button" class="btn btn-vinho" id="btn-goto-owner">Ver no painel da lojista</button>' +
              '<button type="button" class="btn btn-line" data-close>Continuar comprando</button>' +
            "</div>";
        } else {
          sheet.innerHTML =
            '<div class="center"><div class="success-icon" aria-hidden="true">✓</div>' +
            "<h2>Pedido #" + order.id + " pronto no WhatsApp ✓</h2>" +
            '<p class="sheet-desc">Abrimos o WhatsApp da loja com a mensagem montada, <strong>é só tocar em Enviar lá</strong> para o pedido chegar de verdade. Se a aba não abriu, usa o botão verde aqui embaixo. O pedido também já entrou no painel da lojista.</p></div>' +
            '<div class="wa-preview"><span class="wp-title">Mensagem pronta: abre no WhatsApp da loja</span>' + esc(msg) + "</div>" +
            '<div class="sheet-actions"><a class="btn btn-wa" href="' + waUrl + '" target="_blank" rel="noopener" style="justify-content:center"><svg class="ic" aria-hidden="true"><use href="#i-chat"/></svg> Abrir o WhatsApp com a mensagem</a></div>' +
            '<div class="wa-preview"><span class="wp-title"><svg class="ic" aria-hidden="true"><use href="#i-robot"/></svg> Cobrança automática que chega para você (simulação)</span>' + esc(autoChargeText(order)) + "</div>" +
            '<p class="auto-note">No app real, essa cobrança sai sozinha pela API oficial do WhatsApp assim que o pedido chega. Quando você pagar por ela, o pedido vira <strong>pago + preparando</strong> automaticamente, igual ao caminho do pagamento direto.</p>' +
            (payLink || pixCode ? '<div class="pay-section"><h3>Prefere pagar já, sem esperar a cobrança?</h3><p>Paga agora no link da loja e manda o comprovante no WhatsApp, a lojista já separa tua peça.</p>' + payButtonHtml(total) + pixBoxHtml() + "</div>" : "") +
            '<div class="sheet-actions">' +
              '<button type="button" class="btn btn-vinho" id="btn-goto-owner">Ver no painel da lojista</button>' +
              '<button type="button" class="btn btn-line" data-close>Continuar comprando</button>' +
            "</div>";
        }
        wireClose(sheet);
        wirePayment(sheet);
        $("btn-goto-owner").addEventListener("click", function () {
          closeOverlay($("overlay-success"));
          showPanelSection("resumo");
          switchView("owner");
        });
        openOverlay($("overlay-success"));
      }

      /* ---------- Detalhe do produto ---------- */
      function openProduct(id) {
        var p = productById(id);
        if (!p) return;
        detailId = id;
        detailQty = 1;
        var out = p.stock <= 0;
        var sheet = $("sheet-product");
        /* Ficha como página de produto: foto (com o selo que o produto
           já tem) → categoria → nome → preço → descrição → ficha → ação. */
        sheet.innerHTML =
          '<div class="sheet-top">' +
            '<div class="sheet-img"><img src="' + imgSrc(p.img) + '" alt="' + esc(p.alt) + '">' +
              (out ? '<span class="badge badge-out">Esgotado</span>' : (p.badge ? '<span class="badge">' + esc(p.badge) + "</span>" : "")) +
            "</div>" +
            '<button type="button" class="btn-close" data-close aria-label="Fechar">✕</button>' +
          "</div>" +
          '<p class="sheet-cat">' + esc(p.cat) + "</p>" +
          '<h2 class="sheet-title">' + esc(p.name) + "</h2>" +
          '<div class="sheet-price">' + fmt(p.price) + "</div>" +
          (p.meta ? '<p class="sheet-desc" style="font-weight:700;color:var(--ink)">' + esc(String(p.meta).replace(/^[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\s]+/u, "")) + "</p>" : "") +
          '<p class="sheet-desc">' + esc(p.desc) + "</p>" +
          '<dl class="p-details">' +
            '<div><dt>Categoria</dt><dd>' + esc(p.cat) + "</dd></div>" +
            '<div><dt>Disponibilidade</dt><dd>' + (out ? "Esgotado" : p.stock + (p.stock === 1 ? " unidade" : " unidades")) + "</dd></div>" +
            '<div><dt>Como pedir</dt><dd>Pronta entrega ou encomenda em 3 a 5 dias úteis</dd></div>' +
          "</dl>" +
          '<p class="stock-note' + (p.stock <= 2 && !out ? " low" : "") + '">' +
            (out ? "Esgotado no momento." : (p.stock <= 2 ? "Corre: só restam " + p.stock + " unidades." : p.stock + " unidades em estoque.")) +
          "</p>" +
          '<div class="qty-row">' +
            '<div class="qty">' +
              '<button type="button" id="d-dec" aria-label="Diminuir quantidade">−</button>' +
              '<output id="d-qty">1</output>' +
              '<button type="button" id="d-inc" aria-label="Aumentar quantidade">+</button>' +
            "</div>" +
            '<div class="sheet-cta"><button type="button" id="d-add"' + (out ? " disabled" : "") + ">" +
              (out ? "Esgotado" : "Adicionar ao pedido") + "</button></div>" +
          "</div>";
        wireClose(sheet);
        $("d-inc").addEventListener("click", function () {
          if (detailQty < p.stock) { detailQty++; $("d-qty").textContent = detailQty; }
          else toast("Estoque de " + p.name + ": " + p.stock + " unidade(s).");
        });
        $("d-dec").addEventListener("click", function () {
          if (detailQty > 1) { detailQty--; $("d-qty").textContent = detailQty; }
        });
        var addBtn = $("d-add");
        if (addBtn) addBtn.addEventListener("click", function () {
          addToCart(detailId, detailQty);
          closeOverlay($("overlay-product"));
        });
        openOverlay($("overlay-product"));
      }

      /* ---------- Painel da lojista ---------- */
      function orderTotal(o) {
        return o.items.reduce(function (s, it) { return s + it.price * it.qty; }, 0);
      }
      /* ---------- Etapa 2: CRM ---------- */
      function contactOf(name) { return CONTACTS[name] || { phone: "", email: "" }; }
      function waLink(phone, text) {
        return "https://wa.me/" + phone + "?text=" + encodeURIComponent(text);
      }
      function chargeText(o) {
        return "Oi, " + o.customer + "! Aqui é da " + storeName + " 💜\nTeu pedido #" + o.id + " (" + fmt(orderTotal(o)) + ") está aguardando o pagamento para a gente separar tuas peças.\n\nPaga neste link: " + payLink + (pixCode ? "\nOu no Pix copia e cola:\n" + pixCode : "") + "\n\nPagou? Manda o comprovante aqui que eu já confirmo. Obrigada!";
      }
      function readyText(o) {
        return "Oi, " + o.customer + "! Boa notícia: teu pedido #" + o.id + " da " + storeName + " está PRONTO para entrega 🎉\n" + (o.delivery === "Retirada" ? "Pode retirar quando quiser, no nosso horário de atendimento. Te espero!" : "Vamos combinar a entrega agora, me confirma o melhor horário?") + "\nTotal: " + fmt(orderTotal(o)) + (o.paid ? " (já pago ✓)" : "\nSe ainda não pagou, é só usar o link: " + payLink);
      }
      function timelineHtml(o) {
        var idx = STATUS_STEPS.indexOf(o.status);
        return '<div class="timeline" aria-label="Etapa do pedido: ' + STATUS_LABEL[o.status] + '">' + STATUS_STEPS.map(function (s, i) {
          var cls = i < idx ? "done" : (i === idx ? (o.status === "entregue" ? "done" : "now") : "");
          var mark = i < idx || o.status === "entregue" && i === idx ? "✓" : String(i + 1);
          return '<div class="tl-step ' + cls + '"><div class="tl-dot">' + mark + "</div><span>" + STATUS_LABEL[s] + "</span></div>";
        }).join("") + "</div>";
      }
      function customersAgg() {
        var map = {}, list = [];
        orders.forEach(function (o) {
          if (!map[o.customer]) { map[o.customer] = { name: o.customer, orders: [], total: 0 }; list.push(map[o.customer]); }
          map[o.customer].orders.push(o);
          map[o.customer].total += orderTotal(o);
        });
        list.sort(function (a, b) { return b.total - a.total; });
        return list;
      }
      function renderCRM() {
        var statsBox = $("crm-stats"), listBox = $("crm-clients");
        if (!statsBox || !listBox) return;
        var clients = customersAgg();
        var totalSpent = clients.reduce(function (s, c) { return s + c.total; }, 0);
        var open = orders.filter(function (o) { return o.status !== "entregue"; }).length;
        statsBox.innerHTML =
          "<div><b>" + clients.length + "</b><span>Clientes</span></div>" +
          "<div><b>" + orders.length + "</b><span>Pedidos</span></div>" +
          "<div><b>" + open + "</b><span>Em aberto</span></div>";
        listBox.innerHTML = "";
        clients.forEach(function (c) {
          var ct = contactOf(c.name);
          var last = c.orders[0];
          var pending = c.orders.filter(function (o) { return !o.paid && o.status !== "entregue"; })[0] || c.orders.filter(function (o) { return !o.paid; })[0];
          var readyOrder = c.orders.filter(function (o) { return o.status === "pronto"; })[0];
          var div = document.createElement("div");
          div.className = "client";
          var hist = c.orders.map(function (o) {
            return "<div><span>#" + o.id + " · " + esc(o.when) + " · " + STATUS_LABEL[o.status] + (o.paid ? " · pago" : " · a cobrar") + "</span><b>" + fmt(orderTotal(o)) + "</b></div>";
          }).join("");
          div.innerHTML =
            '<div class="client-top"><span class="client-ava" aria-hidden="true">' + esc(c.name.charAt(0)) + "</span>" +
            '<div class="c-info"><div class="c-name">' + esc(c.name) + '</div><div class="c-contact">' +
            (ct.email ? esc(ct.email) + " · " : "") + c.orders.length + (c.orders.length === 1 ? " pedido" : " pedidos") + " · último " + esc(last.when.toLowerCase()) + "</div></div>" +
            '<div class="client-total"><b>' + fmt(c.total) + "</b><span>Total gasto</span></div></div>" +
            '<div class="client-history">' + hist + "</div>" +
            '<div class="client-actions">' +
            (pending ? '<a class="charge" target="_blank" rel="noopener" href="' + waLink(ct.phone, chargeText(pending)) + '"><svg class="ic" aria-hidden="true"><use href="#i-money"/></svg> Cobrar pedido #' + pending.id + "</a>" : "") +
            (readyOrder ? '<a class="wa" target="_blank" rel="noopener" href="' + waLink(ct.phone, readyText(readyOrder)) + '"><svg class="ic" aria-hidden="true"><use href="#i-package"/></svg> Avisar que o #' + readyOrder.id + " está pronto</a>" : "") +
            (ct.email ? '<a href="mailto:' + esc(ct.email) + "?subject=" + encodeURIComponent("Novidade da " + storeName + " para você 💜") + "&body=" + encodeURIComponent("Oi, " + c.name + "! Passando para contar as novidades da " + storeName + ", dá uma olhada no catálogo: " + CATALOG_LINK) + '"><svg class="ic" aria-hidden="true"><use href="#i-mail"/></svg> E-mail</a>' : "") +
            '<a target="_blank" rel="noopener" href="' + waLink(ct.phone, "Oi, " + c.name + "! Aqui é da " + storeName + " 💜 Passando para saber se você amou suas peças. Chegaram novidades no catálogo: " + CATALOG_LINK) + '">💬 WhatsApp</a>' +
            "</div>";
          listBox.appendChild(div);
        });
        refreshCampaignLink();
      }
      function refreshCampaignLink() {
        var btn = $("btn-campaign-email");
        if (!btn) return;
        var emails = customersAgg().map(function (c) { return contactOf(c.name).email; }).filter(Boolean);
        var subject = $("cp-subject").value.trim() || "Novidades da " + storeName;
        var body = $("cp-msg").value.trim() + "\n\nCatálogo: " + CATALOG_LINK;
        btn.setAttribute("href", "mailto:?bcc=" + emails.join(",") + "&subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body));
        setIconText(btn, "mail", "Enviar e-mail para " + (emails.length === 1 ? "1 cliente" : emails.length + " clientes"));
      }

      function renderOrders() {
        var box = $("orders");
        box.innerHTML = "";
        orders.forEach(function (o) {
          var div = document.createElement("div");
          div.className = "order";
          var groupsHtml;
          if (o.groups && o.groups.length) {
            groupsHtml = o.groups.map(function (g) {
              var lis = g.items.map(function (it) {
                return "<li>" + it.qty + "x " + esc(it.name) + ", " + fmt(it.price * it.qty) + "</li>";
              }).join("");
              return '<div class="o-group"><div class="og-head"><svg class="ic" aria-hidden="true"><use href="#i-store"/></svg> ' + esc(g.store) + "<span>Subtotal: " + fmt(g.subtotal) + "</span></div><ul>" + lis + "</ul></div>";
            }).join("");
          } else {
            var items = o.items.map(function (it) {
              return "<li>" + it.qty + "x " + esc(it.name) + ", " + fmt(it.price * it.qty) + "</li>";
            }).join("");
            groupsHtml = '<div class="o-group"><div class="og-head"><svg class="ic" aria-hidden="true"><use href="#i-store"/></svg> ' + esc(o.store || "Lualinz") + "<span>Subtotal: " + fmt(orderTotal(o)) + "</span></div><ul>" + items + "</ul></div>";
          }
          var next = STATUS_FLOW[o.status];
          div.innerHTML =
            '<div class="order-top"><span class="o-id">Pedido #' + o.id + "</span>" +
            '<span class="o-when">' + esc(o.when) + " · " + esc(o.customer) + " · " + esc(o.delivery) + (o.groups && o.groups.length > 1 ? " · " + o.groups.length + " lojas · mesmo MEI · uma compra só" : "") + "</span>" +
            '<span class="status ' + o.status + '">' + STATUS_LABEL[o.status] + "</span></div>" +
            groupsHtml +
            (o.origin ? '<div class="origin-line">' + (o.origin === "direct"
              ? "<svg class='ic' aria-hidden='true'><use href='#i-bolt'/></svg> Pagamento direto: a plataforma confirmou sozinha: já nasceu pago e em preparação"
              : "<svg class='ic' aria-hidden='true'><use href='#i-chat'/></svg> Veio pelo WhatsApp, cobrança automática com link + Pix disparada para a cliente") + "</div>" : "") +
            '<div class="o-total">Total geral: ' + fmt(orderTotal(o)) + (o.paid ? ' · <span style="color:var(--wa-deep)">pago ✓</span>' : ' · <span style="color:var(--danger)">pagamento pendente</span>') + "</div>" +
            timelineHtml(o) +
            '<div class="o-actions">' +
            (next ? '<button type="button" class="primary" data-advance="' + o.id + '">Marcar como ' + STATUS_LABEL[next].toLowerCase() + "</button>" : "") +
            (!o.paid ? '<a class="btn-mini charge" target="_blank" rel="noopener" href="' + waLink(contactOf(o.customer).phone, chargeText(o)) + '"><svg class="ic" aria-hidden="true"><use href="#i-money"/></svg> Cobrar no WhatsApp</a>' : "") +
            (o.status === "pronto" ? '<a class="btn-mini wa" target="_blank" rel="noopener" href="' + waLink(contactOf(o.customer).phone, readyText(o)) + '"><svg class="ic" aria-hidden="true"><use href="#i-package"/></svg> Avisar que está pronto</a>' : "") +
            (!o.paid ? '<button type="button" data-paid="' + o.id + '">Marcar como pago</button>' : "") +
            (payLink ? '<button type="button" data-send-pay="' + o.id + '">Copiar cobrança com Pix</button>' : "") +
            "</div>";
          box.appendChild(div);
        });
        box.querySelectorAll("[data-send-pay]").forEach(function (b) {
          b.addEventListener("click", function () {
            var id = parseInt(b.getAttribute("data-send-pay"), 10);
            var o = null;
            for (var i = 0; i < orders.length; i++) if (orders[i].id === id) o = orders[i];
            if (!o) return;
            var text = "Oi, " + o.customer + "! Para fechar o pedido #" + o.id + " (" + fmt(orderTotal(o)) + "), é só pagar neste link: " + payLink + (pixCode ? "\nOu no Pix copia e cola: " + pixCode : "");
            copyText(text, "Mensagem de cobrança copiada: cola no WhatsApp da cliente.");
          });
        });
        box.querySelectorAll("[data-advance]").forEach(function (b) {
          b.addEventListener("click", function () {
            var id = parseInt(b.getAttribute("data-advance"), 10);
            for (var i = 0; i < orders.length; i++) {
              if (orders[i].id === id) {
                orders[i].status = STATUS_FLOW[orders[i].status];
                toast(orders[i].status === "pronto"
                  ? "Pedido #" + id + " pronto! Usa o botão verde para avisar a cliente no WhatsApp."
                  : "Pedido #" + id + " agora está: " + STATUS_LABEL[orders[i].status] + ".");
              }
            }
            renderOrders();
          });
        });
        box.querySelectorAll("[data-paid]").forEach(function (b) {
          b.addEventListener("click", function () {
            var id = parseInt(b.getAttribute("data-paid"), 10);
            for (var i = 0; i < orders.length; i++) {
              if (orders[i].id === id) {
                orders[i].paid = true;
                addCaixaEntrada("Pedido #" + id + ", " + orders[i].customer + " marcado como pago", orderTotal(orders[i]), "Pix");
                logEvent("check-circle", "Pagamento do pedido #" + id + " confirmado", "A lojista marcou como pago à mão, e a entrada já caiu no Caixa simples com Pix. Quando a cliente paga pelo link ou Pix da cobrança automática, essa confirmação chega sozinha pelo webhook da plataforma, sem clique nenhum.");
                toast("Pedido #" + id + " marcado como pago ✓, entrada lançada no caixa.");
              }
            }
            renderOrders();
          });
        });
        renderCRM();
      }

      function renderStats() {
        /* “Pedidos hoje” = só pedidos de hoje (“Hoje…” ou recém-criados “Agora mesmo”) — ontem e semana passada não entram. */
        var today = orders.filter(function (o) { return o.when.indexOf("Hoje") === 0 || o.when === "Agora mesmo"; }).length;
        $("stat-orders").textContent = today;
        $("stat-sales").textContent = fmt(monthSales).replace(",00", "");
        /* Reconciliação: Vendas do mês = pedidos listados + vendas fora da lista (balcão/encomendas lançadas no Caixa). */
        var listedSales = orders.reduce(function (s, o) { return s + orderTotal(o); }, 0);
        var otherSales = Math.max(0, monthSales - listedSales);
        var salesSub = $("stat-sales-sub");
        if (salesSub) salesSub.textContent = fmt(listedSales) + " nos pedidos listados aqui + " + fmt(otherSales) + " em vendas fora da lista (balcão e encomendas, lançadas no Caixa) = " + fmt(monthSales) + " no mês";
        var active = PRODUCTS.filter(function (p) { return p.active; }).length;
        $("stat-products").textContent = active;
      }

      function renderAdmin() {
        var box = $("admin-list");
        box.innerHTML = "";
        PRODUCTS.forEach(function (p) {
          var row = document.createElement("div");
          row.className = "admin-item";
          row.innerHTML =
            '<img src=\"' + imgSrc(p.img) + '" alt="">' +
            '<div class="ai-info"><div class="ai-name">' + esc(p.name) + "</div>" +
            '<div class="ai-meta">' + fmt(p.price) + " · " + p.stock + " em estoque</div></div>" +
            '<span class="toggle-label">' + (p.active ? "Na vitrine" : "Pausado") + "</span>";
          var t = document.createElement("button");
          t.type = "button";
          t.className = "toggle";
          t.setAttribute("aria-pressed", p.active ? "true" : "false");
          t.setAttribute("aria-label", (p.active ? "Pausar " : "Ativar ") + p.name + " na vitrine");
          t.addEventListener("click", function () {
            p.active = !p.active;
            if (typeof saveOwnProducts === "function") saveOwnProducts();
            renderAdmin();
            renderGrid();
            renderStats();
            toast(p.active ? p.name + " voltou para a vitrine." : p.name + " pausado na vitrine.");
          });
          row.appendChild(t);
          var acts = document.createElement("div"); acts.className = "admin-actions";
          var ed = document.createElement("button"); ed.type = "button"; ed.textContent = "Editar";
          ed.setAttribute("aria-label", "Editar " + p.name);
          ed.addEventListener("click", function () { startEditProduct(p.id); });
          var del = document.createElement("button"); del.type = "button"; del.textContent = "Excluir";
          del.setAttribute("aria-label", "Excluir " + p.name);
          del.addEventListener("click", function () {
            if (del.dataset.confirm !== "1") { del.dataset.confirm = "1"; del.textContent = "Confirmar?"; del.classList.add("danger"); return; }
            PRODUCTS = PRODUCTS.filter(function (x) { return x.id !== p.id; });
            if (typeof saveOwnProducts === "function") saveOwnProducts();
            renderAdmin(); renderGrid(); renderStats(); updateBrandUI();
            toast(p.name + " excluído do catálogo.");
          });
          acts.appendChild(ed); acts.appendChild(del); row.appendChild(acts);
          box.appendChild(row);
        });
      }

      /* ---------- Overlays ---------- */
      function openOverlay(el) {
        if (el._closeTimer) { clearTimeout(el._closeTimer); el._closeTimer = null; }
        el.classList.remove("closing"); el.classList.add("open"); document.body.style.overflow = "hidden";
      }
      function closeOverlay(el) {
        if (!el.classList.contains("open")) return;
        if (reducedMotion()) {
          el.classList.remove("open");
          if (!document.querySelector(".overlay.open")) document.body.style.overflow = "";
          return;
        }
        /* Saída animada: o overlay faz fade e a folha toca o reverso da
           entrada antes de sumir — nada some instantâneo. */
        el.classList.add("closing");
        el._closeTimer = setTimeout(function () {
          el._closeTimer = null;
          el.classList.remove("open"); el.classList.remove("closing");
          if (!document.querySelector(".overlay.open")) document.body.style.overflow = "";
        }, 220);
      }
      function wireClose(scope) {
        scope.querySelectorAll("[data-close]").forEach(function (b) {
          b.addEventListener("click", function () {
            var ov = b.closest(".overlay");
            if (ov) closeOverlay(ov);
          });
        });
      }
      document.querySelectorAll(".overlay").forEach(function (ov) {
        ov.addEventListener("click", function (e) { if (e.target === ov) closeOverlay(ov); });
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
          document.querySelectorAll(".overlay.open").forEach(closeOverlay);
        }
      });

      /* ---------- Troca de visão ---------- */
      function switchView(which) {
        if (which === "owner" && typeof isLoggedIn === "function" && !isLoggedIn()) { openEntry(); return; }
        var isClient = which === "client";
        var isEntry = which === "entry";
        var isHome = which === "home";
        $("view-client").classList.toggle("hidden", !isClient);
        $("view-owner").classList.toggle("hidden", which !== "owner");
        if ($("view-entry")) $("view-entry").classList.toggle("hidden", !isEntry);
        if ($("view-home")) $("view-home").classList.toggle("hidden", !isHome);
        document.body.classList.toggle("home-mode", isHome);
        /* Na visão da cliente, as barras do protótipo (switcher, etiqueta e
           explicação de empreendimentos) somem — fica só a loja publicada.
           Na entrada do lojista, a barra some inteira: é a tela da conta. */
        document.body.classList.toggle("client-mode", isClient);
        document.body.classList.toggle("entry-mode", isEntry);
        document.body.classList.remove("side-open");
        /* Transição suave entre visões + o tour é só da cliente */
        var vw = isClient ? $("view-client") : isEntry ? $("view-entry") : isHome ? $("view-home") : $("view-owner");
        if (vw && !reducedMotion()) { vw.classList.remove("view-in"); void vw.offsetWidth; vw.classList.add("view-in"); }
        if (!isClient && typeof hideTour === "function") hideTour();
        $("btn-view-client").setAttribute("aria-pressed", isClient ? "true" : "false");
        $("btn-view-owner").setAttribute("aria-pressed", which === "owner" ? "true" : "false");
        renderCartbar();
        window.scrollTo({ top: 0, behavior: smoothBehavior() });
      }
      $("btn-view-client").addEventListener("click", function () { switchView("client"); });
      $("btn-view-owner").addEventListener("click", function () { switchView("owner"); });
      $("btn-owner-link").addEventListener("click", function () { openEntry(); });

      /* ---------- Eventos gerais ---------- */
      $("search").addEventListener("input", function (e) {
        searchTerm = e.target.value;
        renderGrid();
      });
      $("btn-open-cart").addEventListener("click", function () {
        renderCartSheet();
        openOverlay($("overlay-cart"));
      });
      /* ---------- Compartilhar o catálogo ---------- */
      function shareText() {
        var t = THEMES[currentThemeId];
        return "✨ " + storeName + ", " + (t ? t.segment : "catálogo") + " em Salvador.\nVê o catálogo, escolhe e pede em 1 minuto: " + CATALOG_LINK;
      }
      function openShareSheet() {
        var sheet = $("sheet-share");
        sheet.innerHTML =
          '<div class="sheet-head"><h2>Compartilhar o catálogo</h2>' +
          '<button type="button" class="btn-close" data-close aria-label="Fechar">✕</button></div>' +
          '<p class="sheet-desc">Um link só para a bio, os stories e o WhatsApp. Quem abre já cai na vitrine.</p>' +
          '<div class="share-link-row" style="margin-top:14px"><div class="link-display"><span>' + esc(CATALOG_LINK) + '</span></div>' +
          '<button type="button" class="btn btn-vinho" id="sh-copy">Copiar link</button></div>' +
          '<div class="share-grid">' +
            '<div class="share-opt"><span class="so-ico"><svg class="ic" aria-hidden="true"><use href="#i-camera"/></svg></span><div><b>Bio do Instagram</b><p>Para colar no link da bio do perfil.</p><button type="button" id="sh-bio">Copiar link</button></div></div>' +
            '<div class="share-opt"><span class="so-ico"><svg class="ic" aria-hidden="true"><use href="#i-stories"/></svg></span><div><b>Stories</b><p>Texto pronto para o adesivo de link do story.</p><button type="button" id="sh-story">Copiar texto do story</button></div></div>' +
            '<div class="share-opt"><span class="so-ico"><svg class="ic" aria-hidden="true"><use href="#i-chat"/></svg></span><div><b>WhatsApp</b><p>Mensagem pronta com o link do catálogo.</p><button type="button" id="sh-wa">Copiar mensagem</button></div></div>' +
            '<div class="share-opt"><span class="so-ico"><svg class="ic" aria-hidden="true"><use href="#i-megaphone"/></svg></span><div><b>Compartilhar…</b><p>Abre as opções do celular, se ele tiver.</p><button type="button" id="sh-native">Abrir opções</button></div></div>' +
          "</div>";
        wireClose(sheet);
        $("sh-copy").addEventListener("click", function () { copyText(CATALOG_LINK, "Link do catálogo copiado."); });
        $("sh-bio").addEventListener("click", function () { copyText(CATALOG_LINK, "Link copiado: cola na bio do Instagram."); });
        $("sh-story").addEventListener("click", function () { copyText("🛍️ Catálogo novo no ar! Toca no link e pede a tua peça 👇\n" + CATALOG_LINK, "Texto do story copiado: cola no adesivo de link."); });
        $("sh-wa").addEventListener("click", function () { copyText(shareText(), "Mensagem copiada: cola no WhatsApp."); });
        $("sh-native").addEventListener("click", function () {
          if (navigator.share) {
            navigator.share({ title: "Catálogo " + storeName, text: shareText(), url: CATALOG_LINK }).catch(function () {});
          } else {
            copyText(CATALOG_LINK, "Link do catálogo copiado.");
          }
        });
        openOverlay($("overlay-share"));
      }
      var btnShareEl = $("btn-share"); if (btnShareEl) btnShareEl.addEventListener("click", openShareSheet);
      /* Chip de entrega da home: sem endereço de cliente (isso vem com a
         conta de cliente) — o chip só abre o combinado de entrega no
         WhatsApp da loja, pelo fluxo que já existe (waLink + storeWaNumber). */
      var dChip = $("delivery-chip");
      if (dChip) dChip.addEventListener("click", function () {
        var txt = "Olá! Vim pelo catálogo da " + storeName + " e quero combinar a entrega em Salvador · BA, pode me passar a taxa e o prazo?";
        try { window.open(waLink(storeWaNumber(), txt), "_blank"); } catch (e) {}
      });

      /* ---------- Etapa 1 no painel: pagamento ---------- */
      function refreshPayPreview() {
        var btn = $("pay-preview-btn");
        var pixEl = $("pay-preview-pix");
        if (payLink) {
          btn.classList.remove("disabled");
          btn.setAttribute("href", payLink);
          btn.textContent = "Pagar agora · Mercado Pago";
        } else {
          btn.classList.add("disabled");
          btn.removeAttribute("href");
          btn.textContent = "Pagar agora (configure o link acima)";
        }
        pixEl.textContent = pixCode || "Pix não configurado";
      }
      $("pf-link").addEventListener("input", function (e) {
        payLink = e.target.value.trim();
        refreshPayPreview();
        renderOrders();
      });
      $("pf-pix").addEventListener("input", function (e) {
        pixCode = e.target.value.trim();
        refreshPayPreview();
      });
      $("btn-copy-pix-preview").addEventListener("click", function () {
        if (pixCode) copyText(pixCode, "Pix copia e cola copiado.");
      });

      /* ---------- Etapa 1 no painel: compartilhar ---------- */
      $("btn-copy-catalog-link").addEventListener("click", function () { copyText(CATALOG_LINK, "Link do catálogo copiado."); });
      $("btn-copy-link-2").addEventListener("click", function () { copyText(CATALOG_LINK, "Link do catálogo copiado."); });
      $("btn-copy-bio").addEventListener("click", function () { copyText(CATALOG_LINK, "Link copiado: cola na bio do Instagram."); });
      $("btn-copy-story").addEventListener("click", function () { copyText("🛍️ Catálogo novo no ar! Toca no link e pede a tua peça 👇\n" + CATALOG_LINK, "Texto do story copiado: cola no adesivo de link do Instagram."); });
      $("btn-copy-wa-share").addEventListener("click", function () { copyText(shareText(), "Mensagem copiada: cola no WhatsApp ou no Status."); });

      /* ---------- Etapa 2 no painel: campanha de novidades ---------- */
      $("cp-subject").addEventListener("input", refreshCampaignLink);
      $("cp-msg").addEventListener("input", refreshCampaignLink);
      $("btn-campaign-wa").addEventListener("click", function () {
        copyText($("cp-subject").value.trim() + "\n\n" + $("cp-msg").value.trim() + "\n\nCatálogo: " + CATALOG_LINK, "Mensagem da campanha copiada, cola no WhatsApp ou no Status.");
      });

      /* ---------- Etapa 1 no painel: cadastro rápido de produto ---------- */
      $("np-photo").addEventListener("change", function (e) {
        var file = e.target.files && e.target.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          newPhotoData = reader.result;
          $("np-preview").src = newPhotoData;
          toast("Foto carregada. Agora é nome, preço e publicar.");
        };
        reader.readAsDataURL(file);
      });
      var editingProductId = null;
      function startEditProduct(id) {
        var p = PRODUCTS.filter(function (x) { return x.id === id; })[0];
        if (!p) return;
        editingProductId = id;
        $("np-name").value = p.name; $("np-price").value = p.price;
        $("np-cat").value = p.cat; $("np-stock").value = p.stock;
        $("np-extra").value = p.meta || ""; $("np-desc").value = p.desc || "";
        $("np-preview").src = p.img; newPhotoData = null;
        $("np-photo-url").value = /^https?:/.test(p.img) ? p.img : "";
        $("btn-add-product").textContent = "Salvar alterações";
        $("btn-cancel-edit").classList.remove("hidden");
        showPanelSection("produtos");
        $("np-name").focus();
      }
      function resetProductForm() {
        editingProductId = null;
        $("np-name").value = ""; $("np-price").value = ""; $("np-desc").value = "";
        $("np-stock").value = "3"; $("np-extra").value = ""; $("np-photo-url").value = "";
        newPhotoData = null; $("np-photo").value = "";
        $("btn-add-product").textContent = "Publicar no catálogo";
        $("btn-cancel-edit").classList.add("hidden");
      }
      $("btn-cancel-edit").addEventListener("click", resetProductForm);
      $("btn-add-product").addEventListener("click", function () {
        var name = $("np-name").value.trim();
        var price = parseFloat(String($("np-price").value).replace(",", "."));
        if (!name) { toast("Dá um nome ao produto para publicar."); $("np-name").focus(); return; }
        if (!price || price <= 0) { toast("Coloca o preço do produto para publicar."); $("np-price").focus(); return; }
        var stock = parseInt($("np-stock").value, 10);
        if (isNaN(stock) || stock < 0) stock = 0;
        var cat = $("np-cat").value;
        var desc = $("np-desc").value.trim();
        var id = editingProductId || ("p" + Date.now());
        var urlImg = $("np-photo-url").value.trim();
        if (urlImg && !/^https:\/\//.test(urlImg)) { toast("O link da foto precisa começar com https://"); $("np-photo-url").focus(); return; }
        var img = newPhotoData || urlImg || (editingProductId ? (PRODUCTS.filter(function(x){return x.id===id;})[0]||{}).img : null) || FALLBACK_IMGS[PRODUCTS.length % FALLBACK_IMGS.length];
        var extra = $("np-extra").value.trim();
        var wasEditing = !!editingProductId;
        if (wasEditing) PRODUCTS = PRODUCTS.filter(function (x) { return x.id !== id; });
        PRODUCTS.unshift({
          id: id, name: name, cat: cat, price: price, img: img,
          alt: "Foto de " + name + ", produto da " + storeName,
          desc: desc || "Produto da " + storeName + ", em Salvador. Chama no WhatsApp para mais detalhes e encomendas.",
          meta: extra || "",
          stock: stock, badge: "Novo", active: true
        });
        if (CATEGORIES.indexOf(cat) === -1) { CATEGORIES.push(cat); renderCats(); }
        activeCat = "Todos"; searchTerm = ""; $("search").value = "";
        if (typeof saveOwnProducts === "function") saveOwnProducts();
        renderCats(); renderGrid(); renderAdmin(); renderStats(); updateBrandUI();
        resetProductForm(); $("np-preview").src = img;
        toast(wasEditing ? name + " atualizado na vitrine." : name + " publicado! Já está na vitrine: confere na Visão da cliente.");
      });

      /* ---------- Informações da loja: painel -> cabeçalho ---------- */
      function bindStoreField(inputId, displayId){
        var input=$(inputId), display=$(displayId);
        if(!input||!display) return;
        input.addEventListener("input",function(){ display.textContent=input.value.trim()||display.textContent; if(inputId==="sf-name"){ var h=document.querySelector(".panel-head h2"); if(h) h.textContent="Área do lojista: "+input.value; } });
      }
      bindStoreField("sf-name","store-name-display");
      bindStoreField("sf-bio","store-bio-display");
      bindStoreField("sf-city","store-city-display");
      bindStoreField("sf-hours","store-hours-display");
      bindStoreField("sf-insta","store-insta-display");

      /* ---------- Personalização: eventos ---------- */
      document.querySelectorAll("[data-theme-btn]").forEach(function (b) {
        b.addEventListener("click", function () { slugManual = false; applyTheme(b.getAttribute("data-theme-btn")); });
      });
      document.querySelectorAll("[data-biz]").forEach(function (b) {
        b.addEventListener("click", function () { slugManual = false; applyTheme(b.getAttribute("data-biz")); });
      });
      document.querySelectorAll("[data-layout-btn]").forEach(function (b) {
        b.addEventListener("click", function () { setLayout(b.getAttribute("data-layout-btn")); });
      });
      $("slug-input").addEventListener("input", function () {
        slugManual = true;
        $("slug-input").value = slugify($("slug-input").value);
        updateCatalogLink();
        suggestPayLink("https://link.mercadopago.com.br/" + slugify($("slug-input").value));
        refreshPayPreview(); renderOrders();
      });
      $("btn-copy-slug").addEventListener("click", function () { copyText(CATALOG_LINK, "Link personalizado copiado: cola na bio e nos stories."); });
      $("sf-name").addEventListener("input", function () {
        storeName = $("sf-name").value.trim() || storeName;
        if (!slugManual) { $("slug-input").value = slugify(storeName); updateCatalogLink(); }
      });

      /* ---------- Entrada do app: identificação CPF/CNPJ + abertura de MEI guiada ----------
         Regra: CNPJ identificado = certificado de que NÃO precisa do guiado.
         Só CPF = a pessoa escolhe: abertura de MEI guiada ou seguir como
         pessoa física só com o CPF. Nenhum dos caminhos trava a loja. */
      var meiCpfDigits = "";
      function digitsOnly(s) { return String(s || "").replace(/\D/g, ""); }
      function formatCpf(d) {
        d = digitsOnly(d).slice(0, 11);
        return d.replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
      }
      function formatCnpj(d) {
        d = digitsOnly(d).slice(0, 14);
        return d.replace(/(\d{2})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1/$2").replace(/(\d{4})(\d{1,2})$/, "$1-$2");
      }
      function meiStatus(text, done) {
        var el = $("mei-status");
        if (!el) return;
        el.textContent = text;
        el.classList.toggle("done", !!done);
      }
      function selectMeiId(type) {
        var isCnpj = type === "cnpj";
        $("mei-choice-cnpj").setAttribute("aria-pressed", isCnpj ? "true" : "false");
        $("mei-choice-cpf").setAttribute("aria-pressed", isCnpj ? "false" : "true");
        $("mei-panel-cnpj").classList.toggle("hidden", !isCnpj);
        $("mei-panel-cpf").classList.toggle("hidden", isCnpj);
        meiStatus(isCnpj ? "Passo 1 · Identificação pelo CNPJ" : "Passo 1 · Identificação pelo CPF", false);
        (isCnpj ? $("mei-cnpj-input") : $("mei-cpf-input")).focus();
      }
      function chooseCpfPath(path) {
        var guided = path === "guided";
        if (guided) { AppState.mei.kind = "guided"; AppState.mei.guidedStarted = true; }
        else { AppState.mei.kind = "pf"; }
        renderMeiDoc();
        $("mei-opt-guided").setAttribute("aria-pressed", guided ? "true" : "false");
        $("mei-opt-pf").setAttribute("aria-pressed", guided ? "false" : "true");
        $("mei-guided").classList.toggle("hidden", !guided);
        $("mei-pf-result").classList.toggle("hidden", guided);
        if (guided) {
          meiStatus("✓ CPF identificado · Abertura de MEI guiada selecionada", false);
          toast("Abertura guiada aberta: segue o passo a passo, e tua loja não fica travada enquanto isso.");
        } else {
          $("mei-cpf-shown-pf").textContent = formatCpf(meiCpfDigits);
          meiStatus("✓ Pessoa física (só CPF) · Loja liberada", true);
          toast("Pronto: você segue como pessoa física, só com o CPF. Loja liberada.");
        }
      }
      function scrollToStoreSetup() {
        showPanelSection("negocios");
        var next = document.querySelector('[data-panel-section="negocios"]');
        if (next) next.scrollIntoView({ behavior: smoothBehavior(), block: "start" });
      }
      $("mei-choice-cnpj").addEventListener("click", function () { selectMeiId("cnpj"); });
      $("mei-choice-cpf").addEventListener("click", function () { selectMeiId("cpf"); });
      $("mei-cnpj-input").addEventListener("input", function (e) { e.target.value = formatCnpj(e.target.value); });
      $("mei-cpf-input").addEventListener("input", function (e) { e.target.value = formatCpf(e.target.value); });
      $("btn-verify-cnpj").addEventListener("click", function () {
        var d = digitsOnly($("mei-cnpj-input").value);
        if (d.length !== 14) {
          toast("Confere o CNPJ: são 14 números. No protótipo, qualquer CNPJ completo vale para testar.");
          $("mei-cnpj-input").focus();
          return;
        }
        $("mei-cnpj-shown").textContent = formatCnpj(d);
        AppState.mei.doc = formatCnpj(d);
        if (AppState.mei.guidedStarted) { AppState.mei.kind = "cnpj-guided"; AppState.mei.guidedCnpj = formatCnpj(d); }
        else { AppState.mei.kind = "cnpj"; }
        renderMeiDoc();
        $("mei-cnpj-result").classList.remove("hidden");
        meiStatus("✓ Identificado pelo CNPJ · Abertura guiada dispensada", true);
        toast("CNPJ identificado ✓: certificado emitido: nada de abertura guiada para você.");
      });
      $("btn-verify-cpf").addEventListener("click", function () {
        var d = digitsOnly($("mei-cpf-input").value);
        if (d.length !== 11) {
          toast("Confere o CPF: são 11 números. No protótipo, qualquer CPF completo vale para testar.");
          $("mei-cpf-input").focus();
          return;
        }
        meiCpfDigits = d;
        AppState.mei.doc = formatCpf(d);
        $("mei-cpf-choices").classList.remove("hidden");
        meiStatus("✓ CPF identificado · Escolha: MEI guiado ou pessoa física", false);
        toast("CPF identificado ✓: agora escolhe: abrir o MEI guiado ou seguir como pessoa física.");
      });
      $("mei-opt-guided").addEventListener("click", function () { chooseCpfPath("guided"); });
      $("mei-opt-pf").addEventListener("click", function () { chooseCpfPath("pf"); });
      $("btn-guided-later").addEventListener("click", function () { chooseCpfPath("pf"); });
      $("btn-cnpj-continue").addEventListener("click", scrollToStoreSetup);
      $("btn-pf-continue").addEventListener("click", scrollToStoreSetup);

      /* ---------- Cadastro do negócio: nome + categoria produzem a loja ----------
         É a regra central do app: a pasta de imagens, o tema, as categorias,
         os campos do produto e o link nascem da categoria informada no
         cadastro — e é essa categoria que filtra o tipo de MEI (produto,
         comida ou serviço) para o fluxo certo. Categorias sem tema próprio
         usam o tema-base mais próximo e ganham pasta de imagens própria. */
      /* Categorias do cadastro: lista ampla, agrupada por ESTILO, e aberta.
         Cada categoria pronta traz um estilo (vitrine, cardápio ou agenda) —
         é o estilo que define as condições da loja: jeito de mostrar, campos
         do produto e se a barra de empreendimentos aparece no topo.
         Quem não acha a sua escreve a própria no campo aberto: o nome escrito
         vale como categoria, e o estilo vem da categoria pronta mais parecida. */
      var CAD_STYLES = {
        vitrine: { name: "Vitrine, vende produto", cond: "Loja em grade, com estoque, tamanhos/numeração e troca em destaque. <strong>Barra de empreendimentos:</strong> só aparece neste estilo, e só quando o mesmo MEI tem 2 lojas no mesmo perfil, com 1 loja só, ela fica oculta." },
        cardapio: { name: "Cardápio, comida e bebida", cond: "Cardápio em lista, com ingredientes, tempo de preparo e delivery em destaque. <strong>Barra de empreendimentos:</strong> fica oculta: negócio de comida é único por perfil e abre direto no cardápio." },
        agenda: { name: "Agenda, serviço com horário", cond: "Serviços com vagas, duração e agendamento pelo WhatsApp. <strong>Barra de empreendimentos:</strong> fica oculta: negócio de serviço é único por perfil e abre direto na agenda." }
      };
      var CAD_CATS = {
        bijuterias: { label: "Bijuterias e artesanato", theme: "bijuterias", style: "vitrine", folder: "imagens/bijuterias-artesanato", base: null, seg: "Produto físico · pronta entrega e encomenda", activities: ["Artesã(o) de bijuterias, CNAE 3212-4/00", "Comércio varejista de bijuterias, CNAE 4789-0/01", "Comércio de artigos de artesanato, CNAE 4789-0/01"] },
        alimentacao: { label: "Alimentação", theme: "hamburgueria", style: "cardapio", folder: "imagens/alimentacao", base: null, seg: "Comida · cardápio, delivery e tempo de preparo", activities: ["Lanchonete, CNAE 5611-2/03", "Fornecimento de alimentos preparados, CNAE 5620-1/04", "Comércio de doces, balas e semelhantes, CNAE 4721-1/04", "Padaria e confeitaria, CNAE 4721-1/02"] },
        beleza: { label: "Beleza e estética", theme: "beleza", style: "agenda", folder: "imagens/beleza-estetica", base: null, seg: "Produto + serviço · agenda e hora marcada", activities: ["Cabeleireiro, manicure e pedicure, CNAE 9602-5/01", "Atividades de estética, CNAE 9602-5/02", "Comércio varejista de cosméticos, CNAE 4772-5/00"] },
        moda: { label: "Moda e roupas", theme: "moda", style: "vitrine", folder: "imagens/moda-roupas", base: null, seg: "Produto físico · tamanhos, cores e troca", activities: ["Comércio varejista de vestuário e acessórios, CNAE 4781-4/00", "Confecção de peças do vestuário, CNAE 1412-6/01"] },
        calcados: { label: "Calçados", theme: "calcados", style: "vitrine", folder: "imagens/calcados", base: null, seg: "Produto físico · numeração e troca de número", activities: ["Comércio varejista de calçados, CNAE 4782-2/01"] },
        servicos: { label: "Serviços e manutenção", theme: "servicos", style: "agenda", folder: "imagens/servicos-manutencao", base: null, seg: "Serviço · orçamento, duração e agendamento", activities: ["Instalações elétricas, CNAE 4321-5/00", "Instalações hidráulicas e de gás, CNAE 4322-3/01", "Obras de acabamento e manutenção, CNAE 4330-4/99", "Reparação de artigos pessoais e domésticos, CNAE 9529-1/99"] },
        pet: { label: "Pet", theme: "servicos", style: "agenda", folder: "imagens/pet", base: "Serviços (agenda de banho e tosa)", seg: "Serviço + produto · agenda e recorrência", activities: ["Higiene e embelezamento de animais (banho e tosa), CNAE 9609-2/08", "Comércio varejista de animais e produtos pet, CNAE 4789-0/04"] },
        mercado: { label: "Mercado e conveniência", theme: "hamburgueria", style: "vitrine", folder: "imagens/mercado-conveniencia", base: "Alimentação (lista rápida e delivery)", seg: "Produto físico · lista rápida e reposição", activities: ["Comércio varejista de mercadorias em geral (minimercado), CNAE 4712-1/00", "Comércio varejista de bebidas, CNAE 4723-7/00"] },
        doces: { label: "Doces, bolos e confeitaria", theme: "hamburgueria", style: "cardapio", folder: "imagens/doces-confeitaria", base: "Alimentação (cardápio e encomendas)", seg: "Comida · cardápio, encomenda com prazo e delivery", activities: ["Padaria e confeitaria, CNAE 4721-1/02", "Comércio de doces, balas e semelhantes, CNAE 4721-1/04", "Fornecimento de alimentos preparados (bolos e doces sob encomenda)"] },
        bebidas: { label: "Bebidas, adega e distribuidora", theme: "hamburgueria", style: "cardapio", folder: "imagens/bebidas-adega", base: "Alimentação (lista rápida e delivery)", seg: "Comida e bebida · lista rápida, delivery e gelada na hora", activities: ["Comércio varejista de bebidas, CNAE 4723-7/00", "Comércio varejista de mercadorias em geral (minimercado), CNAE 4712-1/00"] },
        papelaria: { label: "Papelaria, presentes e lembrancinhas", theme: "bijuterias", style: "vitrine", folder: "imagens/papelaria-presentes", base: "Vitrine em grade (comércio de produtos)", seg: "Produto físico · pronta entrega e encomenda personalizada", activities: ["Comércio varejista de artigos de papelaria", "Comércio varejista de presentes, lembrancinhas e artigos personalizados", "Confirmar o CNAE exato no Portal do Empreendedor"] },
        casa: { label: "Casa, decoração e utilidades", theme: "moda", style: "vitrine", folder: "imagens/casa-decoracao", base: "Vitrine em grade (produtos para casa)", seg: "Produto físico · medidas, cores e troca", activities: ["Comércio varejista de artigos de uso doméstico e decoração", "Comércio varejista de móveis", "Confirmar o CNAE exato no Portal do Empreendedor"] },
        eletronicos: { label: "Eletrônicos e acessórios de celular", theme: "bijuterias", style: "vitrine", folder: "imagens/eletronicos-acessorios", base: "Vitrine em grade (comércio de produtos)", seg: "Produto físico · modelo, compatibilidade e garantia", activities: ["Comércio varejista de equipamentos e acessórios de telefonia e informática", "Manutenção e reparação de celulares e eletrônicos", "Confirmar o CNAE exato no Portal do Empreendedor"] },
        infantil: { label: "Infantil e bebê", theme: "moda", style: "vitrine", folder: "imagens/infantil-bebe", base: "Moda (tamanhos por idade e troca)", seg: "Produto físico · tamanho por idade, cores e troca", activities: ["Comércio varejista de vestuário infantil e acessórios", "Comércio varejista de brinquedos e artigos para bebê", "Confirmar o CNAE exato no Portal do Empreendedor"] },
        esporte: { label: "Esporte, fitness e suplementos", theme: "calcados", style: "vitrine", folder: "imagens/esporte-fitness", base: "Calçados (numeração e troca)", seg: "Produto físico · numeração, tamanhos e troca", activities: ["Comércio varejista de artigos esportivos", "Comércio varejista de suplementos e produtos naturais", "Confirmar o CNAE exato no Portal do Empreendedor"] },
        naturais: { label: "Produtos naturais e da roça", theme: "hamburgueria", style: "vitrine", folder: "imagens/produtos-naturais", base: "Mercado (lista rápida e reposição)", seg: "Produto físico · lista rápida, peso/volume e reposição", activities: ["Comércio varejista de produtos alimentícios naturais (mel, café, hortifruti)", "Comércio varejista de mercadorias em geral (minimercado), CNAE 4712-1/00", "Confirmar o CNAE exato no Portal do Empreendedor"] },
        saude: { label: "Saúde e bem-estar", theme: "beleza", style: "agenda", folder: "imagens/saude-bem-estar", base: "Beleza (agenda e hora marcada)", seg: "Serviço · agenda, sessões e pacotes", activities: ["Atividades de bem-estar e terapias (massagem, pilates, terapias integrativas)", "Atividades de estética e cuidados pessoais", "Confirmar o CNAE exato no Portal do Empreendedor"] },
        aulas: { label: "Aulas, cursos e reforço", theme: "servicos", style: "agenda", folder: "imagens/aulas-cursos", base: "Serviços (agenda e agendamento)", seg: "Serviço · agenda de aulas, turmas e mensalidade", activities: ["Ensino e treinamento (aulas particulares, reforço, idiomas, música)", "Cursos livres e capacitação", "Confirmar o CNAE exato no Portal do Empreendedor"] },
        eventos: { label: "Eventos, fotografia e festas", theme: "servicos", style: "agenda", folder: "imagens/eventos-fotografia", base: "Serviços (orçamento e agendamento)", seg: "Serviço · orçamento por evento e data reservada na agenda", activities: ["Fotografia e filmagem de eventos", "Organização e produção de festas e eventos", "Confirmar o CNAE exato no Portal do Empreendedor"] },
        automotivo: { label: "Automotivo", theme: "servicos", style: "agenda", folder: "imagens/automotivo", base: "Serviços (orçamento e agendamento)", seg: "Serviço · orçamento, ordem de serviço e agendamento", activities: ["Manutenção e reparação mecânica de veículos", "Lavagem e estética automotiva", "Confirmar o CNAE exato no Portal do Empreendedor"] },
        outro: { label: "Outro, categoria escrita por você", theme: "bijuterias", style: "vitrine", folder: "imagens/outro-comercio", base: "Vitrine em grade (comércio geral)", seg: "Comércio geral · vitrine em grade", activities: ["Comércio varejista de artigos novos em geral, CNAE 4789-0/99", "Comércio varejista especializado, CNAE 4759-8/99"] }
      };
      function cadUpdateStyleNote() {
        var note = $("cad-style-note");
        if (!note) return;
        var key = $("cad-category").value;
        var c = CAD_CATS[key] || CAD_CATS.outro;
        var st = CAD_STYLES[c.style] || CAD_STYLES.vitrine;
        var custom = $("cad-category-custom") ? $("cad-category-custom").value.trim() : "";
        note.innerHTML = "<strong>Estilo desta categoria: " + esc(st.name) + ".</strong> " + st.cond +
          (custom ? "<br><strong>Categoria aberta:</strong> você escreveu “" + esc(custom) + "”, é esse nome que vale como categoria da loja, funcionando no estilo da categoria pronta selecionada (" + esc(c.label) + ")." : "");
      }
      function cadFillActivities() {
        var c = CAD_CATS[$("cad-category").value] || CAD_CATS.outro;
        var sel = $("cad-activity");
        sel.innerHTML = "";
        c.activities.forEach(function (a) { var o = document.createElement("option"); o.textContent = a; sel.appendChild(o); });
        cadUpdateStyleNote();
      }
      $("cad-category").addEventListener("change", cadFillActivities);
      cadFillActivities();
      var cadCustomEl = $("cad-category-custom");
      if (cadCustomEl) cadCustomEl.addEventListener("input", cadUpdateStyleNote);
      /* Busca rápida na lista de categorias: filtra as opções pelo texto */
      var cadSearchEl = $("cad-cat-search");
      if (cadSearchEl) cadSearchEl.addEventListener("input", function () {
        var q = cadSearchEl.value.trim().toLowerCase();
        var sel = $("cad-category");
        sel.querySelectorAll("option").forEach(function (o) { o.hidden = !!q && o.textContent.toLowerCase().indexOf(q) === -1; });
        sel.querySelectorAll("optgroup").forEach(function (g) {
          var any = false;
          g.querySelectorAll("option").forEach(function (o) { if (!o.hidden) any = true; });
          g.hidden = !any;
        });
      });
      /* Atalhos das categorias mais procuradas */
      document.querySelectorAll("[data-cat-quick]").forEach(function (b) {
        b.addEventListener("click", function () {
          var sel = $("cad-category");
          sel.value = b.getAttribute("data-cat-quick");
          if (cadSearchEl) { cadSearchEl.value = ""; cadSearchEl.dispatchEvent(new Event("input")); }
          cadFillActivities();
          toast("Categoria selecionada: " + (CAD_CATS[sel.value] ? CAD_CATS[sel.value].label : sel.value) + ", confere o estilo dela na nota abaixo da lista.");
        });
      });
      $("cad-channels").querySelectorAll("[data-channel]").forEach(function (b) {
        b.addEventListener("click", function () {
          b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true");
        });
      });
      $("cad-cep").addEventListener("input", function (e) {
        var d = digitsOnly(e.target.value).slice(0, 8);
        e.target.value = d.length > 5 ? d.slice(0, 5) + "-" + d.slice(5) : d;
      });
      function createStoreFromCadastro() {
        var name = $("cad-name").value.trim();
        if (!name) { toast("Coloca o nome da empresa: é dele que saem o cabeçalho e o link da loja."); $("cad-name").focus(); return; }
        var key = $("cad-category").value;
        var c = CAD_CATS[key] || CAD_CATS.outro;
        var customCat = $("cad-category-custom") ? $("cad-category-custom").value.trim() : "";
        var displayCat = customCat || c.label;
        registeredCatLabel = displayCat;
        var displayFolder = customCat ? "imagens/" + slugify(customCat) : c.folder;
        var t = THEMES[c.theme];
        applyTheme(c.theme, true);
        /* A categoria (pronta ou aberta) também manda no segmento do cabeçalho:
           o applyTheme acima repõe o segmento do tema-base, então o rótulo do
           cadastro é reaplicado aqui — sem isso, a categoria escrita pela
           lojista aparecia no Perfil e no resumo, mas nunca na vitrine
           (auditoria 09/12). */
        var segEl = $("store-segment-display");
        if (segEl) segEl.textContent = displayCat;
        /* O nome digitado manda no tema-base: cabeçalho, painel, slug e link */
        storeName = name;
        slugManual = true;
        $("store-name-display").textContent = name;
        /* Loja nova, criada no cadastro: o avatar volta a ser a letra dela
           (a foto é das lojas-tema); a capa mantém a foto do tema-base. */
        var newAvImg = $("store-avatar-img"), newAvLetter = $("store-avatar-letter");
        if (newAvImg && newAvLetter) { newAvImg.hidden = true; newAvLetter.hidden = false; newAvLetter.textContent = name.charAt(0).toUpperCase(); }
        $("about-title").textContent = "Sobre a " + name;
        $("sf-name").value = name;
        var sfCat = $("sf-cat"); if (sfCat) sfCat.value = key;
        var panelH = document.querySelector(".panel-head h2");
        if (panelH) panelH.textContent = "Painel da lojista: " + name;
        var city = $("cad-city").value.trim();
        if (city) { $("store-city-display").textContent = city; $("sf-city").value = city; }
        var insta = $("cad-insta").value.trim();
        if (insta) { $("store-insta-display").textContent = insta; $("sf-insta").value = insta; }
        $("slug-input").value = slugify(name);
        updateCatalogLink();
        suggestPayLink("https://link.mercadopago.com.br/" + slugify(name));
        refreshPayPreview();
        var channels = [];
        $("cad-channels").querySelectorAll('[data-channel][aria-pressed="true"]').forEach(function (b) { channels.push(b.getAttribute("data-channel")); });
        var nImgs = t.products ? t.products.length : PRODUCTS.length;
        var html = '<b class="cr-title"><svg class="ic" aria-hidden="true"><use href="#i-check-circle"/></svg> Loja criada a partir do cadastro: ' + esc(name) + "</b>" +
          "<p style='margin:6px 0 0;font-size:.93rem'>Nada foi escolhido “na mão” depois: cada peça abaixo foi <strong>produzida pela categoria informada</strong>. Confere na <strong>Visão da cliente</strong>: a loja já trocou.</p><ul>" +
          "<li><strong>Categoria:</strong> " + esc(displayCat) + (customCat ? " (categoria aberta, escrita por você, estilo-base: " + esc(c.label) + " · " + esc((CAD_STYLES[c.style] || {}).name || "") + ")" : "") + " · <strong>Atividade:</strong> " + esc($("cad-activity").value) + "</li>" +
          "<li><strong>Pasta de imagens:</strong> " + esc(displayFolder) + "/, " + nImgs + " imagens da categoria, uma para cada " + esc(t.itemWord) + " (nada de imagem repetida nem de outra categoria)</li>" +
          "<li><strong>Tema aplicado:</strong> " + esc(t.label) + (c.base ? " (tema-base: " + esc(c.base) + ")" : "") + " · cores " + esc(t.palette.name.toLowerCase()) + " · vitrine em " + esc(t.layout) + "</li>" +
          "<li><strong>Categorias geradas:</strong> " + esc(t.categories.slice(1).join(" · ")) + "</li>" +
          "<li><strong>Campos do produto:</strong> " + esc(t.extraLabel) + " · " + esc(t.stockLabel) + "</li>" +
          "<li><strong>Link da loja:</strong> " + esc(CATALOG_LINK.replace("https://", "")) + ", pronto para a bio do Instagram e o WhatsApp</li>" +
          "<li><strong>Filtro do MEI neste app:</strong> " + esc(c.seg) + " · vende " + esc($("cad-sells").value === "ambos" ? "produtos e serviços" : $("cad-sells").value) + (channels.length ? " · já vende por: " + esc(channels.join(", ")) : "") + "</li></ul>" +
          '<div class="cad-next"><strong>Próximos passos (o onboarding continua sozinho):</strong><ol>' +
          "<li>Conferir o primeiro " + esc(t.itemWord) + " na vitrine e ajustar preço e foto em Produtos</li>" +
          "<li>Colar teu link de pagamento em Pagamento, a cobrança automática usa ele</li>" +
          "<li>Copiar o link da loja em Compartilhar e colocar na bio do Instagram</li></ol></div>";
        var res = $("cad-result");
        res.innerHTML = html;
        res.classList.remove("hidden");
        meiStatus("✓ Loja criada pelo cadastro · " + displayCat, true);
        toast("Loja criada: " + name + " entrou na categoria " + displayCat + ", pasta de imagens, categorias e link gerados do cadastro.");
        res.scrollIntoView({ behavior: smoothBehavior(), block: "nearest" });
      }
      $("btn-create-store").addEventListener("click", createStoreFromCadastro);
      var sfCatEl = $("sf-cat");
      if (sfCatEl) sfCatEl.addEventListener("change", function () {
        var c = CAD_CATS[sfCatEl.value] || CAD_CATS.outro;
        var cadSel = $("cad-category"); if (cadSel) { cadSel.value = sfCatEl.value; cadFillActivities(); }
        var customNow = $("cad-category-custom") ? $("cad-category-custom").value.trim() : "";
        registeredCatLabel = customNow || c.label;
        applyTheme(c.theme);
        var segEl2 = $("store-segment-display");
        if (segEl2) segEl2.textContent = registeredCatLabel;
      });

      /* ---------- Caixa simples com Pix: lançar movimentação ---------- */
      function setTxType(type) {
        txType = type;
        $("tx-type-in").setAttribute("aria-pressed", type === "in" ? "true" : "false");
        $("tx-type-out").setAttribute("aria-pressed", type === "out" ? "true" : "false");
        $("btn-add-tx").textContent = type === "in" ? "Lançar entrada no caixa" : "Lançar saída no caixa";
      }
      $("tx-type-in").addEventListener("click", function () { setTxType("in"); });
      $("tx-type-out").addEventListener("click", function () { setTxType("out"); });
      $("btn-add-tx").addEventListener("click", function () {
        var desc = $("tx-desc").value.trim();
        var value = parseFloat(String($("tx-value").value).replace(",", "."));
        if (!value || value <= 0) { toast("Coloca o valor da movimentação para lançar no caixa."); $("tx-value").focus(); return; }
        if (!desc) desc = txType === "in" ? "Entrada avulsa" : "Saída avulsa";
        caixaTx.unshift({ type: txType, desc: desc, value: value, method: $("tx-method").value, when: $("tx-when").value });
        renderCaixa();
        $("tx-desc").value = ""; $("tx-value").value = "";
        var tot = caixaTotals();
        toast((txType === "in" ? "Entrada de " : "Saída de ") + fmt(value) + " lançada. Saldo do mês agora: " + fmt(tot.saldo) + " · pode gastar hoje: " + $("gasto-hoje-value").textContent + ".");
      });

      /* ---------- Painel da lojista: um botão para cada seção ----------
         Toca no botão e só aquela parte aparece — o resto some, sem rolar
         a página inteira e sem poluição visual no celular. */
      function showPanelSection(id) {
        document.querySelectorAll("[data-panel-section]").forEach(function (el) {
          el.classList.toggle("open", el.getAttribute("data-panel-section") === id);
        });
        if (id === "planos" && !reducedMotion()) {
          var recoTag = document.querySelector(".pl-card.reco .reco-tag");
          if (recoTag) { recoTag.classList.remove("reco-pop"); void recoTag.offsetWidth; recoTag.classList.add("reco-pop"); }
        }
        document.querySelectorAll("[data-panel-nav]").forEach(function (b) {
          b.setAttribute("aria-pressed", b.getAttribute("data-panel-nav") === id ? "true" : "false");
        });
      }
      document.querySelectorAll("[data-panel-nav]").forEach(function (b) {
        b.addEventListener("click", function () { showPanelSection(b.getAttribute("data-panel-nav")); });
      });

      /* ---------- Barra lateral da lojista ----------
         No desktop ela fica fixa ao lado do conteúdo; no celular vira
         gaveta: o botão "Menu da lojista" abre, e escolher uma seção,
         tocar fora ou apertar Esc fecha. Os atalhos do topo da lateral
         (Meu perfil / Meu plano) levam direto para a seção certa. */
      function closeSide() {
        document.body.classList.remove("side-open");
        var ob = $("btn-side-open");
        if (ob) ob.setAttribute("aria-expanded", "false");
      }
      function openSide() {
        document.body.classList.add("side-open");
        var ob = $("btn-side-open");
        if (ob) ob.setAttribute("aria-expanded", "true");
      }
      var sideOpenBtn = $("btn-side-open");
      if (sideOpenBtn) sideOpenBtn.addEventListener("click", function () {
        if (document.body.classList.contains("side-open")) closeSide(); else openSide();
      });
      var sideCloseBtn = $("btn-side-close");
      if (sideCloseBtn) sideCloseBtn.addEventListener("click", closeSide);
      var sideBackdrop = $("side-backdrop");
      if (sideBackdrop) sideBackdrop.addEventListener("click", closeSide);
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSide(); });
      document.querySelectorAll("[data-panel-nav]").forEach(function (b) {
        b.addEventListener("click", function () {
          var lbl = $("stb-current");
          if (lbl) lbl.textContent = b.textContent.trim();
          closeSide();
        });
      });
      document.querySelectorAll("[data-side-go]").forEach(function (b) {
        b.addEventListener("click", function () {
          showPanelSection(b.getAttribute("data-side-go"));
          var nav = document.querySelector('[data-panel-nav="' + b.getAttribute("data-side-go") + '"]');
          var lbl = $("stb-current");
          if (lbl && nav) lbl.textContent = nav.textContent.trim();
          closeSide();
          window.scrollTo({ top: 0, behavior: smoothBehavior() });
        });
      });
      var sideViewStore = $("btn-side-view-store");
      if (sideViewStore) sideViewStore.addEventListener("click", function () { closeSide(); switchView("client"); });

      /* ---------- Caixa: observar o MEI/CNPJ (botão abre, tudo organizado) ---------- */
      $("btn-doc-toggle").addEventListener("click", function () {
        var panel = $("doc-panel");
        var nowHidden = panel.classList.toggle("hidden");
        $("btn-doc-toggle").setAttribute("aria-expanded", nowHidden ? "false" : "true");
        if (!nowHidden) {
          var dn = $("doc-store-name");
          if (dn) dn.textContent = storeName;
          renderMeiDoc();
        }
      });
      $("btn-copy-doc").addEventListener("click", function () {
        var meiResumo = meiInfo();
        var text = "📋 Resumo do meu MEI: " + storeName + "\n\n🏢 Cadastro: " + meiResumo.label + "\n🧾 DAS do mês: R$ 82,05 (comércio, 2026), vence dia 20 · já reservado no caixa" + (meiResumo.isMei ? "" : " (passa a valer quando o MEI estiver ativo)") + "\n📊 Limite anual do MEI: R$ 54.320 de R$ 81.000 (67%), dentro do limite\n📅 Para enviar: DAS todo mês até o dia 20 · DASN-SIMEI (declaração anual) até 31 de maio · Nota fiscal quando vender para outra empresa (PJ)";
        copyText(text, "Resumo do MEI copiado: organizado e pronto para enviar.");
      });

      /* ---------- Assistente de IA do MEI ----------
         Responde às perguntas da lojista com os dados REAIS do painel:
         pedidos, caixa, estoque e cadastro do MEI. No protótipo, a resposta
         é montada por regras a partir desses dados — nenhum número é
         inventado: mudou no caixa ou no estoque, a resposta muda junto.
         No app real, um modelo de IA entende a pergunta livre sobre esta
         mesma base de dados. */
      var MEI_LIMIT = 81000;
      var MEI_YEAR_USED = 54320;
      var MEI_MATERIAIS = [
        { name: "Corrente extensora dourada", detail: "entra em quase todo conjunto", level: "acabando" },
        { name: "Fechos dourados (lagosta)", detail: "o fecho padrão das peças", level: "acabando" },
        { name: "Miçangas douradas 4 mm", detail: "consumo alto, umas 50 g por mês", level: "repor este mês" },
        { name: "Miçangas douradas 3 mm", detail: "acabamento das pulseiras", level: "ok por enquanto" }
      ];
      function dasJaReservado() {
        return caixaTx.some(function (t) { return t.type === "out" && t.desc.toLowerCase().indexOf("das") !== -1; });
      }
      function podeGastarHojeCalc() {
        var tot = caixaTotals();
        var dias = diasRestantesMes();
        var disp = dasJaReservado() ? Math.max(0, tot.saldo) : Math.max(0, tot.saldo - dasReservaAtual());
        return { valor: dias > 0 ? disp / dias : 0, saldo: tot.saldo, dias: dias };
      }
      function bestSeller() {
        var count = {}, best = null, bestQty = 0;
        orders.forEach(function (o) { o.items.forEach(function (it) { count[it.name] = (count[it.name] || 0) + it.qty; }); });
        for (var k in count) { if (count[k] > bestQty) { bestQty = count[k]; best = k; } }
        return best ? { name: best, qty: bestQty } : null;
      }
      function assistantAnswer(raw) {
        var q = String(raw || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        function has() { for (var i = 0; i < arguments.length; i++) { if (q.indexOf(arguments[i]) !== -1) return true; } return false; }

        if (/^(oi|ola|e ai|bom dia|boa tarde|boa noite)\b/.test(q.trim())) {
          return "<p>Oi! Pergunta o que quiser do teu MEI: <strong>DAS</strong>, <strong>limite de R$ 81 mil</strong>, <strong>estoque</strong>, <strong>caixa</strong>, <strong>pedidos</strong> e <strong>clientes</strong>. Eu respondo com os números da " + esc(storeName) + ", ao vivo.</p>";
        }
        if (has("das")) {
          var lancado = dasJaReservado();
          return "<p>Você vai pagar <strong>" + fmt(DAS_RESERVA) + "</strong> de DAS neste mês, é a guia mensal do MEI, com vencimento no <strong>dia 20</strong>.</p>" +
            (lancado
              ? "<p>Boa notícia: esse valor <strong>já está reservado</strong> nas saídas do seu caixa, então ele fica fora da conta do “quanto posso gastar hoje”. É só gerar a guia no Portal do Empreendedor e pagar até o dia 20.</p>"
              : "<p>Ele ainda <strong>não aparece reservado</strong> no seu caixa. Quer que eu reserve agora? Aí o “quanto posso gastar hoje” já desconta ele sozinho.</p>") +
            '<div class="ai-actions">' +
              (lancado ? "" : '<button type="button" data-ai-action="reservar-das">Reservar o DAS no caixa</button>') +
              '<button type="button" data-ai-action="abrir-mei-doc">Ver meu MEI/CNPJ</button>' +
            "</div>";
        }
        if (has("limite", "81 mil", "81000", "81.000", "teto")) {
          var falta = MEI_LIMIT - MEI_YEAR_USED;
          var pct = Math.round(MEI_YEAR_USED / MEI_LIMIT * 100);
          var meses = 12 - new Date().getMonth();
          var media = meses > 0 ? falta / meses : falta;
          return "<p>Faltam <strong>" + fmt(falta) + "</strong> para o limite anual do MEI.</p>" +
            "<p>Você já faturou <strong>" + fmt(MEI_YEAR_USED) + "</strong> de " + fmt(MEI_LIMIT) + " no ano (" + pct + "% do teto). Para fechar o ano sem estourar, dá para vender em média <strong>" + fmt(media) + " por mês</strong> " + (meses === 1 ? "neste mês que falta" : "nos " + meses + " meses que faltam") + ", folga boa, sem pressa. Se passar do limite, o app te avisa antes: desenquadramento tem multa e muda tua categoria.</p>" +
            '<div class="ai-actions"><button type="button" data-ai-action="abrir-mei-doc">Ver meu MEI/CNPJ no caixa</button></div>';
        }
        if (has("estoque", "repor", "acabando", "produzir", "reposicao")) {
          var low = PRODUCTS.filter(function (p) { return p.active && p.stock <= 2; });
          var bs = bestSeller();
          var html = "";
          if (low.length) {
            html += "<p>Para repor <strong>agora</strong> na " + esc(storeName) + ":</p><ul>" + low.map(function (p) {
              return "<li><strong>" + esc(p.name) + "</strong>, " + (p.stock <= 0 ? "esgotado, vitrine pedindo pausa" : "só " + p.stock + (p.stock === 1 ? " unidade" : " unidades") + " em estoque") + "</li>";
            }).join("") + "</ul>";
          } else {
            html += "<p>O estoque da " + esc(storeName) + " está tranquilo: nenhum produto ativo com 2 unidades ou menos.</p>";
          }
          if (bs) html += "<p>E fica de olho no que mais sai: <strong>" + esc(bs.name) + "</strong>, " + bs.qty + " vendidos nos pedidos do painel. É ele que vale priorizar na reposição.</p>";
          if (currentThemeId === "bijuterias") {
            var mats = MEI_MATERIAIS.filter(function (m) { return m.level !== "ok por enquanto"; });
            html += "<p><strong>Materiais para ficar de olho</strong> (teu controle de insumos):</p><ul>" + mats.map(function (m) {
              return "<li><strong>" + esc(m.name) + "</strong>, " + esc(m.level) + " · " + esc(m.detail) + "</li>";
            }).join("") + "</ul>";
          }
          html += '<div class="ai-actions"><button type="button" data-ai-action="abrir-produtos">Ver e cadastrar produtos</button></div>';
          return html;
        }
        if (has("gastar", "gasto de hoje", "posso gastar", "pode gastar")) {
          var g = podeGastarHojeCalc();
          if (g.saldo <= 0) {
            return "<p>Hoje o ideal é <strong>não gastar nada</strong> do caixa: o saldo do mês está em " + fmt(g.saldo) + ". Segura até entrar venda nova: eu te aviso quando o caixa respirar.</p>" +
              '<div class="ai-actions"><button type="button" data-ai-action="abrir-caixa">Abrir o Caixa · Pix</button></div>';
          }
          return "<p>Hoje você pode gastar <strong>" + fmt(g.valor) + "</strong> sem comprometer o mês.</p>" +
            "<p>A conta: saldo do mês de <strong>" + fmt(g.saldo) + "</strong>" + (dasJaReservado() ? " (DAS já reservado nas saídas)" : ", menos " + fmt(DAS_RESERVA) + " reservados para o DAS") + ", dividido pelos <strong>" + g.dias + " dias</strong> que faltam até fechar o mês. Gastando até aqui por dia, você fecha no azul.</p>" +
            '<div class="ai-actions"><button type="button" data-ai-action="abrir-caixa">Abrir o Caixa · Pix</button></div>';
        }
        if (has("encomenda", "agenda")) {
          var openAg = encomendas.filter(function (e) { return e.status !== "entregue"; }).slice().sort(function (a, b) { return a.due < b.due ? -1 : 1; });
          if (!openAg.length) return "<p>Nenhuma encomenda em aberto na agenda, está tudo entregue. <svg class='ic' aria-hidden='true'><use href='#i-party'/></svg> Quando entrar encomenda nova, registra na Agenda que eu vigio os prazos por você.</p>" + '<div class="ai-actions"><button type="button" data-ai-action="abrir-agenda">Abrir a Agenda de encomendas</button></div>';
          var nextAg = openAg[0];
          var lateAg = openAg.filter(function (e) { return agDaysLeft(e) < 0; });
          return "<p>Na tua <strong>agenda de encomendas</strong> tem <strong>" + openAg.length + (openAg.length === 1 ? " encomenda em aberto" : " encomendas em aberto") + "</strong>:</p><ul>" + openAg.map(function (e) {
            return "<li><strong>" + esc(e.customer) + "</strong>, " + esc(e.item) + " · entrega <strong>" + agFmtDate(e.due) + "</strong> (" + agDueLabel(e) + ") · " + AGENDA_STATUS[e.status] + "</li>";
          }).join("") + "</ul>" +
            (lateAg.length ? "<p><svg class='ic' aria-hidden='true'><use href='#i-alert'/></svg> <strong>" + lateAg.length + (lateAg.length === 1 ? " está atrasada" : " estão atrasadas") + "</strong>, vale avisar a cliente hoje, antes que ela pergunte.</p>" : "<p>A próxima é a de <strong>" + esc(nextAg.customer) + "</strong> (" + agDueLabel(nextAg) + "). Os lembretes para as clientes já estão montados na Agenda, é só enviar.</p>") +
            '<div class="ai-actions"><button type="button" data-ai-action="abrir-agenda">Abrir a Agenda de encomendas</button></div>';
        }
        if (has("vence", "vencimento", "obrigac", "prazo", "enviar", "dasn", "declaracao anual")) {
          return "<p>O que está no calendário do teu MEI:</p><ul>" +
            "<li><strong>DAS de " + fmt(DAS_RESERVA) + "</strong>, vence <strong>dia 20</strong> deste mês" + (dasJaReservado() ? " (já reservado no caixa ✓)" : "") + "</li>" +
            "<li><strong>DASN-SIMEI</strong>: a declaração anual do MEI, até <strong>31 de maio</strong></li>" +
            "<li><strong>Nota fiscal</strong>: só quando vender para outra empresa (PJ)</li></ul>" +
            "<p>Tudo isso também fica organizado no botão “Meu MEI/CNPJ”, dentro do Caixa.</p>" +
            '<div class="ai-actions"><button type="button" data-ai-action="abrir-mei-doc">Ver meu MEI/CNPJ</button></div>';
        }
        if (has("pedido")) {
          var open = orders.filter(function (o) { return o.status !== "entregue"; });
          if (!open.length) return "<p>Nenhum pedido em aberto agora: está tudo entregue. <svg class='ic' aria-hidden='true'><use href='#i-party'/></svg></p>";
          return "<p>Você tem <strong>" + open.length + (open.length === 1 ? " pedido em aberto" : " pedidos em aberto") + "</strong>:</p><ul>" + open.map(function (o) {
            return "<li><strong>#" + o.id + " · " + esc(o.customer) + "</strong>, " + STATUS_LABEL[o.status] + " · " + fmt(orderTotal(o)) + (o.paid ? " · pago ✓" : " · a cobrar") + "</li>";
          }).join("") + "</ul>" +
            '<div class="ai-actions"><button type="button" data-ai-action="ver-pedidos">Ver pedidos no painel</button></div>';
        }
        if (has("cliente", "quem mais compra", "melhor cliente")) {
          var cs = customersAgg();
          if (!cs.length) return "<p>Ainda não há clientes no CRM: o primeiro pedido que chegar já cria a ficha sozinho.</p>";
          var top = cs[0];
          return "<p>Tua melhor cliente é <strong>" + esc(top.name) + "</strong>: " + top.orders.length + (top.orders.length === 1 ? " pedido" : " pedidos") + " e <strong>" + fmt(top.total) + "</strong> gastos na loja. No total, você tem <strong>" + cs.length + (cs.length === 1 ? " cliente" : " clientes") + "</strong> no CRM.</p>" +
            '<div class="ai-actions"><button type="button" data-ai-action="abrir-crm">Abrir o CRM</button></div>';
        }
        if (has("como esta minha empresa", "como esta a empresa", "como esta meu negocio", "diagnostico", "saude da empresa", "saude do negocio", "visao geral", "resumo da empresa")) {
          var totG = caixaTotals(); var openG = orders.filter(function (o) { return o.status !== "entregue"; });
          var lowG = PRODUCTS.filter(function (p) { return p.active && p.stock <= 2; });
          var faltaG = MEI_LIMIT - MEI_YEAR_USED;
          return "<p>Aqui vai o retrato honesto da <strong>" + esc(storeName) + "</strong> agora:</p><ul>" +
            "<li><strong>Caixa:</strong> saldo do mês de <strong>" + fmt(totG.saldo) + "</strong>, hoje dá para gastar <strong>" + fmt(podeGastarHojeCalc().valor) + "</strong> sem apertar.</li>" +
            "<li><strong>Vendas:</strong> <strong>" + fmt(monthSales) + "</strong> no catálogo este mês, com <strong>" + openG.length + " pedido(s) em aberto</strong>.</li>" +
            "<li><strong>Estoque:</strong> " + (lowG.length ? "<strong>" + lowG.length + " produto(s) no limite</strong> pedindo reposição." : "tranquilo, nada no limite.") + "</li>" +
            "<li><strong>MEI:</strong> DAS de <strong>" + fmt(DAS_RESERVA) + "</strong> dia 20 " + (dasJaReservado() ? "(já reservado ✓)" : "(ainda não reservado)") + " · faltam <strong>" + fmt(faltaG) + "</strong> para o teto de R$ 81 mil.</li></ul>" +
            "<p><strong>Veredito:</strong> a empresa está operando: o que separa ela de crescer organizada é fechar os pontos do plano aqui do lado, um por vez. Quer que eu monte teu foco da semana?</p>" +
            '<div class="ai-actions"><button type="button" data-ai-action="ctrl-focus">Montar meu foco da semana</button><button type="button" data-ai-action="abrir-caixa">Ver o caixa</button></div>';
        }
        if (has("focar", "foco", "prioridade", "esta semana", "o que fazer agora", "por onde comeco", "proximo passo")) {
          var lowF = PRODUCTS.filter(function (p) { return p.active && p.stock <= 2; });
          var unpaidF = orders.filter(function (o) { return !o.paid && o.status !== "entregue"; });
          var itemsF = [];
          if (lowF.length) itemsF.push("<li><strong>Repor estoque:</strong> " + lowF.map(function (p) { return esc(p.name) + " (" + p.stock + " un.)"; }).join(", ") + ", é o que pode te fazer perder venda esta semana.</li>");
          if (unpaidF.length) itemsF.push("<li><strong>Cobrar " + unpaidF.length + " pedido(s) em aberto:</strong> " + unpaidF.map(function (o) { return "#" + o.id + " · " + esc(o.customer) + " · " + fmt(orderTotal(o)); }).join("; ") + ". Dinheiro parado em pedido é caixa que não gira.</li>");
          if (!dasJaReservado()) itemsF.push("<li><strong>Reservar o DAS de " + fmt(DAS_RESERVA) + "</strong> (vence dia 20) para ele sair da conta do seu gasto diário.</li>");
          itemsF.push("<li><strong>Divulgar 1 vez com intenção:</strong> posta o produto mais vendido (" + esc((bestSeller() || { name: "seu carro-chefe" }).name) + ") nos stories com o link do catálogo, é a ação de venda mais barata que existe.</li>");
          return "<p>Teu <strong>foco desta semana</strong>, na ordem, nada de lista infinita:</p><ol>" + itemsF.join("") + "</ol>" +
            "<p>Fecha esses e a próxima semana começa mais leve. Eu acompanho cada um: quando você resolver, o diagnóstico aqui em cima atualiza sozinho.</p>" +
            '<div class="ai-actions"><button type="button" data-ai-action="abrir-produtos">Cuidar do estoque</button><button type="button" data-ai-action="abrir-crm">Cobrar no CRM</button></div>';
        }
        if (has("passo a passo", "plano", "guiar", "roteiro", "caminho", "organizar minha empresa", "estruturar")) {
          return "<p>Este é o <strong>passo a passo para guiar tua empresa</strong>, o mesmo plano que está no topo desta seção, na ordem certa:</p><ol>" +
            "<li><strong>Loja no ar</strong>: nome, bio, horários e link personalizado. <em>(feito ✓)</em></li>" +
            "<li><strong>Catálogo vendendo</strong>: produtos ativos com foto, preço e estoque real.</li>" +
            "<li><strong>Pagamento sem fricção</strong>: link de pagamento + Pix configurados e cobrança automática ligada.</li>" +
            "<li><strong>Caixa sob controle</strong>: toda entrada e saída lançada; você sabe quanto pode gastar hoje.</li>" +
            "<li><strong>Estoque sem susto</strong>: reposição antes de acabar, guiada pelos avisos da IA.</li>" +
            "<li><strong>Clientes que voltam</strong>: CRM em dia, cobrança educada e novidade para quem já comprou.</li></ol>" +
            "<p>Você não precisa fazer tudo hoje: <strong>um passo por semana</strong> e em um mês a empresa está guiada. Quer começar pelo passo que está aberto agora?</p>" +
            '<div class="ai-actions"><button type="button" data-ai-action="ctrl-focus">Ver meu foco da semana</button></div>';
        }
        if (has("melhorar", "vender mais", "crescer", "crescimento", "vendas fracas", "divulgar", "marketing", "mais clientes")) {
          var bsM = bestSeller();
          return "<p>Para <strong>vender mais sem bagunçar o caixa</strong>, com o que teus dados já mostram:</p><ul>" +
            "<li><strong>Dobra a aposta no que já vende:</strong> " + (bsM ? "<strong>" + esc(bsM.name) + "</strong> é teu produto mais vendido (" + bsM.qty + " nos pedidos)" : "teu produto mais vendido") + ", ele merece story, destaque na vitrine e estoque garantido.</li>" +
            "<li><strong>Não perde a venda por falta de estoque:</strong> produto com 2 unidades ou menos entra em reposição <em>antes</em> de esgotar.</li>" +
            "<li><strong>Recupera quem já comprou:</strong> tua melhor cliente já gastou " + fmt((customersAgg()[0] || { total: 0 }).total) + ", uma mensagem de novidade para clientes antigas custa zero e converte mais que anúncio.</li>" +
            "<li><strong>Facilita o pagamento:</strong> quem paga direto no link nem espera resposta, deixa o link do catálogo na bio e nos stories, sempre.</li></ul>" +
            "<p>Melhoria boa é a que cabe na sua semana. Começa pela primeira: eu te lembro das outras.</p>" +
            '<div class="ai-actions"><button type="button" data-ai-action="abrir-crm">Falar com clientes no CRM</button><button type="button" data-ai-action="abrir-produtos">Ver produtos</button></div>';
        }
        if (has("ponto fraco", "pontos fracos", "problema", "risco", "preocup", "errando", "atencao no negocio", "fraco")) {
          var lowW = PRODUCTS.filter(function (p) { return p.active && p.stock <= 2; });
          var unpaidW = orders.filter(function (o) { return !o.paid && o.status !== "entregue"; });
          var totW = caixaTotals();
          return "<p>Vou ser direta, como uma controladoria deve ser, os <strong>pontos que pedem atenção</strong> hoje:</p><ul>" +
            (lowW.length ? "<li><strong>Estoque fino:</strong> " + lowW.length + " produto(s) com 2 unidades ou menos. Se o mais vendido esgotar, a venda vai para outra loja.</li>" : "<li><strong>Estoque:</strong> ok por enquanto.</li>") +
            (unpaidW.length ? "<li><strong>Dinheiro a receber:</strong> " + unpaidW.length + " pedido(s) sem pagamento confirmado somando <strong>" + fmt(unpaidW.reduce(function (s, o) { return s + orderTotal(o); }, 0)) + "</strong>. Cobrança educada e rápida resolve a maioria.</li>" : "<li><strong>Recebimentos:</strong> nenhum pedido em aberto sem pagamento.</li>") +
            "<li><strong>Concentração:</strong> teu caixa do mês (" + fmt(totW.saldo) + ") depende de manter o ritmo de vendas, por isso o “posso gastar hoje” existe: ele te protege de gastar a venda de amanhã.</li>" +
            (dasJaReservado() ? "<li><strong>MEI:</strong> DAS reservado e limite com folga, parte burocrática sob controle.</li>" : "<li><strong>MEI:</strong> o DAS ainda não está reservado no caixa, é o risco mais bobo (e o mais fácil de resolver).</li>") + "</ul>" +
            '<div class="ai-actions"><button type="button" data-ai-action="ctrl-focus">Transformar em plano da semana</button></div>';
        }
        if (has("whatsapp", "avisa sozinha", "avisar sozinha", "notific", "alerta", "proativ")) {
          return "<p>Eu te aviso <strong>sozinha</strong>: sem você precisar perguntar, quando:</p><ul>" +
            "<li><svg class='ic' aria-hidden='true'><use href='#i-package'/></svg> um produto chega a <strong>2 unidades ou menos</strong> (ou um material acaba);</li>" +
            "<li><svg class='ic' aria-hidden='true'><use href='#i-receipt'/></svg> o <strong>DAS está chegando</strong> (e de novo se vencer sem reserva no caixa);</li>" +
            "<li><svg class='ic' aria-hidden='true'><use href='#i-chart'/></svg> você se aproxima do <strong>limite de R$ 81 mil</strong> do MEI;</li>" +
            "<li><svg class='ic' aria-hidden='true'><use href='#i-hourglass'/></svg> um <strong>pedido fica parado</strong> ou um pagamento fica pendente tempo demais;</li>" +
            "<li><svg class='ic' aria-hidden='true'><use href='#i-money'/></svg> o <strong>caixa aperta</strong>, saldo perto de zerar antes de fechar o mês.</li></ul>" +
            "<p><strong>Aqui no painel</strong>, os avisos já estão vivos na caixa “A IA te avisa sozinha” desta seção. <strong>No WhatsApp</strong>, eles chegam como mensagem, mas aí entra a ressalva: só pela <strong>API oficial do WhatsApp (Meta)</strong>, com número dedicado, sua permissão (opt-in), modelos aprovados e custo por mensagem. A caixa amarela aqui embaixo explica tudo, sem letra miúda escondida.</p>";
        }
        if (has("vendi", "vendas", "faturei", "faturamento", "entrou", "vendendo")) {
          var tot = caixaTotals();
          return "<p>Neste mês entraram <strong>" + fmt(tot.in) + "</strong> no teu caixa, sendo <strong>" + fmt(tot.pix) + "</strong> em Pix recebido. As vendas do catálogo somam <strong>" + fmt(monthSales) + "</strong> até agora.</p>" +
            "<p>Saldo do mês: <strong>" + fmt(tot.saldo) + "</strong> (entradas menos saídas), e hoje dá para gastar <strong>" + fmt(podeGastarHojeCalc().valor) + "</strong> sem apertar o mês.</p>" +
            '<div class="ai-actions"><button type="button" data-ai-action="abrir-caixa">Abrir o Caixa · Pix</button></div>';
        }
        if (has("ajuda", "o que voce sabe", "que perguntas", "o que voce faz", "pode fazer")) {
          return "<p>Eu respondo com os dados da tua loja, é só perguntar:</p><ul><li>“Quanto vou pagar de <strong>DAS</strong>?”</li><li>“Quanto falta para o <strong>limite de R$ 81 mil</strong>?”</li><li>“O que <strong>repor no estoque</strong>?”</li><li>“Quanto <strong>posso gastar hoje</strong>?”</li><li>“Quanto <strong>vendi este mês</strong>?”</li><li>“Quais <strong>pedidos</strong> estão em aberto?”</li><li>“O que <strong>vence</strong> por perto?”</li><li>“Quem é minha <strong>melhor cliente</strong>?”</li></ul>";
        }
        return "<p>Essa eu <strong>ainda não sei responder</strong> com os dados da tua loja, e prefiro não inventar número.</p>" +
          "<p>Hoje eu respondo bem sobre: <strong>DAS</strong>, <strong>limite de R$ 81 mil</strong>, <strong>estoque e reposição</strong>, <strong>quanto pode gastar hoje</strong>, <strong>vendas do mês</strong>, <strong>pedidos em aberto</strong>, <strong>vencimentos</strong> e <strong>clientes</strong>. Toca numa pergunta pronta aqui do lado, ou tenta perguntar de outro jeito.</p>";
      }
      var aiBusy = false;
      function wireAiActions(scope) {
        scope.querySelectorAll("[data-ai-action]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            var act = btn.getAttribute("data-ai-action");
            if (act === "reservar-das") {
              if (!dasJaReservado()) {
                caixaTx.unshift({ type: "out", desc: "Reserva do DAS do MEI (vence dia 20)", value: DAS_RESERVA, method: "Boleto", when: "Esta semana" });
                renderCaixa();
              }
              btn.textContent = "DAS reservado no caixa ✓";
              btn.disabled = true;
              toast("DAS de " + fmt(DAS_RESERVA) + " reservado no caixa, o “posso gastar hoje” já descontou.");
            } else if (act === "abrir-caixa") {
              showPanelSection("caixa");
              var cs = $("caixa-section"); if (cs) cs.scrollIntoView({ behavior: smoothBehavior(), block: "start" });
            } else if (act === "abrir-mei-doc") {
              showPanelSection("caixa");
              if ($("doc-panel").classList.contains("hidden")) $("btn-doc-toggle").click();
              var cs2 = $("caixa-section"); if (cs2) cs2.scrollIntoView({ behavior: smoothBehavior(), block: "start" });
            } else if (act === "abrir-produtos") {
              showPanelSection("produtos");
              window.scrollTo({ top: 0, behavior: smoothBehavior() });
            } else if (act === "ver-pedidos") {
              showPanelSection("resumo");
              window.scrollTo({ top: 0, behavior: smoothBehavior() });
            } else if (act === "abrir-crm") {
              showPanelSection("crm");
              window.scrollTo({ top: 0, behavior: smoothBehavior() });
            } else if (act === "abrir-agenda") {
              showPanelSection("agenda");
              window.scrollTo({ top: 0, behavior: smoothBehavior() });
            } else if (act === "ctrl-focus") {
              aiAsk("O que devo focar esta semana?");
            }
          });
        });
      }
      function aiAddMsg(html, who) {
        var chat = $("ai-chat");
        if (!chat) return null;
        var row = document.createElement("div");
        row.className = "ai-msg " + who;
        var b = document.createElement("div");
        b.className = "ai-bubble " + who;
        b.innerHTML = html;
        row.appendChild(b);
        chat.appendChild(row);
        chat.scrollTop = chat.scrollHeight;
        wireAiActions(b);
        return b;
      }
      function aiAsk(question) {
        var text = String(question || "").trim();
        if (!text || aiBusy) return;
        aiAddMsg(esc(text), "user");
        aiBusy = true;
        var typing = aiAddMsg('<span class="ai-typing" aria-label="Assistente digitando"><i></i><i></i><i></i></span>', "bot");
        var chatBox = $("assistente-section");
        if (chatBox) chatBox.scrollIntoView({ behavior: smoothBehavior(), block: "nearest" });
        setTimeout(function () {
          if (typing) { typing.innerHTML = assistantAnswer(text); wireAiActions(typing); }
          var chat = $("ai-chat");
          if (chat) chat.scrollTop = chat.scrollHeight;
          aiBusy = false;
        }, 650);
      }
      document.querySelectorAll("[data-ai-q]").forEach(function (b) {
        b.addEventListener("click", function () { aiAsk(b.getAttribute("data-ai-q")); });
      });
      $("btn-ai-send").addEventListener("click", function () {
        var v = $("ai-input").value;
        $("ai-input").value = "";
        aiAsk(v);
      });
      $("ai-input").addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); $("btn-ai-send").click(); }
      });

      /* ---------- Controladoria: diagnóstico, plano e notificações proativas ----------
         Tudo derivado dos mesmos dados do painel (pedidos, caixa, estoque).
         Nada é texto fixo: mexeu no caixa ou no estoque, diagnóstico, plano
         e avisos se recalculam — é a IA vigiando o negócio pela lojista. */
      function ctrlFocusItems() {
        var items = [];
        var low = PRODUCTS.filter(function (p) { return p.active && p.stock <= 2; });
        var unpaid = orders.filter(function (o) { return !o.paid && o.status !== "entregue"; });
        var tot = caixaTotals();
        var g = podeGastarHojeCalc();
        if (low.length) items.push({ ico: "package", tag: "urgente", tagLabel: "Urgente", title: "Estoque pedindo reposição", text: low.map(function (p) { return p.name + " (" + p.stock + " un.)"; }).join(", ") + ". Se esgotar, a próxima cliente compra em outro lugar." });
        if (unpaid.length) items.push({ ico: "money", tag: "atencao", tagLabel: "Atenção", title: "Dinheiro para receber: " + fmt(unpaid.reduce(function (s, o) { return s + orderTotal(o); }, 0)), text: unpaid.length + " pedido(s) sem pagamento confirmado. A cobrança automática já saiu: vale um toque educado no CRM." });
        if (!dasJaReservado()) items.push({ ico: "receipt", tag: "atencao", tagLabel: "Atenção", title: "DAS de " + fmt(DAS_RESERVA) + " ainda não reservado", text: "Vence dia 20. Reserva no caixa e ele sai sozinho da conta do seu gasto de hoje." });
        else items.push({ ico: "receipt", tag: "bom", tagLabel: "Sob controle", title: "DAS reservado ✓", text: "A guia de " + fmt(DAS_RESERVA) + " (dia 20) já está separada no caixa. Burocracia em dia." });
        if (tot.saldo <= 0) items.push({ ico: "alert", tag: "urgente", tagLabel: "Urgente", title: "Caixa no limite", text: "Saldo do mês em " + fmt(tot.saldo) + ". Segura gasto novo até entrar venda: a IA te avisa quando respirar." });
        else items.push({ ico: "bulb", tag: "bom", tagLabel: "Sob controle", title: "Gasto de hoje: " + fmt(g.valor), text: "Saldo de " + fmt(tot.saldo) + " dividido pelos dias até fechar o mês. Dentro disso, o mês fecha no azul." });
        var bs = bestSeller();
        if (bs) items.push({ ico: "star", tag: "bom", tagLabel: "Oportunidade", title: "Carro-chefe: " + bs.name, text: bs.qty + " vendidos nos pedidos do painel. Garante estoque dele e divulga ele primeiro, é tua venda mais fácil." });
        return items.slice(0, 4);
      }
      function ctrlPlanSteps() {
        var activeCount = PRODUCTS.filter(function (p) { return p.active; }).length;
        var tot = caixaTotals();
        var low = PRODUCTS.filter(function (p) { return p.active && p.stock <= 2; });
        return [
          { title: "Loja no ar, com sua cara", desc: "Nome, bio, horários, tema do seu tipo de negócio e link personalizado.", done: true, cta: null },
          { title: "Catálogo vendendo", desc: activeCount + " produto(s) ativo(s) com foto, preço e estoque. Produto novo entra em 30 segundos.", done: activeCount >= 3, cta: "produtos", ctaLabel: "Adicionar produto" },
          { title: "Pagamento sem fricção", desc: "Link de pagamento + Pix configurados; quem paga direto já nasce pago e preparando, quem pede no WhatsApp recebe a cobrança sozinha.", done: !!payLink, cta: "pagamento", ctaLabel: "Conferir pagamento" },
          { title: "Caixa sob controle todo dia", desc: tot.in > 0 ? "Entradas de " + fmt(tot.in) + " e saldo de " + fmt(tot.saldo) + " no mês, e você já sabe quanto pode gastar hoje." : "Lança a primeira movimentação e descobre quanto pode gastar hoje.", done: caixaTx.length > 0, cta: "caixa", ctaLabel: "Abrir o caixa" },
          { title: "Estoque sem susto", desc: low.length ? low.length + " produto(s) no limite agora, repor antes de esgotar é a tarefa desta etapa." : "Nenhum produto no limite. A IA avisa quando chegar a 2 unidades.", done: low.length === 0, cta: "produtos", ctaLabel: "Ver estoque" },
          { title: "Clientes que voltam", desc: "CRM com histórico e total gasto, cobrança educada e novidade para quem já comprou.", done: orders.some(function (o) { return o.status === "entregue"; }), cta: "crm", ctaLabel: "Abrir o CRM" }
        ];
      }
      function renderControladoria() {
        var focusBox = $("ctrl-focus");
        if (focusBox) {
          focusBox.innerHTML = ctrlFocusItems().map(function (f) {
            return '<div class="focus-item"><span class="f-ico" aria-hidden="true">' + iconSvg(f.ico) + '</span><div style="flex:1;min-width:0"><b>' + esc(f.title) + "</b><p>" + esc(f.text) + '</p></div><span class="f-tag ' + f.tag + '">' + f.tagLabel + "</span></div>";
          }).join("");
        }
        var planBox = $("ctrl-plan");
        if (planBox) {
          var steps = ctrlPlanSteps();
          var doneCount = steps.filter(function (s) { return s.done; }).length;
          var firstOpen = steps.findIndex(function (s) { return !s.done; });
          var prog = $("ctrl-plan-progress"); if (prog) prog.textContent = doneCount + " de " + steps.length + " etapas";
          planBox.innerHTML = steps.map(function (s, i) {
            var cls = s.done ? "done" : (i === firstOpen ? "now" : "");
            return '<li class="plan-step ' + cls + '"><span class="p-dot" aria-hidden="true">' + (s.done ? "✓" : String(i + 1)) + '</span><div style="flex:1;min-width:0"><b>' + esc(s.title) + (i === firstOpen ? ' · <span style="color:var(--vinho)">você está aqui</span>' : "") + "</b><span>" + esc(s.desc) + "</span>" + (!s.done && s.cta ? '<br><button type="button" class="p-cta" data-plan-go="' + s.cta + '">' + esc(s.ctaLabel) + " →</button>" : "") + "</div></li>";
          }).join("");
          planBox.querySelectorAll("[data-plan-go]").forEach(function (b) {
            b.addEventListener("click", function () { showPanelSection(b.getAttribute("data-plan-go")); window.scrollTo({ top: 0, behavior: smoothBehavior() }); });
          });
        }
        var notifBox = $("ctrl-notifs");
        if (notifBox) {
          var notifs = [];
          var lowN = PRODUCTS.filter(function (p) { return p.active && p.stock <= 2; });
          lowN.forEach(function (p) { notifs.push({ ico: "package", title: "Estoque baixo: " + p.name, text: "Só " + p.stock + " unidade(s). A IA avisaria no seu WhatsApp agora: “quer que eu pause o anúncio ou você vai produzir mais?”", when: "Proativo · estoque" }); });
          notifs.push({ ico: "receipt", title: "DAS vence dia 20, " + fmt(DAS_RESERVA), text: dasJaReservado() ? "Já está reservado no seu caixa ✓. O aviso chegaria só como lembrete de gerar a guia." : "Ainda não está reservado no caixa. O aviso chegaria com o botão para reservar na hora.", when: "Proativo · MEI" });
          var stuck = orders.filter(function (o) { return o.status === "novo" && !o.paid; });
          stuck.forEach(function (o) { notifs.push({ ico: "hourglass", title: "Pedido #" + o.id + " esperando pagamento", text: "De " + o.customer + " (" + fmt(orderTotal(o)) + "). A cobrança automática já foi disparada: se passar de 1 dia, a IA sugere o toque educado.", when: "Proativo · pedidos" }); });
          var faltaPct = Math.round(MEI_YEAR_USED / MEI_LIMIT * 100);
          notifs.push({ ico: "chart", title: "Limite do MEI em " + faltaPct + "%", text: "Faltam " + fmt(MEI_LIMIT - MEI_YEAR_USED) + " para R$ 81 mil. Sem susto por enquanto: a IA avisa de novo ao passar de 80% e de 90%.", when: "Proativo · MEI" });
          notifBox.innerHTML = notifs.slice(0, 4).map(function (n) {
            return '<div class="notif-item proativa"><span class="n-ico" aria-hidden="true">' + iconSvg(n.ico) + '</span><div style="flex:1;min-width:0"><b>' + esc(n.title) + "</b><p>" + esc(n.text) + '</p><span class="n-when">' + esc(n.when) + "</span></div></div>";
          }).join("");
        }
        var waStore = $("wa-sim-store"); if (waStore) waStore.textContent = storeName;
      }
      var _renderCaixaBase = renderCaixa;
      renderCaixa = function () { _renderCaixaBase(); renderControladoria(); };
      var _renderOrdersBase = renderOrders;
      renderOrders = function () { _renderOrdersBase(); renderControladoria(); };
      var _applyThemeBase = applyTheme;
      applyTheme = function (id, silent) { _applyThemeBase(id, silent); renderControladoria(); };

      /* ---------- WhatsApp simulado: a mesma IA, na conversa ---------- */
      function waPlain(html) {
        return html.replace(/<div class="ai-actions">[\s\S]*?<\/div>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      }
      function waAddMsg(text, who) {
        var box = $("wa-msgs"); if (!box) return;
        var d = document.createElement("div");
        d.className = "wa-msg " + who;
        d.textContent = text;
        var s = document.createElement("small"); s.textContent = who === "user" ? "você · agora ✓✓" : "IA · agora";
        d.appendChild(s);
        box.appendChild(d);
        box.scrollTop = box.scrollHeight;
      }
      function waAsk(q) {
        waAddMsg(q, "user");
        setTimeout(function () { waAddMsg(waPlain(assistantAnswer(q)), "bot"); }, 550);
      }
      document.querySelectorAll("[data-wa-q]").forEach(function (b) {
        b.addEventListener("click", function () { waAsk(b.getAttribute("data-wa-q")); });
      });
      var focusBtn = $("btn-ctrl-ask-focus");
      if (focusBtn) focusBtn.addEventListener("click", function () { aiAsk("O que devo focar esta semana?"); });

      /* ---------- Check-up dos concorrentes aplicado: fiscal, notas, financeiro+ e vantagem ----------
         Cada bloco abaixo implementa, de forma observável no protótipo, um
         item do relatório de concorrentes (Qipu, Conta Azul, Bling, Omie,
         Asaas, Sebrae, MaisMei — pesquisa de 06/12/2026). Tudo usa os dados
         reais do painel: mudou no caixa, no estoque ou nos pedidos, os
         números daqui mudam junto. */
      var DAS_BY_ACTIVITY = {
        comercio: { total: 82.05, taxLabel: "ICMS (comércio/indústria)", tax: 1.00 },
        servicos: { total: 86.05, taxLabel: "ISS (serviços)", tax: 5.00 },
        ambos: { total: 87.05, taxLabel: "ICMS + ISS (comércio + serviços)", tax: 6.00 }
      };
      var dasPaid = false;
      var dasGuiaShown = false;
      function dasCurrent() { var s = $("das-activity"); return DAS_BY_ACTIVITY[s ? s.value : "comercio"] || DAS_BY_ACTIVITY.comercio; }
      function renderDas() {
        var d = dasCurrent();
        var tl = $("das-tax-label"); if (tl) tl.textContent = d.taxLabel;
        var tv = $("das-tax-value"); if (tv) tv.textContent = fmt(d.tax);
        var tt = $("das-total"); if (tt) tt.textContent = fmt(d.total);
        var hv = $("das-hist-value"); if (hv) hv.textContent = fmt(d.total);
        document.querySelectorAll(".das-inline-value").forEach(function (el) { el.textContent = fmt(d.total); });
        var pill = $("das-status-pill"), hist = $("das-hist-status"), note = $("das-reserva-note");
        if (dasPaid) {
          if (pill) { pill.textContent = "Pago ✓"; pill.className = "st-pill ok"; }
          if (hist) { hist.textContent = "Pago ✓"; hist.className = "st-pill ok"; }
          if (note) note.innerHTML = "✓ DAS deste mês <strong>pago</strong>: a saída já está lançada no caixa e o mês segue limpo.";
        } else {
          if (pill) { pill.textContent = "A vencer · dia 20"; pill.className = "st-pill warn"; }
          if (hist) { hist.textContent = "A vencer"; hist.className = "st-pill warn"; }
          if (note) note.innerHTML = dasJaReservado()
            ? "✓ Já está <strong>reservado nas saídas do caixa</strong>, por isso ele não entra na conta do “quanto posso gastar hoje”."
            : "Ele ainda <strong>não está reservado</strong> no caixa, reserva com um toque no botão da IA executora, aqui do lado.";
        }
        var gm = $("das-guia-month");
        if (gm) gm.textContent = new Date().toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
      }
      function markDasPaid(source) {
        if (dasPaid) { toast("O DAS deste mês já está marcado como pago ✓"); return; }
        dasPaid = true;
        var d = dasCurrent();
        if (!dasJaReservado()) caixaTx.unshift({ type: "out", desc: "DAS do MEI pago (guia do mês)", value: d.total, method: "Pix", when: "Hoje" });
        renderCaixa();
        renderDas();
        logEvent("receipt", "DAS do mês pago", "Guia de " + fmt(d.total) + " paga e baixada automaticamente, status atualizado na Fiscal, no caixa e no histórico. (" + (source === "ia" ? "Ação proposta pela IA executora e confirmada por você." : "Confirmação manual no protótipo; no app real, a baixa vem da confirmação do pagamento.") + ")");
        toast("DAS de " + fmt(d.total) + " marcado como pago ✓, baixa lançada no caixa.");
      }
      var dasSel = $("das-activity");
      if (dasSel) dasSel.addEventListener("change", function () { renderDas(); renderCaixa(); });
      var btnDasGuia = $("btn-das-guia");
      if (btnDasGuia) btnDasGuia.addEventListener("click", function () {
        dasGuiaShown = true;
        $("das-guia-box").classList.remove("hidden");
        toast("Guia do DAS gerada: Pix e código de barras prontos para pagar.");
      });
      var btnDasPaid = $("btn-das-paid");
      if (btnDasPaid) btnDasPaid.addEventListener("click", function () { markDasPaid("manual"); });
      var btnDasCopyPix = $("btn-das-copy-pix");
      if (btnDasCopyPix) btnDasCopyPix.addEventListener("click", function () { copyText($("das-guia-pix").textContent, "Pix da guia do DAS copiado: cola no app do banco."); });
      var btnDasCopyBar = $("btn-das-copy-barcode");
      if (btnDasCopyBar) btnDasCopyBar.addEventListener("click", function () { copyText("23793.38128 60007.827136 95000.063305 9 99870000008205", "Código de barras da guia copiado."); });
      var btnIaDas = $("btn-ia-das");
      if (btnIaDas) btnIaDas.addEventListener("click", function () {
        var d = dasCurrent();
        if (!dasJaReservado()) {
          caixaTx.unshift({ type: "out", desc: "Reserva do DAS do MEI (vence dia 20)", value: d.total, method: "Boleto", when: "Esta semana" });
          renderCaixa();
          toast("IA executora: DAS de " + fmt(d.total) + " reservado no caixa ✓");
        } else {
          toast("IA executora: o DAS já estava reservado, gerando a guia para você.");
        }
        dasGuiaShown = true;
        $("das-guia-box").classList.remove("hidden");
        renderDas();
        logEvent("robot", "IA executora agiu no fiscal", "A controladoria reservou o DAS de " + fmt(d.total) + " no caixa e gerou a guia, tudo proposto por ela e confirmado pelo seu toque, sem trocar de app.");
      });
      var btnDasn = $("btn-dasn");
      if (btnDasn) btnDasn.addEventListener("click", function () {
        $("dasn-box").classList.remove("hidden");
        toast("DASN-SIMEI montada das suas vendas: confere os valores e envia.");
      });
      var btnDasnCopy = $("btn-dasn-copy");
      if (btnDasnCopy) btnDasnCopy.addEventListener("click", function () {
        copyText("📅 DASN-SIMEI: " + storeName + "\nReceita bruta total do ano: R$ 54.320,00\nReceita de comércio (com nota): R$ 21.400,00\nReceita sem nota: R$ 32.920,00\nTeve empregado no ano? Não\nPrazo de envio: 31 de maio", "Resumo da DASN copiado, organizado e pronto para conferir.");
      });
      var btnRel = $("btn-relatorio");
      if (btnRel) btnRel.addEventListener("click", function () {
        var tot = caixaTotals();
        var el = $("relatorio-result");
        if (el) el.innerHTML = "<svg class='ic' aria-hidden='true'><use href='#i-chart'/></svg> <strong>Relatório do mês gerado do seu caixa:</strong> entradas de <strong>" + fmt(tot.in) + "</strong> · Pix recebido <strong>" + fmt(tot.pix) + "</strong> · vendas do catálogo <strong>" + fmt(monthSales) + "</strong>. Separação com/sem nota vem das notas emitidas na seção Notas fiscais. No app real, ele sai em PDF e alimenta a DASN sozinho.";
        toast("Relatório mensal gerado a partir do caixa ✓");
      });
      var btnTeto = $("btn-teto-sim");
      if (btnTeto) btnTeto.addEventListener("click", function () {
        var extra = parseFloat(String($("teto-extra").value).replace(",", ".")) || 0;
        var el = $("teto-sim-result");
        if (!el) return;
        var base = monthSales;
        var mensal = base + extra;
        var falta = MEI_LIMIT - MEI_YEAR_USED;
        if (mensal <= 0) { el.textContent = "Coloca um valor de venda mensal para simular."; return; }
        var meses = falta / mensal;
        if (meses >= 12) {
          el.innerHTML = "<svg class='ic' aria-hidden='true'><use href='#i-calc'/></svg> Vendendo <strong>" + fmt(mensal) + "/mês</strong>, você <strong>não atinge o teto neste ano</strong>, sobra folga. A IA avisa de novo ao passar de 80% e 90%.";
        } else {
          var d = new Date(); d.setMonth(d.getMonth() + Math.ceil(meses));
          var quando = d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
          el.innerHTML = "<svg class='ic' aria-hidden='true'><use href='#i-calc'/></svg> Vendendo <strong>" + fmt(mensal) + "/mês</strong> (" + fmt(base) + " de hoje + " + fmt(extra) + " a mais), você atinge os R$ 81 mil em <strong>~" + Math.ceil(meses) + " meses</strong>, por volta de <strong>" + quando + "</strong>. É aí que o app abre o plano de migração para ME, antes de qualquer multa.";
        }
      });

      /* ----- Notas fiscais ----- */
      var notasEmitidas = [];
      var notaSeq = 128;
      function renderNotas() {
        var box = $("nota-list");
        if (!box) return;
        if (!notasEmitidas.length) {
          box.innerHTML = '<p style="margin:0;font-size:.92rem;color:var(--ink-soft)">Nenhuma nota emitida ainda nesta demonstração: emite a primeira no formulário ou pela conversa.</p>';
          return;
        }
        box.innerHTML = notasEmitidas.map(function (n) {
          return '<div class="nota-item"><span style="font-size:1.2rem" aria-hidden="true"><svg class="ic" aria-hidden="true"><use href="#i-file"/></svg></span><div style="flex:1;min-width:180px"><b>NFS-e nº ' + n.num + " · " + esc(n.cliente) + '</b><span>' + esc(n.servico) + " · " + fmt(n.valor) + " · via " + esc(n.via) + ' · PDF guardado ✓</span></div><span class="st-pill ok">Emitida</span></div>';
        }).join("");
      }
      function emitNota(cliente, servico, valor, via) {
        notaSeq++;
        notasEmitidas.unshift({ num: notaSeq, cliente: cliente || "Cliente avulso", servico: servico, valor: valor, via: via });
        renderNotas();
        logEvent("file", "NFS-e nº " + notaSeq + " emitida", "Nota de " + fmt(valor) + " para " + (cliente || "cliente avulso") + " emitida " + via + ", número e PDF guardados na seção Notas fiscais. (Emissão simulada no protótipo.)");
        toast("NFS-e nº " + notaSeq + " emitida ✓, " + fmt(valor) + " para " + (cliente || "cliente avulso") + ".");
      }
      var btnEmitNota = $("btn-emit-nota");
      if (btnEmitNota) btnEmitNota.addEventListener("click", function () {
        var valor = parseFloat(String($("nf-valor").value).replace(",", "."));
        if (!valor || valor <= 0) { toast("Coloca o valor da nota para emitir."); $("nf-valor").focus(); return; }
        emitNota($("nf-cliente").value.trim(), $("nf-servico").value, valor, "formulário do app");
        $("nf-valor").value = "";
      });
      var notaWaDraft = null;
      function notaWaMontar(texto) {
        var t = String(texto || "").trim();
        if (!t) { toast("Escreve o pedido da nota, ou toca num exemplo."); return; }
        var mVal = t.match(/R\$\s*([\d.,]+)/i);
        var valor = mVal ? parseFloat(mVal[1].replace(/\./g, "").replace(",", ".")) : 150.00;
        if (!valor || isNaN(valor)) valor = 150.00;
        var mCli = t.match(/para\s+(?:a\s+|o\s+)?(.+?)(?:,| do | da | de hoje|$)/i);
        var cliente = /repete|mês passado|mes passado/i.test(t) ? "Empresa ACME" : (mCli ? mCli[1].trim() : "Cliente da conversa");
        notaWaDraft = { cliente: cliente, valor: valor };
        $("nota-wa-preview").innerHTML = "Cliente: <strong>" + esc(cliente) + "</strong> · Serviço: <strong>" + esc($("nf-servico").value) + "</strong> · Valor: <strong>" + fmt(valor) + "</strong>" + (/repete|mês passado|mes passado/i.test(t) ? " · (repetindo a nota do mês passado, como você pediu)" : "");
        $("nota-wa-box").classList.remove("hidden");
      }
      document.querySelectorAll("[data-nota-ex]").forEach(function (b) {
        b.addEventListener("click", function () { notaWaMontar(b.getAttribute("data-nota-ex")); });
      });
      var btnNotaWa = $("btn-nota-wa");
      if (btnNotaWa) btnNotaWa.addEventListener("click", function () { notaWaMontar($("nota-wa-input").value); });
      var btnNotaWaOk = $("btn-nota-wa-confirm");
      if (btnNotaWaOk) btnNotaWaOk.addEventListener("click", function () {
        if (!notaWaDraft) return;
        emitNota(notaWaDraft.cliente, $("nf-servico").value, notaWaDraft.valor, "conversa (WhatsApp)");
        notaWaDraft = null;
        $("nota-wa-box").classList.add("hidden");
        $("nota-wa-input").value = "";
      });
      var btnNotaAuto = $("btn-nota-auto");
      if (btnNotaAuto) btnNotaAuto.addEventListener("click", function () {
        emitNota("Camila R.", "Venda do catálogo: pedido #1038", 85.00, "automática (pagamento recebido)");
      });

      /* ----- Financeiro completo: DRE, projeção, conciliação e pró-labore ----- */
      function renderFinancas() {
        var dre = $("dre-box");
        if (dre) {
          var tot = caixaTotals();
          var receita = tot.in;
          var custos = caixaTx.filter(function (t) { return t.type === "out" && t.desc.toLowerCase().indexOf("das") === -1 && t.desc.toLowerCase().indexOf("pró-labore") === -1 && t.desc.toLowerCase().indexOf("pro-labore") === -1; }).reduce(function (s, t) { return s + t.value; }, 0);
          var dasOut = caixaTx.filter(function (t) { return t.type === "out" && t.desc.toLowerCase().indexOf("das") !== -1; }).reduce(function (s, t) { return s + t.value; }, 0);
          var resultado = receita - custos - dasOut;
          dre.innerHTML =
            '<div class="dre-row"><span>Receita do mês (entradas do caixa)</span><span>' + fmt(receita) + "</span></div>" +
            '<div class="dre-row"><span>(−) Custos e despesas lançados</span><span>' + fmt(custos) + "</span></div>" +
            '<div class="dre-row"><span>(−) DAS do MEI</span><span>' + fmt(dasOut) + "</span></div>" +
            '<div class="dre-row total"><span>Resultado do mês</span><span style="color:' + (resultado >= 0 ? "var(--folha)" : "var(--danger)") + '">' + fmt(resultado) + "</span></div>" +
            '<p style="margin:8px 0 0;font-size:.88rem;color:var(--ink-soft)">DRE montado dos lançamentos do Caixa · Pix, lança ou recebe algo e ele se refaz sozinho.</p>';
          var fp = $("fluxo-proj");
          if (fp) {
            var aReceber = orders.filter(function (o) { return !o.paid && o.status !== "entregue"; }).reduce(function (s, o) { return s + orderTotal(o); }, 0);
            var projetado = tot.saldo + aReceber;
            fp.innerHTML = "Saldo de hoje: <strong>" + fmt(tot.saldo) + "</strong> · a receber de pedidos em aberto: <strong>" + fmt(aReceber) + "</strong> · DAS já considerado nas saídas. <strong>Projeção de fechamento: " + fmt(projetado) + "</strong>, " + (projetado >= 0 ? "mês fecha no azul se os pedidos em aberto pagarem." : "atenção: mesmo recebendo tudo, o mês fecha negativo, a IA sugere segurar gasto novo e cobrar os pedidos em aberto primeiro.");
          }
        }
        renderConciliacao();
      }
      var concItems = [
        { id: "c1", label: "Pix recebido · R$ 80,00", sug: "casa com a venda no balcão já lançada no caixa", done: false },
        { id: "c2", label: "Pix enviado · R$ 118,50", sug: "casa com “Compra de miçangas, cristais e fechos” (fornecedor)", done: false },
        { id: "c3", label: "Tarifa bancária · R$ 12,90", sug: "sem par no caixa, a IA sugere lançar como saída “Tarifas”", done: false }
      ];
      function renderConciliacao() {
        var box = $("conc-list");
        if (!box) return;
        box.innerHTML = concItems.map(function (c) {
          return '<div class="focus-item" style="margin-bottom:9px"><span class="f-ico" aria-hidden="true">' + (c.done ? iconSvg("check-circle") : iconSvg("link")) + '</span><div style="flex:1;min-width:0"><b>' + esc(c.label) + '</b><p>' + (c.done ? "Conciliado ✓: par confirmado por você." : "Sugestão da IA: " + esc(c.sug) + ".") + "</p></div>" + (c.done ? "" : '<button type="button" class="p-cta" data-conc="' + c.id + '" style="border:1.5px solid var(--line);background:var(--surface);border-radius:12px;padding:6px 12px;min-height:36px;font-weight:700;font-size:.86rem">Confirmar</button>') + "</div>";
        }).join("");
        box.querySelectorAll("[data-conc]").forEach(function (b) {
          b.addEventListener("click", function () {
            concItems.forEach(function (c) { if (c.id === b.getAttribute("data-conc")) c.done = true; });
            renderConciliacao();
            updateConcNote();
          });
        });
      }
      function updateConcNote() {
        var left = concItems.filter(function (c) { return !c.done; }).length;
        var el = $("conc-note");
        if (el) el.textContent = left === 0 ? "Tudo conciliado ✓: extrato e caixa contam a mesma história." : left + (left === 1 ? " linha do extrato esperando" : " linhas do extrato esperando") + " a sua confirmação.";
      }
      var btnConcAll = $("btn-conc-all");
      if (btnConcAll) btnConcAll.addEventListener("click", function () {
        concItems.forEach(function (c) { c.done = true; });
        renderConciliacao();
        updateConcNote();
        toast("Conciliação confirmada ✓: extrato e caixa batendo.");
      });
      var btnPl = $("btn-prolabore");
      if (btnPl) btnPl.addEventListener("click", function () {
        var fat = parseFloat(String($("pl-fatura").value).replace(",", ".")) || 0;
        var cus = parseFloat(String($("pl-custos").value).replace(",", ".")) || 0;
        var d = dasCurrent().total;
        var reserva = Math.max(0, (fat - cus - d)) * 0.10;
        var pl = Math.max(0, fat - cus - d - reserva);
        var el = $("pl-result");
        if (el) el.innerHTML = "<svg class='ic' aria-hidden='true'><use href='#i-user'/></svg> Seu pró-labore sugerido: <strong>" + fmt(pl) + "</strong>, de " + fmt(fat) + " faturados, saem " + fmt(cus) + " de custos, " + fmt(d) + " de DAS e " + fmt(reserva) + " ficam de reserva do negócio. É esse valor que você transfere para a sua conta pessoal, sem culpa e sem misturar as contas.";
      });

      /* ----- Vantagem: estoque, PDV e orçamentos ----- */
      function renderEstoquePDV() {
        var st = $("stock-table");
        if (st) {
          st.innerHTML = '<table class="mini-table" aria-label="Estoque com mínimo"><thead><tr><th>Produto</th><th class="num">Estoque</th><th>Status</th></tr></thead><tbody>' +
            PRODUCTS.map(function (p) {
              var status = !p.active ? '<span class="st-pill warn">Pausado</span>' : (p.stock <= 0 ? '<span class="st-pill bad">Esgotado</span>' : (p.stock <= 2 ? '<span class="st-pill warn">Abaixo do mínimo</span>' : '<span class="st-pill ok">Ok</span>'));
              return "<tr><td>" + esc(p.name) + '</td><td class="num">' + p.stock + "</td><td>" + status + "</td></tr>";
            }).join("") + "</tbody></table>" +
            '<p style="margin:8px 0 0;font-size:.88rem;color:var(--ink-soft)">Mínimo padrão: 3 unidades. Vendeu no catálogo ou no PDV, baixa sozinho, e a IA avisa antes de zerar.</p>';
        }
        var pdv = $("pdv-grid");
        if (pdv) {
          pdv.innerHTML = PRODUCTS.filter(function (p) { return p.active; }).slice(0, 6).map(function (p) {
            return '<button type="button" class="pdv-item" data-pdv="' + p.id + '"' + (p.stock <= 0 ? " disabled" : "") + "><b>" + esc(p.name) + "</b><span>" + fmt(p.price) + "</span><small>" + p.stock + " em estoque</small></button>";
          }).join("");
          pdv.querySelectorAll("[data-pdv]").forEach(function (b) {
            b.addEventListener("click", function () {
              var p = productById(b.getAttribute("data-pdv"));
              if (!p || p.stock <= 0) return;
              p.stock -= 1;
              addCaixaEntrada("PDV balcão: " + p.name, p.price, "Pix");
              renderGrid(); renderAdmin(); renderStats();
              renderEstoquePDV();
              toast("PDV: " + p.name + " vendido por " + fmt(p.price) + ", entrada no caixa e estoque baixado ✓");
            });
          });
        }
      }
      var orcDraft = null;
      var btnOrc = $("btn-orc");
      if (btnOrc) btnOrc.addEventListener("click", function () {
        var valor = parseFloat(String($("orc-valor").value).replace(",", "."));
        if (!valor || valor <= 0) { toast("Coloca o valor do orçamento para gerar."); $("orc-valor").focus(); return; }
        var cliente = $("orc-cliente").value.trim() || "Cliente";
        var desc = $("orc-desc").value.trim() || "Serviço/orçamento combinado";
        orcDraft = { cliente: cliente, valor: valor, desc: desc };
        $("orc-text").textContent = "Oi, " + cliente + "! Aqui é da " + storeName + " 💜 Teu orçamento: " + desc + ", " + fmt(valor) + ". Vale por 7 dias. É só responder ACEITO aqui que eu já gero teu pedido com o link de pagamento. Obrigada!";
        $("orc-box").classList.remove("hidden");
      });
      var btnOrcCopy = $("btn-orc-copy");
      if (btnOrcCopy) btnOrcCopy.addEventListener("click", function () {
        if ($("orc-text").textContent) copyText($("orc-text").textContent, "Orçamento copiado: cola no WhatsApp da cliente.");
      });
      var btnOrcAccept = $("btn-orc-accept");
      if (btnOrcAccept) btnOrcAccept.addEventListener("click", function () {
        if (!orcDraft) return;
        var order = {
          id: nextOrderId++, when: "Agora mesmo", customer: orcDraft.cliente, delivery: "A combinar",
          items: [{ name: orcDraft.desc, qty: 1, price: orcDraft.valor }],
          groups: [{ store: storeName, biz: currentThemeId, subtotal: orcDraft.valor, items: [{ name: orcDraft.desc, qty: 1, price: orcDraft.valor }] }],
          status: "novo", paid: false, origin: "whatsapp"
        };
        orders.unshift(order);
        logEvent("memo", "Orçamento aceito virou pedido #" + order.id, orcDraft.cliente + " aceitou o orçamento de " + fmt(orcDraft.valor) + ", pedido criado com a cobrança automática disparada (link + Pix), igual ao caminho do WhatsApp.");
        renderOrders();
        toast("Aceito ✓: o orçamento virou o pedido #" + order.id + " e a cobrança automática já saiu. Confere em Resumo & pedidos.");
        orcDraft = null;
        $("orc-box").classList.add("hidden");
      });
      /* Recalcula fiscal/financeiro/estoque junto com o restante do painel */
      var _renderCaixaBase2 = renderCaixa;
      renderCaixa = function () { _renderCaixaBase2(); renderDas(); renderFinancas(); };
      var _renderOrdersBase2 = renderOrders;
      renderOrders = function () { _renderOrdersBase2(); renderFinancas(); renderEstoquePDV(); };
      var _applyThemeBase2 = applyTheme;
      applyTheme = function (id, silent) { _applyThemeBase2(id, silent); renderDas(); renderFinancas(); renderEstoquePDV(); renderNotas(); };

      /* ---------- Onboarding completo guiado ----------
         A jornada inteira num só fluxo: cadastro → MEI → loja → catálogo →
         pagamento → plano → publicar. O progresso é calculado do ESTADO
         REAL do painel: loja criada pelo cadastro (cad-result visível),
         MEI identificado (certificado CNPJ, pessoa física ou guiado),
         informações da loja preenchidas, produtos ativos, link de
         pagamento colado. Plano escolhido e publicação vivem só nesta
         sessão do protótipo (variáveis em memória, sem salvar nada). */
      var obPlan = null;
      var obPublished = false;
      var obMissingSig = "";
      var OB_PLANS = {
        gratis: { name: "Começo, Grátis", price: "R$ 0" },
        completo: { name: "MEI Completo", price: "R$ 14,90/mês" },
        diazero: { name: "Dia Zero, CNPJ novo", price: "6 meses grátis do Completo" }
      };
      var OB_GO_SECTION = { cadastro: "mei", mei: "mei", loja: "loja", produtos: "produtos", pagamento: "pagamento", compartilhar: "compartilhar" };
      function obMeiText() {
        var info = meiInfo();
        if (!info.identified) return "";
        if (info.kind === "cnpj" || info.kind === "cnpj-guided") return "CNPJ identificado: certificado emitido, abertura guiada dispensada";
        if (info.kind === "pf") return "Pessoa física (só CPF), loja liberada sem abrir MEI agora";
        return "CPF identificado: abertura de MEI guiada em andamento";
      }
      function obState() {
        var active = PRODUCTS.filter(function (p) { return p.active; }).length;
        var lojaOk = !!($("sf-name").value.trim() && $("sf-city").value.trim() && $("sf-hours").value.trim());
        var payLinkVal = $("pf-link").value.trim();
        var meiTxt = obMeiText();
        var themeLabel = registeredCatLabel || (THEMES[currentThemeId] ? THEMES[currentThemeId].label : "");
        return [
          { key: "cadastro", title: "Cadastro do negócio", done: !$("cad-result").classList.contains("hidden"),
            detail: !$("cad-result").classList.contains("hidden") ? "Loja criada pelo cadastro: " + storeName + " · " + themeLabel + " · link " + CATALOG_LINK.replace("https://", "") : "Falta criar a loja a partir do cadastro (nome + categoria).",
            miss: "Criar a loja a partir do nome + categoria" },
          { key: "mei", title: "MEI, CNPJ ou CPF", done: !!meiTxt,
            detail: meiTxt ? meiTxt + "." : "Falta identificar: CNPJ (dispensa o guiado) ou CPF (guiado ou pessoa física).",
            miss: "Identificar com CNPJ ou CPF" },
          { key: "loja", title: "Sua loja", done: lojaOk,
            detail: lojaOk ? $("sf-name").value.trim() + " · " + $("sf-city").value.trim() + " · " + $("sf-hours").value.trim() : "Falta preencher nome, cidade e horário em Minha loja.",
            miss: "Preencher nome, cidade e horário da loja" },
          { key: "produtos", title: "Catálogo", done: active >= 1,
            detail: active >= 1 ? active + (active === 1 ? " produto ativo" : " produtos ativos") + " na vitrine, já dá para vender." : "Nenhum produto ativo, publica o primeiro em Produtos.",
            miss: "Publicar ao menos 1 produto ativo" },
          { key: "pagamento", title: "Pagamento", done: !!payLinkVal,
            detail: payLinkVal ? "Link de pagamento ativo: " + payLinkVal : "Falta colar teu link de pagamento (Mercado Pago ou outro).",
            miss: "Colar o link de pagamento" },
          { key: "plano", title: "Plano", done: !!obPlan,
            detail: obPlan ? "Plano escolhido: " + OB_PLANS[obPlan].name + ", " + OB_PLANS[obPlan].price + "." : "Falta escolher um plano, dá para começar no Grátis.",
            miss: "Escolher Grátis, Completo ou Dia Zero" },
          { key: "publicar", title: "Publicar", done: obPublished,
            detail: obPublished ? "Loja publicada e link pronto para compartilhar." : "Libera quando as etapas 1 a 6 estiverem concluídas.",
            miss: "Publicar a loja" }
        ];
      }
      function updateOnboarding() {
        var steps = obState();
        var doneCount = steps.filter(function (s) { return s.done; }).length;
        var pct = Math.round(doneCount / 7 * 100);
        $("ob-progress-label").textContent = doneCount + " de 7 etapas concluídas · " + pct + "%";
        $("ob-bar-fill").style.width = pct + "%";
        $("ob-bar").setAttribute("aria-valuenow", String(doneCount));
        var current = -1;
        for (var i = 0; i < steps.length; i++) { if (!steps[i].done) { current = i; break; } }
        steps.forEach(function (s, idx) {
          var card = $("ob-step-" + (idx + 1));
          if (!card) return;
          card.classList.toggle("done", s.done);
          card.classList.toggle("current", idx === current);
          var st = $("ob-status-" + (idx + 1));
          st.textContent = s.done ? "Concluída ✓" : (idx === current ? "Etapa atual" : "Pendente");
          st.className = "ob-status " + (s.done ? "done" : (idx === current ? "current" : "todo"));
          $("ob-detail-" + (idx + 1)).textContent = s.detail;
          var num = card.querySelector(".ob-num");
          if (num) num.textContent = s.done ? "✓" : String(idx + 1);
        });
        $("ob-next").textContent = current === -1
          ? "Jornada completa: tua loja está publicada, sem nenhuma ponta solta."
          : "Próxima etapa: " + (current + 1) + ". " + steps[current].title + ", o cartão dela está destacado aqui embaixo.";
        var missing = steps.filter(function (s) { return !s.done; });
        var sig = missing.map(function (s) { return s.key; }).join(",");
        if (sig !== obMissingSig) {
          obMissingSig = sig;
          var mEl = $("ob-missing-list");
          if (!missing.length) {
            mEl.innerHTML = '<p class="ob-all-done">✓ Nada falta: todas as etapas estão concluídas.</p>';
          } else {
            mEl.innerHTML = missing.map(function (s) {
              var n = steps.indexOf(s) + 1;
              return '<button type="button" class="ob-miss" data-ob-go="' + s.key + '"><b>' + n + ". " + esc(s.title) + '</b><span>' + esc(s.miss) + '</span><span class="ob-miss-go">Resolver →</span></button>';
            }).join("");
          }
        }
        var ready = steps.slice(0, 6).every(function (s) { return s.done; });
        var pub = $("btn-ob-publish");
        pub.disabled = !ready || obPublished;
        pub.textContent = obPublished ? "✓ Loja publicada" : "Publicar minha loja";
        var faltam = steps.slice(0, 6).filter(function (s) { return !s.done; }).length;
        $("ob-publish-hint").textContent = obPublished
          ? "Publicada: o link já está pronto para compartilhar."
          : ready ? "Tudo conferido nas etapas 1 a 6: publicar deixa a loja no ar agora."
          : "O botão libera quando as etapas 1 a 6 estiverem concluídas, ainda faltam " + faltam + (faltam === 1 ? " etapa." : " etapas.");
        var sum = $("ob-summary");
        if (doneCount === 7) {
          sum.classList.remove("hidden");
          $("ob-sum-store").textContent = storeName;
          $("ob-sum-cat").textContent = registeredCatLabel || (THEMES[currentThemeId] ? THEMES[currentThemeId].label : "—");
          $("ob-sum-mei").textContent = obMeiText() || "—";
          $("ob-sum-plan").textContent = obPlan ? OB_PLANS[obPlan].name + " · " + OB_PLANS[obPlan].price : "—";
          $("ob-sum-link").textContent = CATALOG_LINK.replace("https://", "");
        } else {
          sum.classList.add("hidden");
        }
      }
      function obGo(key) {
        if (key === "plano") { $("ob-planos").scrollIntoView({ behavior: smoothBehavior(), block: "center" }); return; }
        if (key === "publicar") { $("ob-publish-box").scrollIntoView({ behavior: smoothBehavior(), block: "center" }); return; }
        var sec = OB_GO_SECTION[key];
        if (!sec) return;
        showPanelSection(sec);
        var target = key === "cadastro" ? $("cadastro-negocio") : document.querySelector('[data-panel-section="' + sec + '"]');
        if (target) setTimeout(function () { target.scrollIntoView({ behavior: smoothBehavior(), block: "start" }); }, 60);
      }
      document.addEventListener("click", function (e) {
        var b = e.target && e.target.closest ? e.target.closest("[data-ob-go]") : null;
        if (b) obGo(b.getAttribute("data-ob-go"));
      });
      document.querySelectorAll("[data-ob-plan]").forEach(function (b) {
        b.addEventListener("click", function () {
          var plan = b.getAttribute("data-ob-plan");
          /* Mesma trava do Dia Zero de Planos: sem CNPJ da abertura guiada, a escolha não é registrada */
          if (plan === "diazero" && !diaZeroEligible()) { toast(DIA_ZERO_BLOCK_MSG + ".", null, "gift"); return; }
          obPlan = plan;
          AppState.planSelected = obPlan;
          document.querySelectorAll("[data-ob-plan]").forEach(function (x) {
            var on = x.getAttribute("data-ob-plan") === obPlan;
            x.setAttribute("aria-pressed", on ? "true" : "false");
            var cta = x.querySelector(".ob-plan-cta");
            if (cta) cta.textContent = on ? "✓ Plano escolhido" : (x.getAttribute("data-ob-plan") === "gratis" ? "Escolher o Grátis" : x.getAttribute("data-ob-plan") === "completo" ? "Escolher o Completo" : "Escolher o Dia Zero");
          });
          toast("Plano escolhido: " + OB_PLANS[obPlan].name + " (" + OB_PLANS[obPlan].price + ").");
          updateOnboarding();
        });
      });
      $("btn-ob-publish").addEventListener("click", function () {
        var steps = obState();
        if (!steps.slice(0, 6).every(function (s) { return s.done; })) { toast("Ainda falta etapa antes de publicar: confere a lista “O que falta” aqui no onboarding."); return; }
        obPublished = true;
        $("ob-pub-link").textContent = CATALOG_LINK.replace("https://", "");
        $("ob-published").classList.remove("hidden");
        toast("Loja publicada! " + storeName + " está no ar em " + CATALOG_LINK.replace("https://", "") + ", link pronto para a bio e o WhatsApp.", null, "party");
        updateOnboarding();
        $("ob-published").scrollIntoView({ behavior: smoothBehavior(), block: "center" });
      });
      $("btn-ob-copy").addEventListener("click", function () { copyText(CATALOG_LINK, "Link da loja copiado: cola na bio e nos stories."); });
      $("btn-ob-wa").addEventListener("click", function () { copyText(shareText(), "Convite copiado: cola no WhatsApp ou no Status."); });
      $("btn-ob-view").addEventListener("click", function () { switchView("client"); window.scrollTo({ top: 0, behavior: smoothBehavior() }); });
      $("btn-ob-sum-copy").addEventListener("click", function () { copyText(CATALOG_LINK, "Link da loja copiado: cola na bio e nos stories."); });
      $("btn-ob-sum-view").addEventListener("click", function () { switchView("client"); window.scrollTo({ top: 0, behavior: smoothBehavior() }); });
      ["sf-name", "sf-city", "sf-hours", "pf-link"].forEach(function (id) {
        var el = $(id);
        if (el) el.addEventListener("input", updateOnboarding);
      });
      /* Recalcula o progresso junto com a navegação do painel */
      var _showPanelSectionBase = showPanelSection;
      showPanelSection = function (id) { _showPanelSectionBase(id); updateOnboarding(); };
      setInterval(updateOnboarding, 1000);

      /* ---------- Perfil do lojista ----------
         Lê os dados que já existem no painel (Minha loja, identificação
         MEI/CNPJ e plano do onboarding) e mostra tudo num lugar só.
         Os avisos são botões liga/desliga só desta sessão. */
      function renderPerfil() {
        var nameEl = $("sf-name"), cityEl = $("sf-city"), hoursEl = $("sf-hours"), instaEl = $("sf-insta"), waEl = $("sf-wa");
        var loja = nameEl && nameEl.value.trim() ? nameEl.value.trim() : storeName;
        var city = cityEl && cityEl.value.trim() ? cityEl.value.trim() : "—";
        var hours = hoursEl && hoursEl.value.trim() ? hoursEl.value.trim() : "—";
        var insta = instaEl && instaEl.value.trim() ? instaEl.value.trim() : "Não informado";
        var wa = waEl && waEl.value.trim() ? waEl.value.trim() : "Não informado";
        var themeLabel = registeredCatLabel || (THEMES[currentThemeId] ? THEMES[currentThemeId].label : "—");
        var meiTxt = "";
        try { meiTxt = obMeiText(); } catch (e) { meiTxt = ""; }
        $("perfil-ava").textContent = (loja.charAt(0) || "L").toUpperCase();
        $("perfil-sub").textContent = "Lojista · " + loja + " · " + city;
        $("perfil-row-store").textContent = loja;
        $("perfil-row-cat").textContent = themeLabel;
        $("perfil-row-city").textContent = city;
        $("perfil-row-hours").textContent = hours;
        $("perfil-row-link").textContent = CATALOG_LINK.replace("https://", "");
        $("perfil-row-insta").textContent = insta;
        $("perfil-row-wa").textContent = wa;
        $("perfil-row-mei").textContent = meiTxt ? meiTxt : "A identificar, CNPJ ou CPF";
        var perfilPlan = AppState.planActive || AppState.planSelected || obPlan;
        $("perfil-row-plan").textContent = perfilPlan ? OB_PLANS[perfilPlan].name + " · " + OB_PLANS[perfilPlan].price + (AppState.planActive ? " (ativo)" : " (escolhido, falta ativar)") : "Nenhum plano escolhido ainda";
        $("perfil-status").innerHTML = "<i></i> " + (obPublished ? "Loja publicada" : "Loja aberta");
        /* Cartão da barra lateral acompanha loja e plano em tempo real */
        var sAva = $("side-ava"), sStore = $("side-store-name"), sPlan = $("side-plan");
        if (sAva) sAva.textContent = (loja.charAt(0) || "L").toUpperCase();
        if (sStore) sStore.textContent = loja + " · sua loja";
        if (sPlan) sPlan.textContent = perfilPlan ? "Plano " + OB_PLANS[perfilPlan].name + (AppState.planActive ? " · ativo" : " · escolhido") : "Sem plano ativo ainda";
      }
      document.querySelectorAll("[data-perfil-go]").forEach(function (b) {
        b.addEventListener("click", function () { showPanelSection(b.getAttribute("data-perfil-go")); window.scrollTo({ top: 0, behavior: smoothBehavior() }); });
      });
      document.querySelectorAll("[data-pref]").forEach(function (b) {
        b.addEventListener("click", function () {
          var on = b.getAttribute("aria-pressed") !== "true";
          b.setAttribute("aria-pressed", on ? "true" : "false");
          toast(on ? "Aviso ligado." : "Aviso desligado, você pode ligar de novo aqui no Perfil.");
        });
      });
      var perfilCopyBtn = $("btn-perfil-copy");
      if (perfilCopyBtn) perfilCopyBtn.addEventListener("click", function () { copyText(CATALOG_LINK, "Link da loja copiado: cola na bio e nos stories."); });
      var perfilViewBtn = $("btn-perfil-view");
      if (perfilViewBtn) perfilViewBtn.addEventListener("click", function () { switchView("client"); window.scrollTo({ top: 0, behavior: smoothBehavior() }); });
      setInterval(renderPerfil, 1000);
      setInterval(renderMeiDoc, 1000);
      renderPerfil();
      renderMeiDoc();

      /* ---------- Agenda de encomendas ----------
         Datas de entrega, prazos e lembretes para a cliente. As datas de
         demonstração são relativas a hoje, para a contagem regressiva
         (hoje, amanhã, atrasada) funcionar em qualquer dia de teste. */
      var AGENDA_STATUS = { producao: "Em produção", pronta: "Pronta", entregue: "Entregue" };
      var AGENDA_FLOW = { producao: "pronta", pronta: "entregue", entregue: null };
      function agDate(offsetDays) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + offsetDays); return d; }
      function agISO(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
      function agParse(iso) { return new Date(iso + "T12:00:00"); }
      function agDaysLeft(e) {
        var today = new Date(); today.setHours(12, 0, 0, 0);
        return Math.round((agParse(e.due) - today) / 86400000);
      }
      function agDueLabel(e) {
        if (e.status === "entregue") return "entregue ✓";
        var d = agDaysLeft(e);
        if (d < -1) return "atrasada há " + (-d) + " dias";
        if (d === -1) return "atrasada desde ontem";
        if (d === 0) return "HOJE";
        if (d === 1) return "amanhã";
        return "em " + d + " dias";
      }
      function agDueCls(e) {
        if (e.status === "entregue") return "ok";
        var d = agDaysLeft(e);
        if (d <= 0) return "today";
        if (d <= 2) return "soon";
        return "ok";
      }
      function agFmtDate(iso) {
        return agParse(iso).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "short" });
      }
      function agSinalValor(e) { return e.total * e.sinalPct / 100; }
      function agResta(e) { return e.total - (e.sinalPago ? agSinalValor(e) : 0); }

      var encomendas = [
        { id: 501, customer: "Mariana S.", item: "Conjunto Uva personalizado (cristais roxos e verdes)", qty: 1, total: 80.00, due: agISO(agDate(0)), status: "producao", sinalPct: 50, sinalPago: true, delivery: "Entrega local" },
        { id: 502, customer: "Camila R.", item: "Colar Pérolas e Dourado", qty: 1, total: 65.00, due: agISO(agDate(2)), status: "producao", sinalPct: 50, sinalPago: false, delivery: "Retirada" },
        { id: 503, customer: "Beatriz L.", item: "Trio de Pulseiras Coloridas", qty: 3, total: 105.00, due: agISO(agDate(5)), status: "producao", sinalPct: 50, sinalPago: true, delivery: "Entrega local" },
        { id: 504, customer: "Mariana S.", item: "Brinco Flor de Cristal", qty: 2, total: 60.00, due: agISO(agDate(-1)), status: "pronta", sinalPct: 100, sinalPago: true, delivery: "Retirada" }
      ];
      var nextEncomendaId = 505;

      function agReminderText(e) {
        var resta = agResta(e);
        var meio;
        if (e.status === "pronta") {
          meio = "Ela já está PRONTA 🎉 " + (e.delivery === "Retirada" ? "Pode retirar quando quiser, no nosso horário de atendimento." : "Me confirma o melhor horário para eu entregar?");
        } else if (agDaysLeft(e) < 0) {
          meio = "Ela atrasou um pouquinho na produção: me desculpa! Estou terminando com todo o cuidado e te aviso assim que estiver pronta, ainda hoje.";
        } else if (agDaysLeft(e) === 0) {
          meio = "Hoje é o dia da entrega 🎉 " + (e.delivery === "Retirada" ? "Sua peça fica pronta para retirar no nosso horário de atendimento." : "Me confirma o melhor horário para eu entregar?");
        } else {
          meio = "Está em produção e fica pronta a tempo, te aviso assim que estiver pronta.";
        }
        return "Oi, " + e.customer + "! Aqui é da " + storeName + " 💜 Passando sobre a tua encomenda: " + e.item + ".\n📅 Data combinada: " + agFmtDate(e.due) + ".\n" + meio + "\nTotal: " + fmt(e.total) + (resta > 0 ? " · falta " + fmt(resta) + " na entrega" : " · já está tudo pago ✓") + "\nObrigada pela confiança!";
      }
      function agSinalText(e) {
        return "Oi, " + e.customer + "! Aqui é da " + storeName + " 💜 Para eu começar a produzir tua encomenda (" + e.item + ", entrega " + agFmtDate(e.due) + "), falta só o sinal de " + fmt(agSinalValor(e)) + " (50%).\nPaga neste link: " + payLink + (pixCode ? "\nOu no Pix copia e cola:\n" + pixCode : "") + "\nPagou? Manda o comprovante aqui que eu já coloco tua peça na produção. Obrigada!";
      }

      function renderAgenda() {
        var statsBox = $("agenda-stats"), listBox = $("agenda-list"), remBox = $("agenda-reminders");
        if (!statsBox || !listBox) return;
        var open = encomendas.filter(function (e) { return e.status !== "entregue"; });
        var hoje = open.filter(function (e) { return agDaysLeft(e) === 0; }).length;
        var semana = open.filter(function (e) { var d = agDaysLeft(e); return d >= 0 && d <= 7; }).length;
        var atrasadas = open.filter(function (e) { return agDaysLeft(e) < 0; }).length;
        var faltaReceber = open.reduce(function (s, e) { return s + agResta(e); }, 0);
        statsBox.innerHTML =
          "<div><b>" + hoje + "</b><span>Entregas hoje</span></div>" +
          "<div><b>" + semana + "</b><span>Nos próximos 7 dias</span></div>" +
          "<div><b>" + atrasadas + "</b><span>Atrasadas</span></div>" +
          "<div><b>" + fmt(faltaReceber).replace(",00", "") + "</b><span>Falta receber</span></div>";

        var sorted = encomendas.slice().sort(function (a, b) {
          var da = a.status === "entregue" ? 1 : 0, db = b.status === "entregue" ? 1 : 0;
          if (da !== db) return da - db;
          return a.due < b.due ? -1 : 1;
        });
        listBox.innerHTML = "";
        if (!sorted.length) {
          listBox.innerHTML = '<p class="log-empty">Nenhuma encomenda na agenda ainda, registra a primeira no formulário abaixo.</p>';
        }
        sorted.forEach(function (e) {
          var phone = contactOf(e.customer).phone;
          var next = AGENDA_FLOW[e.status];
          var div = document.createElement("div");
          div.className = "order";
          div.innerHTML =
            '<div class="order-top"><span class="o-id">Encomenda #' + e.id + "</span>" +
            '<span class="o-when">' + esc(e.customer) + " · " + esc(e.delivery) + "</span>" +
            '<span class="status ' + e.status + '">' + AGENDA_STATUS[e.status] + "</span></div>" +
            "<ul><li>" + e.qty + "x " + esc(e.item) + ", " + fmt(e.total) + "</li></ul>" +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:6px">' +
            '<span class="due-pill ' + agDueCls(e) + '"><svg class="ic" aria-hidden="true"><use href="#i-calendar"/></svg> Entrega: ' + agFmtDate(e.due) + " · " + agDueLabel(e) + "</span>" +
            (e.sinalPct > 0
              ? '<span class="due-pill">' + (e.sinalPago ? (agResta(e) > 0 ? "<svg class='ic' aria-hidden='true'><use href='#i-money'/></svg> Sinal de " + fmt(agSinalValor(e)) + " pago ✓ · falta " + fmt(agResta(e)) + " na entrega" : "<svg class='ic' aria-hidden='true'><use href='#i-money'/></svg> Pago por completo ✓") : "<svg class='ic' aria-hidden='true'><use href='#i-money'/></svg> Sinal de " + fmt(agSinalValor(e)) + " a cobrar") + "</span>"
              : '<span class="due-pill"><svg class="ic" aria-hidden="true"><use href="#i-money"/></svg> Sem sinal · ' + fmt(e.total) + " na entrega</span>") +
            "</div>" +
            '<div class="o-actions">' +
            (next ? '<button type="button" class="primary" data-ag-advance="' + e.id + '">Marcar como ' + AGENDA_STATUS[next].toLowerCase() + "</button>" : "") +
            (e.status !== "entregue"
              ? (phone
                ? '<a class="btn-mini wa" target="_blank" rel="noopener" href="' + waLink(phone, agReminderText(e)) + '"><svg class="ic" aria-hidden="true"><use href="#i-bell"/></svg> Lembrar a cliente</a>'
                : '<button type="button" data-ag-copy="' + e.id + '"><svg class="ic" aria-hidden="true"><use href="#i-bell"/></svg> Copiar lembrete</button>')
              : "") +
            (!e.sinalPago && e.sinalPct > 0 && e.status !== "entregue"
              ? (phone
                ? '<a class="btn-mini charge" target="_blank" rel="noopener" href="' + waLink(phone, agSinalText(e)) + '"><svg class="ic" aria-hidden="true"><use href="#i-money"/></svg> Cobrar sinal</a>'
                : '<button type="button" data-ag-paid="' + e.id + '">Marcar sinal como pago</button>')
              : "") +
            (e.sinalPago === false && e.sinalPct > 0 && phone && e.status !== "entregue"
              ? '<button type="button" data-ag-paid="' + e.id + '">Marcar sinal como pago</button>' : "") +
            "</div>";
          listBox.appendChild(div);
        });
        listBox.querySelectorAll("[data-ag-advance]").forEach(function (b) {
          b.addEventListener("click", function () {
            var id = parseInt(b.getAttribute("data-ag-advance"), 10);
            for (var i = 0; i < encomendas.length; i++) {
              if (encomendas[i].id === id) {
                encomendas[i].status = AGENDA_FLOW[encomendas[i].status];
                toast(encomendas[i].status === "pronta"
                  ? "Encomenda #" + id + " pronta! Usa o botão “Lembrar a cliente” para avisar no WhatsApp."
                  : "Encomenda #" + id + " entregue ✓, saiu da agenda de pendências.");
              }
            }
            renderAgenda();
          });
        });
        listBox.querySelectorAll("[data-ag-paid]").forEach(function (b) {
          b.addEventListener("click", function () {
            var id = parseInt(b.getAttribute("data-ag-paid"), 10);
            for (var i = 0; i < encomendas.length; i++) {
              if (encomendas[i].id === id) {
                encomendas[i].sinalPago = true;
                addCaixaEntrada("Sinal da encomenda #" + id + ", " + encomendas[i].customer, agSinalValor(encomendas[i]), "Pix");
                toast("Sinal da encomenda #" + id + " marcado como pago ✓, entrada lançada no caixa.");
              }
            }
            renderAgenda();
          });
        });
        listBox.querySelectorAll("[data-ag-copy]").forEach(function (b) {
          b.addEventListener("click", function () {
            var id = parseInt(b.getAttribute("data-ag-copy"), 10);
            for (var i = 0; i < encomendas.length; i++) if (encomendas[i].id === id) copyText(agReminderText(encomendas[i]), "Lembrete copiado: cola no WhatsApp da cliente.");
          });
        });

        if (remBox) {
          var rows = [];
          var openSorted = open.slice().sort(function (a, b) { return a.due < b.due ? -1 : 1; });
          openSorted.forEach(function (e) {
            var d = agDaysLeft(e);
            if (!e.sinalPago && e.sinalPct > 0) rows.push({ when: "Na hora de fechar", text: "<svg class='ic' aria-hidden='true'><use href='#i-money'/></svg> <strong>" + esc(e.customer) + "</strong>, cobrar o sinal de " + fmt(agSinalValor(e)) + " antes de produzir (" + esc(e.item) + ")." });
            if (d < 0) rows.push({ when: "Hoje, atrasada", text: "<svg class='ic' aria-hidden='true'><use href='#i-dot-red'/></svg> <strong>" + esc(e.customer) + "</strong>, encomenda atrasada: avisar com novo prazo antes que ela pergunte." });
            else if (d === 0) rows.push({ when: "Hoje, dia da entrega", text: "<svg class='ic' aria-hidden='true'><use href='#i-package'/></svg> <strong>" + esc(e.customer) + "</strong>, hoje é a entrega de " + esc(e.item) + ": confirmar horário e o restante de " + fmt(agResta(e)) + "." });
            else if (d === 1) rows.push({ when: "Hoje, véspera", text: "<svg class='ic' aria-hidden='true'><use href='#i-bell'/></svg> <strong>" + esc(e.customer) + "</strong>, amanhã é a entrega: lembrar a cliente e confirmar " + (e.delivery === "Retirada" ? "a retirada" : "o endereço e o horário") + "." });
            else if (d === 2) rows.push({ when: "Faltam 2 dias", text: "<svg class='ic' aria-hidden='true'><use href='#i-wrench'/></svg> <strong>" + esc(e.customer) + "</strong>, conferir produção e materiais de " + esc(e.item) + " para não atrasar." });
          });
          remBox.innerHTML = rows.length
            ? rows.slice(0, 5).map(function (r) { return "<div><b>" + r.when + "</b><span>" + r.text + "</span></div>"; }).join("")
            : '<p class="log-empty" style="margin:0">Nenhum lembrete pendente agora, a agenda está em dia. <svg class="ic" aria-hidden="true"><use href="#i-party"/></svg></p>';
        }

        /* Formulário: produtos e clientes conhecidos */
        var prodSel = $("ag-product");
        if (prodSel && !prodSel.options.length) {
          PRODUCTS.filter(function (p) { return p.active; }).forEach(function (p) {
            var opt = document.createElement("option");
            opt.value = p.id; opt.textContent = p.name + ", " + fmt(p.price);
            prodSel.appendChild(opt);
          });
        }
        var dl = $("ag-clients");
        if (dl && !dl.options.length) {
          Object.keys(CONTACTS).forEach(function (name) {
            var o = document.createElement("option"); o.value = name; dl.appendChild(o);
          });
        }
        var dueInput = $("ag-due");
        if (dueInput) { dueInput.min = agISO(agDate(0)); if (!dueInput.value) dueInput.value = agISO(agDate(4)); }
      }

      var agAddBtn = $("btn-ag-add");
      if (agAddBtn) agAddBtn.addEventListener("click", function () {
        var customer = $("ag-customer").value.trim();
        if (!customer) { toast("Escreve o nome da cliente para agendar a encomenda."); $("ag-customer").focus(); return; }
        var prod = null;
        PRODUCTS.forEach(function (p) { if (p.id === $("ag-product").value) prod = p; });
        if (!prod) { toast("Escolhe o produto da encomenda."); return; }
        var qty = Math.max(1, parseInt($("ag-qty").value, 10) || 1);
        var due = $("ag-due").value || agISO(agDate(4));
        var sinalParts = $("ag-sinal").value.split("-");
        var e = {
          id: nextEncomendaId++, customer: customer, item: prod.name, qty: qty,
          total: prod.price * qty, due: due, status: "producao",
          sinalPct: parseInt(sinalParts[0], 10) || 0, sinalPago: sinalParts[1] === "pago",
          delivery: $("ag-delivery").value
        };
        encomendas.unshift(e);
        renderAgenda();
        var phone = contactOf(customer).phone;
        var confirmText = "Oi, " + customer + "! Aqui é da " + storeName + " 💜 Tua encomenda está confirmada e agendada:\n🧾 " + qty + "x " + prod.name + ", " + fmt(e.total) + "\n📅 Data de entrega combinada: " + agFmtDate(due) + " (" + e.delivery.toLowerCase() + ")\n" + (e.sinalPct > 0 ? (e.sinalPago ? "💰 Sinal de " + fmt(agSinalValor(e)) + " recebido ✓, falta " + fmt(agResta(e)) + " na entrega." : "💰 Para começar a produção, o sinal é de " + fmt(agSinalValor(e)) + ", te mando a cobrança aqui mesmo.") : "💰 O pagamento é na entrega: " + fmt(e.total) + ".") + "\nTe aviso quando estiver pronta. Obrigada pela confiança!";
        var box = $("ag-confirm");
        box.classList.remove("hidden");
        box.innerHTML = "<b class='cr-title'><svg class='ic' aria-hidden='true'><use href='#i-check-circle'/></svg> Encomenda #" + e.id + " agendada para " + agFmtDate(due) + "</b>" +
          "<ul><li><strong>Cliente:</strong> " + esc(customer) + " · <strong>Peça:</strong> " + qty + "x " + esc(prod.name) + " · <strong>Total:</strong> " + fmt(e.total) + "</li>" +
          "<li><strong>Prazo:</strong> " + agDueLabel(e) + ", os lembretes (véspera, pronta e dia da entrega) já entraram na régua da agenda.</li>" +
          (e.sinalPct > 0 ? "<li><strong>Sinal:</strong> " + fmt(agSinalValor(e)) + (e.sinalPago ? " já pago ✓" : " a cobrar, botão “Cobrar sinal” no cartão da encomenda") + ".</li>" : "<li><strong>Sinal:</strong> sem sinal, paga tudo na entrega.</li>") + "</ul>" +
          '<div class="ob-actions">' +
          (phone ? '<a class="btn btn-wa" target="_blank" rel="noopener" href="' + waLink(phone, confirmText) + '"><svg class="ic" aria-hidden="true"><use href="#i-chat"/></svg> Enviar confirmação no WhatsApp</a>' : "") +
          '<button type="button" class="btn btn-line" id="btn-ag-copy-confirm" style="color:var(--ink)">Copiar confirmação</button></div>';
        var copyBtn = $("btn-ag-copy-confirm");
        if (copyBtn) copyBtn.addEventListener("click", function () { copyText(confirmText, "Confirmação copiada: cola no WhatsApp da cliente."); });
        toast("Encomenda #" + e.id + " agendada para " + agFmtDate(due) + " ✓");
        box.scrollIntoView({ behavior: smoothBehavior(), block: "nearest" });
      });

      /* A controladoria também vigia a agenda: entrega perto ou atrasada vira notificação proativa */
      var _renderCtrlAgendaBase = renderControladoria;
      renderControladoria = function () {
        _renderCtrlAgendaBase();
        var box = $("ctrl-notifs");
        if (!box) return;
        var openAg = encomendas.filter(function (e) { return e.status !== "entregue"; }).slice().sort(function (a, b) { return a.due < b.due ? -1 : 1; });
        if (!openAg.length) return;
        var e = openAg[0];
        var d = agDaysLeft(e);
        var div = document.createElement("div");
        div.className = "notif-item proativa";
        div.innerHTML = '<span class="n-ico" aria-hidden="true"><svg class="ic" aria-hidden="true"><use href="#i-calendar"/></svg></span><div style="flex:1;min-width:0"><b>' + (d < 0 ? "Encomenda atrasada: " : "Próxima entrega: ") + esc(e.item) + "</b><p>De " + esc(e.customer) + ", entrega " + agFmtDate(e.due) + " (" + agDueLabel(e) + "), " + AGENDA_STATUS[e.status].toLowerCase() + ". A IA avisaria a cliente " + (d < 0 ? "hoje, com o novo prazo." : d === 0 ? "hoje, confirmando o horário." : "na véspera, pela Agenda de encomendas.") + '</p><span class="n-when">Proativo · agenda</span></div>';
        box.appendChild(div);
      };

      /* ---------- Integrações guiadas ----------
         PGMEI (DAS), Emissor Nacional (NFS-e), Open Finance (banco),
         Mercado Pago e WhatsApp — cada uma com passo a passo de conexão
         na ordem e status (não conectada / em conexão / conectada).
         No protótipo, concluir os passos é simulação observável: o status
         muda, o progresso recalcula e o evento entra no registro de
         Cobrança automática (logEvent). Nada é salvo fora desta sessão. */
      var INTEGRATIONS = [
        {
          id: "mercadopago", icon: "card", name: "Mercado Pago, pagamentos",
          provider: "Seu link de pagamento + aviso automático (webhook)",
          desc: "É por ele que a cliente paga: link de pagamento e Pix na vitrine, e o aviso que marca o pedido como pago sozinho quando o dinheiro cai.",
          unlocks: ["Botão “Pagar agora” em todo pedido, com o seu link", "Pedido pago direto já nasce pago + preparando", "Cobrança automática com link + Pix para quem pede no WhatsApp"],
          steps: [
            { t: "Colar seu link de pagamento", d: "Feito na seção Pagamento, é o link que já aparece no botão “Pagar agora” de cada pedido." },
            { t: "Entrar na sua conta do Mercado Pago e autorizar o app", d: "Na tela oficial do Mercado Pago, você autoriza o app a receber o aviso de pagamento. Sua senha fica lá: nunca aqui." },
            { t: "Ligar o aviso automático de pagamento (webhook)", d: "É esse aviso que faz o pedido virar “pago + preparando” sozinho, sem você marcar nada." },
            { t: "Fazer um pagamento de teste", d: "Um pagamento simbólico confirma que o aviso chegou e o pedido mudou de status sozinho. Chegou? Conexão pronta." }
          ],
          note: "O dinheiro continua caindo na sua conta do Mercado Pago, do mesmo jeito que já cai pelo seu link, a integração só adiciona o aviso automático.",
          section: "pagamento", sectionLabel: "Ver em Pagamento"
        },
        {
          id: "pgmei", icon: "receipt", name: "PGMEI, DAS do MEI",
          provider: "Simples Nacional · Portal do Empreendedor (gov.br)",
          desc: "É a fonte oficial da guia mensal do MEI. Conectado, o app busca a guia do DAS, confere o pagamento e monta a declaração anual sem você entrar no portal todo mês.",
          unlocks: ["Guia do DAS gerada todo mês na seção Fiscal, com Pix e código de barras", "Status do DAS conferido sozinho, pago, a vencer ou atrasado", "DASN-SIMEI montada das suas vendas, em 2 cliques"],
          steps: [
            { t: "Confirmar o CNPJ do MEI", d: "É o CNPJ que você identificou em “Comece por aqui”. Sem CNPJ de MEI, o PGMEI não tem guia para buscar." },
            { t: "Autorizar com sua conta gov.br (prata ou ouro)", d: "A autorização acontece na tela oficial do gov.br, o app nunca pede sua senha do governo." },
            { t: "Permitir a consulta da guia e do status do DAS", d: "Somente leitura: o app consulta a guia do mês e se ela foi paga. Ele não paga nada sem o seu toque." },
            { t: "Conferir atividade e vencimento", d: "Sua atividade define o valor (comércio R$ 82,05 · serviços R$ 86,05 · ambos R$ 87,05 em 2026) e o vencimento é sempre dia 20. Conferiu? A Fiscal passa a trabalhar conectada." }
          ],
          note: "Pagar a guia continua sendo decisão sua, com um toque, a integração busca, confere e avisa; ela não debita nada sozinha.",
          section: "fiscal", sectionLabel: "Ver em Fiscal · DAS & ano"
        },
        {
          id: "emissor", icon: "file", name: "Emissor Nacional, NFS-e",
          provider: "Emissor Nacional de NFS-e (gov.br)",
          desc: "É o emissor oficial da nota fiscal de serviço do MEI. Conectado, a nota sai daqui de dentro: pelo formulário, pela conversa e automática quando o pagamento cai.",
          unlocks: ["NFS-e emitida na seção Notas fiscais, sem abrir o portal da prefeitura", "Nota montada pela conversa, em linguagem natural, você só confirma", "Nota automática quando um pagamento com nota marcada cai"],
          steps: [
            { t: "Confirmar o CNPJ habilitado para NFS-e", d: "O MEI emite NFS-e pelo Emissor Nacional desde set/2023, e, para a NFS-e do MEI, sem certificado digital." },
            { t: "Autorizar com sua conta gov.br", d: "Mesma autorização segura do PGMEI, na tela oficial do governo." },
            { t: "Informar município e serviço principal", d: "É o código do serviço que você mais presta, ele já vem preenchido nas próximas notas e você troca quando precisar." },
            { t: "Emitir uma nota de teste e conferir", d: "Uma nota de demonstração confirma número, PDF e o guardado automático na seção Notas fiscais. Conferiu? Pode emitir de verdade." }
          ],
          note: "Produto físico (NF-e/NFC-e) entra numa fase seguinte e aí sim pede certificado digital A1, a nota de serviço, que é a do dia a dia do MEI, não pede.",
          section: "notas", sectionLabel: "Ver em Notas fiscais"
        },
        {
          id: "openfinance", icon: "bank", name: "Open Finance, seu banco",
          provider: "Consentimento no app do seu banco · somente leitura",
          desc: "É o seu banco conversando com o caixa com a sua permissão. Conectado, o extrato entra sozinho e a IA sugere o par de cada linha na conciliação.",
          unlocks: ["Extrato importado sem baixar arquivo, a conciliação do Financeiro completo trabalha sozinha", "Pix recebido cai no caixa conferido com o pedido certo", "Fluxo projetado com os lançamentos reais do banco, não só os digitados"],
          steps: [
            { t: "Escolher o banco e a conta do negócio", d: "De preferência a conta que recebe os Pix da loja, é ela que a conciliação vai conferir." },
            { t: "Autorizar dentro do app do seu banco", d: "Você é levada ao app oficial do banco e confirma lá. O app do catálogo nunca vê sua senha do banco." },
            { t: "Definir o prazo do consentimento", d: "O padrão do Open Finance é até 12 meses, somente leitura. Venceu, você renova com um toque, ou revoga quando quiser." },
            { t: "Conferir o primeiro extrato importado", d: "As primeiras linhas aparecem na conciliação do Financeiro completo com a sugestão da IA. Bateu? Conexão pronta." }
          ],
          note: "Somente leitura, sempre: a integração enxerga o extrato para conciliar, ela não movimenta, não paga e não transfere nada.",
          section: "financas", sectionLabel: "Ver em Financeiro completo"
        },
        {
          id: "whatsapp", icon: "chat", name: "WhatsApp, API oficial da Meta",
          provider: "WhatsApp Business Platform · número dedicado verificado",
          desc: "É o canal onde tudo chega à cliente e a você: cobrança automática, lembretes da agenda, nota pela conversa e a Controladoria IA respondendo na conversa.",
          unlocks: ["Cobrança automática disparada quando o pedido chega pelo WhatsApp", "Lembretes da Agenda de encomendas e avisos da Controladoria enviados sozinhos", "Nota pela conversa e a IA respondendo com os números da loja"],
          steps: [
            { t: "Separar um número dedicado e a conta Meta Business", d: "A API oficial usa um número próprio do sistema, verificado pela Meta, não é o seu WhatsApp pessoal nem o app comum." },
            { t: "Verificar o número na Meta", d: "A Meta confirma que o número é do seu negócio. É essa verificação que libera o envio automático." },
            { t: "Dar a sua permissão (opt-in) para receber os avisos", d: "Você aceita receber no seu número os avisos da IA e as confirmações, sem opt-in, a Meta não deixa enviar." },
            { t: "Aprovar os modelos de mensagem", d: "Cobrança, lembrete de encomenda, aviso de DAS: cada aviso proativo usa um modelo aprovado pela Meta, e tem custo por mensagem, que entra no preço do plano." }
          ],
          note: "Fora da janela de 24 horas da conversa, só modelo aprovado envia, é regra da Meta, e é por isso que os modelos são o último passo, não um detalhe.",
          section: "cobranca", sectionLabel: "Ver em Cobrança automática"
        }
      ];
      var intState = {};
      INTEGRATIONS.forEach(function (it) {
        var preDone = it.id === "mercadopago" ? 1 : 0;
        intState[it.id] = { done: it.steps.map(function (_, i) { return i < preDone; }), connected: false };
      });
      function intDoneCount(it) { return intState[it.id].done.filter(Boolean).length; }
      function intStatus(it) {
        var st = intState[it.id];
        if (st.connected) return { label: "Conectada ✓", cls: "ok" };
        if (intDoneCount(it) > 0) return { label: "Em conexão · " + intDoneCount(it) + " de " + it.steps.length + " passos", cls: "warn" };
        return { label: "Não conectada", cls: "bad" };
      }
      function renderIntegrations() {
        var grid = $("int-grid");
        if (!grid) return;
        var connectedCount = INTEGRATIONS.filter(function (it) { return intState[it.id].connected; }).length;
        var inProgress = INTEGRATIONS.filter(function (it) { return !intState[it.id].connected && intDoneCount(it) > 0; }).length;
        var stats = $("int-stats");
        if (stats) stats.innerHTML =
          "<div><b>" + connectedCount + " de " + INTEGRATIONS.length + "</b><span>Conectadas</span></div>" +
          "<div><b>" + inProgress + "</b><span>Em conexão</span></div>" +
          "<div><b>" + (INTEGRATIONS.length - connectedCount - inProgress) + "</b><span>Faltam conectar</span></div>";
        var lbl = $("int-progress-label"); if (lbl) lbl.textContent = connectedCount + " de " + INTEGRATIONS.length + " conectadas";
        var fill = $("int-bar-fill"); if (fill) fill.style.width = (connectedCount / INTEGRATIONS.length * 100) + "%";
        var bar = $("int-bar"); if (bar) bar.setAttribute("aria-valuenow", String(connectedCount));
        var nextEl = $("int-next");
        if (nextEl) {
          var nextInt = INTEGRATIONS.filter(function (it) { return !intState[it.id].connected; })[0];
          nextEl.textContent = nextInt
            ? "Próxima conexão sugerida: " + nextInt.name + ", " + (intDoneCount(nextInt) ? "faltam " + (nextInt.steps.length - intDoneCount(nextInt)) + " passo(s) no cartão dela, aqui embaixo." : "começa pelo passo 1 no cartão dela, aqui embaixo.")
            : "Tudo conectado, DAS, nota, banco, pagamento e WhatsApp trabalhando juntos, sem nenhuma ponta solta.";
        }
        grid.innerHTML = "";
        INTEGRATIONS.forEach(function (it) {
          var st = intState[it.id];
          var status = intStatus(it);
          var nextStep = st.done.indexOf(false);
          var card = document.createElement("article");
          card.className = "int-card" + (st.connected ? " connected" : "");
          card.setAttribute("aria-label", "Integração " + it.name);
          var stepsHtml = it.steps.map(function (s, i) {
            var done = st.done[i];
            var cls = done ? "done" : (i === nextStep && !st.connected ? "next" : (st.connected ? "done" : "locked"));
            var cta = done || st.connected ? "Feito ✓" : (i === nextStep ? "Fazer este passo →" : "Depois do passo " + i);
            return '<li><button type="button" class="int-step ' + cls + '" data-int-step="' + it.id + ":" + i + '"' + (done || st.connected || i !== nextStep ? " disabled" : "") + '><span class="n" aria-hidden="true">' + (done || st.connected ? "✓" : String(i + 1)) + '</span><span class="s-main"><b>' + esc(s.t) + "</b><span>" + esc(s.d) + '</span></span><span class="s-cta">' + cta + "</span></button></li>";
          }).join("");
          card.innerHTML =
            '<div class="int-head"><span class="i-ico" aria-hidden="true">' + iconSvg(it.icon) + '</span><div class="i-main"><b>' + esc(it.name) + "</b><span>" + esc(it.provider) + '</span></div><span class="st-pill ' + status.cls + '">' + status.label + "</span></div>" +
            '<p class="int-desc">' + esc(it.desc) + "</p>" +
            '<div class="int-unlocks"><b><svg class="ic" aria-hidden="true"><use href="#i-unlock"/></svg> O que ela libera no app</b><ul>' + it.unlocks.map(function (u) { return "<li>" + esc(u) + "</li>"; }).join("") + "</ul></div>" +
            '<ol class="int-steps">' + stepsHtml + "</ol>" +
            (st.connected
              ? '<p style="margin:0;font-size:.92rem"><strong>✓ Conectada</strong>: já está valendo nas seções que dependem dela.</p>'
              : '<p style="margin:0;font-size:.92rem;color:var(--ink-soft)">Faz um passo por vez, na ordem, o próximo passo liberado está destacado. Concluiu todos, ela conecta sozinha.</p>') +
            '<div class="int-actions">' +
              '<button type="button" class="btn btn-vinho" data-int-go="' + it.id + '" style="min-height:44px">' + esc(it.sectionLabel) + "</button>" +
              (st.connected || intDoneCount(it) > 0 ? '<button type="button" class="btn btn-line" data-int-reset="' + it.id + '" style="min-height:44px;color:var(--ink)">' + (st.connected ? "Desconectar" : "Recomeçar os passos") + "</button>" : "") +
            "</div>" +
            '<p class="int-note"><svg class="ic" aria-hidden="true"><use href="#i-flask"/></svg> ' + esc(it.note) + "</p>";
          grid.appendChild(card);
        });
        grid.querySelectorAll("[data-int-step]").forEach(function (b) {
          b.addEventListener("click", function () {
            var parts = b.getAttribute("data-int-step").split(":");
            var it = INTEGRATIONS.filter(function (x) { return x.id === parts[0]; })[0];
            var idx = parseInt(parts[1], 10);
            if (!it || intState[it.id].done[idx]) return;
            intState[it.id].done[idx] = true;
            if (intState[it.id].done.every(Boolean)) {
              intState[it.id].connected = true;
              logEvent("plug", "Integração conectada: " + it.name, "Passo a passo de conexão concluído: " + it.unlocks[0].charAt(0).toLowerCase() + it.unlocks[0].slice(1) + ". (Conexão simulada no protótipo; no app real, a autorização acontece na tela oficial do serviço.)");
              toast(it.name + " conectada ✓, o que ela libera já está valendo no painel.", null, "plug");
            } else {
              toast("Passo " + (idx + 1) + " de " + it.steps.length + " feito ✓, " + it.name + ": próximo passo liberado.");
            }
            renderIntegrations();
          });
        });
        grid.querySelectorAll("[data-int-go]").forEach(function (b) {
          b.addEventListener("click", function () {
            var it = INTEGRATIONS.filter(function (x) { return x.id === b.getAttribute("data-int-go"); })[0];
            if (it) { showPanelSection(it.section); window.scrollTo({ top: 0, behavior: smoothBehavior() }); }
          });
        });
        grid.querySelectorAll("[data-int-reset]").forEach(function (b) {
          b.addEventListener("click", function () {
            var it = INTEGRATIONS.filter(function (x) { return x.id === b.getAttribute("data-int-reset"); })[0];
            if (!it) return;
            var wasConnected = intState[it.id].connected;
            intState[it.id] = { done: it.steps.map(function () { return false; }), connected: false };
            if (wasConnected) logEvent("plug", "Integração desconectada: " + it.name, "A conexão foi desligada pela lojista: o que dependia dela volta a ser manual até conectar de novo. O histórico não foi apagado. (Simulação no protótipo.)");
            toast(wasConnected ? it.name + " desconectada, o que dependia dela volta a ser manual." : "Passos de " + it.name + " reiniciados.");
            renderIntegrations();
          });
        });
      }

      /* ---------- Divulgação automática (Instagram) + Estoque & produção ----------
         Divulgação: cada mudança real do catálogo (produto publicado no
         formulário de Produtos, preço alterado, peça que volta na produção)
         entra numa fila com post/story já montados — legenda, foto, preço e
         link do catálogo. Publicar/descartar muda o status na hora e fica
         registrado em Cobrança automática (logEvent). No app real, a
         publicação usa a API oficial do Instagram com a conta profissional
         conectada (ressalva na seção).
         Estoque & produção: MATERIALS é a matéria-prima com mínimo; produzir
         consome a receita (RECIPES) e soma a peça em PRODUCTS — o mesmo
         estoque da vitrine, do PDV e da IA. Compra registrada repõe o
         material e lança a saída no caixa de verdade (caixaTx). */
      function igInsta() { var el = $("store-insta-display"); return el ? el.textContent.trim() : "@lualinz"; }
      function igTags(p) {
        var base = "#bijuteriasartesanais #feitoamao #salvador #modaartesanal";
        return base + " #" + String(p.cat || "catalogo").toLowerCase().replace(/\s+/g, "");
      }
      function igCaption(p, kind, extra) {
        if (kind === "story") {
          return "✨ " + (extra || "NOVIDADE") + " ✨\n" + p.name + ", " + fmt(p.price) + "\n👆 Toca no link e pede pelo catálogo\n" + igInsta();
        }
        return "✨ " + (extra || "NOVIDADE NA LOJA") + " ✨\n\n" + p.name + ", " + fmt(p.price) + "\n" + (p.desc || "") + "\n\nFeito à mão, peça por peça 💜\n🛒 Pede pelo catálogo: " + CATALOG_LINK + "\n📸 Segue a loja: " + igInsta() + "\n\n" + igTags(p);
      }
      var igSettings = { novo: true, preco: true, reposicao: false, promo: false };
      var igPublishedCount = 0;
      var igQueue = [];
      var igHistory = [
        { title: "Post no feed, Conjunto Borboleta Rosa", when: "Ontem, 19h02", detail: "Publicado sozinho pelo gatilho “produto em destaque”." },
        { title: "Story, Trio de Pulseiras Coloridas com link do catálogo", when: "Ontem, 19h05", detail: "Story com adesivo de link para a peça." }
      ];
      var igSeq = 1;
      function igEnqueue(p, kind, trigger, caption) {
        igQueue.unshift({ id: "ig" + (igSeq++) + "-" + Date.now(), kind: kind, trigger: trigger, productId: p.id, name: p.name, price: p.price, img: p.img, caption: caption });
        renderDivulgacao();
      }
      function renderDivulgacao() {
        var stats = $("ig-stats"); if (!stats) return;
        var handle = $("ig-handle"); if (handle) handle.textContent = igInsta();
        var onCount = Object.keys(igSettings).filter(function (k) { return igSettings[k]; }).length;
        stats.innerHTML =
          "<div><b>" + (12 + igPublishedCount) + "</b><span>Publicados no mês</span></div>" +
          "<div><b>" + igQueue.length + "</b><span>Na fila agora</span></div>" +
          "<div><b>" + onCount + " de 4</b><span>Gatilhos ligados</span></div>" +
          "<div><b>" + igHistory.length + "</b><span>Últimas publicações</span></div>";
        var next = $("ig-next");
        if (next) next.innerHTML = igQueue.length
          ? "<svg class='ic' aria-hidden='true'><use href='#i-clock'/></svg> <strong>Próxima publicação automática:</strong> “" + esc(igQueue[igQueue.length - 1].name) + "” (" + (igQueue[igQueue.length - 1].kind === "story" ? "story" : "post no feed") + "), hoje às 19h, se você não publicar ou descartar antes."
          : "<svg class='ic' aria-hidden='true'><use href='#i-check-circle'/></svg> <strong>Fila vazia:</strong> publica um produto novo em Produtos ou monta uma divulgação manual aqui embaixo, ela entra na fila na hora.";
        var q = $("ig-queue");
        if (q) {
          q.innerHTML = igQueue.length ? igQueue.map(function (it) {
            return '<article class="ig-card"><div class="ig-card-top"><span class="st-pill ' + (it.kind === "story" ? "warn" : "ok") + '">' + (it.kind === "story" ? "Story" : "Post no feed") + '</span><b>' + esc(it.name) + ", " + fmt(it.price) + '</b><span class="st-pill warn">' + esc(it.trigger) + '</span></div>' +
              '<div class="ig-preview"><img src="' + imgSrc(it.img) + '" alt=""><p class="ig-cap" style="margin:0">' + esc(it.caption) + '</p></div>' +
              '<p style="margin:10px 0 0;font-size:.87rem;color:var(--ink-soft)">Publica sozinho hoje às 19h · destino: ' + esc(igInsta()) + '</p>' +
              '<div class="ig-actions"><button type="button" class="primary" data-ig-publish="' + it.id + '">Publicar agora ✓</button><button type="button" data-ig-copy="' + it.id + '">Copiar legenda</button><button type="button" data-ig-discard="' + it.id + '">Descartar</button></div></article>';
          }).join("") : '<p class="log-empty">Nada na fila, quando um produto novo entrar no catálogo, o post e o story aparecem aqui já montados.</p>';
          q.querySelectorAll("[data-ig-publish]").forEach(function (b) {
            b.addEventListener("click", function () {
              var it = igQueue.filter(function (x) { return x.id === b.getAttribute("data-ig-publish"); })[0]; if (!it) return;
              igQueue = igQueue.filter(function (x) { return x.id !== it.id; });
              igPublishedCount++;
              igHistory.unshift({ title: (it.kind === "story" ? "Story" : "Post no feed") + ", " + it.name, when: "Agora mesmo", detail: "Publicado pela fila de divulgação (" + it.trigger.toLowerCase() + ") em " + igInsta() + ". (Simulação no protótipo.)" });
              logEvent("megaphone", "Divulgação publicada: " + it.name, (it.kind === "story" ? "Story" : "Post no feed") + " publicado em " + igInsta() + " pelo gatilho “" + it.trigger + "”. (Simulação no protótipo; no app real sai pela API oficial do Instagram.)");
              toast("Publicado em " + igInsta() + ", " + it.name + " ✓", null, "megaphone");
              renderDivulgacao();
            });
          });
          q.querySelectorAll("[data-ig-copy]").forEach(function (b) {
            b.addEventListener("click", function () {
              var it = igQueue.filter(function (x) { return x.id === b.getAttribute("data-ig-copy"); })[0];
              if (it) copyText(it.caption, "Legenda copiada: cola no Instagram para ajustar antes de postar.");
            });
          });
          q.querySelectorAll("[data-ig-discard]").forEach(function (b) {
            b.addEventListener("click", function () {
              igQueue = igQueue.filter(function (x) { return x.id !== b.getAttribute("data-ig-discard"); });
              toast("Divulgação descartada: ela não será publicada.");
              renderDivulgacao();
            });
          });
        }
        var h = $("ig-history");
        if (h) h.innerHTML = igHistory.map(function (x) {
          return '<div class="ig-hist"><span aria-hidden="true"><svg class="ic" aria-hidden="true"><use href="#i-check-circle"/></svg></span><div class="h-main"><b>' + esc(x.title) + '</b><span>' + esc(x.when) + " · " + esc(x.detail) + "</span></div></div>";
        }).join("");
        var sel = $("ig-manual-product");
        if (sel) {
          var curSel = sel.value;
          sel.innerHTML = PRODUCTS.filter(function (p) { return p.active; }).map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + ", " + fmt(p.price) + "</option>"; }).join("");
          if (curSel && productById(curSel)) sel.value = curSel;
        }
      }
      document.querySelectorAll("[data-ig-set]").forEach(function (b) {
        b.addEventListener("click", function () {
          var k = b.getAttribute("data-ig-set");
          igSettings[k] = !igSettings[k];
          b.setAttribute("aria-pressed", igSettings[k] ? "true" : "false");
          toast(igSettings[k] ? "Gatilho ligado: novas mudanças desse tipo entram na fila sozinhas." : "Gatilho desligado, esse tipo de mudança não divulga mais sozinho.");
          renderDivulgacao();
        });
      });
      /* Gatilho real: produto publicado no formulário de Produtos.
         Listener em captura guarda o nome digitado; o listener normal roda
         DEPOIS do cadastro original e confere se o produto entrou mesmo. */
      var igPendingName = "", igAnnounced = {};
      (function () {
        var btn = $("btn-add-product"); if (!btn) return;
        btn.addEventListener("click", function () { igPendingName = $("np-name").value.trim(); }, true);
        btn.addEventListener("click", function () {
          if (!igPendingName) return;
          var p = null;
          for (var i = 0; i < PRODUCTS.length; i++) { if (PRODUCTS[i].name === igPendingName && !igAnnounced[PRODUCTS[i].id]) { p = PRODUCTS[i]; break; } }
          igPendingName = "";
          if (!p) return;
          igAnnounced[p.id] = true;
          igPriceSnap[p.id] = p.price;
          var sel = $("ig-manual-product"); if (sel) sel.innerHTML = "";
          if (igSettings.novo) {
            igEnqueue(p, "post", "Produto novo", igCaption(p, "post"));
            igEnqueue(p, "story", "Produto novo", igCaption(p, "story"));
            logEvent("megaphone", "Divulgação automática criada: " + p.name, "Produto novo no catálogo gerou post + story na fila de divulgação, com foto, preço e link. Publica sozinho às 19h ou na hora, pela seção Divulgação automática.");
            toast(p.name + " publicado, e o post + story já entraram na fila de divulgação.", null, "megaphone");
          }
          renderDivulgacao();
        });
      })();
      /* Gatilho de preço: compara os preços a cada abertura da seção. */
      var igPriceSnap = {};
      PRODUCTS.forEach(function (p) { igPriceSnap[p.id] = p.price; });
      function igWatchPrices() {
        PRODUCTS.forEach(function (p) {
          if (igPriceSnap[p.id] !== undefined && igPriceSnap[p.id] !== p.price) {
            var old = igPriceSnap[p.id];
            if (igSettings.preco && p.active) {
              igEnqueue(p, "story", "Preço novo", "🏷️ PREÇO NOVO 🏷️\n" + p.name + "\nDe " + fmt(old) + " por " + fmt(p.price) + " 😍\n👆 Pede pelo catálogo no link\n" + igInsta());
              logEvent("megaphone", "Divulgação automática criada: preço novo de " + p.name, "O preço mudou de " + fmt(old) + " para " + fmt(p.price) + " e o story de preço novo entrou na fila de divulgação.");
            }
          }
          igPriceSnap[p.id] = p.price;
        });
      }
      /* Divulgação manual */
      var igManual = null;
      function igShowManual(kind) {
        var sel = $("ig-manual-product"); if (!sel || !sel.value) { toast("Escolhe um produto para divulgar."); return; }
        var p = productById(sel.value); if (!p) return;
        igManual = { product: p, kind: kind };
        setIconText($("ig-manual-title"), kind === "story" ? "phone" : "megaphone", (kind === "story" ? "Story pronto: " : "Post pronto, ") + p.name);
        $("ig-manual-img").src = p.img;
        $("ig-manual-cap").textContent = igCaption(p, kind, kind === "story" ? "OLHA ISSO" : "DESTAQUE DA LOJA");
        var open = $("ig-manual-open"); if (open) open.href = "https://www.instagram.com/" + igInsta().replace("@", "");
        $("ig-manual-box").classList.remove("hidden");
      }
      var bmp = $("btn-ig-manual-post"); if (bmp) bmp.addEventListener("click", function () { igShowManual("post"); });
      var bms = $("btn-ig-manual-story"); if (bms) bms.addEventListener("click", function () { igShowManual("story"); });
      var bmc = $("btn-ig-manual-copy"); if (bmc) bmc.addEventListener("click", function () { if (igManual) copyText(igCaption(igManual.product, igManual.kind, igManual.kind === "story" ? "OLHA ISSO" : "DESTAQUE DA LOJA"), "Legenda copiada, cola no Instagram."); });
      var bmq = $("btn-ig-manual-queue"); if (bmq) bmq.addEventListener("click", function () {
        if (!igManual) return;
        igEnqueue(igManual.product, igManual.kind, "Manual", igCaption(igManual.product, igManual.kind, igManual.kind === "story" ? "OLHA ISSO" : "DESTAQUE DA LOJA"));
        toast("Na fila ✓: publica sozinho às 19h ou agora, na fila aqui em cima.");
      });

      /* ----- Estoque & produção: matéria-prima, receitas e compras ----- */
      var MATERIALS = [
        { id: "cristais-roxos", name: "Cristais roxos 6mm", qty: 120, unit: "un", min: 100, cost: 0.18, supplier: "Shopee, loja de miçangas", step: 10 },
        { id: "cristais-rosa", name: "Cristais rosa 6mm", qty: 260, unit: "un", min: 100, cost: 0.18, supplier: "Shopee, loja de miçangas", step: 10 },
        { id: "cristais-verde", name: "Cristais verde-água 6mm", qty: 200, unit: "un", min: 100, cost: 0.18, supplier: "Shopee, loja de miçangas", step: 10 },
        { id: "perolas", name: "Pérolas 6mm", qty: 40, unit: "un", min: 80, cost: 0.22, supplier: "Shopee, loja de miçangas", step: 10 },
        { id: "micangas-douradas", name: "Miçangas douradas 3mm/4mm", qty: 90, unit: "g", min: 50, cost: 0.30, supplier: "Shopee, loja de miçangas", step: 5 },
        { id: "micangas-coloridas", name: "Miçangas coloridas 3mm", qty: 25, unit: "g", min: 60, cost: 0.28, supplier: "Shopee, loja de miçangas", step: 5 },
        { id: "fechos", name: "Fechos lagosta dourados", qty: 6, unit: "un", min: 20, cost: 1.90, supplier: "Shopee, metais p/ bijuteria", step: 1 },
        { id: "ganchos", name: "Ganchos de brinco dourados", qty: 4, unit: "pares", min: 10, cost: 1.20, supplier: "Shopee, metais p/ bijuteria", step: 1 },
        { id: "corrente", name: "Corrente extensora dourada", qty: 3, unit: "m", min: 5, cost: 6.50, supplier: "Shopee, metais p/ bijuteria", step: 0.5 },
        { id: "fio", name: "Fio de nylon 0,25mm", qty: 40, unit: "m", min: 20, cost: 0.45, supplier: "Armarinho local, Salvador", step: 1 }
      ];
      var RECIPES = {
        "uva": [{ mat: "cristais-roxos", qty: 24 }, { mat: "micangas-douradas", qty: 6 }, { mat: "fechos", qty: 1 }, { mat: "corrente", qty: 0.15 }, { mat: "fio", qty: 0.5 }],
        "borboleta": [{ mat: "cristais-rosa", qty: 20 }, { mat: "perolas", qty: 8 }, { mat: "fechos", qty: 1 }, { mat: "fio", qty: 0.5 }],
        "perolas": [{ mat: "perolas", qty: 22 }, { mat: "micangas-douradas", qty: 5 }, { mat: "fechos", qty: 1 }, { mat: "fio", qty: 0.5 }],
        "verde-agua": [{ mat: "cristais-verde", qty: 18 }, { mat: "micangas-douradas", qty: 4 }, { mat: "fechos", qty: 1 }, { mat: "fio", qty: 0.5 }],
        "pulseiras": [{ mat: "micangas-coloridas", qty: 12 }, { mat: "micangas-douradas", qty: 3 }, { mat: "fio", qty: 0.9 }],
        "brinco-flor": [{ mat: "cristais-rosa", qty: 10 }, { mat: "perolas", qty: 2 }, { mat: "ganchos", qty: 1 }, { mat: "fio", qty: 0.3 }]
      };
      function matById(id) { for (var i = 0; i < MATERIALS.length; i++) if (MATERIALS[i].id === id) return MATERIALS[i]; return null; }
      function mqty(v) { return String(Math.round(v * 100) / 100).replace(".", ","); }
      function matStatus(m) {
        if (m.qty <= 0) return { cls: "bad", label: "Esgotado" };
        if (m.min > 0 && m.qty < m.min) return m.qty <= m.min / 2 ? { cls: "bad", label: "Crítico, repor já" } : { cls: "warn", label: "Abaixo do mínimo" };
        if (m.min > 0 && m.qty === m.min) return { cls: "warn", label: "No mínimo" };
        return { cls: "ok", label: "Ok" };
      }
      function recipeFor(p) {
        if (RECIPES[p.id]) return RECIPES[p.id];
        var r = [];
        if (matById("fechos")) r.push({ mat: "fechos", qty: 1 });
        if (matById("fio")) r.push({ mat: "fio", qty: 0.5 });
        return r;
      }
      function renderEstoque() {
        var stats = $("stk-stats"); if (!stats) return;
        var lowP = PRODUCTS.filter(function (p) { return p.active && p.stock < 3; });
        var lowM = MATERIALS.filter(function (m) { return m.min > 0 && m.qty < m.min; });
        var totalPecas = PRODUCTS.filter(function (p) { return p.active; }).reduce(function (s, p) { return s + p.stock; }, 0);
        var valorMat = MATERIALS.reduce(function (s, m) { return s + m.qty * m.cost; }, 0);
        stats.innerHTML =
          "<div><b>" + totalPecas + "</b><span>Peças prontas</span></div>" +
          "<div><b>" + lowP.length + "</b><span>Peças no limite</span></div>" +
          "<div><b>" + lowM.length + "</b><span>Materiais para repor</span></div>" +
          "<div><b>" + fmt(valorMat) + "</b><span>Em matéria-prima</span></div>";
        var alertBox = $("stk-alert");
        if (alertBox) {
          if (lowM.length || lowP.length) {
            alertBox.innerHTML = '<div class="alert-item"><span class="a-ico" aria-hidden="true"><svg class="ic" aria-hidden="true"><use href="#i-alert"/></svg></span><p><strong>Precisa de atenção antes de acabar:</strong>' +
              lowM.map(function (m) { return esc(m.name) + ", só " + mqty(m.qty) + " " + esc(m.unit) + " (mínimo " + mqty(m.min) + ")"; }).join(" · ") +
              (lowM.length && lowP.length ? " · " : "") +
              lowP.map(function (p) { return esc(p.name) + ", " + p.stock + " peça(s) pronta(s)"; }).join(" · ") +
              '. A lista de compras aqui embaixo já está montada com essas faltas.</p></div>';
          } else {
            alertBox.innerHTML = '<div class="alert-item info"><span class="a-ico" aria-hidden="true"><svg class="ic" aria-hidden="true"><use href="#i-check-circle"/></svg></span><p><strong>Estoque tranquilo:</strong> nenhuma peça no limite e nenhum material abaixo do mínimo. A IA avisa sozinha quando algo chegar perto de acabar.</p></div>';
          }
        }
        var sp = $("stk-products");
        if (sp) {
          sp.innerHTML = '<table class="mini-table" aria-label="Estoque de peças prontas"><thead><tr><th>Peça</th><th>Status</th><th class="num">Estoque</th></tr></thead><tbody>' +
            PRODUCTS.map(function (p) {
              var st = !p.active ? '<span class="st-pill warn">Pausado</span>' : (p.stock <= 0 ? '<span class="st-pill bad">Esgotado</span>' : (p.stock < 3 ? '<span class="st-pill warn">Abaixo do mínimo</span>' : '<span class="st-pill ok">Ok</span>'));
              return "<tr><td>" + esc(p.name) + "<br><span style='color:var(--ink-soft);font-size:.84rem'>" + fmt(p.price) + '</span></td><td>' + st + '</td><td class="num"><span class="stepper"><button type="button" data-stk-dec="' + p.id + '" aria-label="Tirar 1 de ' + esc(p.name) + '">−</button><output>' + p.stock + '</output><button type="button" data-stk-inc="' + p.id + '" aria-label="Somar 1 em ' + esc(p.name) + '">+</button></span></td></tr>';
            }).join("") + "</tbody></table>" +
            '<p style="margin:8px 0 0;font-size:.88rem;color:var(--ink-soft)">Vendeu no catálogo ou no PDV, baixa sozinho daqui também, é um estoque só.</p>';
          sp.querySelectorAll("[data-stk-inc],[data-stk-dec]").forEach(function (b) {
            b.addEventListener("click", function () {
              var id = b.getAttribute("data-stk-inc") || b.getAttribute("data-stk-dec");
              var p = productById(id); if (!p) return;
              var before = p.stock;
              p.stock = Math.max(0, p.stock + (b.hasAttribute("data-stk-inc") ? 1 : -1));
              renderGrid(); renderAdmin(); renderStats(); renderEstoquePDV(); renderEstoque();
              if (igSettings.reposicao && before <= 2 && p.stock > 2 && p.active) {
                igEnqueue(p, "post", "Voltou ao estoque", igCaption(p, "post", "VOLTOU AO ESTOQUE"));
                toast(p.name + " ajustado, e o post “voltou ao estoque” entrou na fila de divulgação.");
              }
            });
          });
        }
        var ml = $("mat-list");
        if (ml) {
          ml.innerHTML = MATERIALS.map(function (m) {
            var st = matStatus(m);
            return '<div class="mat-row"><div class="m-info"><b>' + esc(m.name) + '</b><span>Mínimo: ' + mqty(m.min) + " " + esc(m.unit) + " · custo " + fmt(m.cost) + "/" + esc(m.unit) + (m.supplier ? " · " + esc(m.supplier) : "") + '</span></div><span class="st-pill ' + st.cls + '">' + st.label + '</span><span class="stepper"><button type="button" data-mat-dec="' + m.id + '" aria-label="Diminuir ' + esc(m.name) + '">−</button><output>' + mqty(m.qty) + " " + esc(m.unit) + '</output><button type="button" data-mat-inc="' + m.id + '" aria-label="Aumentar ' + esc(m.name) + '">+</button></span></div>';
          }).join("");
          ml.querySelectorAll("[data-mat-inc],[data-mat-dec]").forEach(function (b) {
            b.addEventListener("click", function () {
              var m = matById(b.getAttribute("data-mat-inc") || b.getAttribute("data-mat-dec")); if (!m) return;
              m.qty = Math.max(0, Math.round((m.qty + (b.hasAttribute("data-mat-inc") ? m.step : -m.step)) * 100) / 100);
              renderEstoque();
            });
          });
        }
        var bl = $("buy-list");
        if (bl) {
          var deficits = MATERIALS.filter(function (m) { return m.min > 0 && m.qty < m.min; }).map(function (m) {
            var need = Math.round((m.min * 2 - m.qty) * 100) / 100;
            return { m: m, need: need, cost: need * m.cost };
          });
          var totalBuy = deficits.reduce(function (s, d) { return s + d.cost; }, 0);
          bl.innerHTML = deficits.length
            ? deficits.map(function (d) { return '<div class="buy-row"><span>' + esc(d.m.name) + ", comprar <strong>" + mqty(d.need) + " " + esc(d.m.unit) + "</strong> (tem " + mqty(d.m.qty) + ", mínimo " + mqty(d.m.min) + ")</span><b>" + fmt(d.cost) + "</b></div>"; }).join("") +
              '<div class="buy-row"><span><strong>Total estimado da compra</strong></span><b>' + fmt(totalBuy) + "</b></div>"
            : '<p class="log-empty">Nada para comprar agora, nenhum material abaixo do mínimo. <svg class="ic" aria-hidden="true"><use href="#i-party"/></svg></p>';
        }
        var bm = $("buy-mat");
        if (bm) {
          var cur = bm.value;
          bm.innerHTML = MATERIALS.map(function (m) { return '<option value="' + m.id + '">' + esc(m.name) + " (tem " + mqty(m.qty) + " " + esc(m.unit) + ")</option>"; }).join("");
          if (cur && matById(cur)) bm.value = cur;
        }
        var pp = $("prod-product");
        if (pp) {
          var curP = pp.value;
          pp.innerHTML = PRODUCTS.filter(function (p) { return p.active; }).map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + " (" + p.stock + " prontas)</option>"; }).join("");
          if (curP && productById(curP)) pp.value = curP;
          renderRecipe();
        }
      }
      function renderRecipe() {
        var box = $("prod-recipe"); if (!box) return;
        var sel = $("prod-product"); if (!sel || !sel.value) { box.innerHTML = "<b>Receita da peça</b><ul><li>Sem produto ativo para produzir.</li></ul>"; return; }
        var p = productById(sel.value); if (!p) return;
        var qty = parseInt(($("prod-qty") || {}).value, 10); if (isNaN(qty) || qty < 1) qty = 1;
        var rec = recipeFor(p);
        box.innerHTML = "<b>Receita, " + esc(p.name) + " × " + qty + "</b>" + (rec.length
          ? "<ul>" + rec.map(function (r) { var m = matById(r.mat); if (!m) return ""; var need = Math.round(r.qty * qty * 100) / 100; var ok = m.qty >= need; return "<li>" + esc(m.name) + ": precisa <strong>" + mqty(need) + " " + esc(m.unit) + "</strong> · tem " + mqty(m.qty) + " " + (ok ? " ✓" : " <svg class='ic' aria-hidden='true'><use href='#i-alert'/></svg> <strong>falta " + mqty(Math.round((need - m.qty) * 100) / 100) + "</strong>") + "</li>"; }).join("") + "</ul>"
          : "<ul><li>Sem receita de material cadastrada para esta peça, a produção só soma a peça pronta.</li></ul>");
      }
      var pq = $("prod-qty"); if (pq) pq.addEventListener("input", renderRecipe);
      var pps = $("prod-product"); if (pps) pps.addEventListener("change", renderRecipe);
      var btnProduce = $("btn-produce");
      if (btnProduce) btnProduce.addEventListener("click", function () {
        var sel = $("prod-product"); if (!sel || !sel.value) { toast("Escolhe a peça para produzir."); return; }
        var p = productById(sel.value); if (!p) return;
        var qty = parseInt($("prod-qty").value, 10);
        if (isNaN(qty) || qty < 1) { toast("Coloca a quantidade a produzir (mínimo 1)."); $("prod-qty").focus(); return; }
        var rec = recipeFor(p);
        var missing = [];
        rec.forEach(function (r) { var m = matById(r.mat); if (!m) return; var need = Math.round(r.qty * qty * 100) / 100; if (m.qty < need) missing.push({ m: m, falta: Math.round((need - m.qty) * 100) / 100 }); });
        var box = $("prod-result");
        if (missing.length) {
          box.classList.remove("hidden");
          box.innerHTML = "<b><svg class='ic' aria-hidden='true'><use href='#i-alert'/></svg> Falta material para produzir " + qty + "× " + esc(p.name) + "</b><ul style='margin:8px 0 0;padding-left:18px;font-size:.93rem'>" +
            missing.map(function (x) { return "<li>" + esc(x.m.name) + ", faltam " + mqty(x.falta) + " " + esc(x.m.unit) + " (já está na lista de compras)</li>"; }).join("") + "</ul>" +
            "<p style='margin:8px 0 0;font-size:.92rem'>Registra a compra aqui embaixo e tenta de novo, ou produz menos unidades desta vez.</p>";
          toast("Falta material: confere o que comprar na lista de compras.");
          renderEstoque();
          return;
        }
        var before = p.stock;
        rec.forEach(function (r) { var m = matById(r.mat); if (m) m.qty = Math.round((m.qty - r.qty * qty) * 100) / 100; });
        p.stock += qty;
        renderGrid(); renderAdmin(); renderStats(); renderEstoquePDV(); renderEstoque();
        logEvent("wrench", "Produção concluída: " + qty + "× " + p.name, "A receita baixou a matéria-prima e as peças entraram no estoque da vitrine (" + p.stock + " prontas agora).");
        var queued = false;
        if (igSettings.reposicao && before <= 2 && p.stock > 2) { igEnqueue(p, "post", "Voltou ao estoque", igCaption(p, "post", "VOLTOU AO ESTOQUE")); queued = true; }
        box.classList.remove("hidden");
        box.innerHTML = "<b><svg class='ic' aria-hidden='true'><use href='#i-check-circle'/></svg> Produção registrada: " + qty + "× " + esc(p.name) + "</b>" +
          "<p style='margin:6px 0 0;font-size:.93rem'>Materiais consumidos: " + (rec.length ? rec.map(function (r) { var m = matById(r.mat); return m ? esc(m.name) + " −" + mqty(Math.round(r.qty * qty * 100) / 100) + " " + esc(m.unit) : ""; }).filter(Boolean).join(" · ") : "nenhum (sem receita)") + ".</p>" +
          "<p style='margin:4px 0 0;font-size:.93rem'>Estoque da peça agora: <strong>" + p.stock + " unidades</strong>." + (queued ? " O post “voltou ao estoque” entrou na fila de divulgação <svg class='ic' aria-hidden='true'><use href='#i-megaphone'/></svg>" : "") + "</p>";
        toast(qty + "× " + p.name + " produzidas, estoque atualizado em todo o app ✓", null, "wrench");
      });
      var btnMatAdd = $("btn-mat-add");
      if (btnMatAdd) btnMatAdd.addEventListener("click", function () {
        var name = $("mat-name").value.trim();
        if (!name) { toast("Dá um nome ao material para cadastrar."); $("mat-name").focus(); return; }
        var unit = $("mat-unit").value;
        var qty = parseFloat(String($("mat-qty").value).replace(",", ".")); if (isNaN(qty) || qty < 0) qty = 0;
        var min = parseFloat(String($("mat-min").value).replace(",", ".")); if (isNaN(min) || min < 0) min = 0;
        var cost = parseFloat(String($("mat-cost").value).replace(",", ".")); if (isNaN(cost) || cost < 0) cost = 0;
        MATERIALS.push({ id: "mat" + Date.now(), name: name, qty: qty, unit: unit, min: min, cost: cost, supplier: $("mat-supplier").value.trim(), step: unit === "g" ? 5 : (unit === "m" ? 0.5 : 1) });
        $("mat-name").value = ""; $("mat-qty").value = ""; $("mat-min").value = ""; $("mat-cost").value = ""; $("mat-supplier").value = "";
        renderEstoque();
        toast(name + " cadastrado, já entra no controle e nos avisos de mínimo.", null, "spool");
      });
      var btnBuyCopy = $("btn-buy-copy");
      if (btnBuyCopy) btnBuyCopy.addEventListener("click", function () {
        var deficits = MATERIALS.filter(function (m) { return m.min > 0 && m.qty < m.min; });
        if (!deficits.length) { toast("A lista está vazia: nada abaixo do mínimo agora."); return; }
        var total = 0;
        var lines = deficits.map(function (m) { var need = Math.round((m.min * 2 - m.qty) * 100) / 100; total += need * m.cost; return "• " + m.name + ": " + mqty(need) + " " + m.unit + " (≈ " + fmt(need * m.cost) + ")"; });
        copyText("Oi! Preciso de um orçamento destes materiais para a " + storeName + ":\n" + lines.join("\n") + "\nTotal estimado: " + fmt(total) + "\nObrigada!", "Lista de compras copiada: cola no WhatsApp ou no site do fornecedor.");
      });
      var btnBuyAdd = $("btn-buy-add");
      if (btnBuyAdd) btnBuyAdd.addEventListener("click", function () {
        var m = matById($("buy-mat").value); if (!m) { toast("Escolhe o material que chegou."); return; }
        var qty = parseFloat(String($("buy-qty").value).replace(",", "."));
        if (isNaN(qty) || qty <= 0) { toast("Coloca a quantidade que chegou."); $("buy-qty").focus(); return; }
        var value = parseFloat(String($("buy-value").value).replace(",", "."));
        m.qty = Math.round((m.qty + qty) * 100) / 100;
        if (!isNaN(value) && value > 0) {
          m.cost = Math.round((value / qty) * 100) / 100;
          caixaTx.unshift({ type: "out", desc: "Compra de material, " + m.name, value: value, method: $("buy-method").value, when: "Hoje" });
          renderCaixa();
        }
        logEvent("receipt", "Compra registrada: " + m.name, "Entraram " + mqty(qty) + " " + m.unit + " no estoque de matéria-prima" + (!isNaN(value) && value > 0 ? " e a saída de " + fmt(value) + " foi lançada no caixa." : "."));
        $("buy-qty").value = ""; $("buy-value").value = "";
        renderEstoque();
        toast("Compra registrada: " + m.name + " agora tem " + mqty(m.qty) + " " + m.unit + " em estoque ✓", null, "receipt");
      });
      document.querySelectorAll("[data-goto-section]").forEach(function (b) {
        b.addEventListener("click", function () { showPanelSection(b.getAttribute("data-goto-section")); window.scrollTo({ top: 0, behavior: smoothBehavior() }); });
      });
      /* A Controladoria também vigia a matéria-prima */
      var _rcPrevDiv = renderControladoria;
      renderControladoria = function () {
        _rcPrevDiv();
        var box = $("ctrl-notifs"); if (!box) return;
        var lowM = MATERIALS.filter(function (m) { return m.min > 0 && m.qty < m.min; });
        if (!lowM.length) return;
        var d = document.createElement("div");
        d.className = "notif-item proativa";
        d.innerHTML = '<span class="n-ico" aria-hidden="true"><svg class="ic" aria-hidden="true"><use href="#i-spool"/></svg></span><div style="flex:1;min-width:0"><b>Matéria-prima acabando: ' + esc(lowM[0].name) + '</b><p>Só ' + mqty(lowM[0].qty) + " " + esc(lowM[0].unit) + " (mínimo " + mqty(lowM[0].min) + ")" + (lowM.length > 1 ? ", e mais " + (lowM.length - 1) + " material(is) abaixo do mínimo" : "") + '. A lista de compras já está montada em Estoque &amp; produção.</p><span class="n-when">Proativo · produção</span></div>';
        box.appendChild(d);
      };
      /* A IA também responde sobre material e produção */
      var _aaPrevDiv = assistantAnswer;
      assistantAnswer = function (raw) {
        var q = String(raw || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        if (q.indexOf("material") !== -1 || q.indexOf("materia") !== -1 || q.indexOf("produz") !== -1 || q.indexOf("comprar") !== -1) {
          var lowM = MATERIALS.filter(function (m) { return m.min > 0 && m.qty < m.min; });
          if (!lowM.length) return "<p>Sua matéria-prima está tranquila: nenhum material abaixo do mínimo. Quando algo apertar, eu te aviso aqui e a lista de compras se monta sozinha em <strong>Estoque &amp; produção</strong>.</p>";
          var total = 0;
          var lis = lowM.map(function (m) { var need = Math.round((m.min * 2 - m.qty) * 100) / 100; total += need * m.cost; return "<li><strong>" + esc(m.name) + "</strong>, só " + mqty(m.qty) + " " + esc(m.unit) + " (mínimo " + mqty(m.min) + ") · comprar " + mqty(need) + " " + esc(m.unit) + " ≈ " + fmt(need * m.cost) + "</li>"; }).join("");
          return "<p>Olhei tua <strong>matéria-prima</strong> agora: " + lowM.length + (lowM.length === 1 ? " material está" : " materiais estão") + " abaixo do mínimo:</p><ul>" + lis + "</ul><p>Comprando tudo, sai por volta de <strong>" + fmt(total) + "</strong>, a lista completa, pronta para copiar e mandar ao fornecedor, está em <strong>Estoque &amp; produção</strong>. Sem repor, a produção das peças que usam esses materiais para em poucos dias.</p>" + '<div class="ai-actions"><button type="button" data-ai-action="abrir-produtos">Ver produtos</button></div>';
        }
        return _aaPrevDiv(raw);
      };
      /* Abrir as seções novas sempre com os números frescos (+ vigia de preço) */
      var _spsPrevDiv = showPanelSection;
      showPanelSection = function (id) {
        _spsPrevDiv(id);
        if (id === "divulgacao") { igWatchPrices(); renderDivulgacao(); }
        if (id === "estoque") { renderEstoque(); }
      };
      /* Fila inicial de demonstração: a peça com selo “Novo” já gerou divulgação */
      (function () {
        var novo = PRODUCTS.filter(function (p) { return p.active && p.badge === "Novo"; })[0] || PRODUCTS[3];
        if (novo) { igAnnounced[novo.id] = true; igEnqueue(novo, "post", "Produto novo", igCaption(novo, "post")); }
      })();

      /* ---------- Processo de planos guiado ----------
         Escolher → comparar → pagar (Pix/cartão) → ativar, com upgrade.
         O plano vive na mesma variável do onboarding (obPlan), então
         escolher/ativar aqui marca a etapa 6 do onboarding, aparece no
         Perfil e vale para o painel inteiro. Pagamento é simulação
         observável desta sessão: nada é cobrado de verdade. */
      var plSelected = null;
      var plCycleSel = "mensal";
      var plPaySel = "pix";
      var plPaidOk = false;
      var plActivePlan = null;
      var plActiveCycle = null;
      function plPriceToday() {
        if (plSelected === "gratis") return "R$ 0: nada a pagar";
        if (plSelected === "diazero") return "R$ 0 hoje: Completo grátis por 6 meses";
        if (!plSelected) return "—";
        return plCycleSel === "anual" ? "R$ 149,00 hoje (12 meses)" : "R$ 14,90 hoje";
      }
      function plNextCharge() {
        if (plSelected === "gratis") return "Nunca: Grátis para sempre";
        if (plSelected === "diazero") return "Só no 7º mês: R$ 14,90/mês (aviso 15 dias antes)";
        if (!plSelected) return "—";
        return plCycleSel === "anual" ? "Daqui a 12 meses: R$ 149,00" : "Todo mês no mesmo dia: R$ 14,90";
      }
      function plSyncOb() {
        if (!plSelected) return;
        obPlan = plSelected;
        AppState.planSelected = plSelected;
        document.querySelectorAll("[data-ob-plan]").forEach(function (x) {
          var on = x.getAttribute("data-ob-plan") === obPlan;
          x.setAttribute("aria-pressed", on ? "true" : "false");
          var cta = x.querySelector(".ob-plan-cta");
          if (cta) cta.textContent = on ? "✓ Plano escolhido" : (x.getAttribute("data-ob-plan") === "gratis" ? "Escolher o Grátis" : x.getAttribute("data-ob-plan") === "completo" ? "Escolher o Completo" : "Escolher o Dia Zero");
        });
        if (typeof updateOnboarding === "function") updateOnboarding();
        if (typeof renderPerfil === "function") renderPerfil();
      }
      function renderPlanos() {
        if (!plSelected) plSelected = plActivePlan || obPlan || null;
        if (plSelected) AppState.planSelected = plSelected;
        document.querySelectorAll("[data-pl-plan]").forEach(function (b) {
          var on = b.getAttribute("data-pl-plan") === plSelected;
          b.setAttribute("aria-pressed", on ? "true" : "false");
          /* Trava do Dia Zero ligada ao cartão: sem CNPJ da abertura guiada, o cartão aparece bloqueado */
          var dzLocked = b.getAttribute("data-pl-plan") === "diazero" && !diaZeroEligible() && plActivePlan !== "diazero";
          b.classList.toggle("dz-locked", dzLocked);
          if (dzLocked) b.setAttribute("aria-disabled", "true"); else b.removeAttribute("aria-disabled");
          var cta = b.querySelector(".pl-cta");
          if (cta && dzLocked) setIconText(cta, "lock", "Bloqueado: requer CNPJ da abertura guiada");
          else if (cta) cta.textContent = on ? "✓ Plano selecionado" : (b.getAttribute("data-pl-plan") === "gratis" ? "Selecionar o Grátis" : b.getAttribute("data-pl-plan") === "completo" ? "Selecionar o Completo" : "Selecionar o Dia Zero");
        });
        document.querySelectorAll("[data-pl-cycle]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-pl-cycle") === plCycleSel ? "true" : "false"); });
        document.querySelectorAll("[data-pl-pay]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-pl-pay") === plPaySel ? "true" : "false"); });
        var isPaid = plSelected === "completo";
        $("pl-pay-paid").classList.toggle("hidden", !isPaid);
        $("pl-pay-free").classList.toggle("hidden", isPaid);
        $("pl-pay-pix").classList.toggle("hidden", plPaySel !== "pix");
        $("pl-pay-card").classList.toggle("hidden", plPaySel !== "cartao");
        $("pl-pay-intro").textContent = isPaid
          ? "Plano Completo selecionado: escolhe Pix (libera na hora) ou cartão. O valor aparece inteiro antes de confirmar, sem tarifa escondida."
          : plSelected ? "Este plano não cobra agora. A ativação é aqui ao lado, sem pedir cartão." : "Nenhum plano selecionado ainda, toca num plano no passo 1 para ver o pagamento e a ativação. Sem seleção, nada é cobrado.";
        $("pl-pay-free-txt").textContent = !plSelected
          ? "Nenhum plano selecionado: escolhe Grátis, Completo ou Dia Zero no passo 1. Sem seleção, nada é cobrado nem ativado."
          : plSelected === "diazero"
          ? (diaZeroEligible()
            ? "Dia Zero: teu CNPJ veio da abertura guiada ✓, o Completo fica grátis por 6 meses. Nenhum cartão é pedido agora: a primeira cobrança (R$ 14,90) só vem no 7º mês, com aviso 15 dias antes."
            : DIA_ZERO_BLOCK_MSG + ". Teu cadastro ainda não tem um CNPJ vindo da guiada, sem ele, a ativação do Dia Zero fica bloqueada. Grátis e Completo seguem liberados.")
          : "Plano Grátis: é só ativar aqui ao lado, nenhum cartão é pedido, hoje nem depois.";
        $("pl-pix-code").textContent = "000201-plano-" + (plCycleSel === "anual" ? "completo-anual-14900" : "completo-mensal-1490") + "-" + String(storeName || "loja").toLowerCase().replace(/\s+/g, "") + "-simulacao";
        var parc = $("pl-card-parc");
        if (parc) {
          var base = plCycleSel === "anual" ? 149 : 14.9;
          parc.innerHTML = [1, 2, 3].map(function (n) { return '<option value="' + n + '">' + n + "× de " + fmt(base / n) + " sem juros</option>"; }).join("");
        }
        $("pl-summary").innerHTML =
          "<div><span>Plano selecionado</span><b>" + (OB_PLANS[plSelected] ? esc(OB_PLANS[plSelected].name) : "—") + "</b></div>" +
          "<div><span>Ciclo</span><b>" + (plSelected === "completo" ? (plCycleSel === "anual" ? "Anual" : "Mensal") : plSelected === "diazero" ? "6 meses grátis → mensal" : "Sem ciclo") + "</b></div>" +
          "<div><span>Para pagar hoje</span><b>" + plPriceToday() + "</b></div>" +
          "<div><span>Próxima cobrança</span><b>" + plNextCharge() + "</b></div>" +
          "<div><span>Forma de pagamento</span><b>" + (isPaid ? (plPaySel === "pix" ? "Pix" : "Cartão de crédito") + (plPaidOk ? " · pagamento confirmado ✓" : " · aguardando confirmação") : "Nenhuma, sem cobrança agora") + "</b></div>";
        var act = $("btn-pl-activate");
        /* Trava do Dia Zero na ativação: selecionado sem CNPJ da abertura guiada, o botão fica desabilitado com o motivo */
        var dzBlockedSel = plSelected === "diazero" && !diaZeroEligible();
        if (plActivePlan === plSelected) { act.textContent = "✓ Este plano já está ativo"; }
        else if (plActivePlan) { act.textContent = plSelected === "gratis" ? "Voltar para o Grátis" : "Fazer upgrade e ativar o " + (OB_PLANS[plSelected] ? OB_PLANS[plSelected].name : "plano"); }
        else { act.textContent = "Ativar meu plano"; }
        if (!plSelected) { act.textContent = "Escolhe um plano para ativar"; act.disabled = true; } else { act.disabled = false; }
        if (dzBlockedSel) { setIconText(act, "lock", "Dia Zero bloqueado: falta o CNPJ da abertura guiada"); act.disabled = true; }
        $("pl-activate-hint").textContent = !plSelected
          ? "Nenhum plano selecionado: escolhe no passo 1 para liberar a ativação."
          : dzBlockedSel
          ? DIA_ZERO_BLOCK_MSG + ". A ativação só libera quando o CNPJ novo da abertura guiada estiver cadastrado."
          : plActivePlan === plSelected
          ? "Este é o seu plano ativo. Trocar de plano ou de forma de pagamento é aqui mesmo, sem perder nada."
          : isPaid && !plPaidOk ? "Para o Completo, confirma o pagamento ao lado primeiro (Pix ou cartão), a ativação libera na hora, sem esperar dia útil."
          : "Tudo pronto: ativar libera o plano na hora, marca a etapa do onboarding e aparece no seu Perfil.";
        var dzNote = $("pl-dz-note");
        if (dzNote) dzNote.innerHTML = diaZeroEligible()
          ? "<svg class='ic' aria-hidden='true'><use href='#i-gift'/></svg> <strong>Dia Zero disponível para você:</strong> teu CNPJ veio da abertura guiada, dá para ativar os 6 meses grátis do Completo."
          : "<svg class='ic' aria-hidden='true'><use href='#i-gift'/></svg> <strong>" + DIA_ZERO_BLOCK_MSG + ".</strong> Sem esse CNPJ, selecionar ou ativar o Dia Zero fica bloqueado, Grátis e Completo seguem liberados.";
        /* Banner do plano atual */
        if (plActivePlan) {
          $("pl-current-title").textContent = "Plano ativo: " + OB_PLANS[plActivePlan].name;
          $("pl-current-sub").textContent = plActivePlan === "gratis" ? "Você está no Grátis: catálogo, DAS, caixa e agenda liberados. O upgrade para o Completo está a 2 toques, quando precisar de nota e do financeiro completo."
            : plActivePlan === "diazero" ? "Dia Zero ativo: Completo liberado grátis por 6 meses. A primeira cobrança de R$ 14,90 só vem no 7º mês, com aviso antes."
            : "Completo ativo (" + (plActiveCycle === "anual" ? "anual · R$ 149/ano" : "mensal · R$ 14,90/mês") + "), todas as ferramentas liberadas: nota, financeiro, cobrança, estoque, divulgação e IA completa.";
          $("pl-current-badge").textContent = "✓ Ativo · " + OB_PLANS[plActivePlan].price;
        } else if (obPlan) {
          $("pl-current-title").textContent = "Plano escolhido: " + OB_PLANS[obPlan].name + ", falta ativar";
          $("pl-current-sub").textContent = "Você escolheu este plano no onboarding. Confirma o pagamento (se for pago) e ativa aqui para ele valer no painel inteiro.";
          $("pl-current-badge").textContent = "Escolhido · não ativo";
        } else {
          $("pl-current-title").textContent = "Nenhum plano ativo ainda";
          $("pl-current-sub").textContent = "Escolhe um plano aqui embaixo para ativar. Dá para começar no Grátis hoje e subir depois.";
          $("pl-current-badge").textContent = "Sem plano ativo";
        }
        /* Etapas do processo */
        var paidStepDone = !isPaid || plPaidOk;
        var stepsState = [!!plSelected, !!plSelected, paidStepDone, !!plActivePlan && plActivePlan === plSelected];
        for (var i = 0; i < 4; i++) {
          var el = $("pl-step-" + (i + 1)); if (!el) continue;
          el.classList.toggle("done", !!stepsState[i]);
          el.classList.remove("now");
        }
        var nowIdx = stepsState.indexOf(false);
        if (nowIdx >= 0) { var nowEl = $("pl-step-" + (nowIdx + 1)); if (nowEl) nowEl.classList.add("now"); }
        $("pl-next").textContent = plActivePlan && plActivePlan === plSelected
          ? "Processo completo: plano ativo e liberado no painel inteiro. Gerencia, troca ou faz upgrade quando quiser, aqui mesmo."
          : plSelected === "diazero" && !diaZeroEligible() ? "Próximo passo: completar a abertura guiada do MEI e cadastrar o CNPJ novo, só então o Dia Zero libera para ativar."
          : isPaid && !plPaidOk ? "Próximo passo: pagar o Completo por Pix ou cartão (passo 3), depois é só ativar."
          : plActivePlan ? "Próximo passo: ativar o plano selecionado para concluir a troca/upgrade (passo 4)."
          : !plSelected ? "Próximo passo: escolher um plano no passo 1, nenhum está selecionado."
          : "Próximo passo: " + (isPaid ? "pagar por Pix ou cartão e ativar." : "ativar o plano selecionado, sem pagamento agora.");
        /* Caixa de ativação */
        if (plActivePlan) {
          $("pl-activated").classList.remove("hidden");
          setIconText($("pl-activated-title"), "check-circle", "Plano ativo: " + OB_PLANS[plActivePlan].name);
          $("pl-activated-txt").textContent = "Liberado agora: " + (plActivePlan === "gratis" ? "catálogo + WhatsApp, DAS com guia e lembretes, caixa com Pix, agenda e abertura guiada." : "tudo do Grátis + NFS-e, DASN em 2 cliques, DRE e conciliação, cobrança completa, estoque & produção, divulgação automática, integrações e Controladoria IA completa.") + " A etapa Plano do onboarding está concluída e o Perfil já mostra seu plano.";
        } else {
          $("pl-activated").classList.add("hidden");
        }
        /* Leitura de upgrade a partir dos dados reais da loja */
        var activeCount = PRODUCTS.filter(function (p) { return p.active; }).length;
        var lowCount = PRODUCTS.filter(function (p) { return p.active && p.stock <= 2; }).length;
        var upBtn = $("btn-pl-upgrade");
        if (plActivePlan === "completo" || plActivePlan === "diazero") {
          $("pl-upgrade-txt").textContent = "Você já está no plano completo (" + activeCount + " produtos ativos na loja), nada a fazer agora. Se um dia precisar de equipe e contador, o caminho está desenhado em “Passar os concorrentes”, sem trocar de app.";
          if (upBtn) upBtn.style.display = "none";
        } else {
          if (upBtn) upBtn.style.display = "";
          $("pl-upgrade-txt").textContent = "Sua loja hoje: " + activeCount + " produto(s) ativo(s)" + (lowCount ? ", " + lowCount + " peça(s) no limite de estoque" : "") + " e o caixa rodando no Grátis. O sinal mais forte para subir é quando a nota fiscal e o financeiro completo começarem a fazer falta, no Completo eles já vêm juntos, por R$ 14,90 fixos.";
        }
      }
      function plActivate() {
        if (!plSelected) { toast("Escolhe um plano no passo 1 primeiro, nenhum plano está selecionado."); return; }
        if (plSelected === "diazero" && !diaZeroEligible()) { toast(DIA_ZERO_BLOCK_MSG + ".", null, "gift"); return; }
        if (plSelected === "completo" && !plPaidOk) { toast("Confirma o pagamento primeiro (Pix ou cartão, no passo 3), aí a ativação libera na hora."); var payBox = $("pl-pay-paid"); if (payBox) payBox.scrollIntoView({ behavior: smoothBehavior(), block: "center" }); return; }
        if (plSelected === "completo" && !plTermsAccepted()) { toast("Antes de ativar o plano pago, marca o aceite dos Termos de Uso e da Política de Privacidade no passo 3, os textos abrem ali mesmo.", null, "pen"); var ab = $("pl-accept-box"); if (ab) ab.scrollIntoView({ behavior: smoothBehavior(), block: "center" }); return; }
        var wasActive = plActivePlan;
        plActivePlan = plSelected;
        AppState.planActive = plActivePlan;
        AppState.planSelected = plSelected;
        plActiveCycle = plCycleSel;
        plSyncOb();
        if (typeof logEvent === "function") logEvent("gem", "Plano ativado: " + OB_PLANS[plActivePlan].name, wasActive && wasActive !== plActivePlan ? "Troca de plano feita no processo guiado, tudo que já estava cadastrado continua, só liberou o que faltava." : "Ativação pelo processo guiado de planos (" + plPriceToday() + ").");
        toast("Plano ativo: " + OB_PLANS[plActivePlan].name + ", liberado no painel inteiro ✓", null, "gem");
        renderPlanos();
        var box = $("pl-activated"); if (box) box.scrollIntoView({ behavior: smoothBehavior(), block: "center" });
      }
      /* Trava do Dia Zero na seleção: sem CNPJ da abertura guiada, o clique
         não seleciona o plano — mostra o motivo e aponta onde resolver. */
      function plDzBlockedFeedback() {
        toast(DIA_ZERO_BLOCK_MSG + ".", null, "gift");
        renderPlanos();
        var note = $("pl-dz-note");
        if (note) note.scrollIntoView({ behavior: smoothBehavior(), block: "center" });
      }
      document.querySelectorAll("[data-pl-plan]").forEach(function (b) {
        b.addEventListener("click", function () {
          var plan = b.getAttribute("data-pl-plan");
          if (plan === "diazero" && !diaZeroEligible()) { plDzBlockedFeedback(); return; }
          plSelected = plan; plPaidOk = false; plSyncOb(); renderPlanos(); toast("Plano selecionado: " + OB_PLANS[plSelected].name + ", confere a comparação e o pagamento aqui embaixo.");
        });
      });
      document.querySelectorAll("[data-pl-cycle]").forEach(function (b) {
        b.addEventListener("click", function () { plCycleSel = b.getAttribute("data-pl-cycle"); plPaidOk = false; renderPlanos(); });
      });
      document.querySelectorAll("[data-pl-pay]").forEach(function (b) {
        b.addEventListener("click", function () { plPaySel = b.getAttribute("data-pl-pay"); renderPlanos(); });
      });
      var plPixCopy = $("btn-pl-pix-copy"); if (plPixCopy) plPixCopy.addEventListener("click", function () { copyText($("pl-pix-code").textContent, "Pix copia e cola do plano copiado, paga no app do teu banco."); });
      var plPixPaid = $("btn-pl-pix-paid"); if (plPixPaid) plPixPaid.addEventListener("click", function () { plPaidOk = true; renderPlanos(); toast("Pagamento Pix confirmado (simulação), agora é só ativar o plano ✓", null, "bolt"); var a = $("btn-pl-activate"); if (a) a.scrollIntoView({ behavior: smoothBehavior(), block: "center" }); });
      var plCardPay = $("btn-pl-card-pay"); if (plCardPay) plCardPay.addEventListener("click", function () {
        var num = $("pl-card-num").value.replace(/\D/g, ""), nm = $("pl-card-name").value.trim(), exp = $("pl-card-exp").value.trim(), cvv = $("pl-card-cvv").value.trim();
        if (num.length < 12) { toast("Confere o número do cartão para pagar."); $("pl-card-num").focus(); return; }
        if (!nm) { toast("Coloca o nome como está no cartão."); $("pl-card-name").focus(); return; }
        if (!exp) { toast("Coloca a validade do cartão (MM/AA)."); $("pl-card-exp").focus(); return; }
        if (!cvv) { toast("Coloca o CVV do cartão."); $("pl-card-cvv").focus(); return; }
        plPaidOk = true; renderPlanos(); toast("Pagamento no cartão confirmado (simulação), agora é só ativar o plano ✓", null, "card"); var a2 = $("btn-pl-activate"); if (a2) a2.scrollIntoView({ behavior: smoothBehavior(), block: "center" });
      });
      var plActBtn = $("btn-pl-activate"); if (plActBtn) plActBtn.addEventListener("click", plActivate);
      var plUpBtn = $("btn-pl-upgrade"); if (plUpBtn) plUpBtn.addEventListener("click", function () { plSelected = "completo"; plPaidOk = false; plSyncOb(); renderPlanos(); toast("Upgrade selecionado: MEI Completo por R$ 14,90/mês, paga por Pix ou cartão e ativa, sem perder nada."); var p = $("pl-pay-paid"); if (p) p.scrollIntoView({ behavior: smoothBehavior(), block: "center" }); });
      var plChPay = $("btn-pl-change-pay"); if (plChPay) plChPay.addEventListener("click", function () { if (plActivePlan !== "completo" && plSelected !== "completo") { toast("Troca de forma de pagamento vale para plano pago, seleciona o Completo para ver Pix e cartão."); return; } plSelected = "completo"; renderPlanos(); var p2 = $("pl-pay-paid"); if (p2) p2.scrollIntoView({ behavior: smoothBehavior(), block: "center" }); toast("Escolhe a nova forma: Pix ou cartão, a troca vale a partir da próxima cobrança."); });
      var plDown = $("btn-pl-downgrade"); if (plDown) plDown.addEventListener("click", function () { plSelected = "gratis"; plActivePlan = "gratis"; AppState.planActive = "gratis"; plPaidOk = false; plSyncOb(); renderPlanos(); toast("Você voltou para o Grátis: loja, produtos e caixa continuam, sem apagar nada."); });
      var plCancel = $("btn-pl-cancel"); if (plCancel) plCancel.addEventListener("click", function () { plSelected = "gratis"; plActivePlan = "gratis"; AppState.planActive = "gratis"; plPaidOk = false; plSyncOb(); renderPlanos(); $("pl-manage-note").textContent = "Assinatura cancelada nesta simulação: a loja está no Grátis, com tudo que você cadastrou intacto. Para reativar o Completo, é só selecionar, pagar e ativar aqui em cima."; toast("Assinatura cancelada: você segue no Grátis, sem perder nada da loja."); });
      var _spsPrevPl = showPanelSection;
      showPanelSection = function (id) { _spsPrevPl(id); if (id === "planos") renderPlanos(); };
      setInterval(function () { var sec = document.querySelector('[data-panel-section="planos"]'); if (sec && sec.classList.contains("open")) renderPlanos(); }, 1500);
      renderPlanos();

      /* ---------- Limites dos planos — o protótipo se comporta como real ----------
         Regra vigente nesta sessão:
         · Sem plano pago ativo, vale o GRÁTIS (R$ 0): catálogo com até 5
           produtos ativos, 1 negócio só no perfil, DAS com guia e alerta —
           e SEM NFS-e, DASN, cobrança automática, divulgação automática,
           IA controladoria, integrações, DRE/financeiro completo e
           estoque & produção. Atingiu o limite, bloqueia com convite de
           upgrade (nada é apagado; o que já está no ar continua).
         · MEI COMPLETO (R$ 14,90/mês ou R$ 149/ano): tudo liberado,
           produtos ilimitados e 2 empreendimentos no mesmo perfil.
         · DIA ZERO: o Completo grátis por 6 meses para CNPJ novo, com
           contagem regressiva; ao fim dos 6 meses, vira Completo pago. */
      var PLAN_PRODUCT_LIMIT = 5;
      var PLAN_BIZ_LIMIT_FREE = 1;
      var PLAN_BIZ_LIMIT_FULL = 2;
      var GATED_SECTIONS = {
        notas: { name: "Notas fiscais, NFS-e", desc: "Emitir NFS-e pelo formulário, pela conversa no WhatsApp e automática quando o pagamento cai é do MEI Completo." },
        cobranca: { name: "Cobrança automática", desc: "Disparar link de pagamento + Pix sozinho quando o pedido chega (e confirmar o pago sem tocar) é do MEI Completo." },
        divulgacao: { name: "Divulgação automática", desc: "Produto novo, preço novo e reposição virando post e story no Instagram sozinhos é do MEI Completo." },
        assistente: { name: "Controladoria IA", desc: "Diagnóstico, plano passo a passo, avisos proativos e a IA respondendo no WhatsApp são do MEI Completo." },
        integracoes: { name: "Integrações guiadas", desc: "Conectar PGMEI, Emissor Nacional, Open Finance, Mercado Pago e WhatsApp passo a passo é do MEI Completo." },
        financas: { name: "Financeiro completo", desc: "DRE do mês, conciliação do extrato, fluxo projetado e pró-labore são do MEI Completo." },
        estoque: { name: "Estoque & produção", desc: "Matéria-prima com mínimo, produção por receita, lista de compras e PDV são do MEI Completo." }
      };
      var dzStart = null;        // quando o Dia Zero foi ativado (nesta sessão)
      var dzSimDays = 0;         // relógio simulado do protótipo (dias adiantados)
      var dzExpired = false;     // os 6 meses acabaram nesta sessão
      var dzToastShown = false;
      var gatesLastActive = "__init__";
      var gatesSig = "";
      function dzEndDate() { if (!dzStart) return null; var d = new Date(dzStart.getTime()); d.setMonth(d.getMonth() + 6); return d; }
      function dzNow() { return new Date(Date.now() + dzSimDays * 86400000); }
      function dzIsExpired() { var end = dzEndDate(); return !!(dzStart && plActivePlan === "diazero" && end && dzNow() >= end); }
      function planTier() {
        if (dzIsExpired()) return "full";
        return (plActivePlan === "completo" || plActivePlan === "diazero") ? "full" : "gratis";
      }
      function planActiveCount() { return PRODUCTS.filter(function (p) { return p.active; }).length; }
      function planBizCount() { var prof = PROFILES[currentProfileId]; return prof ? prof.businesses.length : 1; }
      function planPrimaryBiz() { var prof = PROFILES[currentProfileId]; return prof && prof.businesses.length ? prof.businesses[0] : currentThemeId; }
      function planFmtDate(d) { return d ? d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }) : "—"; }
      function goUpgrade() {
        plSelected = "completo";
        if (typeof plSyncOb === "function") plSyncOb();
        if (typeof renderPlanos === "function") renderPlanos();
        showPanelSection("planos");
        window.scrollTo({ top: 0, behavior: smoothBehavior() });
        toast("MEI Completo selecionado: R$ 14,90/mês ou R$ 149/ano, paga por Pix ou cartão e ativa para liberar tudo.", null, "gem");
      }
      function planLockBanner(key, info) {
        var div = document.createElement("div");
        div.className = "plan-lock-banner";
        div.setAttribute("role", "note");
        div.innerHTML = '<div class="plb-txt"><b><svg class="ic" aria-hidden="true"><use href="#i-lock"/></svg> ' + esc(info.name) + ", recurso do MEI Completo</b><span>" + esc(info.desc) + " No plano <strong>Grátis</strong> esta parte fica bloqueada: dá para ver o que ela faz, mas usar, só depois do upgrade. Nada do que você já cadastrou é apagado.</span></div>" +
          '<button type="button" class="btn btn-vinho" data-plan-upgrade style="min-height:46px">Ver o Completo · R$ 14,90/mês →</button>';
        return div;
      }
      function applyPlanGates() {
        /* Dia Zero: registra o início quando ele é ativado */
        if (plActivePlan === "diazero" && gatesLastActive !== "diazero") { dzStart = new Date(); dzSimDays = 0; dzExpired = false; dzToastShown = false; }
        if (plActivePlan !== "diazero" && gatesLastActive === "diazero") { dzStart = null; dzSimDays = 0; dzExpired = false; dzToastShown = false; }
        if (plActivePlan === "diazero" && !dzStart) dzStart = new Date();
        gatesLastActive = plActivePlan;
        var wasExpired = dzExpired;
        dzExpired = dzIsExpired();
        if (dzExpired && !wasExpired && !dzToastShown) {
          dzToastShown = true;
          toast("Os 6 meses do Dia Zero acabaram, sua loja segue no MEI Completo (R$ 14,90/mês). Confirma o pagamento em Planos.", null, "gift");
          if (typeof logEvent === "function") logEvent("gift", "Dia Zero encerrado", "Os 6 meses grátis do CNPJ novo terminaram nesta simulação. A loja continua com tudo do Completo liberado e a primeira cobrança de R$ 14,90 fica pendente de confirmação em Planos.");
        }
        var tier = planTier();
        var gratis = tier === "gratis";
        var active = planActiveCount();
        var biz = planBizCount();
        /* Seções inteiras bloqueadas no Grátis */
        Object.keys(GATED_SECTIONS).forEach(function (key) {
          var sec = document.querySelector('[data-panel-section="' + key + '"]');
          if (!sec) return;
          var banner = sec.querySelector(".plan-lock-banner");
          if (gratis) {
            sec.classList.add("plan-locked");
            if (!banner) sec.insertBefore(planLockBanner(key, GATED_SECTIONS[key]), sec.firstChild);
          } else {
            sec.classList.remove("plan-locked");
            if (banner) banner.remove();
          }
          var nav = document.querySelector('[data-panel-nav="' + key + '"]');
          if (nav) {
            if (!nav.getAttribute("data-orig-html")) nav.setAttribute("data-orig-html", nav.innerHTML);
            nav.innerHTML = nav.getAttribute("data-orig-html") + (gratis ? ' ' + iconSvg("lock") + '<span class="sr-only"> (recurso do MEI Completo)</span>' : "");
          }
        });
        /* DASN dentro do Fiscal: o DAS (guia + alerta) é grátis; a DASN, não */
        var dasnBtn = $("btn-dasn");
        if (dasnBtn) {
          var note = $("dasn-lock-note");
          if (gratis && !note) {
            note = document.createElement("div");
            note.className = "dasn-lock-note";
            note.id = "dasn-lock-note";
            note.innerHTML = "<b><svg class='ic' aria-hidden='true'><use href='#i-lock'/></svg> DASN-SIMEI e relatório mensal: do MEI Completo</b>No Grátis, o <strong>DAS com guia e alerta continua liberado</strong> aqui em cima. A declaração anual montada em 2 cliques e o relatório mensal de receitas liberam no upgrade.<br>" +
              '<button type="button" class="btn btn-vinho" data-plan-upgrade style="min-height:42px;margin-top:10px">Fazer upgrade para liberar →</button>';
            dasnBtn.parentElement.parentElement.insertBefore(note, dasnBtn.parentElement);
          }
          if (!gratis && note) note.remove();
        }
        /* Barra de plano vigente no topo do painel */
        var bar = $("plan-status-bar");
        if (bar) {
          var dzRemain = null, dzEnd = dzEndDate();
          if (plActivePlan === "diazero" && dzStart && dzEnd) dzRemain = Math.max(0, Math.ceil((dzEnd - dzNow()) / 86400000));
          var sig = tier + "|" + (plActivePlan || "-") + "|" + active + "|" + biz + "|" + (dzRemain === null ? "-" : dzRemain) + "|" + dzExpired;
          if (sig !== gatesSig) {
            gatesSig = sig;
            bar.classList.toggle("full", !gratis);
            var title, sub, cta = "";
            if (dzExpired) {
              title = "<svg class='ic' aria-hidden='true'><use href='#i-gift'/></svg> Dia Zero encerrado: agora é MEI Completo (R$ 14,90/mês)";
              sub = "Os 6 meses grátis terminaram em <strong>" + planFmtDate(dzEnd) + "</strong>. Tudo continua liberado; a primeira cobrança do Completo fica pendente de confirmação em Planos.";
              cta = '<button type="button" class="btn btn-vinho" data-plan-upgrade style="min-height:46px">Confirmar o Completo →</button>';
            } else if (plActivePlan === "diazero") {
              title = "<svg class='ic' aria-hidden='true'><use href='#i-gift'/></svg> Plano vigente: Dia Zero, Completo grátis por 6 meses";
              sub = "Tudo liberado, sem pagar nada por enquanto. <strong>Faltam " + dzRemain + (dzRemain === 1 ? " dia" : " dias") + "</strong> · termina em <strong>" + planFmtDate(dzEnd) + "</strong> · depois vira Completo de R$ 14,90/mês, com aviso 15 dias antes.";
            } else if (plActivePlan === "completo") {
              title = "<svg class='ic' aria-hidden='true'><use href='#i-rocket'/></svg> Plano vigente: MEI Completo, tudo liberado";
              sub = "Produtos <strong>ilimitados</strong> · até <strong>2 empreendimentos</strong> no perfil · NFS-e, DASN, DRE, cobrança completa, estoque &amp; produção, divulgação, IA controladoria e integrações liberados. Uso agora: <strong>" + active + " produtos ativos</strong> · <strong>" + biz + (biz === 1 ? " negócio" : " negócios") + "</strong> neste perfil.";
            } else {
              title = "<svg class='ic' aria-hidden='true'><use href='#i-sprout'/></svg> Plano vigente: Grátis (R$ 0), os limites já estão valendo";
              sub = "Produtos ativos: <strong>" + active + " de " + PLAN_PRODUCT_LIMIT + "</strong>" + (active > PLAN_PRODUCT_LIMIT ? ' <span class="over">, ' + (active - PLAN_PRODUCT_LIMIT) + " acima do limite: os que estão no ar continuam vendendo, mas publicar ou reativar outro fica bloqueado até pausar um ou fazer upgrade</span>" : "") +
                " · Negócios neste perfil: <strong>" + biz + " de " + PLAN_BIZ_LIMIT_FREE + "</strong>" + (biz > PLAN_BIZ_LIMIT_FREE ? ' <span class="over">, o 2º empreendimento fica bloqueado no Grátis</span>' : "") +
                " · DAS com guia e alerta liberado · NFS-e, DASN, cobrança automática, divulgação, IA e integrações com cadeado no menu.";
              cta = '<button type="button" class="btn btn-vinho" data-plan-upgrade style="min-height:46px">Fazer upgrade · R$ 14,90/mês →</button>';
            }
            bar.innerHTML = '<div class="psb-main"><b>' + title + "</b><span>" + sub + "</span></div>" + cta;
          }
        }
        /* Caixa de uso na seção Produtos */
        var plBox = $("prod-limit-box");
        if (plBox) {
          var pct = Math.min(100, Math.round(active / PLAN_PRODUCT_LIMIT * 100));
          plBox.classList.toggle("over", gratis && active >= PLAN_PRODUCT_LIMIT);
          plBox.innerHTML = gratis
            ? "<b><svg class='ic' aria-hidden='true'><use href='#i-package'/></svg> Seu plano: Grátis: " + active + " de " + PLAN_PRODUCT_LIMIT + " produtos ativos neste catálogo</b>" +
              '<div class="meter" aria-hidden="true"><i style="width:' + pct + '%;' + (active >= PLAN_PRODUCT_LIMIT ? "background:var(--danger)" : "") + '"></i></div>' +
              (active >= PLAN_PRODUCT_LIMIT
                ? "Limite atingido: <strong>publicar um produto novo fica bloqueado</strong>, com o convite de upgrade logo abaixo. O que já está na vitrine continua vendendo, nada some."
                : "Faltam " + (PLAN_PRODUCT_LIMIT - active) + " para o limite do Grátis. No Completo, produto é <strong>ilimitado</strong>.")
            : "<b><svg class='ic' aria-hidden='true'><use href='#i-package'/></svg> Seu plano libera produtos ilimitados ✓</b>Você está com " + active + " produtos ativos neste catálogo, publica quantos precisar, sem limite.";
          var inv = $("prod-upgrade-invite");
          if (inv) inv.classList.toggle("hidden", !(gratis && active >= PLAN_PRODUCT_LIMIT));
        }
        /* Caixa de uso na seção Empreendimentos */
        var bzBox = $("biz-limit-box");
        if (bzBox) {
          bzBox.classList.toggle("over", gratis && biz > PLAN_BIZ_LIMIT_FREE);
          bzBox.innerHTML = gratis
            ? "<b><svg class='ic' aria-hidden='true'><use href='#i-building'/></svg> Seu plano: Grátis: " + PLAN_BIZ_LIMIT_FREE + " negócio só neste perfil</b><br>Este perfil tem <strong>" + biz + (biz === 1 ? " negócio cadastrado" : " negócios cadastrados") + "</strong>." + (biz > PLAN_BIZ_LIMIT_FREE ? " O 2º empreendimento fica <strong>bloqueado</strong> (não dá para trocar para ele) até o upgrade, no Completo são <strong>2 empreendimentos</strong> no mesmo perfil, com a sacola compartilhada." : " Um segundo empreendimento do mesmo MEI só entra no Completo.")
            : "<b><svg class='ic' aria-hidden='true'><use href='#i-building'/></svg> Seu plano libera até " + PLAN_BIZ_LIMIT_FULL + " empreendimentos no mesmo perfil ✓</b>Este perfil está com " + biz + (biz === 1 ? " negócio" : " negócios") + ", dá para alternar entre eles, com a sacola compartilhada e o extrato separado por loja.";
          var binv = $("biz-upgrade-invite");
          if (binv) binv.classList.toggle("hidden", !(gratis && biz > PLAN_BIZ_LIMIT_FREE));
        }
        /* Caixa de contagem do Dia Zero, dentro de Planos */
        var dzBox = $("dz-box");
        if (dzBox) {
          var showDz = plActivePlan === "diazero" && !!dzStart;
          dzBox.classList.toggle("hidden", !showDz);
          if (showDz) {
            var end2 = dzEndDate();
            var totalMs = end2 - dzStart, elapsedMs = Math.min(totalMs, Math.max(0, dzNow() - dzStart));
            var pctDz = Math.round(elapsedMs / totalMs * 100);
            var fill = $("dz-bar-fill"); if (fill) fill.style.width = pctDz + "%";
            var barEl = $("dz-bar"); if (barEl) barEl.setAttribute("aria-valuenow", String(pctDz));
            var remain2 = Math.max(0, Math.ceil((end2 - dzNow()) / 86400000));
            setIconText($("dz-title"), "gift", dzExpired ? "Dia Zero encerrado: virou MEI Completo pago" : "Dia Zero ativo, contagem dos 6 meses grátis");
            $("dz-txt").innerHTML = dzExpired
              ? "Os 6 meses grátis do seu CNPJ novo acabaram. Sua loja <strong>segue com tudo do Completo liberado</strong> e a cobrança passa a ser a do plano pago: <strong>R$ 14,90/mês</strong> (ou R$ 149/ano). Confirma o pagamento para regularizar: cancelar volta a loja para o Grátis, sem apagar nada."
              : "Você está usando <strong>tudo do Completo sem pagar</strong>: produtos ilimitados, NFS-e, DASN, DRE, cobrança, estoque, divulgação, IA e integrações. Quando a contagem zerar, o plano <strong>vira Completo pago automaticamente</strong>, com aviso 15 dias antes.";
            $("dz-dates").textContent = "Começou em " + planFmtDate(dzStart) + " · termina em " + planFmtDate(end2) + (dzExpired ? " · encerrado" : " · faltam " + remain2 + (remain2 === 1 ? " dia" : " dias") + " (" + pctDz + "% do período usado)");
            var payBtn = $("btn-dz-pay"); if (payBtn) payBtn.classList.toggle("hidden", !dzExpired);
          }
        }
      }
      /* Bloqueio de verdade (fase de captura): no Grátis, o clique dentro de
         seção bloqueada não executa nada — só mostra o convite de upgrade. */
      document.addEventListener("click", function (e) {
        var t = e.target;
        if (!t || !t.closest) return;
        if (t.closest("[data-plan-upgrade]")) return; /* o convite sempre funciona */
        if (planTier() !== "gratis") return;
        var sec = t.closest("[data-panel-section]");
        var secKey = sec ? sec.getAttribute("data-panel-section") : null;
        if (secKey && GATED_SECTIONS[secKey]) {
          e.preventDefault(); e.stopPropagation();
          var b = sec.querySelector(".plan-lock-banner");
          if (b) b.scrollIntoView({ behavior: smoothBehavior(), block: "center" });
          toast(GATED_SECTIONS[secKey].name + " é do MEI Completo (R$ 14,90/mês). No Grátis fica bloqueado: toca no convite para fazer upgrade.", null, "lock");
          return;
        }
        if (t.closest("#btn-dasn") || t.closest("#btn-relatorio") || t.closest("#btn-dasn-copy")) {
          e.preventDefault(); e.stopPropagation();
          var n = $("dasn-lock-note"); if (n) n.scrollIntoView({ behavior: smoothBehavior(), block: "center" });
          toast("DASN-SIMEI é do MEI Completo. No Grátis, o DAS com guia e alerta continua liberado.", null, "lock");
          return;
        }
        if (t.closest("#btn-ia-das")) {
          e.preventDefault(); e.stopPropagation();
          toast("A IA executora é da Controladoria IA, recurso do MEI Completo. No Grátis, gera a guia do DAS pelo botão normal aqui da seção.", null, "lock");
          return;
        }
        if (t.closest("#btn-add-product")) {
          if (planActiveCount() >= PLAN_PRODUCT_LIMIT) {
            e.preventDefault(); e.stopPropagation();
            var inv2 = $("prod-upgrade-invite"); if (inv2) { inv2.classList.remove("hidden"); inv2.scrollIntoView({ behavior: smoothBehavior(), block: "center" }); }
            toast("Limite do Grátis: " + PLAN_PRODUCT_LIMIT + " produtos ativos. Publicar outro só com upgrade para o Completo, ou pausando um produto atual.", null, "lock");
          }
          return;
        }
        var adminRow = t.closest("#admin-list .admin-item");
        if (adminRow && t.closest(".toggle")) {
          var rows = Array.prototype.slice.call(document.querySelectorAll("#admin-list .admin-item"));
          var prod = PRODUCTS[rows.indexOf(adminRow)];
          if (prod && !prod.active && planActiveCount() >= PLAN_PRODUCT_LIMIT) {
            e.preventDefault(); e.stopPropagation();
            toast("Limite do Grátis: já são " + PLAN_PRODUCT_LIMIT + " produtos ativos. Reativar " + prod.name + " só com upgrade, ou pausando outro produto antes.", null, "lock");
          }
          return;
        }
        var ventureBtn = t.closest("[data-venture], [data-biz], [data-theme-btn]");
        if (ventureBtn) {
          var target = ventureBtn.getAttribute("data-venture") || ventureBtn.getAttribute("data-biz") || ventureBtn.getAttribute("data-theme-btn");
          if (target && THEME_PROFILE[target] === currentProfileId && target !== planPrimaryBiz()) {
            e.preventDefault(); e.stopPropagation();
            toast("2º empreendimento é do MEI Completo: no Grátis vale 1 negócio só neste perfil.", null, "lock");
            if ($("view-owner") && !$("view-owner").classList.contains("hidden")) {
              showPanelSection("negocios");
              var binv2 = $("biz-upgrade-invite"); if (binv2) { binv2.classList.remove("hidden"); setTimeout(function () { binv2.scrollIntoView({ behavior: smoothBehavior(), block: "center" }); }, 80); }
            }
          }
          return;
        }
        if (t.closest("#btn-create-store")) {
          var cadRes = $("cad-result");
          var catSel = $("cad-category");
          var mapped = (catSel && CAD_CATS[catSel.value]) ? CAD_CATS[catSel.value].theme : null;
          if (cadRes && !cadRes.classList.contains("hidden") && mapped && mapped !== currentThemeId) {
            e.preventDefault(); e.stopPropagation();
            toast("Criar outro negócio com outra categoria é o 2º empreendimento, no Grátis vale 1 negócio só. O Completo libera até 2 no mesmo perfil.", null, "lock");
            var binv3 = $("biz-upgrade-invite"); if (binv3) binv3.classList.remove("hidden");
          }
          return;
        }
      }, true);
      /* Convite de upgrade: leva para Planos já com o Completo selecionado */
      document.addEventListener("click", function (e) {
        var t = e.target;
        if (t && t.closest && t.closest("[data-plan-upgrade]")) { goUpgrade(); }
      });
      var dzSim30 = $("btn-dz-sim30"); if (dzSim30) dzSim30.addEventListener("click", function () { dzSimDays += 30; applyPlanGates(); toast(dzExpired ? "<svg class='ic' aria-hidden='true'><use href='#i-gift'/></svg> Relógio adiantado: o Dia Zero já encerrou nesta simulação." : "<svg class='ic' aria-hidden='true'><use href='#i-clock'/></svg> Relógio adiantado em 30 dias, confere a contagem do Dia Zero."); });
      var dzSimEnd = $("btn-dz-sim-end"); if (dzSimEnd) dzSimEnd.addEventListener("click", function () { var end3 = dzEndDate(); if (end3) { dzSimDays = Math.ceil((end3 - new Date()) / 86400000) + 1; } applyPlanGates(); toast("Fim dos 6 meses simulado: o Dia Zero virou MEI Completo pago.", null, "gift"); });
      var dzReset = $("btn-dz-reset"); if (dzReset) dzReset.addEventListener("click", function () { dzSimDays = 0; dzExpired = false; dzToastShown = false; applyPlanGates(); toast("Relógio de volta ao dia da ativação do Dia Zero.", null, "clock"); });
      var dzPay = $("btn-dz-pay"); if (dzPay) dzPay.addEventListener("click", function () { goUpgrade(); });
      var _renderPlanosForGates = renderPlanos;
      renderPlanos = function () { _renderPlanosForGates(); applyPlanGates(); };
      setInterval(applyPlanGates, 1200);
      applyPlanGates();

      /* ================================================================
         ÁREA DO LOJISTA — conta da empresa + identidade a partir da logo
         Cadastro, logo e cores ficam salvos só neste aparelho
         (localStorage) nesta fase de demonstração/beta; a conta
         definitiva vem com o app. Sem cadastro/logo, vale a identidade
         padrão da Lualinz e nada muda na vitrine.
         ================================================================ */
      var MERCHANT_KEY = "catalogo-mei-lojista-v1";
      var merchant = null;
      try { merchant = JSON.parse(localStorage.getItem(MERCHANT_KEY) || "null"); } catch (e) { merchant = null; }
      function saveMerchant() {
        try {
          if (merchant) localStorage.setItem(MERCHANT_KEY, JSON.stringify(merchant));
          else localStorage.removeItem(MERCHANT_KEY);
        } catch (e) { /* aparelho sem espaço/permissão: segue só nesta sessão */ }
      }

      /* ----- Cor: dominante da logo -> capa + ação legível ----- */
      function rgbToHsl(r, g, b) {
        r /= 255; g /= 255; b /= 255;
        var mx = Math.max(r, g, b), mn = Math.min(r, g, b), h = 0, s = 0, l = (mx + mn) / 2;
        if (mx !== mn) {
          var d = mx - mn;
          s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
          if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
          else if (mx === g) h = ((b - r) / d + 2) / 6;
          else h = ((r - g) / d + 4) / 6;
        }
        return { h: h, s: s, l: l };
      }
      function hslCss(h, s, l) {
        return "hsl(" + Math.round(h * 360) + "," + Math.round(s * 100) + "%," + Math.round(l * 100) + "%)";
      }
      function hslLuminance(h, s, l) {
        function f(p, q, t) {
          if (t < 0) t += 1; if (t > 1) t -= 1;
          if (t < 1 / 6) return p + (q - p) * 6 * t;
          if (t < 1 / 2) return q;
          if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
          return p;
        }
        var r, g, b;
        if (s === 0) { r = g = b = l; }
        else {
          var q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
          r = f(p, q, h + 1 / 3); g = f(p, q, h); b = f(p, q, h - 1 / 3);
        }
        function lin(c) { return c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }
        return .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b);
      }
      function deriveBrand(rgb) {
        var hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
        var s = hsl.s < .12 ? hsl.s : Math.min(.85, Math.max(.38, hsl.s));
        var l = Math.min(.46, Math.max(.22, hsl.l));
        /* Escurece até o texto branco do botão ficar legível (contraste 4,5:1) */
        while (l > .16 && 1.05 / (hslLuminance(hsl.h, s, l) + .05) < 4.5) l -= .02;
        return {
          brand: hslCss(hsl.h, s, l),
          deep: hslCss(hsl.h, Math.min(.9, s + .05), Math.max(.12, l * .6)),
          soft: hslCss(hsl.h, s * .65, .84)
        };
      }
      function extractDominantColor(img) {
        var size = 72, cv = document.createElement("canvas");
        cv.width = size; cv.height = size;
        var ctx = cv.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, size, size);
        var data;
        try { data = ctx.getImageData(0, 0, size, size).data; } catch (e) { return null; }
        var buckets = {}, best = null, sum = { r: 0, g: 0, b: 0, n: 0 };
        for (var i = 0; i < data.length; i += 4) {
          var r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
          if (a < 140) continue;
          if (r > 242 && g > 242 && b > 242) continue; /* fundo branco não é a cor da marca */
          sum.r += r; sum.g += g; sum.b += b; sum.n++;
          var hsl = rgbToHsl(r, g, b);
          if (hsl.s < .18 || hsl.l < .06 || hsl.l > .94) continue;
          var key = (r >> 5) + "-" + (g >> 5) + "-" + (b >> 5);
          var bk = buckets[key] || (buckets[key] = { r: 0, g: 0, b: 0, w: 0 });
          var w = .3 + hsl.s; /* cor viva pesa mais que cinza */
          bk.r += r * w; bk.g += g * w; bk.b += b * w; bk.w += w;
          if (!best || bk.w > best.w) best = bk;
        }
        if (best) return { r: best.r / best.w, g: best.g / best.w, b: best.b / best.w };
        if (sum.n) return { r: sum.r / sum.n, g: sum.g / sum.n, b: sum.b / sum.n };
        return null;
      }

      /* ----- Aplica cadastro + identidade ao catálogo público ----- */
      function merchantInitial() {
        var n = merchant && merchant.name ? merchant.name.trim() : "";
        return n ? n.charAt(0).toUpperCase() : "L";
      }
      function updateBrandUI() {
        var hasLogo = !!(merchant && merchant.logo && merchant.colors);
        var name = (merchant && merchant.name) || $("store-name-display").textContent || "Lualinz";
        syncFooter();
        var bio = (merchant && merchant.bio) || $("sf-bio").value;
        $("bp-name").textContent = name;
        $("bp-bio").textContent = bio;
        $("bp-letter").textContent = merchantInitial();
        $("brand-logo-letter").textContent = merchantInitial();
        var p0 = PRODUCTS && PRODUCTS[0];
        if (p0) {
          $("bp-prod-name").textContent = p0.name;
          $("bp-prod-price").textContent = fmt(p0.price);
          var bpImg = document.querySelector(".bp-prod img");
          if (bpImg) bpImg.src = p0.img;
        }
        [["brand-logo-img", "brand-logo-letter"], ["bp-logo", "bp-letter"]].forEach(function (pair) {
          var im = $(pair[0]), lt = $(pair[1]);
          if (hasLogo) { im.src = merchant.logo; im.hidden = false; lt.hidden = true; }
          else { im.hidden = true; lt.hidden = false; }
        });
        $("brand-remove").hidden = !hasLogo;
        $("brand-swatches").hidden = !hasLogo;
        if (hasLogo) {
          $("sw-brand").style.background = merchant.colors.brand;
          $("sw-deep").style.background = merchant.colors.deep;
          $("sw-soft").style.background = merchant.colors.soft;
          $("brand-status").textContent = "Logo aplicada: capa e botões nas cores da sua marca ✓";
        } else {
          $("brand-status").textContent = "Nenhuma logo ainda: identidade padrão da demonstração";
        }
        var signup = $("btn-merchant-signup");
        if (signup) signup.textContent = merchant && merchant.name
          ? "Abrir meu painel: " + merchant.name
          : "Cadastre sua loja";
        var doorSub = $("door-merchant-sub");
        if (doorSub) doorSub.textContent = merchant && merchant.session
          ? "Continuar no painel da " + merchant.name
          : "Entrar na minha conta ou criar a minha loja";
      }
      function applyMerchantBrand() {
        if (!merchant || (!merchant.name && !merchant.logo)) { updateBrandUI(); return; }
        if (merchant.name) {
          storeName = merchant.name;
          $("store-name-display").textContent = merchant.name;
          $("sf-name").value = merchant.name;
          var panelH = document.querySelector(".panel-head h2");
          if (panelH) panelH.textContent = "Área do lojista: " + merchant.name;
          var sideName = $("side-store-name");
          if (sideName) sideName.textContent = merchant.name + " · sua loja";
          var splashName = $("splash-name");
          if (splashName) splashName.textContent = merchant.name;
          var aboutT = $("about-title");
          if (aboutT) aboutT.textContent = "Sobre a " + merchant.name;
          var footerStore = $("footer-store");
          if (footerStore) footerStore.textContent = "Catálogo de " + merchant.name + ", demonstração (beta) do app para MEI.";
          syncFooter();
        }
        if (merchant.segment) $("store-segment-display").textContent = merchant.segment;
        if (merchant.whatsapp) $("sf-wa").value = merchant.whatsapp;
        if (merchant.bio) {
          $("sf-bio").value = merchant.bio;
          $("store-bio-display").textContent = merchant.bio;
        }
        var root = document.documentElement.style;
        var sideAva = $("side-ava");
        if (merchant.cover) { var cp = $("cover-photo"); if (cp) cp.src = merchant.cover; document.body.classList.add("has-cover"); }
        else document.body.classList.remove("has-cover");
        var covRm = $("cover-remove"); if (covRm) covRm.hidden = !merchant.cover;
        if (merchant.colors) {
          root.setProperty("--vinho", merchant.colors.brand);
          root.setProperty("--vinho-deep", merchant.colors.deep);
          root.setProperty("--brand", merchant.colors.brand);
          root.setProperty("--brand-deep", merchant.colors.deep);
          root.setProperty("--brand-soft", merchant.colors.soft);
          document.body.classList.add("brand-custom");
          var avImg = $("store-avatar-img"), avLetter = $("store-avatar-letter");
          if (merchant.logo && avImg && avLetter) { avImg.src = merchant.logo; avImg.hidden = false; avLetter.hidden = true; }
          if (merchant.logo && sideAva) sideAva.innerHTML = '<img src=\"' + imgSrc(merchant.logo) + '" alt="" />';
          else if (sideAva) sideAva.textContent = merchantInitial();
        } else {
          document.body.classList.remove("brand-custom");
          root.removeProperty("--brand"); root.removeProperty("--brand-deep"); root.removeProperty("--brand-soft");
          if (sideAva) sideAva.textContent = merchantInitial();
        }
        updateBrandUI();
      }

      /* ----- Upload da logo: prévia imediata + capa gerada ----- */
      function processLogoFile(file) {
        if (!file) return;
        if (!/^image\//.test(file.type)) { toast("Escolhe um arquivo de imagem (PNG ou JPG) para a logo."); return; }
        if (file.size > 8 * 1024 * 1024) { toast("Essa imagem é muito pesada (máx. 8 MB). Tenta uma menor."); return; }
        var reader = new FileReader();
        reader.onload = function () {
          var img = new Image();
          img.onload = function () {
            var rgb = extractDominantColor(img);
            if (!rgb) { toast("Não consegui ler as cores dessa logo. Tenta outra imagem."); return; }
            var max = 512, scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
            var cv = document.createElement("canvas");
            cv.width = Math.max(1, Math.round(img.naturalWidth * scale));
            cv.height = Math.max(1, Math.round(img.naturalHeight * scale));
            cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
            merchant = merchant || {};
            merchant.logo = cv.toDataURL("image/png");
            merchant.colors = deriveBrand(rgb);
            saveMerchant();
            applyMerchantBrand();
            toast("Logo aplicada ✓ A capa e os botões do seu catálogo já estão nas cores da sua marca.");
          };
          img.onerror = function () { toast("Não consegui abrir essa imagem. Tenta outro arquivo."); };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      }
      $("brand-logo-input").addEventListener("change", function (e) {
        processLogoFile(e.target.files && e.target.files[0]);
        e.target.value = "";
      });
      $("brand-remove").addEventListener("click", function () {
        if (!merchant) return;
        merchant.logo = null; merchant.colors = null;
        saveMerchant();
        applyTheme(currentThemeId, true); /* restaura paleta/avatar do tema; o cadastro continua */
        toast("Logo removida: o catálogo voltou à identidade padrão da demonstração.");
      });
      $("brand-view-client").addEventListener("click", function () { switchView("client"); });

      /* Nome/bio editados em Minha loja alimentam a prévia e o cadastro salvo */
      $("sf-name").addEventListener("input", function () {
        $("bp-name").textContent = $("sf-name").value.trim() || "Minha loja";
        if (merchant) { merchant.name = $("sf-name").value.trim(); saveMerchant(); }
      });
      $("sf-bio").addEventListener("input", function () {
        $("bp-bio").textContent = $("sf-bio").value;
        if (merchant) { merchant.bio = $("sf-bio").value; saveMerchant(); }
      });

      /* ----- Conta do lojista: criar conta, entrar, sair -----
         Demonstração honesta: a conta mora neste aparelho
         (localStorage), a senha vira hash com sal e nunca é guardada
         em texto claro. Autenticação de verdade é a Onda 2 (Supabase). */
      var entryMode = "signup"; /* "signup" | "login" */
      var demoSession = false;
      var DEMO_CATS = CATEGORIES.slice();
      function isLoggedIn() { return demoSession || !!(merchant && merchant.session); }
      function hashPass(pass, salt) {
        var txt = salt + "::" + pass;
        if (window.crypto && crypto.subtle && crypto.subtle.digest) {
          return crypto.subtle.digest("SHA-256", new TextEncoder().encode(txt)).then(function (buf) {
            return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
          });
        }
        var h1 = 5381; for (var i = 0; i < txt.length; i++) h1 = ((h1 << 5) + h1 + txt.charCodeAt(i)) >>> 0;
        return Promise.resolve("sim-" + h1.toString(16));
      }
      function formatWa(d) {
        d = String(d || "").replace(/\D/g, "").slice(0, 11);
        if (d.length > 6) return "(" + d.slice(0, 2) + ") " + d.slice(2, d.length - 4) + "-" + d.slice(-4);
        if (d.length > 2) return "(" + d.slice(0, 2) + ") " + d.slice(2);
        if (d.length) return "(" + d;
        return "";
      }
      $("entry-wa").addEventListener("input", function (e) { e.target.value = formatWa(e.target.value); });
      $("sf-wa").addEventListener("input", function (e) {
        e.target.value = formatWa(e.target.value);
        if (merchant && merchant.session) { merchant.whatsapp = e.target.value; saveMerchant(); }
      });

      /* Catálogo próprio do lojista x demonstração Lualinz */
      function saveOwnProducts() {
        if (!merchant || !merchant.session) return;
        merchant.products = PRODUCTS;
        saveMerchant();
      }
      function applyOwnCatalog() {
        if (!merchant) return;
        if (!Array.isArray(merchant.products)) merchant.products = [];
        PRODUCTS = merchant.products;
        businessProducts[currentThemeId] = PRODUCTS;
        var cats = ["Todos"];
        PRODUCTS.forEach(function (p) { if (p.cat && cats.indexOf(p.cat) === -1) cats.push(p.cat); });
        CATEGORIES = cats; activeCat = "Todos";
        var sel = $("np-cat");
        if (sel && cats.length > 1) sel.innerHTML = cats.slice(1).map(function (c) { return "<option>" + esc(c) + "</option>"; }).join("");
        renderCats(); renderGrid(); renderAdmin(); renderStats(); renderCartbar(); updateBrandUI();
      }
      function restoreDemoCatalog() {
        PRODUCTS = ORIGINAL_PRODUCTS;
        businessProducts[currentThemeId] = PRODUCTS;
        CATEGORIES = DEMO_CATS.slice(); activeCat = "Todos";
        storeName = "Lualinz";
        renderCats(); renderGrid(); renderAdmin(); renderStats(); renderCartbar();
      }

      function setEntryMode(mode) {
        entryMode = mode;
        var signup = mode === "signup";
        document.querySelectorAll("[data-signup-only]").forEach(function (el) { el.style.display = signup ? "" : "none"; });
        $("entry-title").textContent = signup ? "Criar minha loja" : "Entrar na minha conta";
        $("entry-sub").textContent = signup
          ? "Cadastre sua empresa em menos de um minuto e monte o catálogo da sua loja, do seu jeito."
          : "Entre com o e-mail e a senha da conta criada neste aparelho.";
        $("entry-submit").textContent = signup ? "Criar minha loja e entrar no painel" : "Entrar no meu painel";
        $("btn-entry-switch").textContent = signup ? "Já tenho conta: entrar" : "Ainda não tenho conta: criar minha loja";
        $("entry-pass").setAttribute("autocomplete", signup ? "new-password" : "current-password");
        $("entry-error").classList.remove("show");
        ["entry-name","entry-wa","entry-email","entry-pass"].forEach(function (id) { $(id).classList.remove("invalid"); });
      }
      function entryError(msg, fieldId) {
        var err = $("entry-error");
        err.textContent = msg; err.classList.add("show");
        ["entry-name","entry-wa","entry-email","entry-pass"].forEach(function (id) { $(id).classList.toggle("invalid", id === fieldId); });
        if (fieldId) $(fieldId).focus();
      }
      function openEntry(mode) {
        if (merchant && merchant.session) { enterPanel(); return; }
        var hasAccount = !!(merchant && merchant.email);
        setEntryMode(mode || (hasAccount ? "login" : "signup"));
        if (hasAccount) $("entry-email").value = merchant.email;
        $("entry-continue").hidden = true;
        var markImg = $("entry-mark-img"), markLetter = $("entry-mark-letter");
        if (merchant && merchant.logo) { markImg.src = merchant.logo; markImg.hidden = false; markLetter.hidden = true; }
        else { markImg.hidden = true; markLetter.hidden = false; markLetter.innerHTML = iconSvg("store"); }
        switchView("entry");
      }
      function enterPanel() {
        switchView("owner");
        showPanelSection("loja");
        var lbl = $("stb-current");
        if (lbl) lbl.textContent = "Minha loja";
        window.scrollTo({ top: 0, behavior: smoothBehavior() });
      }
      $("entry-form").addEventListener("submit", function () {
        var email = $("entry-email").value.trim().toLowerCase();
        var pass = $("entry-pass").value;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { entryError("Confere o e-mail da conta: parece incompleto.", "entry-email"); return; }
        if (pass.length < 6) { entryError("A senha precisa de pelo menos 6 caracteres.", "entry-pass"); return; }
        var btn = $("entry-submit"); btn.disabled = true;
        var done = function () { btn.disabled = false; };
        if (entryMode === "login") {
          if (!merchant || !merchant.email) { done(); entryError("Nenhuma conta neste aparelho ainda. Cria a tua loja primeiro, leva menos de um minuto.", "entry-email"); return; }
          if (merchant.email !== email) { done(); entryError("Este aparelho tem a conta " + merchant.email + ". Confere o e-mail ou cria uma loja nova.", "entry-email"); return; }
          hashPass(pass, merchant.salt || "").then(function (hash) {
            done();
            if (hash !== merchant.passHash) { entryError("Senha incorreta para esta conta. Tenta de novo.", "entry-pass"); return; }
            merchant.session = true; saveMerchant();
            applyMerchantBrand(); applyOwnCatalog(); enterPanel();
            toast("Você entrou no painel da " + merchant.name + ".");
          });
          return;
        }
        var name = $("entry-name").value.trim();
        var waDigits = $("entry-wa").value.replace(/\D/g, "");
        if (name.length < 2) { done(); entryError("Escreve o nome da sua loja para continuar.", "entry-name"); return; }
        if (waDigits.length < 10) { done(); entryError("Confere o WhatsApp da loja: precisa do DDD + número (ex.: (71) 99999-9999).", "entry-wa"); return; }
        if (merchant && merchant.email && merchant.email !== email) {
          done(); entryError("Este aparelho já tem a conta " + merchant.email + ". Entra nela ou exclui a conta no Perfil para criar outra.", "entry-email"); return;
        }
        var salt = Math.random().toString(36).slice(2) + Date.now().toString(36);
        hashPass(pass, salt).then(function (hash) {
          done();
          var keep = merchant || {};
          merchant = {
            name: name, whatsapp: formatWa(waDigits), segment: $("entry-segment").value,
            email: email, salt: salt, passHash: hash, session: true,
            bio: keep.bio || "", logo: keep.logo || null, colors: keep.colors || null,
            cover: keep.cover || null, products: Array.isArray(keep.products) ? keep.products : []
          };
          saveMerchant();
          applyMerchantBrand(); applyOwnCatalog(); enterPanel();
          toast("Loja criada. Agora cadastra teu primeiro produto e deixa o catálogo do teu jeito.");
        });
      });
      $("btn-entry-switch").addEventListener("click", function () { setEntryMode(entryMode === "signup" ? "login" : "signup"); });
      $("btn-entry-demo").addEventListener("click", function () {
        demoSession = true; restoreDemoCatalog(); enterPanel();
        toast("Demonstração Lualinz aberta. Nada aqui é a tua conta.");
      });
      $("btn-entry-continue").addEventListener("click", enterPanel);
      $("btn-entry-back").addEventListener("click", function () { switchView("home"); });
      $("btn-merchant-signup").addEventListener("click", function () { openEntry("signup"); });
      $("btn-merchant-login").addEventListener("click", function () { openEntry("login"); });
      $("btn-door-catalog").addEventListener("click", function () { switchView("client"); });
      $("btn-door-merchant").addEventListener("click", function () { openEntry(); });
      $("btn-logout").addEventListener("click", function () {
        demoSession = false;
        if (merchant) { merchant.session = false; saveMerchant(); }
        restoreDemoCatalog();
        applyTheme("bijuterias", true);
        updateBrandUI();
        switchView("home");
        toast("Você saiu da conta. Teu catálogo continua salvo neste aparelho.");
      });

      /* Cor principal curada + capa própria (Minha loja) */
      var COLOR_CHOICES = [
        { name: "Vinho", brand: "#63284a", deep: "#47203a", soft: "#e8d5e0" },
        { name: "Folha", brand: "#2c5a43", deep: "#1d3d2d", soft: "#d3e4da" },
        { name: "Terracota", brand: "#9a4a2f", deep: "#6e3420", soft: "#f0ddd2" },
        { name: "Azul petróleo", brand: "#1f4e5f", deep: "#14333f", soft: "#d2e2e8" },
        { name: "Mostarda", brand: "#8a6414", deep: "#5f450d", soft: "#efe3c2" },
        { name: "Grafite", brand: "#3a3a3c", deep: "#232324", soft: "#dedede" }
      ];
      (function renderColorChoices() {
        var box = $("color-choices"); if (!box) return;
        COLOR_CHOICES.forEach(function (c) {
          var b = document.createElement("button");
          b.type = "button"; b.className = "color-choice"; b.style.background = c.brand;
          b.title = c.name; b.setAttribute("aria-label", "Cor principal " + c.name);
          b.setAttribute("aria-pressed", merchant && merchant.colors && merchant.colors.brand === c.brand ? "true" : "false");
          b.addEventListener("click", function () {
            merchant = merchant || {};
            merchant.colors = { brand: c.brand, deep: c.deep, soft: c.soft };
            saveMerchant(); applyMerchantBrand();
            box.querySelectorAll(".color-choice").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
            toast("Cor " + c.name + " aplicada ao teu catálogo.");
          });
          box.appendChild(b);
        });
      })();
      $("cover-input").addEventListener("change", function (e) {
        var file = e.target.files && e.target.files[0]; e.target.value = "";
        if (!file) return;
        if (!/^image\//.test(file.type)) { toast("Escolhe um arquivo de imagem para a capa."); return; }
        if (file.size > 8 * 1024 * 1024) { toast("Essa imagem é muito pesada (máx. 8 MB). Tenta uma menor."); return; }
        var reader = new FileReader();
        reader.onload = function () {
          var img = new Image();
          img.onload = function () {
            var max = 1200, scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
            var cv = document.createElement("canvas");
            cv.width = Math.max(1, Math.round(img.naturalWidth * scale));
            cv.height = Math.max(1, Math.round(img.naturalHeight * scale));
            cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
            merchant = merchant || {};
            merchant.cover = cv.toDataURL("image/jpeg", .82);
            saveMerchant(); applyMerchantBrand();
            toast("Capa aplicada ao topo do teu catálogo.");
          };
          img.onerror = function () { toast("Não consegui abrir essa imagem. Tenta outro arquivo."); };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      });
      $("cover-remove").addEventListener("click", function () {
        if (!merchant) return;
        merchant.cover = null; saveMerchant();
        applyTheme(currentThemeId, true); applyMerchantBrand();
        toast("Capa removida.");
      });

      /* ---------- Início ---------- */
      showPanelSection("onboarding");
      applyTheme("bijuterias", true);
      applyMerchantBrand();
      if (merchant && merchant.session) applyOwnCatalog();
      (function routeStart() {
        var q = window.location.search || "";
        if (/[?&]catalogo/.test(q) || window.location.hash === "#catalogo") switchView("client");
        else if (/[?&]lojista/.test(q)) openEntry();
        else switchView("home");
      })();
      renderCaixa();
      refreshPayPreview();
      renderCats();
      renderGrid();
      renderOrders();
      renderStats();
      renderAdmin();
      renderCartbar();
      renderAutoLog();
      renderControladoria();
      renderAgenda();
      renderIntegrations();
      renderDivulgacao();
      renderEstoque();
      renderDas();
      renderNotas();
      renderFinancas();
      renderEstoquePDV();
      updateConcNote();
      aiAddMsg("<p>Oi! Eu sou a <strong>controladoria da tua empresa</strong>, não só respondo perguntas: eu olho teu caixa, estoque, pedidos e MEI, te digo <strong>onde focar</strong>, monto teu <strong>passo a passo</strong> e <strong>te aviso sozinha</strong> quando algo precisa de cuidado.</p><p>Pergunta do jeito que você falaria: “como está minha empresa?”, “o que devo focar esta semana?”, “como vender mais sem bagunçar o caixa?”, ou toca numa pergunta pronta. Por onde começamos?</p>", "bot");
      waAddMsg("Oi! Sou a controladoria da " + storeName + " 🤖 Te aviso por aqui quando o estoque apertar, o DAS chegar ou um pedido ficar parado, e respondo suas perguntas com os números da loja. (Conversa simulada no protótipo.)", "bot");
      (function () { var lowInit = PRODUCTS.filter(function (p) { return p.active && p.stock <= 2; })[0]; if (lowInit) waAddMsg("🔔 Aviso proativo: o " + lowInit.name + " está com só " + lowInit.stock + " unidade(s) em estoque. Quer repor hoje ou pauso o anúncio por enquanto?", "bot"); })();

      /* ---------- Legal, conta, consentimento e PWA (correções de loja de apps) ---------- */
      function plTermsAccepted() { var c = $("pl-terms-accept"); return !!(c && c.checked); }
      wireClose($("overlay-termos"));
      wireClose($("overlay-privacidade"));
      document.querySelectorAll("[data-legal]").forEach(function (b) {
        b.addEventListener("click", function () {
          openOverlay($(b.getAttribute("data-legal") === "termos" ? "overlay-termos" : "overlay-privacidade"));
        });
      });
      /* Consentimento da IA — desligado por padrão; só registra a escolha da lojista */
      var iaConsentBtn = $("toggle-ia-consent");
      if (iaConsentBtn) iaConsentBtn.addEventListener("click", function () {
        var on = iaConsentBtn.getAttribute("aria-pressed") !== "true";
        iaConsentBtn.setAttribute("aria-pressed", on ? "true" : "false");
        var note = $("ia-consent-note");
        if (note) note.innerHTML = on
          ? "Consentimento da IA: <strong>ligado</strong>: a Controladoria pode usar vendas, estoque, caixa e obrigações da loja nos diagnósticos e avisos. Neste protótipo, nada sai do seu dispositivo."
          : "Consentimento da IA: <strong>desligado</strong>, a IA não usa os dados da sua loja.";
        var st = $("ia-consent-state");
        if (st) st.textContent = on
          ? "ligado no Perfil, a controladoria usa vendas, estoque, caixa e obrigações da loja, e neste protótipo nada sai do seu dispositivo."
          : "desligado, a IA só usa os dados da sua loja com a sua permissão, ligada no Perfil → “Privacidade, termos e sua conta”. Neste protótipo, a IA é simulada e nada sai do seu dispositivo.";
        toast(on ? "Consentimento da IA ligado: você pode desligar quando quiser aqui no Perfil." : "Consentimento da IA desligado, a IA não usa os dados da sua loja.");
      });
      /* Conta de teste para avaliação — preenche o CPF de teste no fluxo de sempre */
      var testAcctBtn = $("btn-test-acct");
      if (testAcctBtn) testAcctBtn.addEventListener("click", function () {
        showPanelSection("mei");
        window.scrollTo({ top: 0, behavior: smoothBehavior() });
        var choice = $("mei-choice-cpf"); if (choice) choice.click();
        var inp = $("mei-cpf-input"); if (inp) inp.value = "123.456.789-00";
        var verify = $("btn-verify-cpf"); if (verify) verify.click();
        toast("Conta de teste: CPF de demonstração identificado, escolhe o caminho (pessoa física ou abertura guiada) para entrar na loja Lualinz.", null, "flask");
      });
      /* Excluir conta — confirmação em duas etapas; apaga os dados locais da sessão */
      var delBtn = $("btn-delete-acct"), delBox = $("delete-acct-confirm");
      if (delBtn && delBox) delBtn.addEventListener("click", function () { delBox.classList.remove("hidden"); delBtn.classList.add("hidden"); });
      var delNo = $("btn-delete-acct-no");
      if (delNo && delBox) delNo.addEventListener("click", function () { delBox.classList.add("hidden"); delBtn.classList.remove("hidden"); toast("Exclusão cancelada: sua conta e sua loja continuam como estão."); });
      var delYes = $("btn-delete-acct-yes");
      if (delYes) delYes.addEventListener("click", function () {
        try { localStorage.removeItem("catalogo-mei-lojista-v1"); } catch (e) {}
        toast("Conta excluída: os dados locais desta conta e desta loja foram apagados. A demonstração vai reiniciar do zero…");
        setTimeout(function () { window.location.reload(); }, 1800);
      });
      /* Restaurar compras — simulação declarada; a restauração real via IAP é da Onda 2 */
      var restoreBtn = $("btn-pl-restore");
      if (restoreBtn) restoreBtn.addEventListener("click", function () {
        toast(plActivePlan === "completo" || plActivePlan === "diazero"
          ? "↩️ Restaurar compras (simulação): sua assinatura já está ativa neste aparelho, nada a restaurar."
          : "↩️ Restaurar compras (simulação): nenhuma compra anterior encontrada, neste protótipo a assinatura é externa (Mercado Pago/Pix) e nada foi comprado de verdade. A restauração real via IAP chega no app nativo da Onda 2.");
      });
      /* PWA — registra o service worker do app (cache dos arquivos do catálogo) */
      if ("serviceWorker" in navigator) {
        window.addEventListener("load", function () {
          navigator.serviceWorker.register("assets/sw.js").catch(function () { /* sem SW, o protótipo segue igual */ });
        });
      }

      /* ================================================================
         REDESIGN PROFISSIONAL — splash, H1 animado, busca e tour
         Estado só em memória (mesma regra do protótipo): nada persiste
         entre recarregamentos.
         ================================================================ */

      /* ---------- Tour de boas-vindas da cliente (3 passos) ---------- */
      var TOUR_STEPS = [
        {
          icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12l3 5.5L12 21 3 8.5 6 3Z"/><path d="M3 8.5h18"/><path d="m9.5 8.5 2.5 12 2.5-12"/></svg>',
          title: "Bem-vinda à Lualinz",
          text: "Bijuterias artesanais de miçangas e cristais, feitas à mão em Salvador. Na vitrine você vê foto, preço e disponibilidade de cada peça."
        },
        {
          icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 8h15l-1.2 12.2a1.8 1.8 0 0 1-1.8 1.6H7.5a1.8 1.8 0 0 1-1.8-1.6Z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/></svg>',
          title: "Monte sua sacola",
          text: "Tocou em Adicionar, a peça entra na sacola, e o botão + na foto adiciona direto, sem sair da vitrine. O total se monta sozinho."
        },
        {
          icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.6L3 21l1.9-5.6A8.5 8.5 0 1 1 21 11.5Z"/></svg>',
          title: "Feche pelo WhatsApp",
          text: "No fim, o pedido vai pronto para o WhatsApp da loja. Dá para pagar na hora no Pix ou no link, sem esperar a lojista responder."
        }
      ];
      var tourIdx = 0, tourDone = false;
      function renderTour() {
        var el = $("tour"); if (!el) return;
        var s = TOUR_STEPS[tourIdx];
        $("tour-ico").innerHTML = s.icon;
        $("tour-title").textContent = s.title;
        $("tour-text").textContent = s.text;
        $("tour-next").textContent = tourIdx === TOUR_STEPS.length - 1 ? "Começar a explorar" : "Próximo";
        var dots = $("tour-dots");
        dots.innerHTML = TOUR_STEPS.map(function (_, i) { return '<i class="' + (i === tourIdx ? "on" : "") + '"></i>'; }).join("");
        var step = $("tour-step");
        if (step && !reducedMotion()) { step.classList.remove("tour-step"); void step.offsetWidth; step.classList.add("tour-step"); }
      }
      function showTour() {
        var el = $("tour");
        if (!el || tourDone) return;
        var cv = $("view-client");
        if (cv && cv.classList.contains("hidden")) return;
        renderTour();
        el.hidden = false;
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { el.classList.add("show"); });
        });
      }
      function hideTour() {
        var el = $("tour");
        tourDone = true;
        if (!el) return;
        el.classList.remove("show");
        setTimeout(function () { el.hidden = true; }, reducedMotion() ? 0 : 240);
      }
      var tourNextBtn = $("tour-next"), tourSkipBtn = $("tour-skip"), tourCloseBtn = $("tour-close");
      if (tourNextBtn) tourNextBtn.addEventListener("click", function () {
        if (tourIdx < TOUR_STEPS.length - 1) { tourIdx++; renderTour(); }
        else hideTour();
      });
      if (tourSkipBtn) tourSkipBtn.addEventListener("click", hideTour);
      if (tourCloseBtn) tourCloseBtn.addEventListener("click", hideTour);

      /* O tour espera a cliente começar a explorar (primeira rolagem)
         ou 10s de tela parada — assim ele não cobre os produtos logo
         na chegada, quando a vitrine precisa aparecer acima da dobra. */
      function scheduleTour() {
        if (tourDone) return;
        var fired = false;
        function fire() {
          if (fired) return;
          fired = true;
          window.removeEventListener("scroll", onScroll);
          showTour();
        }
        function onScroll() { if (window.scrollY > 180) fire(); }
        window.addEventListener("scroll", onScroll, { passive: true });
        setTimeout(fire, 10000);
      }

      /* ---------- Splash de marca ---------- */
      var splashHidden = false;
      function hideSplash() {
        if (splashHidden) return;
        splashHidden = true;
        var el = $("splash");
        if (!el) { scheduleTour(); return; }
        el.classList.add("hide");
        setTimeout(function () {
          if (el.parentNode) el.parentNode.removeChild(el);
          scheduleTour();
        }, reducedMotion() ? 0 : 470);
      }
      (function initSplash() {
        var nameEl = $("splash-name"), storeEl = $("store-name-display");
        if (nameEl && storeEl) nameEl.textContent = storeEl.textContent;
        var el = $("splash");
        if (el) el.addEventListener("click", hideSplash);
        if (document.readyState === "complete") setTimeout(hideSplash, 650);
        else window.addEventListener("load", function () { setTimeout(hideSplash, 650); });
        setTimeout(hideSplash, 2000); /* trava: a splash nunca segura a vitrine */
      })();

      /* ---------- H1 da loja com palavras animadas ---------- */
      function splitH1() {
        var h = $("store-name-display"); if (!h) return;
        var text = h.textContent.replace(/\s+/g, " ").trim();
        if (!text || h.getAttribute("data-split") === text) return;
        h.setAttribute("data-split", text);
        h.setAttribute("aria-label", text);
        h.innerHTML = text.split(" ").map(function (w, i) {
          return '<span class="w" style="--i:' + i + '" aria-hidden="true">' + esc(w) + "</span>";
        }).join(" ");
      }
      splitH1();
      var h1Target = $("store-name-display");
      if (h1Target && window.MutationObserver) {
        new MutationObserver(function () { splitH1(); }).observe(h1Target, { childList: true, characterData: true, subtree: true });
      }

      /* ---------- Busca: feedback imediato, limpar e loading ---------- */
      var searchSpinTimer = null;
      function searchMatchCount(term) {
        var t = term.trim().toLowerCase();
        return PRODUCTS.filter(function (p) {
          if (!p.active) return false;
          if (activeCat !== "Todos" && p.cat !== activeCat) return false;
          if (t && p.name.toLowerCase().indexOf(t) === -1 && p.cat.toLowerCase().indexOf(t) === -1) return false;
          return true;
        }).length;
      }
      function updateSearchFeedback() {
        var input = $("search"), fb = $("search-feedback"), clear = $("search-clear");
        if (!input || !fb) return;
        var term = input.value.trim();
        if (clear) clear.hidden = !term;
        if (!term) { fb.hidden = true; fb.textContent = ""; fb.classList.remove("err"); return; }
        var n = searchMatchCount(term);
        fb.hidden = false;
        fb.classList.toggle("err", n === 0);
        fb.textContent = n === 0
          ? "Nenhum resultado para “" + term + "”, tenta “colar”, “pulseira” ou “conjunto”, ou limpa a busca."
          : n + (n === 1 ? " resultado" : " resultados") + " para “" + term + "”";
      }
      (function initSearchFeedback() {
        var input = $("search");
        if (!input) return;
        input.addEventListener("input", function () {
          var box = input.closest(".search");
          if (box && !reducedMotion()) box.classList.add("loading");
          clearTimeout(searchSpinTimer);
          searchSpinTimer = setTimeout(function () {
            if (box) box.classList.remove("loading");
            updateSearchFeedback();
          }, reducedMotion() ? 0 : 240);
        });
        var clear = $("search-clear");
        if (clear) clear.addEventListener("click", function () {
          input.value = "";
          input.dispatchEvent(new Event("input", { bubbles: true }));
          input.focus();
        });
        var cats = $("cats");
        if (cats) cats.addEventListener("click", function () { setTimeout(updateSearchFeedback, 0); });
      })();
    