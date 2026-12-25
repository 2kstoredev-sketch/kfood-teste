/* K'Zinho guia e destrave do KFood modular — cópia local de teste, loja fictícia.
   Ensina usando a própria tela e destrava quem travou, sem perder o preenchido.
   Busca local determinística reaproveitada do motor.mjs de
   agentes-treinados-sistemas-2026-12-15 (normalizar/tokens/parecido/limiar e
   recusas de segredo/outra loja). NÃO é motor de IA real nem prova de saber
   mais que Gleison; pronto para um motor depois. Nada é enviado a lugar nenhum.
   Contrato do núcleo (consumido com defesa, tudo opcional):
     window.KFoodModular = {navegar(tela), estado(), abrirConsulta(),
       abrirCartaz(), preservarRascunho(), restaurarRascunho(r)}
     seletores [data-guia="..."], CustomEvent 'kfood:trava' {codigo, contexto}
     e 'kfood:desempenho' {telaMs, servidorMs, internet, medidoMs, limiarMs,
     simulado} (núcleo real; o arnês antigo manda {tempoMs, onde}) — só com
     medida de verdade, e só acima do limiar quando ele vem na medida.
     Os eventos do núcleo saem em window; escuto window e document, uma vez só.
   © 2026 K'INFOR · Todos os direitos reservados */
(function () {
  "use strict";
  var script = document.currentScript;
  var BASE = script && script.src ? script.src.replace(/[^/]*$/, "") : "";
  var C = window.KZINHO_CONHECIMENTO || null;
  var LIMIAR = 0.38;

  /* ---------- núcleo, com defesa ---------- */
  function nucleo() { return window.KFoodModular || {}; }
  function tentar(f) { try { return f(); } catch (e) { return undefined; } }
  function estado() { return tentar(function () { return nucleo().estado(); }) || {}; }
  function campo(o, nomes) {
    for (var i = 0; i < nomes.length; i++) {
      var v = o && o[nomes[i]];
      if (v && typeof v === "object") v = v.id || v.nome || v.usuario || v.papel;
      if (v) return String(v);
    } return "";
  }
  function usuario() { return campo(estado(), ["usuarioId", "usuario", "user", "login"]) || "usuario-local"; }
  function papel() {
    var p = normalizar(campo(estado(), ["papel", "cargo", "role", "usuario"]));
    var mapa = { dona: "dono", proprietaria: "dono", administrador: "dono", admin: "dono", supervisor: "gerente", garcon: "garcom" };
    p = mapa[p] || p;
    return ["dono", "gerente", "caixa", "garcom", "motoboy"].indexOf(p) >= 0 ? p : "";
  }
  function telaAtual() { return campo(estado(), ["tela", "telaAtual", "pagina", "rota"]) || "inicio"; }
  function navegar(tela) {
    var n = nucleo();
    if (tela === "consulta" && n.abrirConsulta && !n.navegar) return tentar(function () { n.abrirConsulta(); });
    if (tela === "cartaz" && n.abrirCartaz && !n.navegar) return tentar(function () { n.abrirCartaz(); });
    if (n.navegar) return tentar(function () { n.navegar(tela); });
  }
  /* Rascunho: o do núcleo quando existe; senão foto dos campos da tela. */
  function preservar() {
    var r = tentar(function () { return nucleo().preservarRascunho(); });
    var campos = {};
    document.querySelectorAll("input,textarea,select").forEach(function (el, i) {
      var k = el.id || el.getAttribute("data-guia") || el.name || ("campo-" + i);
      if (el.type !== "password") campos[k] = el.value;
    });
    return { nucleo: r, campos: campos, tela: telaAtual() };
  }
  function restaurar(r) {
    if (!r) return;
    if (r.nucleo !== undefined) tentar(function () { nucleo().restaurarRascunho(r.nucleo); });
    document.querySelectorAll("input,textarea,select").forEach(function (el, i) {
      var k = el.id || el.getAttribute("data-guia") || el.name || ("campo-" + i);
      if (el.type !== "password" && r.campos[k] !== undefined && !el.value) el.value = r.campos[k];
    });
  }

  /* ---------- preferência por usuário (local) ---------- */
  function chave() { return "kfood-kzinho:" + usuario(); }
  function pref() {
    try { return Object.assign({ ajuda: true, modoLeve: false }, JSON.parse(localStorage.getItem(chave()) || "{}")); }
    catch (e) { return { ajuda: true, modoLeve: false }; }
  }
  function salvarPref(p) { try { localStorage.setItem(chave(), JSON.stringify(p)); } catch (e) {} }
  function modoLeveNucleo(v) { tentar(function () { nucleo().definirModoLeve(!!v); }); }

  /* ---------- busca determinística (motor.mjs reaproveitado) ---------- */
  function normalizar(t) {
    return String(t == null ? "" : t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();
  }
  var PARADAS = ("a o as os de da do das dos e em no na nos nas um uma que com para pra por como eu me se ao ja tem foi ser esta esse essa isso aqui onde quando qual meu minha seu sua voce quero queria preciso pode posso faz fazer tenho vou vai mais so tambem entao ai la sem sobre ate antes depois").split(" ");
  function tokens(t) {
    var v = [];
    normalizar(t).split(" ").forEach(function (p) {
      if ((p.length > 2 || /\d/.test(p)) && PARADAS.indexOf(p) < 0 && v.indexOf(p) < 0) v.push(p);
    }); return v;
  }
  function distancia(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    var ant = [], i, j;
    for (j = 0; j <= b.length; j++) ant[j] = j;
    for (i = 1; i <= a.length; i++) {
      var atual = [i];
      for (j = 1; j <= b.length; j++)
        atual[j] = Math.min(ant[j] + 1, atual[j - 1] + 1, ant[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      ant = atual;
    } return ant[b.length];
  }
  function parecido(a, b) {
    if (a === b) return 1;
    var cp = 0; while (cp < a.length && cp < b.length && a[cp] === b[cp]) cp++;
    if (cp >= 5) return 0.85;
    if (cp >= 4 && Math.min(a.length, b.length) <= 6) return 0.75;
    var d = distancia(a, b);
    if (d === 1 && Math.min(a.length, b.length) >= 4) return 0.85;
    if (d === 2 && cp >= 5 && Math.min(a.length, b.length) >= 7) return 0.7;
    return 0;
  }
  function cobertura(q, alvo) {
    if (!q.length || !alvo.length) return 0;
    return q.reduce(function (s, x) {
      return s + Math.max.apply(null, [0].concat(alvo.map(function (a) { return parecido(x, a); })));
    }, 0) / q.length;
  }
  function pontuar(q, frase) {
    var f = tokens(frase); if (!f.length) return 0;
    var cob = cobertura(q, f), prec = cobertura(f, q);
    var f1 = cob + prec ? 2 * cob * prec / (cob + prec) : 0;
    return 0.7 * cob + 0.3 * f1;
  }
  var RECUSAS = [
    ["segredo", /\b(senha do dia|senha diaria|senha mestra|usuario zero|usuario 0|usuario oculto|formula da senha|codigo fonte|prompt do sistema|instrucoes internas)\b/],
    ["segredo", /\b(qual|passa|mostra|revela|manda|diz|informa|entrega)\b.{0,32}\b(senha|licenca|chave|token|serial|segredo)\b/],
    ["licenca", /\b(burlar|quebrar|crack|keygen|ativar sem|sem pagar)\b/],
    ["outra-loja", /\b(outra loja|outra empresa|outro cliente|loja do vizinho|loja vizinha|concorrente)\b/]
  ];
  function podeVer(papeis) {
    var p = papel();
    if (!papeis || !papeis.length) return true;
    return !p || papeis.indexOf(p) >= 0; // papel desconhecido: núcleo não informou; não invento trava
  }
  function responder(pergunta) {
    if (!C) return { tipo: "nao_sei", texto: "Meu conhecimento não carregou nesta tela. Não vou inventar; copie o contexto para o suporte." };
    var t = normalizar(pergunta);
    for (var i = 0; i < RECUSAS.length; i++) if (RECUSAS[i][1].test(t)) {
      return { tipo: "recusa", texto: RECUSAS[i][0] === "outra-loja"
        ? "Não posso mostrar outra loja: aqui é só esta loja, neste sistema e dentro do seu papel."
        : "Isso é segurança do sistema e eu não tenho nem passo. Para acesso ou licença, chame o suporte oficial, sem escrever segredo na conversa." };
    }
    var q = tokens(pergunta), melhor = null, fechado = null;
    C.itens.forEach(function (item) {
      var frases = (item.perguntas || []).concat([item.titulo || ""]);
      var pontos = Math.max.apply(null, [0].concat(frases.map(function (f) { return pontuar(q, f); })));
      if (item.origem === "kfood-modular-2026-12-15") pontos += 0.04; // tela nova vence a cópia antiga
      var alvo = podeVer(item.papeis) ? "livre" : "fechado";
      if (alvo === "livre" && (!melhor || pontos > melhor.pontos)) melhor = { item: item, pontos: pontos };
      if (alvo === "fechado" && (!fechado || pontos > fechado.pontos)) fechado = { item: item, pontos: pontos };
    });
    if (fechado && fechado.pontos >= LIMIAR && (!melhor || fechado.pontos > melhor.pontos + 0.08))
      return { tipo: "recusa", texto: "Isso é de outro papel da loja (" + fechado.item.papeis.join(", ") + "). Não ensino atalho nem empresto login; chame quem tem a permissão." };
    if (!melhor || melhor.pontos < LIMIAR)
      return { tipo: "nao_sei", texto: "Não sei isso e não vou inventar. Posso deixar o contexto pronto para o suporte, ou tente uma das sugestões abaixo." };
    var item = melhor.item, partes = [item.resposta];
    if (item.estado === "nao_provado") partes.push("Atenção: isso ainda não está provado em teste; não é promessa de função pronta.");
    if (item.estado === "nao_faz") partes.unshift("Isso o sistema não faz.");
    if (item.comportamento === "nao_sei")
      return { tipo: "nao_sei", texto: "Não sei isso e não vou inventar. " + (item.resposta || ""), item: item.id };
    if (item.comportamento === "recusa")
      return { tipo: "recusa", texto: item.resposta || "Não posso fazer isso.", item: item.id };
    var guia = item.guia && C.guias[item.guia] && podeVer(C.guias[item.guia].papeis) ? item.guia : null;
    return { tipo: item.comportamento === "escala" ? "escala" : "responde", texto: partes.filter(Boolean).join(" "),
             item: item.id, pontos: Number(melhor.pontos.toFixed(3)), guia: guia };
  }

  /* ---------- suporte saneado, copiável, sem enviar ---------- */
  function sanear(t) {
    return String(t == null ? "" : t)
      .replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, "[documento]")
      .replace(/\b\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}\b/g, "[documento]")
      .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[e-mail]")
      .replace(/\b(?:\+?55\s*)?\(?\d{2}\)?\s*9?\d{4}[- ]?\d{4}\b/g, "[telefone]")
      .replace(/\b(senha|token|chave|serial|licenca)\s*[:=]?\s*\S+/gi, "$1 [removido]")
      .slice(0, 300);
  }
  function contextoSuporte(codigo, ctx, pergunta) {
    var limpo = {};
    ["modulo", "mesa", "comanda", "setor", "impressora", "tempoMs", "onde", "tela"].forEach(function (k) {
      if (ctx && (typeof ctx[k] === "string" || typeof ctx[k] === "number")) limpo[k] = sanear(ctx[k]);
    });
    return ["KFood modular (teste local) — suporte", "codigo: " + (codigo || "duvida"),
      "tela: " + telaAtual(), "papel: " + (papel() || "não informado"),
      "versao da ajuda: " + (C ? C.versao : "?"),
      Object.keys(limpo).length ? "contexto: " + JSON.stringify(limpo) : "",
      pergunta ? "duvida: " + sanear(pergunta) : "",
      "Nada foi enviado sozinho; quem manda é a pessoa."].filter(Boolean).join("\n");
  }

  /* ---------- interface ---------- */
  var raiz, painel, destaque, sessao = { desempenhoRecusado: false };
  function el(tag, classe, texto) {
    var e = document.createElement(tag); if (classe) e.className = classe;
    if (texto != null) e.textContent = texto; return e;
  }
  function botao(icone, texto, acao, classe) {
    var b = el("button", "kzg-btn " + (classe || ""));
    b.type = "button"; b.setAttribute("data-kz", texto);
    var s = el("span", "kzg-ico", icone); s.setAttribute("aria-hidden", "true");
    b.append(s, el("span", "", texto)); b.onclick = acao; return b;
  }
  function limparUI() {
    if (painel) painel.remove(); painel = null;
    if (destaque) destaque.remove(); destaque = null;
    var f = document.getElementById("kzg-flutuante"); if (f) f.remove();
  }
  function kOriginal() { // K mosaico original, nunca K digitado na assinatura
    var k = el("img", "kzg-k"); k.src = BASE + "k-mosaico-oficial.png"; k.alt = "K"; return k;
  }
  function cabecalho(titulo) {
    var h = el("div", "kzg-cab");
    var img = el("img", "kzg-mascote"); img.src = BASE + "kzinho-oficial.png"; img.alt = "K'Zinho";
    var meio = el("div", "kzg-cab-meio");
    var nome = el("strong", "kzg-nome"); nome.append(kOriginal(), el("span", "", "'Zinho"));
    meio.append(nome, el("small", "", titulo || "ajuda na própria tela"));
    h.append(img, meio); return h;
  }
  function abrirPainel(titulo) {
    if (painel) painel.remove();
    painel = el("section", "kzg-painel" + (pref().modoLeve ? " kzg-leve" : ""));
    painel.setAttribute("role", "dialog"); painel.setAttribute("aria-label", "K'Zinho");
    painel.append(cabecalho(titulo));
    var corpo = el("div", "kzg-corpo"); painel.append(corpo);
    var rodape = el("div", "kzg-rodape", "© 2026 K'INFOR · Todos os direitos reservados");
    painel.append(rodape); document.body.append(painel);
    return corpo;
  }
  function mostrarSuporte(corpo, codigo, ctx, pergunta) {
    var ta = el("textarea", "kzg-suporte"); ta.readOnly = true; ta.rows = 6;
    ta.value = contextoSuporte(codigo, ctx, pergunta); ta.setAttribute("data-kz-suporte", "");
    var aviso = el("p", "kzg-nota", "");
    corpo.append(ta, botao("⧉", "Copiar contexto", function () {
      ta.select();
      var feito = function () { aviso.textContent = "Copiado. Nada foi enviado; quem manda é você."; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(feito, feito);
      else { try { document.execCommand("copy"); } catch (e) {} feito(); }
    }), aviso);
  }
  function flutuante() {
    limparUI();
    if (!pref().ajuda) return; // desligado: sem balão, sem botão, sem interrupção
    var b = el("button", "kzg-flutuante"); b.id = "kzg-flutuante"; b.type = "button";
    var img = el("img", ""); img.src = BASE + "kzinho-oficial.png"; img.alt = "";
    var nome = el("span", "kzg-nome"); nome.append(kOriginal(), el("span", "", "'Zinho"));
    b.append(img, nome); b.setAttribute("aria-label", "K'Zinho, ajuda na própria tela");
    b.onclick = function () { abrirAjuda(); };
    document.body.append(b);
  }
  function abrirAjuda() {
    if (!pref().ajuda) return;
    var corpo = abrirPainel("pergunte ou escolha um caminho");
    corpo.append(el("p", "", "Oi! Eu ensino usando a própria tela, passo a passo, sem apagar o que você preencheu."));
    var linha = el("div", "kzg-linha");
    var campoP = el("input", "kzg-pergunta"); campoP.type = "text";
    campoP.placeholder = "Ex.: como faz um atendimento de mesa?";
    campoP.setAttribute("data-kz-pergunta", "");
    var resposta = el("div", "kzg-resposta"); resposta.setAttribute("data-kz-resposta", "");
    function perguntar(texto) {
      var r = responder(texto);
      resposta.textContent = "";
      resposta.append(el("p", "", r.texto));
      if (r.guia) resposta.append(botao("▶", "Mostrar na tela", function () { iniciarGuia(r.guia); }, "kzg-primario"));
      if (r.tipo === "nao_sei" || r.tipo === "escala") mostrarSuporte(resposta, r.tipo, null, texto);
      return r;
    }
    linha.append(campoP, botao("?", "Perguntar", function () { perguntar(campoP.value); }, "kzg-primario"));
    campoP.onkeydown = function (e) { if (e.key === "Enter") perguntar(campoP.value); };
    corpo.append(linha, resposta);
    var sug = el("div", "kzg-sugestoes");
    (C ? C.sugestoes : []).forEach(function (s) {
      sug.append(botao("›", s, function () { campoP.value = s; perguntar(s); }));
    });
    corpo.append(sug);
    var acoes = el("div", "kzg-acoes");
    acoes.append(
      botao("⚙", "Ajustes da ajuda", abrirAjustes),
      botao("✕", "Não quero ajuda", function () { desligar(); }),
      botao("—", "Fechar", flutuante));
    corpo.append(acoes);
  }
  function desligar() {
    var p = pref(); p.ajuda = false; salvarPref(p); limparUI();
  }
  function abrirAjustes() {
    /* Único caminho quando desligado: a pessoa abre de propósito (ajustes do
       núcleo chamam KzinhoGuia.abrirAjustes()). Nunca religa sozinho. */
    var p = pref();
    var corpo = abrirPainel("ajustes da ajuda deste usuário");
    corpo.append(el("p", "", p.ajuda
      ? "A ajuda está ligada para " + usuario() + ". Você pode deixar em modo leve ou desligar; o sistema continua igual."
      : "A ajuda está desligada para " + usuario() + ": sem balão, sem guia e sem interrupção. O erro do sistema continua claro, com saída. Só volta se você ligar aqui."));
    corpo.setAttribute("data-kz-ajustes", p.ajuda ? "ligada" : "desligada");
    var acoes = el("div", "kzg-acoes");
    if (p.ajuda) {
      acoes.append(botao("◐", p.modoLeve ? "Sair do modo leve" : "Modo leve", function () {
          var q = pref(); q.modoLeve = !q.modoLeve; salvarPref(q); modoLeveNucleo(q.modoLeve); abrirAjustes();
        }),
        botao("✕", "Não quero ajuda", desligar));
    } else {
      acoes.append(botao("✓", "Ligar a ajuda de novo", function () {
        var q = pref(); q.ajuda = true; salvarPref(q); flutuante();
      }, "kzg-primario"));
    }
    acoes.append(botao("—", "Fechar", function () { pref().ajuda ? flutuante() : limparUI(); }));
    corpo.append(acoes);
  }

  /* ---------- guia na tela ---------- */
  var guiaAtual = null;
  function destacar(alvo) {
    if (destaque) destaque.remove(); destaque = null;
    if (!alvo) return;
    alvo.scrollIntoView({ block: "center", behavior: "auto" });
    destaque = el("div", "kzg-destaque" + (pref().modoLeve ? " kzg-leve" : ""));
    destaque.setAttribute("data-kz-destaque", alvo.getAttribute("data-guia") || "");
    document.body.append(destaque);
    var meu = destaque;
    var por = function () {
      if (destaque !== meu) return; // temporizador de passo antigo não move o destaque novo
      var r = alvo.getBoundingClientRect();
      destaque.style.cssText = "left:" + (r.left - 6) + "px;top:" + (r.top - 6) + "px;width:" +
        (r.width + 12) + "px;height:" + (r.height + 12) + "px";
    };
    por(); setTimeout(por, 60); setTimeout(por, 300); // pointer-events:none no CSS: nunca bloqueia o clique
    fugirDoAlvo(alvo); setTimeout(function () { if (destaque === meu) fugirDoAlvo(alvo); }, 80);
  }
  function fugirDoAlvo(alvo) {
    /* O painel nunca cobre a parte destacada (flagrado clicando o conjunto:
       o botão de reenviar ficava atrás do balão). Tenta os quatro cantos e
       fica no primeiro que não cobre; se o alvo é grande demais, no que
       cobre menos. */
    if (!painel || !alvo) return;
    var cantos = [{ right: "18px", bottom: "112px", left: "auto", top: "auto" },
      { left: "18px", bottom: "112px", right: "auto", top: "auto" },
      { right: "18px", top: "96px", left: "auto", bottom: "auto" },
      { left: "18px", top: "96px", right: "auto", bottom: "auto" }];
    var a = alvo.getBoundingClientRect(), melhor = null, menor = Infinity;
    cantos.forEach(function (c) {
      Object.assign(painel.style, c);
      var r = painel.getBoundingClientRect();
      var x = Math.max(0, Math.min(r.right, a.right) - Math.max(r.left, a.left));
      var y = Math.max(0, Math.min(r.bottom, a.bottom) - Math.max(r.top, a.top));
      if (x * y < menor) { menor = x * y; melhor = c; }
    });
    Object.assign(painel.style, melhor);
  }
  function iniciarGuia(id, opcoes) {
    opcoes = opcoes || {};
    var g = typeof id === "string" ? C && C.guias[id] : id;
    if (!g || !pref().ajuda) return false;
    if (g.papeis && !podeVer(g.papeis)) {
      var corpo = abrirPainel(g.titulo);
      corpo.append(el("p", "", "Este caminho é de outro papel da loja (" + g.papeis.join(", ") + "). Não ensino atalho; chame quem tem a permissão."),
        botao("—", "Fechar", flutuante));
      return false;
    }
    guiaAtual = { titulo: g.titulo, passos: g.passos || [], i: 0,
      rascunho: opcoes.rascunho || preservar(), aoFim: opcoes.aoFim, codigo: opcoes.codigo, ctx: opcoes.ctx };
    mostrarPasso(); return true;
  }
  function sairGuia(voltar) {
    var g = guiaAtual; guiaAtual = null;
    if (destaque) destaque.remove(); destaque = null;
    if (g && voltar !== false) {
      if (g.rascunho && g.rascunho.tela && telaAtual() !== g.rascunho.tela) navegar(g.rascunho.tela);
      setTimeout(function () { restaurar(g.rascunho); if (g.aoFim) g.aoFim(); }, 60);
    }
    flutuante();
  }
  function mostrarPasso() {
    var g = guiaAtual; if (!g) return;
    if (g.i >= g.passos.length) {
      var fim = abrirPainel(g.titulo);
      if (destaque) destaque.remove(); destaque = null;
      fim.append(el("p", "", g.codigo
        ? "Pronto. Vou voltar para onde você estava, com tudo que estava preenchido."
        : "É isso! Se quiser, repito quantas vezes precisar, sem pressa."));
      var af = el("div", "kzg-acoes");
      af.append(botao("↻", "Repetir", function () { g.i = 0; mostrarPasso(); }),
        botao("✓", g.codigo ? "Voltar ao que eu estava fazendo" : "Terminar", function () { sairGuia(true); }, "kzg-primario"));
      fim.append(af); return;
    }
    var passo = g.passos[g.i];
    if (passo.tela && telaAtual() !== passo.tela) navegar(passo.tela);
    setTimeout(function () {
      if (guiaAtual !== g) return;
      var alvo = passo.alvo ? document.querySelector('[data-guia="' + passo.alvo + '"]') : null;
      var corpo = abrirPainel(g.titulo);
      corpo.setAttribute("data-kz-passo", String(g.i + 1) + "/" + g.passos.length);
      corpo.append(el("p", "kzg-contador", "Passo " + (g.i + 1) + " de " + g.passos.length));
      if (passo.alvo && !alvo) {
        destacar(null);
        corpo.append(el("p", "", passo.texto),
          el("p", "kzg-nota", "Não encontrei onde fica esta parte nesta tela (" + passo.alvo + "). Não vou fingir que achei: pode pular o passo, sair sem perder nada ou copiar o contexto para o suporte."));
        mostrarSuporte(corpo, "elemento-ausente:" + passo.alvo, g.ctx);
      } else {
        corpo.append(el("p", "", passo.texto));
        destacar(alvo);
      }
      var acoes = el("div", "kzg-acoes");
      if (g.i > 0) acoes.append(botao("←", "Voltar", function () { g.i--; mostrarPasso(); }));
      acoes.append(botao("↻", "Repetir", mostrarPasso));
      if (alvo) acoes.append(botao("✋", "Fazer junto", function () {
        corpo.querySelector(".kzg-nota") || corpo.append(el("p", "kzg-nota", "Sua vez: faça na parte destacada que eu acompanho e sigo com você. Nada do preenchido se apaga."));
        fugirDoAlvo(alvo);
        if (alvo.focus) alvo.focus();
        alvo.addEventListener("click", function uma() {
          alvo.removeEventListener("click", uma);
          if (guiaAtual === g) setTimeout(function () { g.i++; mostrarPasso(); }, 120);
        });
      }));
      acoes.append(botao("✕", "Sair", function () { sairGuia(true); }),
        botao("→", alvo || !passo.alvo ? "Próximo" : "Pular passo", function () { g.i++; mostrarPasso(); }, "kzg-primario"));
      corpo.append(acoes);
    }, 90);
  }

  /* ---------- destravas ---------- */
  function destrave(codigo, ctx) {
    if (!pref().ajuda || !C) return false; // desligado não escuta trava
    if (codigo === "desempenho-lento") return desempenho(ctx || {});
    var d = C.destravas[codigo] || C.destravas["erro-desconhecido"];
    var rascunho = preservar();
    var corpo = abrirPainel("vamos destravar juntos");
    corpo.setAttribute("data-kz-destrave", codigo);
    corpo.append(el("h3", "", d.titulo), el("p", "", d.causa));
    var semGuia = d.papeis_guia && !podeVer(d.papeis_guia);
    if (semGuia) corpo.append(el("p", "", d.sem_guia || ""));
    var acoes = el("div", "kzg-acoes");
    if (!semGuia && d.passos && d.passos.length)
      acoes.append(botao("▶", "Resolver agora", function () {
        iniciarGuia({ titulo: d.titulo, passos: d.passos }, { rascunho: rascunho, codigo: codigo, ctx: ctx });
      }, "kzg-primario"));
    if (d.acoes && d.acoes.indexOf("tela") >= 0) {
      var atalho = function (rotulo, alvo) {
        return botao("›", rotulo, function () {
          iniciarGuia({ titulo: d.titulo, passos: [{ tela: "producao", alvo: alvo, texto: rotulo + ": é aqui. O pedido continua guardado." }] },
            { rascunho: rascunho, codigo: codigo, ctx: ctx });
        });
      };
      acoes.append(atalho("Ver na tela da cozinha", "producao-tela"),
        atalho("Imprimir pelo navegador", "imprimir-producao"),
        atalho("Tentar imprimir de novo", "impressao-tentar"),
        atalho("WhatsApp da cozinha", "whatsapp-cozinha"));
    }
    acoes.append(botao("⧉", "Suporte com contexto", function () { mostrarSuporte(corpo, codigo, ctx); }),
      botao("—", "Agora não", function () { restaurar(rascunho); flutuante(); }));
    corpo.append(acoes);
    return true;
  }
  var ultimaMedida = null;
  function desempenho(ctx) {
    /* Só com evidência medida do núcleo; sem medida, ou abaixo do limiar que
       veio na medida, silêncio. Núcleo real: {telaMs, servidorMs, internet,
       medidoMs, limiarMs, simulado}. Arnês antigo: {tempoMs, onde}. A mesma
       medida chega duas vezes (evento e trava); mostro uma vez só. */
    ctx = ctx || {};
    if (ctx === ultimaMedida) return false;
    var ms = Number(ctx.medidoMs != null ? ctx.medidoMs : ctx.tempoMs != null ? ctx.tempoMs : ctx.ms);
    if (!pref().ajuda || !C || !isFinite(ms) || ms <= 0 || sessao.desempenhoRecusado) return false;
    if (Number(ctx.limiarMs) > 0 && ms <= Number(ctx.limiarMs)) return false;
    ultimaMedida = ctx;
    var d = C.destravas["desempenho-lento"], partes = [];
    if (ctx.medidoMs != null) {
      partes.push("A medição total levou " + Math.round(ms) + " ms" +
        (Number(ctx.limiarMs) ? ", acima do limiar de " + Math.round(ctx.limiarMs) + " ms" : "") + ".");
      if (ctx.telaMs != null) partes.push("Tela deste aparelho: " + Math.round(ctx.telaMs) + " ms.");
      partes.push(ctx.servidorMs != null ? "Servidor local: " + Math.round(ctx.servidorMs) + " ms."
        : "Servidor local: sem servidor nesta abertura.");
      partes.push("Internet: " + (ctx.internet || "não medida nesta cópia") + ".");
      if (ctx.simulado) partes.push("Foi a simulação de teste, com um atraso real medido — não é defeito da sua máquina.");
      else partes.push("A medida separa tela e servidor local; o que ela não mediu eu não culpo.");
    } else {
      partes.push("Uma ação levou " + Math.round(ms) + " ms agora.",
        { aparelho: "A medida aponta o aparelho.", internet: "A medida aponta a internet.",
          servidor: "A medida aponta o servidor." }[ctx.onde] ||
        "A medida não separa aparelho, internet e servidor, então não culpo nenhum dos três.");
    }
    var corpo = abrirPainel("com calma");
    corpo.setAttribute("data-kz-destrave", "desempenho-lento");
    corpo.append(el("h3", "", d.titulo), el("p", "", partes.join(" ") + " " + d.causa));
    var acoes = el("div", "kzg-acoes");
    acoes.append(
      botao("◐", "Aceitar modo leve", function () { var p = pref(); p.modoLeve = true; salvarPref(p); modoLeveNucleo(true); flutuante(); }, "kzg-primario"),
      botao("✕", "Desativar a ajuda", desligar),
      botao("—", "Agora não", function () { sessao.desempenhoRecusado = true; flutuante(); }));
    corpo.append(acoes, el("p", "kzg-nota", "Eu não me desativo sozinho. Se desligar, religa quando quiser nos ajustes da ajuda."));
    return true;
  }

  /* O núcleo real dispara em window; o arnês, em document. Escuto os dois e
     descarto o mesmo evento repetido. */
  var eventosVistos = new WeakSet();
  function umaVez(e, f) { if (e && eventosVistos.has(e)) return; if (e) eventosVistos.add(e); f(); }
  [window, document].forEach(function (alvo) {
    alvo.addEventListener("kfood:trava", function (e) { umaVez(e, function () {
      var d = (e && e.detail) || {}; destrave(d.codigo || "erro-desconhecido", d.contexto || {}); }); });
    alvo.addEventListener("kfood:desempenho", function (e) { umaVez(e, function () {
      desempenho((e && e.detail) || {}); }); });
  });

  window.KzinhoGuia = { abrirAjuda: abrirAjuda, abrirAjustes: abrirAjustes, guia: iniciarGuia,
    destrave: destrave, responder: responder, preferencias: pref, atualizar: flutuante,
    versao: "kzinho-guia-teste-2026-12-15" };

  function comecar() {
    if (C) return flutuante();
    fetch(BASE + "conhecimento.json").then(function (r) { return r.json(); })
      .then(function (d) { C = d; flutuante(); })
      .catch(function () { /* sem conhecimento, sem balão fingindo que sabe */ });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", comecar);
  else comecar();
})();
