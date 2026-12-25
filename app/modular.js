/* KFood modular com Balcão — camada local de teste sobre a base KFood corrigida.
   © 2026 KINFOR · Todos os direitos reservados
   Dados 100% fictícios, chave própria de armazenamento; não lê nem grava os
   dados da base, não fala com servidor real, WhatsApp, Pix ou fiscal.
   Regras adaptadas da casa (ver RELATORIO-NUCLEO.txt): conta de mesa e
   divisão no centavo do Kardápio (comandas.py), pagamento de várias formas
   em centavos (pagamentos.py), papéis (permissoes.py), chave de idempotência
   da ponte de delivery e da fila de impressão de 2026-12-14, QR da 2kStore. */
'use strict';
(() => {
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cent=v=>{ if(typeof v==='number')return Math.round(v*100); const s=String(v??'').replace(/[R$\s]/g,'').replace(/\.(?=\d{3})/g,'').replace(',','.'); const n=parseFloat(s); return Number.isFinite(n)?Math.round(n*100):0; };
const brl=c=>'R$ '+(c/100).toFixed(2).replace('.',',');
const agora=()=>new Date().toISOString();
const hora=()=>new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
const FOTOS=window.KFM_FOTOS||{}, KSRC=window.KFM_K_SRC||window.KFoodMarcaKSrc||'', KZ=window.KFM_KZINHO||'';
const K=(resto,rotulo)=>`<span aria-label="${esc(rotulo||('K'+resto))}"><img class="kfm-k" alt="K" src="${KSRC}">${esc(resto)}</span>`;
const ICONES={
 balcao:'M3 10h18M5 10v9h14v-9M8 10V6h8v4M12 3v3', mesa:'M4 9h16M6 9v10M18 9v10M4 9l2-4h12l2 4',
 comanda:'M7 3h11v18H7zM7 7H4M7 12H4M7 17H4M10 8h5M10 12h5', delivery:'M5 17a2 2 0 1 0 .01 0M19 17a2 2 0 1 0 .01 0M5 17h4l2-6h4l2 6M13 5h3l2 6M8 11H5l1-5h4',
 inicio:'M4 11l8-7 8 7M6 10v10h12V10', caixa:'M3 8h18v11H3zM7 8V5h10v3M16 13h2', lupa:'M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12M20 20l-4-4',
 imprimir:'M7 8V3h10v5M5 8h14v8h-3M7 13h10v8H7zM9 17h6', dinheiro:'M3 7h18v10H3zM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4',
 celular:'M8 3h8v18H8zM11 18h2', qr:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h3v3h-3zM20 20h-3', ok:'M5 13l4 4L19 7',
 voltar:'M9 6l-5 6 5 6M4 12h16', cardapio:'M6 3h12v18H6zM9 8h6M9 12h6M9 16h4', panela:'M4 11h16v3a7 7 0 0 1-14 0zM8 11a4 4 0 0 1 8 0M12 4v2',
 modulos:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', cartaz:'M5 3h14v18H5zM8 7h8M8 12h5M8 17h8',
 chat:'M4 5h16v11H9l-5 4zM8 10h8', alerta:'M12 4L2 20h20zM12 10v5M12 18h.01', cadeado:'M7 11h10v9H7zM9 11V8a3 3 0 0 1 6 0v3',
 relogio:'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 8v4l3 2', de_novo:'M20 12a8 8 0 1 1-2-6M20 3v5h-5',
 mais:'M12 5v14M5 12h14', x:'M6 6l12 12M18 6L6 18', pessoa:'M12 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6M5 20a7 7 0 0 1 14 0',
 tela:'M3 5h18v12H3zM9 21h6M12 17v4', fiscal:'M7 3h10v18l-2-2-2 2-3-2-3 2zM10 8h4M10 12h4'};
const ic=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONES[n]||ICONES.ok}"/></svg>`;
const bt=(acao,icone,texto,extra='')=>`<button type="button" data-acao="${acao}" ${extra}>${ic(icone)}<span>${texto}</span></button>`;

const PRODUTOS=[
 {id:'pizza',codigo:'7890000000017',nome:'Pizza da casa (fictícia)',preco:4200,setor:'Cozinha',foto:'pizza',estoque:20,un:'un'},
 {id:'lanche',codigo:'7890000000024',nome:'Lanche da casa (fictício)',preco:2400,setor:'Cozinha',foto:'lanche',estoque:30,un:'un'},
 {id:'acai',codigo:'7890000000031',nome:'Açaí por peso (fictício)',preco:5800,setor:'Cozinha',foto:'acai',estoque:25,un:'kg'},
 {id:'batata',codigo:'7890000000048',nome:'Batata frita (fictícia)',preco:1600,setor:'Cozinha',foto:'batata',estoque:40,un:'un'},
 {id:'marmita',codigo:'7890000000055',nome:'Marmita do dia (fictícia)',preco:1900,setor:'Cozinha',foto:'marmita',estoque:25,un:'un'},
 {id:'suco',codigo:'7890000000062',nome:'Suco natural (fictício)',preco:900,setor:'Bar',foto:'suco',estoque:50,un:'un'},
 {id:'sem-preco',codigo:'7890000000079',nome:'Molho novo, ainda sem preço (teste)',preco:0,setor:'Cozinha',foto:'marmita',estoque:10,un:'un'}];
const ADICIONAIS=[{id:'',nome:'Sem adicional',preco:0},{id:'queijo',nome:'Queijo extra',preco:500},{id:'granola',nome:'Granola',preco:400},{id:'molho',nome:'Molho da casa',preco:300}];
const PAPEIS={dona:'Dona',gerente:'Gerente',caixa:'Caixa',garcom:'Garçom',motoboy:'Motoboy'};
const USUARIOS={dona:'dona-ficticia',gerente:'gerente-ficticio',caixa:'caixa-ficticia',garcom:'garcom-ficticio',motoboy:'motoboy-ficticio'};
const LIMIAR_LENTO_MS=800;
/* Correção 2026-12-15 22:12/22:14: vitrine pública e celular são rotas
   separadas da mesma cópia local; dentro do KFood fica só a configuração
   do cardápio e o Delivery é o único painel de pedidos de fora. */
const MODO=new URLSearchParams(location.search).get('kfm')||'';
const MODO_VITRINE=MODO==='vitrine', MODO_CELULAR=MODO==='celular';
document.documentElement.dataset.kfmModo=MODO_VITRINE?'vitrine':MODO_CELULAR?'celular':'kfood';
const ATENDIMENTOS={balcao:'Balcão',mesa:'Mesa',comanda:'Comanda',delivery:'Delivery'};
/* Aparência por APARELHO (2026-12-16): chave própria, fora do estado da loja,
   para o caixa de frente para o sol não mudar a tela de ninguém. Padrão é o
   claro de sempre; a vitrine pública do cliente não troca. */
const APARENCIA_CHAVE='kfood-modular.aparencia-aparelho';
const APARENCIA_OPCOES=[
 ['padrao',"Padrão K'INFOR Claro",'A tela de sempre, clara e roxa. Não muda nada.'],
 ['espacial','Espacial escuro','Fundo escuro da casa, para ambiente com pouca luz.'],
 ['sol','Anti-brilho (sol)','Fosco, letra maior, bordas pretas, sem degradê nem sombra. Para sol de frente e monitor brilhoso antigo.']];
let aparenciaAtual='padrao';
try{ const g=localStorage.getItem(APARENCIA_CHAVE); if(APARENCIA_OPCOES.some(o=>o[0]===g))aparenciaAtual=g; }catch(e){}
function telaAparencia(){ return `<h2>Tela deste aparelho</h2><p class="sub">Escolha como esta tela aparece. Vale na hora, fica salva só neste aparelho e não muda a tela de ninguém nem a vitrine do cliente.</p>
 <div class="grade" role="radiogroup" aria-label="Aparência da tela">${APARENCIA_OPCOES.map(([id,nome,desc])=>`<button type="button" class="kfm-aparencia-opcao" role="radio" aria-checked="${id===aparenciaAtual}" data-acao="aparencia" data-id="${id}">${ic('tela')}<b>${esc(nome)}</b><span>${esc(desc)}</span>${id===aparenciaAtual?'<span class="selo">usando agora</span>':''}</button>`).join('')}</div>
 <p class="sub" style="margin-top:14px">Tela escura no sol vira espelho: no caixa de frente para a rua, prefira o Anti-brilho. A organização de mesa, comanda e delivery continua a mesma — aqui só muda a leitura.</p>`; }
const perm=(a,l)=>({acessos:Object.fromEntries(Object.keys(ATENDIMENTOS).map(k=>[k,a.includes(k)])),
  lancamentos:Object.fromEntries(Object.keys(ATENDIMENTOS).map(k=>[k,l.includes(k)]))});
/* Usuários 100% fictícios da cópia. PIN aqui é só de demonstração local,
   nunca credencial real; estado() não expõe PIN. */
function usuariosNovos(){ return [
 {id:'dona-teste',nome:'Dona Fictícia',papel:'dona',pin:'1111',...perm(['balcao','mesa','comanda','delivery'],['balcao','mesa','comanda','delivery'])},
 {id:'caixa-teste',nome:'Caixa Fictícia',papel:'caixa',pin:'2222',...perm(['balcao','mesa','comanda','delivery'],['balcao','mesa','comanda','delivery'])},
 {id:'garcom-teste',nome:'Garçom Fictício',papel:'garcom',pin:'1234',...perm(['mesa','comanda'],['mesa','comanda'])},
 {id:'motoboy-teste',nome:'Motoboy Fictício',papel:'motoboy',pin:'4444',...perm(['delivery'],['delivery'])},
 {id:'ajudante-teste',nome:'Ajudante Fictícia (só olhar)',papel:'garcom',pin:'5555',...perm(['mesa','comanda','delivery'],[])}]; }
function configKardapioNova(){ return {aberta:true,
  itensVisiveis:Object.fromEntries(PRODUTOS.map(x=>[x.id,!!x.preco]))}; }
/* Ponte KStore em modo sombra, adaptada da prova fictícia de 2026-12-14
   (kfood-integracao-kstore: contrato v1, identidade caixa+sequencial+item,
   ficha da tapioca, repetição sem baixa, cancelamento pelo retrato).
   Aqui NÃO há banco, senha, rede nem escrita no KStore: só o evento
   fictício no mesmo formato e saldo fictício simulado desta cópia. */
const PONTE_INSUMOS={
 'pacote-frango':{nome:'Pacotinho de frango 80 g (fictício)',unidade:'un',inicial:20,custo:2.40},
 'queijo':{nome:'Queijo, fatia (fictício)',unidade:'un',inicial:30,custo:0.80},
 'goma':{nome:'Goma de tapioca (fictícia)',unidade:'g',inicial:5000,custo:0.012},
 'sal':{nome:'Sal (fictício)',unidade:'g',inicial:1000,custo:0.003},
 'margarina':{nome:'Margarina (fictícia)',unidade:'g',inicial:1000,custo:0.020}};
const PONTE_FICHA={codigoKStore:'TAP',prato:'Tapioca frango + queijo (fictícia)',rende:1,politicaRetorno:'retorna',
 linhas:[{itemId:'pacote-frango',qtd:1},{itemId:'queijo',qtd:1},{itemId:'goma',qtd:100},
         {itemId:'sal',qtd:2},{itemId:'margarina',qtd:10}]};
function ponteNova(){ return {saldos:Object.fromEntries(Object.entries(PONTE_INSUMOS).map(([k,v])=>[k,v.inicial])),
  processados:{},baixas:{},movimentos:[],ultimo:''}; }
function eventoPonte(tipo){ const base={schemaVersion:1,fonte:'kstore',lojaId:'LOJA-TESTE-1',caixaId:'1',
   vendaId:'1001',itemId:'1',produtoCodigo:'TAP',unidadeKStore:'UN',componentes:[]};
  return tipo==='cancelamento'
   ? {...base,tipoEvento:'cancelamento',revisao:2,quantidade:'1',totalItem:'18.00',ocorridoEm:'2026-12-15T22:20:00-03:00'}
   : {...base,tipoEvento:'venda_concluida',revisao:1,quantidade:'3',precoUnitario:'18.00',totalItem:'54.00',ocorridoEm:'2026-12-15T22:15:00-03:00'}; }
let seqLocal=0; const chave=p=>p+'-'+Date.now().toString(36)+'-'+(++seqLocal)+'-'+Math.random().toString(36).slice(2,7);
function estadoNovo(){ return {
 versao:1, loja:'Loja Fictícia de Teste', papel:'dona', seqPedido:100,
 produtos:structuredClone(PRODUTOS),
 caixa:{aberto:false,fundo:0,abertoEm:null,fechadoEm:null,contado:null},
 rascunho:{chave:chave('balcao'),itens:[],cliente:'',observacao:''},
 rascunhoGuardado:null, vendas:[], baixas:{}, processados:{},
 mesas:Array.from({length:6},(_,i)=>({n:i+1,aberta:false,pessoas:2,garcom:'',itens:[],taxa:true,acrescimo:null,abertaEm:null})),
 comandas:Array.from({length:6},(_,i)=>({n:101+i,aberta:false,pessoas:1,garcom:'',itens:[],taxa:false,acrescimo:null,abertaEm:null})),
 deliveries:[], filaKardapio:[], carrinhoKardapio:{chave:chave('kardapio'),itens:[]},
 producoes:[], filaImpressao:[], auditoria:[], fechamentos:[], cartazFila:['pizza','suco'],
 modulos:{base:true,balcao:true,mesa:true,delivery:true,celular:true,kconsulta:true,kcartaz:true,kfiscal:false},
 configKardapio:configKardapioNova(), usuarios:usuariosNovos(), ponteKstore:ponteNova(),
 bairros:[{id:'bairro-centro',nome:'Centro (fictício)',taxa:600},{id:'bairro-bom-jardim',nome:'Bom Jardim (fictício)',taxa:800}],
 rascunhoManual:{chave:chave('manual'),itens:[],cliente:'',telefone:'',bairro:'0',endereco:'',observacao:''},
 config:{pagamentoMultiplo:true,formas:['Dinheiro','Pix','Cartão'],taxaServico:10,impressoraConfigurada:true,
   servicoImpressao:'ligado',modoLeve:false,falhaKardapio:false,papel:'80mm',
   atrasoMin:30,conferenciaMin:5,avisosAtraso:'visual'},
 metricas:{telaMs:null,servidorMs:null,internet:'não medida nesta cópia'}
};}
let S=estadoNovo(), tela='inicio', erro=null, sucesso='', busca='', selMesa=1, selComanda=101, selDelivery=null,
    celularLogado=false, confirmandoFecho=false, ultimaProducao=null, desempenhoSimulado=null, consultaTexto='',
    buscaMesa='', buscaVitrine='', celularUsuarioId=null, selUsuarioCel='garcom-teste', atendimentoBloqueado='mesa',
    sessaoUsuarioId=null, destinoLogin='inicio', buscaManual='', categoriaManual='',
    vNome='Cliente Fictícia', vBairro='0', vEndereco='Rua de Teste, 123', vBairroNovo='';
try{sessaoUsuarioId=sessionStorage.getItem('kfood-modular.usuario-aparelho')}catch(e){}
function normalizarEstado(){ if(!S.configKardapio)S.configKardapio=configKardapioNova();
 S.configKardapio.itensVisiveis={...configKardapioNova().itensVisiveis,...(S.configKardapio.itensVisiveis||{})};
 if(!Array.isArray(S.usuarios)||!S.usuarios.length)S.usuarios=usuariosNovos();
 if(!S.ponteKstore?.saldos)S.ponteKstore=ponteNova();
 if(!Array.isArray(S.bairros))S.bairros=[{id:'bairro-centro',nome:'Centro (fictício)',taxa:600},{id:'bairro-bom-jardim',nome:'Bom Jardim (fictício)',taxa:800}];
 if(!S.rascunhoManual?.itens)S.rascunhoManual={chave:chave('manual'),itens:[],cliente:'',telefone:'',bairro:'0',endereco:'',observacao:''};
 /* Implantação Dois Estilos 2026-12-19: padrões novos sem apagar estado salvo */
 if(!Array.isArray(S.fechamentos))S.fechamentos=[];
 [...(S.mesas||[]),...(S.comandas||[])].forEach(m=>{ if(m.acrescimo===undefined)m.acrescimo=null; });
 S.config={atrasoMin:30,conferenciaMin:5,avisosAtraso:'visual',...S.config};
 S.deliveries.forEach(d=>{ if(!d.quando)d.quando=agora(); });
 S.producoes.forEach(p=>{ if(!p.quando)p.quando=agora(); }); }
const usuarioCelular=()=>MODO_CELULAR?S.usuarios.find(u=>u.id===celularUsuarioId)||null:null;
const usuarioAtual=()=>MODO_VITRINE?null:S.usuarios.find(u=>u.id===(MODO_CELULAR?celularUsuarioId:sessaoUsuarioId))||null;
const papelAtual=()=>usuarioAtual()?.papel||S.papel;
const temAcesso=a=>!usuarioAtual()||!!usuarioAtual().acessos[a];
const temLancamento=a=>!usuarioAtual()||!!usuarioAtual().lancamentos[a];
const CHAVE_LS='kfood-modular-implantacao-dois-estilos-2026-12-19';
let salvamentoEmCurso=Promise.resolve();
function salvar(){ try{localStorage.setItem(CHAVE_LS,JSON.stringify(S))}catch(e){}
 if(location.protocol.startsWith('http')){ const corpo=JSON.stringify(S);
  salvamentoEmCurso=salvamentoEmCurso.then(()=>fetch('/api/estado',{method:'PUT',headers:{'Content-Type':'application/json'},body:corpo}).catch(()=>{})).then(()=>{}); }
 return salvamentoEmCurso; }
function auditar(oque){ S.auditoria.push({quando:agora(),quem:usuarioAtual()?.nome||PAPEIS[S.papel]||S.papel,oque}); if(S.auditoria.length>200)S.auditoria=S.auditoria.slice(-200); }
const MENSAGENS={
 'caixa-fechado':'O caixa está fechado. Abra o caixa com o valor do fundo e confirme — o pedido continua guardado aqui.',
 'produto-sem-preco':'Este produto ainda não tem preço cadastrado, por isso não entrou no pedido. Cadastre o preço na base e tente de novo.',
 'mesa-ja-aberta':'Esta mesa/comanda já está aberta. Lance nela ou escolha outra — nada foi apagado.',
 'delivery-sem-taxa':'Este bairro ainda não tem taxa de entrega cadastrada. A sacolinha não se perdeu: envie a solicitação aguardando taxa, troque para retirada ou fale com a loja. Eu não invento taxa.',
 'delivery-sem-endereco':'Falta o endereço de entrega. Preencha rua e número; o carrinho continua guardado.',
 'impressora-nao-configurada':'Nenhuma impressora foi configurada para este setor. A produção está na tela da cozinha e pode sair pelo navegador ou pelo WhatsApp manual.',
 'modulo-bloqueado':'Este módulo não está liberado nesta demonstração. Nada foi cobrado nem ativado sozinho.',
 'sem-permissao':'Seu papel atual não tem permissão para isso. Peça à dona, gerente ou caixa — eu não contorno permissão.',
 'kardapio-em-fila':'O pedido do Kardápio ficou guardado na fila porque a entrega local falhou na simulação. Toque em Enviar de novo, um toque só.',
 'erro-desconhecido':'Algo inesperado aconteceu nesta cópia de teste. O rascunho foi guardado; confira a tela e tente de novo.',
 'impressao-falhou':'A impressora do setor falhou na simulação. O pedido NÃO se perdeu: está na tela da cozinha, pode imprimir pelo navegador, mandar ao WhatsApp da cozinha ou tentar de novo.',
 'servico-impressao-fora':'O serviço de impressão do computador da loja está fora na simulação. A produção ficou na fila e na tela da cozinha, sem perder nada.',
 'desempenho-lento':'Medi uma resposta acima do limiar combinado. Veja os tempos separados em Produção e, se quiser, ligue o modo leve — a ajuda continua ligada.'};
function trava(codigo,contexto={}){ erro={codigo,mensagem:contexto.mensagem||MENSAGENS[codigo]||MENSAGENS['erro-desconhecido'],contexto};
 window.dispatchEvent(new CustomEvent('kfood:trava',{detail:{codigo,contexto}})); auditar('Trava mostrada: '+codigo); salvar(); render(); return false; }
function bem(msg){ sucesso=msg; erro=null; salvar(); render(); }
const prod=id=>S.produtos.find(p=>p.id===id);
const totalItens=itens=>itens.reduce((a,i)=>a+i.total,0);
const qtdItens=itens=>itens.reduce((a,i)=>a+(+i.qtd||0),0);
const fmtQtd=q=>String(Math.round(q*1000)/1000).replace('.',',');
/* Quem atendeu: nomes distintos de quem lançou os itens; sem lançamento
   identificado (estado antigo), vale quem abriu/lançou o pedido. */
const atendentesDe=(itens,fallback='')=>{ const ns=[]; (itens||[]).forEach(i=>{ if(i.quem&&!ns.includes(i.quem))ns.push(i.quem); }); if(!ns.length&&fallback)ns.push(fallback); return ns; };
function pode(acao){ const p=papelAtual();
 if(p==='dona'||p==='gerente')return true;
 if(acao==='caixa'||acao==='fechar-mesa'||acao==='balcao')return p==='caixa';
 if(acao==='mesa')return p==='caixa'||p==='garcom';
 if(acao==='delivery')return p==='caixa'||p==='motoboy';
 return false; }
function exigir(acao,contexto={},atendimento=null){
 if(atendimento&&usuarioAtual()&&!temLancamento(atendimento))
  return trava('sem-permissao',{acao,atendimento,papel:papelAtual(),...contexto,
   mensagem:usuarioAtual().nome+' pode '+(temAcesso(atendimento)?'olhar':'ver a explicação de')+' '+ATENDIMENTOS[atendimento]+
    ', mas não tem permissão de lançamento aqui. Nada foi lançado nem alterado. Use os botões de baixo para ir a um atendimento liberado ou chame a dona, gerente ou caixa.'});
 return pode(acao)?true:trava('sem-permissao',{acao,papel:papelAtual(),...contexto}); }
const avisoSemLancamento=a=>usuarioAtual()&&temAcesso(a)&&!temLancamento(a)
 ? `<div class="aviso" data-sem-lancamento="${a}"><b>Você pode olhar ${ATENDIMENTOS[a]}, mas seu usuário não lança aqui.</b> Se tentar, nada muda; os botões de baixo continuam abertos, sem beco.</div>`:'';
/* Conta de mesa no centavo (regra do comandas.py do Kardápio): taxa de
   serviço sobre o consumo, removível; divisão igual fecha no centavo. */
function contaMesa(m){ const subtotal=totalItens(m.itens);
 const taxa=m.taxa?Math.round(subtotal*S.config.taxaServico/100):0;
 /* Acréscimo avulso da conta (pedido de Gleison, 25/12/2026): em % do consumo
    OU em R$ fixo, sempre com a descrição do que se trata (ex.: couvert). */
 const acrescimo=!m.acrescimo?0:(m.acrescimo.modo==='pct'?Math.round(subtotal*(+m.acrescimo.valor||0)/100):Math.round(+m.acrescimo.valor||0));
 return {subtotal,taxa,acrescimo,total:subtotal+taxa+acrescimo}; }
function dividirCentavos(total,n){ n=Math.max(1,n|0); const b=Math.floor(total/n),s=total-b*n;
 return Array.from({length:n},(_,i)=>b+(i<s?1:0)); }
function baixarEstoque(chaveBaixa,itens){ if(S.baixas[chaveBaixa])return false;
 itens.forEach(i=>{const p=prod(i.produto); if(p)p.estoque=Math.round((p.estoque-i.qtd)*1000)/1000;});
 S.baixas[chaveBaixa]=agora(); return true; }
function textoProducao(p,reimp=false){ const L=40, c=s=>String(s).padStart(Math.floor((L+String(s).length)/2)).slice(0,L);
 return [c(reimp?'*** REIMPRESSAO ***':'PRODUCAO'),'-'.repeat(L),c(S.loja.toUpperCase()),
  (p.origem+'  '+p.hora).slice(0,L),'Setor: '+p.setor,'-'.repeat(L),
  ...p.itens.flatMap(i=>[`${i.qtd} x ${i.nome}`.slice(0,L),...(i.adicional?['   + '+i.adicional]:[]),...(i.observacao?['   Obs: '+i.observacao]:[])]),
  ...(p.observacao?['-'.repeat(L),'Obs: '+p.observacao]:[]),'-'.repeat(L),c('Pedido '+p.pedido),
  c('COPIA LOCAL DE TESTE - FICTICIO')].join('\n'); }
function criarProducao(chavePedido,pedido,origem,itens,observacao=''){
 const setores=[...new Set(itens.map(i=>i.setor))]; const criadas=[];
 setores.forEach(setor=>{ const k=chavePedido+':'+setor;
  let p=S.producoes.find(x=>x.chave===k);
  if(!p){ p={chave:k,pedido,origem,setor,hora:hora(),quando:agora(),estado:'na cozinha',observacao,
     itens:itens.filter(i=>i.setor===setor)}; S.producoes.push(p); enfileirarImpressao(p); }
  criadas.push(p); });
 ultimaProducao=criadas[0]?.chave||ultimaProducao; return criadas; }
function enfileirarImpressao(p,reimp=false,motivo=''){
 const k=p.chave+(reimp?':reimp:'+S.filaImpressao.filter(j=>j.producao===p.chave&&j.reimpressao).length:':impressao');
 let j=S.filaImpressao.find(x=>x.chave===k);
 if(j&&!reimp)return j;
 j={chave:k,producao:p.chave,setor:p.setor,pedido:p.pedido,estado:'na fila',tentativas:0,reimpressao:reimp,motivo,quando:agora(),detalhe:''};
 S.filaImpressao.push(j); processarImpressao(j,false); return j; }
function processarImpressao(j,avisar=true){ if(j.estado==='enviado à impressora (simulado)')return j;
 j.tentativas++;
 if(!S.config.impressoraConfigurada){ j.estado='sem impressora configurada'; j.detalhe='produção guardada na tela da cozinha';
   if(avisar)trava('impressora-nao-configurada',{setor:j.setor,pedido:j.pedido}); return j; }
 if(S.config.servicoImpressao==='fora'){ j.estado='na fila'; j.detalhe='serviço do computador da loja fora (simulação)';
   if(avisar)trava('servico-impressao-fora',{setor:j.setor,pedido:j.pedido}); return j; }
 if(S.config.servicoImpressao==='falha'){ j.estado='falhou'; j.detalhe='impressora do setor não respondeu (simulação)';
   if(avisar)trava('impressao-falhou',{setor:j.setor,pedido:j.pedido,alternativas:['tela da cozinha','imprimir pelo navegador','WhatsApp da cozinha','tentar de novo']}); return j; }
 j.estado='enviado à impressora (simulado)'; j.detalhe='serviço local entregou ao setor '+j.setor+' — papel físico não provado';
 auditar('Impressão simulada enviada: pedido '+j.pedido+' / '+j.setor); return j; }
function itemDe(p,qtd,adicionalId='',observacao=''){ const a=ADICIONAIS.find(x=>x.id===adicionalId)||ADICIONAIS[0];
 qtd=Math.max(.001,parseFloat(String(qtd).replace(',','.'))||1);
 return {produto:p.id,nome:p.nome,setor:p.setor,qtd,un:p.un,preco:p.preco,adicional:a.id?a.nome:'',adicionalPreco:a.preco,
  observacao,total:Math.round((p.preco+a.preco)*qtd),quem:usuarioAtual()?.nome||''}; }

/* ---------- Implantação Dois Estilos 2026-12-19: atraso, conferência e relatórios ----------
   Nasce das dores reais das conversas de 12–19/12: pedido que entra e não
   aparece/imprime na loja (episódio Anne, 18/12), pedido atrasado invisível
   no painel (teste do 2kClick, 19/12) e relatório em camadas que o lojista
   puxa sozinho (regra da casa, 17/12). Só leitura do estado local de teste. */
const minutosDesde=iso=>{ const t=Date.parse(iso||''); return Number.isFinite(t)?Math.max(0,Math.floor((Date.now()-t)/60000)):0; };
const ESTADOS_ATIVOS_DELIVERY=['recebido','aceito','em produção','pronto','saiu'];
const deliveryAtivo=d=>ESTADOS_ATIVOS_DELIVERY.includes(d.estado);
const deliveryAtrasado=d=>deliveryAtivo(d)&&minutosDesde(d.quando)>=(+S.config.atrasoMin||30);
const deliveriesAtrasados=()=>S.deliveries.filter(deliveryAtrasado);
let ultAtrasados=0, ctxAudio=null;
function talvezApitar(){ const n=deliveriesAtrasados().length;
 if(S.config.avisosAtraso==='som'&&n>ultAtrasados){ try{
  ctxAudio=ctxAudio||new (window.AudioContext||window.webkitAudioContext)();
  const t=ctxAudio.currentTime, o=ctxAudio.createOscillator(), g=ctxAudio.createGain();
  o.frequency.value=880; g.gain.setValueAtTime(.12,t); g.gain.exponentialRampToValueAtTime(.001,t+.5);
  o.connect(g); g.connect(ctxAudio.destination); o.start(t); o.stop(t+.55); }catch(e){} }
 ultAtrasados=n; }
function conferencia(){ const lim=+S.config.conferenciaMin||5;
 const enviadas=new Set(S.filaImpressao.filter(j=>j.estado==='enviado à impressora (simulado)').map(j=>j.producao));
 const pendentes=S.producoes.filter(p=>!enviadas.has(p.chave)&&minutosDesde(p.quando)>=lim)
  .map(p=>({p,min:minutosDesde(p.quando),job:S.filaImpressao.find(j=>j.producao===p.chave&&!j.reimpressao)}));
 const comProducao=new Set(S.producoes.map(p=>p.chave.split(':')[0]));
 const semProducao=S.deliveries.filter(d=>deliveryAtivo(d)&&d.taxa!=null&&!comProducao.has(d.chave)&&minutosDesde(d.quando)>=lim);
 return {totalProducoes:S.producoes.length,enviadas:S.producoes.filter(p=>enviadas.has(p.chave)).length,pendentes,semProducao,lim}; }
const diaDe=iso=>{ const d=new Date(iso||''); return Number.isNaN(d.getTime())?'':d.toLocaleDateString('pt-BR'); };
function movimentos(){ const mv=[];
 S.vendas.forEach(v=>mv.push({quando:v.quando,origem:'Balcão',rotulo:'Pedido '+v.pedido,total:v.total,itens:v.itens||[],pagamentos:v.pagamentos||[],vale:true}));
 S.fechamentos.forEach(f=>mv.push({quando:f.quando,origem:f.tipo==='mesa'?'Mesa':'Comanda',rotulo:(f.tipo==='mesa'?'Mesa ':'Comanda ')+f.n,total:f.total,itens:f.itens||[],pagamentos:[{forma:'Conta fechada (forma não separada nesta cópia)',valor:f.total}],vale:true}));
 S.deliveries.forEach(d=>{ if(d.estado==='cancelado')return;
  if(d.estado==='entregue')mv.push({quando:d.quando,origem:'Delivery — '+(d.origem||'Cardápio'),rotulo:'Pedido '+d.pedido,total:d.total,itens:d.itens||[],pagamentos:d.pagamentos||[],vale:true}); });
 return mv; }
function telaRelatorios(){ const mv=movimentos();
 const agoraD=new Date(), ano=agoraD.getFullYear(), mes=agoraD.getMonth(), diasNoMes=new Date(ano,mes+1,0).getDate(), hoje=agoraD.getDate();
 const doMes=mv.filter(m=>{ const d=new Date(m.quando); return d.getFullYear()===ano&&d.getMonth()===mes; });
 const porDia={}; doMes.forEach(m=>{ const d=new Date(m.quando).getDate(); (porDia[d]=porDia[d]||[]).push(m); });
 const soma=xs=>xs.reduce((a,m)=>a+m.total,0);
 const linhasDia=Array.from({length:hoje},(_,i)=>{ const dia=i+1, xs=porDia[dia]||[];
  return `<div class="item"><span>${String(dia).padStart(2,'0')}/${String(mes+1).padStart(2,'0')} — ${xs.length} venda(s)</span><b>${brl(soma(xs))}</b></div>`; }).join('');
 const porOrigem={}, porForma={}, porProduto={};
 doMes.forEach(m=>{ porOrigem[m.origem]=(porOrigem[m.origem]||0)+m.total;
  m.pagamentos.forEach(p=>{ porForma[p.forma]=(porForma[p.forma]||0)+p.valor; });
  m.itens.forEach(i=>{ const k=i.nome; porProduto[k]=porProduto[k]||{qtd:0,valor:0}; porProduto[k].qtd+=i.qtd; porProduto[k].valor+=i.total; }); });
 const lista=(obj,fmt)=>Object.entries(obj).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="item"><span>${esc(k)}</span><b>${fmt(v)}</b></div>`).join('')||'<p class="sub">Sem movimento neste mês.</p>';
 const emAberto=S.deliveries.filter(d=>deliveryAtivo(d));
 const cancelados=S.deliveries.filter(d=>d.estado==='cancelado');
 return `<h2>Relatórios — vendas do mês por dia</h2><p class="sub">Camada básica limpa: um toque e o lojista vê o mês inteiro, dia por dia, inclusive dia sem venda. A detalhada fica logo abaixo, pronta para a próxima pergunta. Só o que esta cópia gravou — sem fonte, eu não invento número.</p>
 <section class="cartao"><h3>Básica — ${agoraD.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}</h3>
 <p>Total do mês até hoje: <b>${brl(soma(doMes))}</b> em ${doMes.length} venda(s) fechada(s).</p>${linhasDia}
 <p class="sub">Delivery ainda em aberto (não somado acima): ${emAberto.length} pedido(s), ${brl(emAberto.reduce((a,d)=>a+(d.total||0),0))}.</p></section>
 <div class="duas" style="margin-top:14px"><section class="cartao"><h3>Detalhada — por origem/módulo</h3>${lista(porOrigem,v=>brl(v))}
 <h3>Por forma de pagamento</h3>${lista(porForma,v=>brl(v))}</section>
 <section class="cartao"><h3>Por produto</h3>${Object.entries(porProduto).sort((a,b)=>b[1].valor-a[1].valor).map(([k,v])=>`<div class="item"><span>${esc(k)} — ${v.qtd} ×</span><b>${brl(v.valor)}</b></div>`).join('')||'<p class="sub">Sem produtos vendidos neste mês.</p>'}
 <h3>Cancelamentos (fora da venda)</h3><p>${cancelados.length} delivery(s) cancelado(s), ${brl(cancelados.reduce((a,d)=>a+(d.total||0),0))} — nunca somados como venda.${cancelados.length?'<br>'+cancelados.map(d=>`<small>Pedido ${d.pedido}: ${esc(d.motivo||'sem motivo escrito')}</small>`).join('<br>'):''}</p>
 <h3>Desconto</h3><p class="sub">Não compete nesta cópia: o modular não lança desconto, então não há fonte — nada foi somado nem estimado.</p></section></div>`; }

/* ---------- telas ---------- */
const listaItens=(itens,remover='')=>itens.length?itens.map((i,n)=>`<div class="item"><span><b>${i.qtd} ${esc(i.un)} × ${esc(i.nome)}</b>${i.adicional?`<br><small>+ ${esc(i.adicional)}</small>`:''}${i.observacao?`<br><small>Obs: ${esc(i.observacao)}</small>`:''}${i.quem?`<br><small>lançado por ${esc(i.quem)}</small>`:''}</span><span><b>${brl(i.total)}</b>${remover?` <button type="button" data-acao="${remover}" data-n="${n}" aria-label="Tirar item">${ic('x')}<span>Tirar</span></button>`:''}</span></div>`).join(''):'<p class="sub">Nenhum item ainda. Toque num produto ou bipe o código.</p>';
function telaInicio(){ return `<h2>Operação da loja, sem complicar</h2>
 <p class="sub">Balcão (não é PDV), mesa, comanda e delivery na mesma cópia local de teste, com a base ${K('Food')} intacta por baixo. Loja e dados fictícios.</p>
 <div class="linha"><div class="cartao"><span class="selo ${S.caixa.aberto?'livre':'aberta'}">Caixa ${S.caixa.aberto?'aberto':'fechado'}</span><h3>${S.vendas.length} venda(s) de balcão</h3><p>${S.mesas.filter(m=>m.aberta).length} mesa(s) aberta(s) · ${S.deliveries.length} delivery(s) · ${S.filaImpressao.filter(j=>j.estado!=='enviado à impressora (simulado)').length} impressão(ões) aguardando</p></div>
 ${KZ?`<div style="flex:0 1 170px;text-align:center"><img class="mascote" src="${KZ}" alt="K'Zinho oficial"><div><b>${K("'Zinho","K'Zinho")}</b></div></div>`:''}</div>
 <h3>Por onde começar</h3><div class="grade">
 ${[['caixa','caixa','Caixa','Abrir com confirmação'],['balcao','balcao','Balcão','Vender e mandar produção'],['kardapio','cardapio','Cardápio (configuração)','Vitrine é pública e separada; pedido cai no Delivery'],['celular','qr','QR do celular da equipe','Escanear, entrar com usuário e lançar'],['ponte','de_novo','Ponte KStore (sombra)','Venda fictícia, ficha e baixa uma vez só'],['producao','panela','Produção e cozinha','Fila, tablet e reservas'],['modulos','modulos','Módulos','O que está liberado']].map(([t,i,n,d])=>`<button type="button" class="cartao" data-acao="ir" data-tela="${t}" style="flex-direction:column;align-items:flex-start">${ic(i)}<b>${n}</b><small>${d}</small></button>`).join('')}
 </div><div class="aviso">Terceiro produto médio de alimentação da casa: a 2kStore continua o topo. Aqui nada emite fiscal, nada manda WhatsApp sozinho e nenhum preço de licença foi inventado.</div>`; }
function telaCaixa(){ return `<h2>Caixa</h2><p class="sub">Abrir e fechar pedem confirmação de pessoa. Eu nunca abro o caixa sozinho.</p>
 <div class="duas"><section class="cartao"><span class="selo ${S.caixa.aberto?'livre':'aberta'}">${S.caixa.aberto?'Aberto':'Fechado'}</span>
 <h3>${S.caixa.aberto?'Fundo de '+brl(S.caixa.fundo):'Abrir o caixa'}</h3>
 <label>Valor do fundo de troco (R$)<input data-guia="caixa-valor" id="kfm-caixa-valor" inputmode="decimal" value="100,00" ${S.caixa.aberto?'disabled':''}></label>
 <div class="linha">${bt('caixa-abrir-pedir','caixa','Abrir caixa','data-guia="caixa-abrir" class="primario"')}
 ${bt('caixa-confirmar','ok','Confirmar abertura','data-guia="caixa-confirmar" class="bom"')}</div>
 <p class="sub" id="kfm-caixa-dica">Toque em Abrir caixa, confira o valor e só então confirme.</p>
 <h3>Fechar</h3><label>Valor contado (R$)<input id="kfm-caixa-contado" inputmode="decimal" value=""></label>
 <div class="linha">${bt('caixa-fechar-pedir','caixa','Fechar caixa')}${confirmandoFecho?bt('caixa-fechar-confirmar','ok','Confirmar fechamento','class="perigo"'):''}</div></section>
 <section class="cartao"><h3>Resumo de hoje (fictício)</h3>
 <p>Vendas de balcão: <b>${S.vendas.length}</b><br>Total vendido: <b>${brl(S.vendas.reduce((a,v)=>a+v.total,0))}</b></p>
 <div class="linha">${bt('ir','relogio','Relatório do mês por dia','data-tela="relatorios" data-guia="ir-relatorios"')}</div>
 <h3>Auditoria recente</h3>${S.auditoria.slice(-8).reverse().map(a=>`<div class="item"><span>${esc(a.oque)}</span><small>${esc(a.quem)}</small></div>`).join('')||'<p class="sub">Nada ainda.</p>'}</section></div>`; }
function telaBalcao(){ const q=busca.trim().toLowerCase();
 const vis=S.produtos.filter(p=>noCanal(p,'balcao')&&(!q||p.nome.toLowerCase().includes(q)||p.codigo.includes(q)||p.id.includes(q)));
 const total=totalItens(S.rascunho.itens);
 return `<h2>Balcão</h2><p class="sub">Venda rápida com produção por setor. Itens e total sempre visíveis; cliente é opcional.</p>
 ${avisoSemLancamento('balcao')}${S.caixa.aberto?'':'<div class="aviso"><b>Caixa fechado.</b> Pode montar o pedido, mas para finalizar é preciso abrir o caixa e confirmar.</div>'}
 <div class="duas"><section>
 <div class="linha"><label style="flex:3">Buscar pelo nome ou bipar o código<input data-guia="busca-produto" id="kfm-busca" value="${esc(busca)}" placeholder="Ex.: pizza ou 7890000000017 — Enter busca/bipa"></label>
 ${bt('buscar-produto','lupa','Buscar','class="primario"')}</div>
 <div class="linha"><label>Quantidade ou peso (kg)<input id="kfm-qtd" inputmode="decimal" value="1"></label>
 <label>Adicional<select id="kfm-adicional">${ADICIONAIS.map(a=>`<option value="${a.id}">${esc(a.nome)}${a.preco?' + '+brl(a.preco):''}</option>`).join('')}</select></label>
 <label>Observação do item<input id="kfm-obs-item" placeholder="Ex.: sem cebola"></label></div>
 <div class="grade">${vis.map((p,i)=>`<button type="button" class="produto cartao" data-acao="add-balcao" data-id="${p.id}" ${i===0?'data-guia="produto-primeiro"':''}>
   ${FOTOS[p.foto]?`<img src="${FOTOS[p.foto]}" alt="Foto ilustrativa de ${esc(p.nome)}">`:''}
   <span class="pinfo"><b>${esc(p.nome)}</b><br><small>${esc(p.setor)} · código ${p.codigo} · estoque fictício ${p.estoque} ${p.un}</small><br>
   <span class="preco">${p.preco?brl(p.preco)+(p.un==='kg'?'/kg':''):'sem preço'}</span></span></button>`).join('')||'<p class="sub">Nada achado com essa busca.</p>'}</div></section>
 <aside class="cartao fixo"><h3>Pedido do balcão</h3>
 <label>Cliente (opcional)<input id="kfm-cliente" value="${esc(S.rascunho.cliente)}" placeholder="Nome fictício, se quiser"></label>
 <div data-guia="itens">${listaItens(S.rascunho.itens,'tirar-balcao')}</div>
 <div class="item"><span>Itens lançados</span><b>${fmtQtd(qtdItens(S.rascunho.itens))}</b></div>
 <p>Total<br><span class="totalzao" data-guia="total">${brl(total)}</span></p>
 <div data-guia="pagamento"><h3>Pagamento ${S.config.pagamentoMultiplo?'(pode dividir em várias formas)':'(uma forma)'}</h3>
 ${S.config.formas.map(f=>`<label>${esc(f)} (R$)<input class="kfm-pag" data-forma="${esc(f)}" inputmode="decimal" placeholder="0,00"></label>`).join('')}
 ${bt('pag-restante','dinheiro','Botar o restante no Pix')}</div>
 <div class="linha" style="margin-top:12px">${bt('finalizar-balcao','ok','Finalizar e produzir','data-guia="finalizar" class="bom"')}
 ${bt('ir','imprimir','Produção','data-tela="producao" data-guia="imprimir-producao"')}</div>
 ${S.vendas.length?`<div class="okbox">Última venda: pedido ${S.vendas.at(-1).pedido}, ${brl(S.vendas.at(-1).total)} (${S.vendas.at(-1).pagamentos.map(p=>esc(p.forma)+' '+brl(p.valor)).join(' + ')}). Estoque baixado uma vez só.</div>`:''}
 </aside></div>`; }
function telaMesa(tipo){ const lista=tipo==='mesa'?S.mesas:S.comandas, sel=tipo==='mesa'?selMesa:selComanda;
 const m=lista.find(x=>x.n===sel)||lista[0], c=contaMesa(m), atend=atendentesDe(m.itens,m.garcom), rotulo=tipo==='mesa'?'Mesa':'Comanda';
 const urlConta=enderecoLocal('?kfm='+(tipo)+'&conta='+m.n);
 const qm=buscaMesa.trim().toLowerCase();
 const prodsMesa=S.produtos.filter(x=>x.preco&&noCanal(x,tipo)&&(!qm||x.nome.toLowerCase().includes(qm)||x.codigo.includes(qm)||x.id.includes(qm)));
 return `<h2>${rotulo}s</h2><p class="sub">Escolher, abrir, lançar com adicional e observação, enviar à produção, conta no centavo, QR da conta e fechar com permissão.</p>
 ${avisoSemLancamento(tipo)}
 <div class="grade">${lista.map((x,i)=>`<button type="button" class="mesa cartao ${x.n===m.n?'sel':''}" data-acao="sel-mesa" data-tipo="${tipo}" data-n="${x.n}" ${i===0?'data-guia="mesa-primeira"':''}>${ic(tipo==='mesa'?'mesa':'comanda')}<b>${rotulo} ${x.n}</b><span class="selo ${x.aberta?'aberta':'livre'}">${x.aberta?'aberta · '+brl(contaMesa(x).total):'livre'}</span></button>`).join('')}</div>
 <div class="duas" style="margin-top:14px"><section class="cartao"><h3>${rotulo} ${m.n} ${m.aberta?'(aberta, '+m.pessoas+' pessoa(s))':'(livre)'}</h3>
 <div class="linha"><label>Pessoas<input id="kfm-pessoas" type="number" min="1" value="${m.pessoas}"></label>
 ${bt('mesa-abrir','mais','Abrir','data-guia="mesa-abrir" data-tipo="'+tipo+'" class="primario"')}</div>
 <div class="linha"><label style="flex:3">Buscar produto pelo nome ou código<input id="kfm-mesa-busca" value="${esc(buscaMesa)}" placeholder="Ex.: pizza — Enter busca"></label>
 ${bt('buscar-mesa','lupa','Buscar','class="primario"')}</div>
 ${prodsMesa.length?'':'<p class="erro">Nada achado com essa busca. Apague o texto e toque em Buscar para ver tudo de novo.</p>'}
 <div class="linha"><label>Produto<select id="kfm-mesa-produto">${prodsMesa.map(p=>`<option value="${p.id}">${esc(p.nome)} — ${brl(p.preco)}</option>`).join('')}</select></label>
 <label>Qtd<input id="kfm-mesa-qtd" inputmode="decimal" value="1"></label></div>
 <div class="linha"><label>Adicional<select id="kfm-mesa-adicional">${ADICIONAIS.map(a=>`<option value="${a.id}">${esc(a.nome)}${a.preco?' + '+brl(a.preco):''}</option>`).join('')}</select></label>
 <label>Observação do item<input id="kfm-mesa-obs" placeholder="Ex.: sem cebola"></label></div>
 <div class="linha">${bt('mesa-lancar','panela','Lançar e enviar à produção','data-guia="mesa-lancar" data-tipo="'+tipo+'" class="bom"')}</div>
 <div data-guia="itens">${listaItens(m.itens)}</div>
 <h3>Mover sem perder</h3><div class="linha"><label>Para ${rotulo.toLowerCase()}<select id="kfm-mesa-destino">${lista.filter(x=>x.n!==m.n).map(x=>`<option value="${x.n}">${rotulo} ${x.n} ${x.aberta?'(aberta)':'(livre)'}</option>`).join('')}</select></label>
 ${bt('mesa-transferir','voltar','Transferir','data-tipo="'+tipo+'"')}${bt('mesa-juntar','mais','Juntar','data-tipo="'+tipo+'"')}</div>
 <p class="sub">Transferir só para livre; juntar só com aberta. Dividir a conta é no quadro ao lado, no centavo.</p></section>
 <aside class="cartao"><div data-guia="mesa-conta"><h3>Conta</h3>
 <div class="item"><span>Itens lançados</span><b>${fmtQtd(qtdItens(m.itens))}</b></div>
 <div class="item"><span>Consumo</span><b>${brl(c.subtotal)}</b></div>
 <label><input type="checkbox" id="kfm-mesa-taxa" style="width:auto" ${m.taxa?'checked':''}> Taxa de serviço de ${S.config.taxaServico}% (opcional)</label>
 <div class="item"><span>Taxa</span><b>${brl(c.taxa)}</b></div>
 ${c.acrescimo?`<div class="item"><span>Acréscimo${m.acrescimo.obs?' — '+esc(m.acrescimo.obs):''}${m.acrescimo.modo==='pct'?' ('+fmtQtd(+m.acrescimo.valor||0)+'% do consumo)':''}</span><b>${brl(c.acrescimo)}</b></div>`:''}
 <div class="linha"><label style="flex:3">Acréscimo — descrição<input id="kfm-mesa-acresc-obs" placeholder="Ex.: Couvert artístico" value="${m.acrescimo?esc(m.acrescimo.obs||''):''}"></label>
 <label>Tipo<select id="kfm-mesa-acresc-modo"><option value="pct"${m.acrescimo&&m.acrescimo.modo==='pct'?' selected':''}>% do consumo</option><option value="valor"${m.acrescimo&&m.acrescimo.modo==='valor'?' selected':''}>R$ fixo</option></select></label>
 <label>Valor<input id="kfm-mesa-acresc-valor" inputmode="decimal" placeholder="10 ou 15,00" value="${m.acrescimo?(m.acrescimo.modo==='pct'?fmtQtd(+m.acrescimo.valor||0):(m.acrescimo.valor/100).toFixed(2).replace('.',',')):''}"></label></div>
 <div class="linha">${bt('mesa-acrescimo','mais','Aplicar acréscimo','data-tipo="'+tipo+'"')}${m.acrescimo?bt('mesa-acrescimo-tirar','voltar','Tirar acréscimo','data-tipo="'+tipo+'"'):''}</div>
 <p>Total<br><span class="totalzao" data-guia="total">${brl(c.total)}</span></p>
 ${m.pessoas>1&&c.total?`<p>Dividido em ${m.pessoas}: <b>${dividirCentavos(c.total,m.pessoas).map(brl).join(' · ')}</b></p>`:''}
 ${atend.length?`<div class="item"><span>Quem atendeu (${atend.length})</span><b>${atend.map(esc).join(' · ')}</b></div>`:''}</div>
 <h3>QR da conta e status</h3><div data-guia="mesa-qr">${qrSvg(urlConta)}</div><small>${esc(urlConta)}</small>
 <label>Recebido no Pix (R$)<input id="kfm-mesa-pago" inputmode="decimal" value="${c.total?(c.total/100).toFixed(2).replace('.',','):''}"></label>
 ${bt('mesa-fechar','ok','Receber e fechar','data-guia="mesa-fechar" data-tipo="'+tipo+'" class="bom"')}
 </aside></div>`; }
function enderecoLocal(q){ const base=location.protocol.startsWith('http')?location.origin+location.pathname:location.href.split('?')[0].split('#')[0];
 return base+q+'&loja=loja-ficticia'; }
function qrSvg(texto){ try{ return typeof QR!=='undefined'?QR.svg(texto).replace('<svg ','<svg class="qr" '):'<p class="erro">QR indisponível nesta cópia.</p>'; }
 catch(e){ return '<p class="erro">Endereço longo demais para o QR.</p>'; } }

const bairros=()=>S.bairros||[];
const taxaTxt=t=>t==null?'aguardando taxa':t===0?'grátis':brl(t);
const categoriaDe=p=>p.cadastro?.categoria||p.setor||'Outros';
function limiteQr(){ return location.protocol.startsWith('http')
 ? 'Este QR abre o endereço escrito na tela. Outro aparelho só alcança se o servidor local estiver ligado num endereço da mesma rede; aparelho físico e rede da loja ainda precisam de prova.'
 : 'Arquivo solto: este QR guarda o caminho deste arquivo neste computador, por isso não promete abrir em outro celular. Para escanear de verdade, ligue o servidor local de teste na mesma rede; servidor de produto ainda não foi provado.'; }
function botoesCardapio(){ const url=enderecoLocal('?kfm=vitrine'); return `
 <div class="linha kfm-atalhos">
  <a href="${esc(url)}" target="_blank" rel="noopener" data-guia="ver-minha-loja"><button type="button" class="primario">${ic('cardapio')}<span>Ver minha loja/cardápio</span></button></a>
  ${bt('copiar-cardapio','ok','Copiar link do cardápio','data-guia="copiar-cardapio"')}
  ${bt('baixar-qr-cardapio','qr','Baixar QR bonito para impressão','data-guia="baixar-qr-cardapio" class="bom"')}
  ${bt('ir','delivery','Cadastrar bairros e taxas','data-tela="bairros" data-guia="ir-bairros"')}
 </div><p><small id="kfm-cardapio-url">${esc(url)}</small></p><p class="sub">${limiteQr()}</p>`; }
function telaLogin(){ const url=enderecoLocal('?kfm=celular'); return `<h2>Quem vai atender?</h2>
 <p class="sub">Balcão, Mesa, Comanda e Delivery só abrem depois do usuário. Cópia local de teste, pessoas fictícias; isto não é autenticação de servidor nem segurança de produção.</p>
 <div class="duas"><section class="cartao" data-guia="login-equipe"><h3>Entrar neste computador</h3>
 <label>Usuário<select id="kfm-login-quem">${S.usuarios.map(x=>`<option value="${x.id}">${esc(x.nome)} — ${esc(PAPEIS[x.papel])}</option>`).join('')}</select></label>
 <p class="sub" id="kfm-login-dica"></p>
 <label>PIN de teste<input id="kfm-login-pin" inputmode="numeric" autocomplete="off" value=""></label>
 ${bt('login-equipe','pessoa','Entrar e atender','data-guia="login-entrar" class="primario"')}
 <h3>Quem entra e quem lança</h3>
 ${S.usuarios.map(x=>`<div class="item"><span><b>${esc(x.nome)}</b><br><small>entra em: ${Object.keys(ATENDIMENTOS).filter(k=>x.acessos[k]).map(k=>ATENDIMENTOS[k]).join(', ')||'nada'}<br>lança em: ${Object.keys(ATENDIMENTOS).filter(k=>x.lancamentos[k]).map(k=>ATENDIMENTOS[k]).join(', ')||'nada, só olha'}</small></span></div>`).join('')}
 </section><aside class="cartao" style="text-align:center"><h3>QR do celular da equipe</h3>
 <p>Separado do cardápio público. Quem escanear ainda precisa entrar com usuário e permissão.</p>
 <div data-guia="celular-qr">${qrSvg(url)}</div><p><small id="kfm-qr-url">${esc(url)}</small></p>
 <a href="${esc(url)}" target="_blank" rel="noopener" data-guia="celular-login"><button type="button" class="primario">${ic('celular')}<span>Abrir entrada do celular</span></button></a>
 <p class="sub">${limiteQr()}</p></aside></div>`; }
function telaBairros(){ return `<h2>Bairros, áreas e taxa de entrega</h2>
 <p class="sub">Cadastre aqui o que o cliente vai escolher no cardápio. Taxa zero aparece como grátis; bairro que não estiver aqui nunca recebe taxa inventada.</p>
 <div class="duas"><section class="cartao" data-guia="bairros-cadastro"><h3>Novo bairro ou área</h3>
 <label>Nome do bairro/área<input id="kfm-bairro-nome" placeholder="Ex.: Jardim de Teste"></label>
 <label>Taxa de entrega (R$)<input id="kfm-bairro-taxa" inputmode="decimal" placeholder="7,00"></label>
 ${bt('bairro-add','mais','Cadastrar bairro e taxa','data-guia="bairro-add" class="bom"')}
 <p class="sub">Não criei taxa única: ela não estava confirmada neste KFood. Cada bairro guarda a própria taxa.</p></section>
 <section class="cartao"><h3>Já cadastrados (${bairros().length})</h3>
 ${bairros().map(b=>`<div class="item"><span><b>${esc(b.nome)}</b><br><small>cliente vê: ${taxaTxt(b.taxa)}</small></span>
  <span class="linha"><input data-bairro-taxa="${b.id}" inputmode="decimal" value="${(b.taxa/100).toFixed(2).replace('.',',')}" aria-label="Taxa de ${esc(b.nome)}">
  ${bt('bairro-salvar','ok','Salvar taxa',`data-id="${b.id}"`)}${bt('bairro-tirar','x','Tirar',`data-id="${b.id}" class="perigo"`)}</span></div>`).join('')||'<p class="sub">Nenhum bairro ainda.</p>'}
 <div class="linha">${bt('ir','delivery','Voltar ao Delivery','data-tela="delivery" class="primario"')}</div>
 ${botoesCardapio()}</section></div>`; }
function capturarManual(){ const r=S.rascunhoManual;
 if($('#kfm-m-cliente')){r.cliente=$('#kfm-m-cliente').value;r.telefone=$('#kfm-m-telefone').value;r.bairro=$('#kfm-m-bairro').value;
  r.endereco=$('#kfm-m-endereco').value;r.observacao=$('#kfm-m-obs').value;buscaManual=$('#kfm-m-busca')?.value??buscaManual;
  categoriaManual=$('#kfm-m-categoria')?.value??categoriaManual;} return r; }
function telaDeliveryManual(){ const r=S.rascunhoManual,q=buscaManual.trim().toLowerCase();
 const cats=[...new Set(S.produtos.filter(p=>p.preco&&noCanal(p,'delivery')).map(categoriaDe))];
 const vis=S.produtos.filter(p=>p.preco&&noCanal(p,'delivery')&&(!categoriaManual||categoriaDe(p)===categoriaManual)
  &&(!q||p.nome.toLowerCase().includes(q)||p.codigo.includes(q)||p.id.includes(q)));
 const retirada=r.bairro==='retirada', b=retirada?null:bairros()[+r.bairro]||bairros()[0];
 const taxa=retirada?0:(b?.taxa??0), itens=totalItens(r.itens);
 return `<h2>Lançar pedido que chegou no WhatsApp</h2>
 <p class="sub"><span class="selo">Origem: Manual — WhatsApp</span> A loja lança pelo cliente; nada é lido nem enviado no WhatsApp por esta cópia.</p>
 ${avisoSemLancamento('delivery')}
 <div class="duas"><section>
 <section class="cartao" data-guia="manual-cliente"><h3>Cliente e entrega</h3>
 <div class="linha"><label>Nome do cliente<input id="kfm-m-cliente" value="${esc(r.cliente)}" placeholder="Cliente fictício"></label>
 <label>Telefone (opcional)<input id="kfm-m-telefone" value="${esc(r.telefone)}" placeholder="Só se precisar"></label></div>
 <label>Bairro<select id="kfm-m-bairro">${bairros().map((x,i)=>`<option value="${i}" ${String(i)===String(r.bairro)?'selected':''}>${esc(x.nome)} — taxa ${taxaTxt(x.taxa)}</option>`).join('')}
 <option value="retirada" ${retirada?'selected':''}>Retirada na loja — sem taxa</option></select></label>
 <label>Endereço<input id="kfm-m-endereco" value="${esc(r.endereco)}" placeholder="Rua e número fictícios"></label>
 <label>Observação<input id="kfm-m-obs" value="${esc(r.observacao)}" placeholder="Ex.: entregar na portaria"></label>
 ${bt('ir','mais','Cadastrar bairro que falta','data-tela="bairros"')}</section>
 <div class="linha"><label>Categoria<select id="kfm-m-categoria"><option value="">Todas</option>${cats.map(c=>`<option value="${esc(c)}" ${c===categoriaManual?'selected':''}>${esc(c)}</option>`).join('')}</select></label>
 <label style="flex:3">Buscar pelo nome ou código<input id="kfm-m-busca" value="${esc(buscaManual)}" placeholder="Enter busca; código exato lança"></label>
 ${bt('buscar-manual','lupa','Buscar','class="primario"')}</div>
 <div class="grade">${vis.map(p=>`<button type="button" class="produto cartao" data-acao="add-manual" data-id="${p.id}">
  ${FOTOS[p.foto]?`<img src="${FOTOS[p.foto]}" alt="">`:''}<span class="pinfo"><b>${esc(p.nome)}</b><br><small>${esc(categoriaDe(p))} · código ${esc(p.codigo)}</small><br><span class="preco">${brl(p.preco)}</span></span></button>`).join('')||'<p class="erro">Nada achado. Apague a busca e toque em Buscar.</p>'}</div></section>
 <aside class="cartao fixo"><h3>Pedido manual</h3><div data-guia="manual-itens">${listaItens(r.itens,'tirar-manual')}</div>
 <div class="item"><span>Itens lançados</span><b>${fmtQtd(qtdItens(r.itens))}</b></div>
 <div class="item"><span>Itens</span><b>${brl(itens)}</b></div>
 <div class="item"><span>Taxa ${retirada?'(retirada)':'de '+esc(b?.nome||'')}</span><b>${taxaTxt(taxa)}</b></div>
 <p>Total<br><span class="totalzao" data-guia="manual-total">${brl(itens+taxa)}</span></p>
 <h3>Pagamento ${S.config.pagamentoMultiplo?'(pode dividir em várias formas)':'(uma forma)'}</h3>
 ${S.config.formas.map(f=>`<label>${esc(f)} (R$)<input class="kfm-pag-manual" data-forma="${esc(f)}" inputmode="decimal" placeholder="0,00"></label>`).join('')}
 ${bt('manual-restante','dinheiro','Botar o restante no Pix')}
 <div class="linha" style="margin-top:12px">${bt('manual-finalizar','delivery','Lançar no Delivery e produzir','data-guia="manual-finalizar" class="bom"')}
 ${bt('ir','voltar','Voltar','data-tela="delivery"')}</div></aside></div>`; }

function telaKardapio(){ const cfg=S.configKardapio, url=enderecoLocal('?kfm=vitrine');
 return `<h2>Cardápio — configuração</h2>
 <p class="sub">Dentro do ${K('Food')} fica <b>só a configuração</b>. A vitrine do cliente final é <b>pública e separada</b>; o pedido dela cai uma vez só no <b>Delivery</b>, que é o único painel de pedidos de fora. Aqui não se faz pedido.</p>
 <div class="duas"><section class="cartao" data-guia="kardapio-config"><h3>O que o cliente vê</h3>
 <label><input type="checkbox" id="kfm-kcfg-aberta" style="width:auto" ${cfg.aberta?'checked':''}> Vitrine aberta para pedido</label>
 <div data-guia="kardapio-itens">${S.produtos.map(x=>`<div class="item"><span><label style="margin:0"><input type="checkbox" data-kardapio-item="${x.id}" style="width:auto" ${cfg.itensVisiveis[x.id]&&x.preco?'checked':''} ${x.preco?'':'disabled'}> <b>${esc(x.nome)}</b></label>
  <br><small>${esc(x.setor)} · código ${x.codigo}${x.preco?'':' · sem preço: não aparece na vitrine até cadastrar o preço'}</small></span>
  <b>${x.preco?brl(x.preco):'sem preço'}</b></div>`).join('')}</div>
 ${bt('kardapio-config-salvar','ok','Guardar configuração do cardápio','data-guia="kardapio-config-salvar" class="bom"')}
 <p class="sub">Produto e preço são os mesmos do cadastro fictício desta cópia. Desmarcar tira da vitrine, não apaga o produto nem o histórico.</p></section>
 <aside class="cartao"><h3>Vitrine pública separada</h3>
 <div data-guia="vitrine-qr" style="text-align:center">${qrSvg(url)}</div>
 <p><small id="kfm-vitrine-url">${esc(url)}</small></p>
 ${botoesCardapio()}<div class="linha">${bt('ir','delivery','Ver pedidos no Delivery','data-tela="delivery"')}</div>
 <h3>Bairros e taxas já cadastrados (fictícios)</h3>
 ${bairros().map(b=>`<div class="item"><span>${esc(b.nome)}</span><b>${taxaTxt(b.taxa)}</b></div>`).join('')}
 <p class="sub">Sem backend inventado: nesta prova a vitrine usa o mesmo servidor local de teste / estado local. Banco e servidor de produto não estão provados.</p>
 </aside></div>`; }
function capturarVitrine(){ if($('#kfm-k-bairro')){vNome=$('#kfm-k-nome').value;vBairro=$('#kfm-k-bairro').value;
 vEndereco=$('#kfm-k-endereco').value;vBairroNovo=$('#kfm-k-bairro-novo')?.value??vBairroNovo;} }
function telaVitrine(){ const cfg=S.configKardapio, q=buscaVitrine.trim().toLowerCase();
 const vis=S.produtos.filter(x=>x.preco&&noCanal(x,'delivery')&&cfg.itensVisiveis[x.id]&&(!q||x.nome.toLowerCase().includes(q)||x.codigo.includes(q)));
 const total=totalItens(S.carrinhoKardapio.itens), ultimo=S.deliveries.at(-1);
 const novo=String(vBairro)===String(bairros().length), retirada=vBairro==='retirada';
 const b=!novo&&!retirada?bairros()[+vBairro]:null, taxa=retirada?0:b?b.taxa:null;
 if(!cfg.aberta)return `<div class="cartao" data-vitrine-fechada><h2>Loja fechada agora</h2><p>A vitrine fictícia está fechada na configuração do cardápio. Nenhum pedido foi feito.</p></div>`;
 return `<h2>Peça aqui</h2><p class="sub">Vitrine pública separada da ${esc(S.loja)} — fora do sistema da loja. Loja, itens e dados fictícios.</p>
 <div class="linha"><label style="flex:3">Buscar no cardápio<input id="kfm-v-busca" value="${esc(buscaVitrine)}" placeholder="Ex.: marmita — Enter busca"></label>
 ${bt('buscar-vitrine','lupa','Buscar','class="primario"')}</div>
 <div class="duas"><section><div class="grade">${vis.map((x,i)=>`<button type="button" class="produto cartao" data-acao="add-kardapio" data-id="${x.id}" ${i===0?'data-guia="produto-primeiro"':''}>${FOTOS[x.foto]?`<img src="${FOTOS[x.foto]}" alt="">`:''}<span class="pinfo"><b>${esc(x.nome)}</b><br><small>${esc(categoriaDe(x))}</small><br><span class="preco">${brl(x.preco)}</span></span></button>`).join('')||'<p class="erro">Nada achado com essa busca. Apague o texto e toque em Buscar.</p>'}</div></section>
 <aside class="cartao fixo"><h3>Sacolinha</h3><div data-guia="itens">${listaItens(S.carrinhoKardapio.itens)}</div>
 <label>Nome fictício<input id="kfm-k-nome" value="${esc(vNome)}"></label>
 <label>Bairro<select data-guia="kardapio-bairro" id="kfm-k-bairro">
  ${bairros().map((x,i)=>`<option value="${i}" ${String(i)===String(vBairro)?'selected':''}>${esc(x.nome)} — taxa ${taxaTxt(x.taxa)}</option>`).join('')}
  <option value="${bairros().length}" ${novo?'selected':''}>Meu bairro não está na lista</option>
  <option value="retirada" ${retirada?'selected':''}>Vou retirar na loja</option></select></label>
 ${novo?`<label>Qual é o bairro?<input id="kfm-k-bairro-novo" value="${esc(vBairroNovo)}" placeholder="Digite o bairro"></label>
  <div class="aviso" data-guia="bairro-novo-caminhos"><b>Este bairro ainda não tem taxa.</b> O pedido não morre e eu não invento valor: envie a solicitação para a loja cadastrar a taxa, retire na loja ou fale com a loja.
  <div class="linha">${bt('kardapio-solicitar','delivery','Enviar solicitação aguardando taxa','data-guia="kardapio-solicitar" class="primario"')}
  ${bt('kardapio-retirada','balcao','Trocar para retirada')}
  <a href="https://wa.me/?text=${encodeURIComponent('Olá, meu bairro ainda não está no cardápio de teste. Podem me passar a taxa?')}" target="_blank" rel="noopener"><button type="button">${ic('chat')}<span>Falar com a loja</span></button></a></div></div>`:''}
 <label>Endereço fictício<input data-guia="kardapio-endereco" id="kfm-k-endereco" value="${esc(vEndereco)}"></label>
 <div data-guia="kardapio-resumo"><div class="item"><span>Itens</span><b>${brl(total)}</b></div>
 <div class="item"><span>Taxa de entrega</span><b>${taxaTxt(taxa)}</b></div>
 <p>${taxa==null?'Total dos itens (taxa ainda não definida)':'Total antes de enviar'}<br><span class="totalzao" data-guia="total">${brl(total+(taxa||0))}</span></p></div>
 <label><input type="checkbox" id="kfm-k-falha" style="width:auto" ${S.config.falhaKardapio?'checked':''}> Simular falha de entrega local (só teste)</label>
 ${bt('kardapio-pedir','delivery','Fazer pedido','data-guia="kardapio-pedir" class="bom"')}
 ${S.filaKardapio.length?`<div class="aviso"><b>${S.filaKardapio.length} pedido(s) guardado(s) na fila.</b><br>${bt('kardapio-reenviar','de_novo','Enviar de novo (um toque)','data-guia="kardapio-reenviar" class="primario"')}</div>`:''}
 ${ultimo?`<div class="okbox" data-guia="delivery-status">Pedido ${ultimo.pedido}: <b>${esc(ultimo.estado)}</b> — a loja acompanha no Delivery dela.</div>`:''}
 </aside></div>`; }
function telaDelivery(){ const d=S.deliveries.find(x=>x.chave===selDelivery)||S.deliveries[0], atendD=d?atendentesDe(d.itens,d.lancadoPor||''):[];
 const passos=['recebido','aceito','em produção','pronto','saiu','entregue'];
 return `<h2>Delivery</h2><p class="sub">Único painel dos pedidos de fora: cardápio e lançamento manual caem uma vez só aqui, com origem, taxa e status.</p>
 ${deliveriesAtrasados().length?`<div class="erro" role="alert" data-guia="delivery-atraso-faixa">${ic('alerta')} <b>${deliveriesAtrasados().length} pedido(s) ATRASADO(S)</b> — passou de ${+S.config.atrasoMin||30} min e ainda não saiu para entrega. Toque no pedido para ver.</div>`:''}
 ${avisoSemLancamento('delivery')}
 <section class="cartao" data-guia="delivery-atalhos"><h3>Começar por aqui</h3>
 <div class="linha kfm-atalhos">${bt('ir','chat','Lançar pedido do WhatsApp','data-tela="delivery-manual" data-guia="ir-manual" class="bom"')}
 ${bt('ir','qr','QR do celular da equipe','data-tela="celular" data-guia="ir-qr-equipe"')}
 ${bt('delivery-atualizar','de_novo','Atualizar pedidos','data-guia="delivery-atualizar" class="primario"')}</div>
 ${botoesCardapio()}</section>
 ${S.deliveries.length?`<div class="duas" style="margin-top:14px"><section>${S.deliveries.map((x,i)=>`<button type="button" class="cartao" style="width:100%;text-align:left;margin-bottom:9px;flex-direction:column;align-items:flex-start" data-acao="sel-delivery" data-chave="${x.chave}" ${i===0?'data-guia="delivery-primeiro"':''}>${ic('delivery')}<b>Pedido ${x.pedido} — ${esc(x.cliente)}</b><span class="selo">${esc(x.estado)}</span><span class="selo">há ${minutosDesde(x.quando)} min</span>${deliveryAtrasado(x)?'<span class="selo atraso">ATRASADO</span>':''}<span class="selo">${esc(x.origem||'Cardápio')}</span><small>${esc(x.bairro)} · ${brl(x.total)}${x.taxa==null?' + taxa a definir':''}</small></button>`).join('')}</section>
 <aside class="cartao"><h3>Pedido ${d.pedido}</h3><p data-guia="delivery-status"><b>Status: ${esc(d.estado)}</b>${d.motivo?'<br>Motivo: '+esc(d.motivo):''}</p>
 <p><span class="selo">Origem: ${esc(d.origem||'Cardápio')}</span>${d.lancadoPor?` <small>lançado por ${esc(d.lancadoPor)}</small>`:''}</p>
 <p>${esc(d.cliente)}${d.telefone?'<br>'+esc(d.telefone):''}<br>${esc(d.endereco)} — ${esc(d.bairro)}</p><div data-guia="itens">${listaItens(d.itens)}</div>
 <div class="item"><span>Itens lançados</span><b>${fmtQtd(qtdItens(d.itens))}</b></div>
 ${atendD.length?`<div class="item"><span>Quem lançou (${atendD.length})</span><b>${atendD.map(esc).join(' · ')}</b></div>`:''}
 <div class="item"><span>Taxa de entrega</span><b>${taxaTxt(d.taxa)}</b></div>
 ${d.pagamentos?.length?`<div class="item"><span>Pagamento</span><b>${d.pagamentos.map(x=>esc(x.forma)+' '+brl(x.valor)).join(' + ')}</b></div>`:''}
 <p>Total${d.taxa==null?' dos itens':''}<br><span class="totalzao" data-guia="total">${brl(d.total)}</span></p>
 ${d.taxa==null?`<div class="aviso"><b>Bairro novo aguardando taxa.</b> Nada foi produzido ainda.
  <label>Taxa combinada para ${esc(d.bairro)} (R$)<input id="kfm-d-taxa-nova" inputmode="decimal" placeholder="7,00"></label>
  ${bt('delivery-taxa-nova','ok','Cadastrar taxa, aceitar e produzir','data-guia="delivery-taxa-nova" class="bom"')}</div>`:`
 <div class="linha">${bt('delivery-aceitar','ok','Aceitar','data-guia="delivery-aceitar" class="bom"')}
 ${passos.slice(2).map(x=>bt('delivery-status','delivery',x[0].toUpperCase()+x.slice(1),`data-estado="${x}"`)).join('')}</div>`}
 <label>Motivo, se cancelar<input id="kfm-d-motivo" placeholder="Ex.: cliente desistiu (fictício)"></label>
 ${bt('delivery-cancelar','x','Cancelar com motivo','class="perigo"')}
 <div class="linha" style="margin-top:10px">${bt('ir','imprimir','Produção','data-tela="producao" data-guia="imprimir-producao"')}</div>
 </aside></div>`:'<div class="cartao" style="margin-top:14px"><p>Ainda nenhum delivery. Use os botões acima: lance o pedido que chegou no WhatsApp, abra o cardápio ou cadastre os bairros.</p></div>'}`; }
function telaCelular(){ const url=enderecoLocal('?kfm=celular');
 const u=S.usuarios.find(x=>x.id===selUsuarioCel)||S.usuarios[0];
 return `<h2>Celular da equipe</h2><p class="sub">QR para a loja fictícia. No celular, cada pessoa entra com o próprio usuário e só vê/lança conforme a permissão. Nesta prova é navegador local emulado — aparelho físico e rede real não foram provados.</p>
 <div class="duas"><section class="cartao" style="text-align:center"><h3>Aponte a câmera</h3>
 <div data-guia="celular-qr">${qrSvg(url)}</div><p><small id="kfm-qr-url">${esc(url)}</small></p>
 <a href="${esc(url)}" target="_blank" rel="noopener" data-guia="celular-login"><button type="button" class="primario">${ic('celular')}<span>Abrir entrada do celular</span></button></a>
 <p class="sub">Com o servidor local ligado, o celular da mesma rede usa este endereço do computador da loja.</p></section>
 <section class="cartao" data-guia="celular-permissoes"><h3>Usuários fictícios e permissões</h3>
 ${S.usuarios.map(x=>`<div class="item"><span><b>${esc(x.nome)}</b><br><small>${esc(PAPEIS[x.papel])} · entra em: ${Object.keys(ATENDIMENTOS).filter(k=>x.acessos[k]).map(k=>ATENDIMENTOS[k]).join(', ')||'nada'}<br>lança em: ${Object.keys(ATENDIMENTOS).filter(k=>x.lancamentos[k]).map(k=>ATENDIMENTOS[k]).join(', ')||'nada, só olha'}</small></span></div>`).join('')}
 <h3>Ajustar permissão (teste)</h3>
 <label>Quem<select id="kfm-perm-usuario">${S.usuarios.map(x=>`<option value="${x.id}" ${x.id===u.id?'selected':''}>${esc(x.nome)}</option>`).join('')}</select></label>
 ${Object.entries(ATENDIMENTOS).map(([k,n])=>`<div class="item"><span><b>${n}</b></span><span>
   <label style="display:inline"><input type="checkbox" data-perm-acesso="${k}" style="width:auto" ${u.acessos[k]?'checked':''}> entrar</label>
   <label style="display:inline"><input type="checkbox" data-perm-lancamento="${k}" style="width:auto" ${u.lancamentos[k]?'checked':''}> lançar</label></span></div>`).join('')}
 ${bt('permissoes-salvar','ok','Guardar permissões','data-guia="permissoes-salvar" class="bom"')}
 <p class="sub">Lançar sem entrar não faz sentido: se marcar lançar, o entrar daquele atendimento entra junto. Permissão de tela nesta cópia não é segurança de produção.</p>
 </section></div>`; }
function telaCelularLogin(){ return `<h2>Celular da equipe</h2>
 <p class="sub">${esc(S.loja)} · cópia local de teste, usuários fictícios. Entre com o seu usuário: o lançamento fica no seu nome.</p>
 <section class="cartao"><label>Quem é você<select id="kfm-cel-quem">${S.usuarios.map(x=>`<option value="${x.id}">${esc(x.nome)} — ${esc(PAPEIS[x.papel])}</option>`).join('')}</select></label>
 <p class="sub" id="kfm-cel-dica"></p>
 <label>PIN de teste<input id="kfm-cel-pin" inputmode="numeric" autocomplete="off" value=""></label>
 ${bt('celular-login','celular','Entrar no celular','data-guia="celular-login" class="primario"')}
 <p class="sub">Balcão, Mesa, Comanda e Delivery aparecem conforme a permissão do usuário. Sem permissão, a tela explica e aponta o caminho — sem beco.</p></section>`; }
function telaSemAcesso(){ const u=usuarioAtual(), a=atendimentoBloqueado;
 const livres=Object.keys(ATENDIMENTOS).filter(k=>temAcesso(k));
 return `<h2>${ATENDIMENTOS[a]} não é do seu usuário</h2>
 <section class="cartao" data-sem-acesso="${a}"><p><b>${esc(u?.nome||'Seu usuário')}</b> não tem permissão de acesso a <b>${ATENDIMENTOS[a]}</b>. Nada foi aberto nem lançado, e eu não contorno permissão.</p>
 <p>Se precisar mesmo, chame a dona, gerente ou caixa para liberar nas permissões do celular.</p>
 <h3>Você pode ir para</h3><div class="linha">${livres.map(k=>bt('ir',k,ATENDIMENTOS[k],`data-tela="${k}" class="primario"`)).join('')||'<p>Nenhum atendimento liberado. Chame a dona ou gerente.</p>'}</div>
 </section>`; }
function telaPonte(){ const P=S.ponteKstore, ev=eventoPonte('venda');
 const fmt=(v,u)=>String(Math.round(v*1000)/1000).replace('.',',')+' '+u;
 return `<h2>Ponte ${K('Store')} → ${K('Food')} · modo sombra</h2>
 <div class="aviso" data-guia="ponte-limite"><b>Banco real ainda NÃO ligado.</b> Isto é a prova fictícia na tela, no formato do KStore/SRVDR, sem banco, sem senha, sem cliente e sem escrever no KStore.
 Falta, com Gleison: acesso <b>somente leitura</b>, conferir os <b>códigos de venda e cancelamento</b>, <b>fichas mapeadas</b> e <b>inventário inicial</b>. Até lá, nada de baixa automática em loja de verdade.</div>
 <div class="duas"><section class="cartao"><h3>1 · Venda fictícia que entra</h3>
 <div data-guia="ponte-evento">
 <div class="item"><span>Fonte / contrato</span><b>kstore · v${ev.schemaVersion} · ${esc(ev.tipoEvento)}</b></div>
 <div class="item"><span>Caixa + sequencial + item</span><b>caixa ${ev.caixaId} · venda ${ev.vendaId} · item ${ev.itemId}</b></div>
 <div class="item"><span>Produto no KStore</span><b>${ev.produtoCodigo} · ${ev.quantidade} ${ev.unidadeKStore} · R$ ${ev.totalItem.replace('.',',')}</b></div>
 <div class="item"><span>Loja</span><b>${esc(ev.lojaId)} (fictícia)</b></div></div>
 <h3>2 · Prato ligado à ficha</h3>
 <p data-guia="ponte-ficha"><b>${PONTE_FICHA.codigoKStore} → ${esc(PONTE_FICHA.prato)}</b><br>
 <small>${PONTE_FICHA.linhas.map(l=>fmt(l.qtd,PONTE_INSUMOS[l.itemId].unidade)+' de '+esc(PONTE_INSUMOS[l.itemId].nome)).join(' · ')} por prato.</small></p>
 <div class="linha">${bt('ponte-venda','delivery','Receber venda fictícia','data-guia="ponte-venda" class="bom"')}
 ${bt('ponte-repetir','de_novo','Repetir a mesma venda','data-guia="ponte-repetir" class="primario"')}</div>
 <div class="linha" style="margin-top:8px">${bt('ponte-cancelar','x','Cancelar 1 unidade (teste)','data-guia="ponte-cancelar" class="perigo"')}
 ${bt('ponte-zerar','voltar','Recomeçar a ponte fictícia')}</div>
 ${P.ultimo?`<div class="okbox" data-guia="ponte-resultado">${esc(P.ultimo)}</div>`:''}
 </section>
 <aside class="cartao"><h3>3 · Saldo fictício simulado</h3>
 <div data-guia="ponte-saldos">${Object.entries(PONTE_INSUMOS).map(([k,v])=>`<div class="item" data-ponte-insumo="${k}"><span><b>${esc(v.nome)}</b><br><small>começou ${fmt(v.inicial,v.unidade)}</small></span><b>${fmt(P.saldos[k],v.unidade)}</b></div>`).join('')}</div>
 <p class="sub">Sombra: o saldo que muda aqui é o fictício desta cópia, para conferir a conta. Nenhum saldo de loja foi tocado.</p></aside></div>
 <section class="cartao" style="margin-top:14px"><h3>Movimentos, antes e depois</h3><div data-guia="ponte-movimentos">
 ${P.movimentos.length?P.movimentos.map(m=>`<div class="item" style="display:block"><b>${esc(m.titulo)}</b> <span class="selo">${esc(m.resultado)}</span>
   <br><small>${m.linhas.map(l=>esc(PONTE_INSUMOS[l.itemId].nome)+': '+fmt(l.antes,PONTE_INSUMOS[l.itemId].unidade)+' → '+fmt(l.depois,PONTE_INSUMOS[l.itemId].unidade)).join(' · ')||'sem mexer em saldo'}${m.custo?' · custo da ficha R$ '+m.custo.toFixed(3).replace('.',','):''}</small></div>`).join('')
  :'<p class="sub">Nenhum movimento ainda. Toque em Receber venda fictícia.</p>'}</div></section>`; }

function telaProducao(){ const p=S.producoes.find(x=>x.chave===ultimaProducao)||S.producoes.at(-1);
 const texto=p?textoProducao(p):'Nenhuma produção ainda.';
 const wa='https://wa.me/?text='+encodeURIComponent(texto);
 const notinha=p?('Pedido '+p.pedido+' da '+S.loja+'\n'+p.itens.map(i=>i.qtd+' x '+i.nome).join('\n')+'\nCópia local de teste, fictício.'):'';
 return `<h2>Produção, cozinha e impressão</h2><p class="sub">Com serviço e impressora, vai direto por setor. Sem eles, nada se perde: tela da cozinha, navegador ou WhatsApp manual, com a pessoa escolhendo o contato.</p>
 <section class="cartao"><h3>Serviço do computador da loja (simulador)</h3>
 <p data-guia="impressao-status"><b>${S.config.impressoraConfigurada?(S.config.servicoImpressao==='ligado'?'Ligado (simulado)':S.config.servicoImpressao==='fora'?'Fora do ar (simulação)':'Impressora falhando (simulação)'):'Nenhuma impressora configurada'}</b>
 <br><small>Na loja de verdade, o serviço pequeno pega a fila e entrega nas impressoras locais por setor — rede e USB quando o sistema do computador expuser. USB, modelo, papel e físico NÃO provados nesta cópia. “Enviado” não quer dizer “papel saiu”.</small></p>
 <div class="linha">${bt('servico-modo','ok','Serviço ligado','data-modo="ligado"')}${bt('servico-modo','alerta','Simular fora do ar','data-modo="fora"')}
 ${bt('servico-modo','alerta','Simular falha da impressora','data-modo="falha"')}${bt('impressora-alternar','imprimir',S.config.impressoraConfigurada?'Tirar impressora (teste)':'Configurar impressora (teste)')}</div></section>
 ${(()=>{ const c=conferencia(); return `<section class="cartao" data-guia="conferencia"><h3>Conferência — entrou × produziu × imprimiu</h3>
 <p>Produções criadas: <b>${c.totalProducoes}</b> · com impressão enviada: <b>${c.enviadas}</b> · aguardando impressão: <b>${c.totalProducoes-c.enviadas}</b></p>
 ${c.pendentes.length?`<div class="erro" role="alert">${ic('alerta')} <b>${c.pendentes.length} ficha(s) sem impressão há mais de ${c.lim} min:</b><br>${c.pendentes.map(({p,min,job})=>`Pedido ${p.pedido} · ${esc(p.setor)} · há ${min} min · ${esc(job?job.estado+' — '+job.detalhe:'sem trabalho na fila')}`).join('<br>')}</div>`:'<p class="sub">Nenhuma ficha parada além do limiar. Pedido que entra e não imprime aparece aqui, com o pedido e o setor.</p>'}
 ${c.semProducao.length?`<div class="erro" role="alert">${ic('alerta')} <b>${c.semProducao.length} delivery(s) ativo(s) sem produção criada:</b> ${c.semProducao.map(d=>'Pedido '+d.pedido).join(', ')}</div>`:''}
 </section>`; })()}
 <h3>Tela da cozinha no tablet</h3><div class="cozinha" data-guia="producao-tela">
 ${S.producoes.length?S.producoes.slice().reverse().map(x=>`<article class="cartao"><span class="selo">${esc(x.setor)}</span> <b>${esc(x.origem)}</b><br><small>Pedido ${x.pedido} · ${x.hora} · ${esc(x.estado)}</small>
  ${x.itens.map(i=>`<div class="item"><span><b>${i.qtd} × ${esc(i.nome)}</b>${i.adicional?'<br><small>+ '+esc(i.adicional)+'</small>':''}${i.observacao?'<br><small>Obs: '+esc(i.observacao)+'</small>':''}</span></div>`).join('')}
  <div class="linha">${bt('producao-ver','tela','Ver papel',`data-chave="${x.chave}"`)}${bt('producao-pronta','ok','Pronto',`data-chave="${x.chave}"`)}</div></article>`).join(''):'<p class="sub">Cozinha livre por aqui.</p>'}</div>
 <div class="duas" style="margin-top:14px"><section class="cartao"><h3>Fila de impressão</h3><div data-guia="producao-fila">
 ${S.filaImpressao.length?S.filaImpressao.slice().reverse().map(j=>`<div class="item"><span><b>Pedido ${j.pedido} · ${esc(j.setor)}</b>${j.reimpressao?' <span class="selo">reimpressão</span>':''}<br><small>${esc(j.estado)} — ${esc(j.detalhe)} · ${j.tentativas} tentativa(s)</small></span>
  <span>${j.estado!=='enviado à impressora (simulado)'?bt('impressao-tentar','de_novo','Tentar de novo',`data-guia="impressao-tentar" data-chave="${j.chave}"`):''}</span></div>`).join(''):'<p class="sub">Fila vazia.</p>'}</div>
 <h3>Desempenho medido aqui</h3>
 <p id="kfm-metricas">Tela (este aparelho): <b>${S.metricas.telaMs==null?'medindo…':S.metricas.telaMs+' ms'}</b><br>
 Servidor local: <b>${S.metricas.servidorMs==null?(location.protocol.startsWith('http')?'ainda não medido':'sem servidor, arquivo local'):S.metricas.servidorMs+' ms'}</b><br>
 Internet: <b>${esc(S.metricas.internet)}</b><br><small>Limiar de aviso: ${LIMIAR_LENTO_MS} ms medidos. Sem prova, eu não culpo aparelho, internet nem servidor.</small></p>
 <div class="linha">${bt('desempenho-medir','relogio','Medir agora')}${bt('desempenho-simular','relogio','Simular lentidão (teste)')}
 ${bt('modo-leve','tela',S.config.modoLeve?'Sair do modo leve':'Ligar modo leve')}</div>
 <p class="sub">Modo leve tira foto e enfeite, mantém tudo funcionando e não desativa a ajuda.</p></section>
 <section class="cartao"><h3>Papel limpo na tela</h3>
 <div class="linha">${bt('papel-tamanho','imprimir','80 mm','data-papel="80mm"')}${bt('papel-tamanho','imprimir','A4','data-papel="A4"')}</div>
 <div class="${S.config.papel==='A4'?'papela4':'papel80'}" data-guia="producao-papel" id="kfm-papel">${esc(texto)}</div>
 <div class="linha">${bt('imprimir-navegador','imprimir','Imprimir pelo navegador','data-guia="imprimir-producao" class="primario"')}
 ${bt('reimprimir','de_novo','Reimprimir marcada')}</div>
 <p class="sub">No navegador, a pessoa escolhe a impressora. No WhatsApp manual, um toque abre a lista e a pessoa escolhe e confirma o contato — nada sai sozinho. Automático, só com API oficial depois.</p>
 <div class="linha"><a data-guia="whatsapp-cozinha" href="${wa}" target="_blank" rel="noopener"><button type="button">${ic('chat')}<span>WhatsApp da cozinha (manual)</span></button></a>
 <a data-guia="whatsapp-cliente" href="https://wa.me/?text=${encodeURIComponent(notinha)}" target="_blank" rel="noopener"><button type="button">${ic('chat')}<span>Notinha ao cliente (manual)</span></button></a></div>
 </section></div>`; }
function telaConsulta(){ return `<h2>${K("'Consulta","K'Consulta")}</h2><p class="sub">A mesma da base corrigida, liberada: um campo só, botão Buscar e Enter.</p>
 <section class="cartao"><label>CEP, CNPJ, código de barras, NCM…<input data-guia="consulta-campo" id="kfm-consulta" value="${esc(consultaTexto)}" placeholder="Digite e aperte Enter ou Buscar"></label>
 ${bt('consulta-buscar','lupa','Buscar','data-guia="consulta-buscar" class="primario"')}
 <p class="sub">Abre a consulta verdadeira da base com o código já dentro. Fonte pública só quando a pessoa busca; nesta prova, rede interceptada.</p></section>`; }
function modelosCartaz(){ try{ const m=window.KCartazModelos?.MODELOS;
  if(Array.isArray(m))return m.map(x=>x.nome||x.titulo||x.id||String(x));
  if(m&&typeof m==='object')return Object.entries(m).map(([k,v])=>v?.nome||v?.titulo||k);
 }catch(e){} return []; }
function telaCartaz(){ const modelos=modelosCartaz();
 return `<h2>${K("'Cartaz","K'Cartaz")}</h2><p class="sub">Liberado nesta cópia, com os modelos originais que já moram na base. Preço vem do mesmo cadastro do balcão.</p>
 <div class="duas"><section class="cartao"><h3>Fila do cartaz</h3><div data-guia="cartaz-fila">
 ${S.cartazFila.map(id=>{const p=prod(id);return p?`<div class="item"><span><b>${esc(p.nome)}</b></span><b>${brl(p.preco)}</b></div>`:''}).join('')}</div>
 <label>Acrescentar produto<select id="kfm-cartaz-produto">${S.produtos.filter(p=>p.preco).map(p=>`<option value="${p.id}">${esc(p.nome)}</option>`).join('')}</select></label>
 ${bt('cartaz-add','mais','Botar na fila')}</section>
 <section class="cartao"><h3>Modelos da base (${modelos.length})</h3><div data-guia="cartaz-modelos" class="grade">
 ${modelos.slice(0,12).map((n,i)=>`<button type="button" data-acao="cartaz-modelo" data-n="${i}">${ic('cartaz')}<span>${esc(n)}</span></button>`).join('')||'<p class="sub">Modelos não expostos pela base nesta abertura.</p>'}</div>
 <div class="papel80" id="kfm-cartaz-previa">${esc(S.cartazFila.map(id=>{const p=prod(id);return p?p.nome+'\n'+brl(p.preco):''}).join('\n\n'))}</div>
 ${bt('cartaz-imprimir','imprimir','Imprimir prévia pelo navegador','data-guia="cartaz-imprimir" class="primario"')}
 <p class="sub">A arte final completa continua no fluxo do K'Cartaz da base, pelo código de barras na K'Consulta.</p></section></div>`; }
function telaModulos(){ const defs=[
 ['base','Base KFood','Produção, peso, estoque e relatórios que já existiam.'],
 ['balcao','Balcão','Venda rápida e produção por setor. Não é PDV.'],
 ['mesa','Mesa e comanda','Abrir, lançar, juntar, transferir, dividir e fechar.'],
 ['delivery','Delivery + cardápio','Configuração aqui dentro; vitrine pública separada e pedido uma vez só no Delivery.'],
 ['celular','Celular da equipe','QR, usuário próprio e Balcão/Mesa/Comanda/Delivery conforme permissão.'],
 ['kconsulta',"K'Consulta",'Um campo só, Buscar e Enter.'],
 ['kcartaz',"K'Cartaz",'Fila, modelos da base e prévia.'],
 ['kfiscal',"K'Fiscal",'Visível e opcional, mas NÃO emite nesta cópia: sem certificado, sem SEFAZ, sem promessa. Fiscal completo é caminho da 2kStore, o topo.']];
 return `<h2>Módulos desta demonstração</h2><p class="sub">Sem preço de licença inventado. Bloqueado aparece bloqueado, e o mascote explica.</p>
 <div class="grade" data-guia="modulos">${defs.map(([id,n,d])=>`<article class="cartao ${S.modulos[id]?'':'bloqueado'}">
  ${ic(id==='kfiscal'?'fiscal':id==='celular'?'celular':id==='delivery'?'delivery':id==='mesa'?'mesa':id==='balcao'?'balcao':'modulos')}
  <h3>${id.startsWith('k')&&id!=='kardapio'?K(n.slice(1),n):esc(n)}</h3><p>${esc(d)}</p>
  <span class="selo ${S.modulos[id]?'livre':'aberta'}">${S.modulos[id]?'liberado no teste':'bloqueado'}</span>
  <div style="margin-top:10px">${id==='kfiscal'?bt('modulo-fiscal','cadeado',"Por que o K'Fiscal está bloqueado?"):
   id==='base'?'':bt('modulo-alternar',S.modulos[id]?'cadeado':'ok',S.modulos[id]?'Bloquear no teste':'Liberar no teste',`data-id="${id}"`)}</div></article>`).join('')}</div>
 ${KZ?`<div class="linha" style="margin-top:14px"><img class="mascote" src="${KZ}" alt="K'Zinho oficial" style="flex:0 1 auto"><p><b>${K("'Zinho","K'Zinho")} explica:</b> módulo bloqueado não some da tela nem finge funcionar. Ele diz o que falta e espera a decisão da loja.</p></div>`:''}
 <section class="cartao"><h3>Usuário neste aparelho</h3>
 <p><b>${esc(usuarioAtual()?.nome||'Ninguém')}</b> · ${esc(PAPEIS[papelAtual()])}</p>
 <div class="linha">${bt('sair-equipe','pessoa','Trocar usuário','data-guia="trocar-usuario" class="primario"')}</div>
 <p class="sub">Trocar pessoa pede o login de novo. Permissão negada aparece clara.</p>
 <label><input type="checkbox" id="kfm-cfg-multiplo" style="width:auto" ${S.config.pagamentoMultiplo?'checked':''}> Aceitar várias formas de pagamento no mesmo pedido</label>
 ${bt('config-salvar','ok','Guardar configuração')}</section>
 <section class="cartao"><h3>Provocar travas com segurança (teste)</h3>
 <p class="sub">Cada botão mostra o erro claro e dispara o evento para o guia, sem apagar o rascunho do balcão.</p>
 <div class="grade">${Object.keys(MENSAGENS).map(c=>bt('trava-teste','alerta',c,`data-codigo="${c}"`)).join('')}</div>
 <div class="linha" style="margin-top:12px">${bt('zerar-teste','de_novo','Recomeçar dados fictícios','class="perigo"')}</div></section>`; }
const TELAS={inicio:telaInicio,balcao:telaBalcao,mesa:()=>telaMesa('mesa'),comanda:()=>telaMesa('comanda'),
 delivery:telaDelivery,kardapio:telaKardapio,celular:telaCelular,producao:telaProducao,consulta:telaConsulta,relatorios:telaRelatorios,
 cartaz:telaCartaz,modulos:telaModulos,caixa:telaCaixa,ponte:telaPonte,vitrine:telaVitrine,aparencia:telaAparencia,'sem-acesso':telaSemAcesso,login:telaLogin,bairros:telaBairros,'delivery-manual':telaDeliveryManual};
const MODULO_DA_TELA={balcao:'balcao',mesa:'mesa',comanda:'mesa',delivery:'delivery',kardapio:'delivery',celular:'celular',consulta:'kconsulta',cartaz:'kcartaz',bairros:'delivery','delivery-manual':'delivery'};

/* Linha unica 2026-12-16: ponte de LEITURA do cadastro obvio (base) para o
   modular. Produto cadastrado que vende aparece aqui nos canais liberados
   (item E categoria, pausa respeitada); nao vende/escondido nao vaza.
   Nao soma livros de venda nem grava na base: venda modular continua no
   estado modular, pedido local do cadastro continua no dele. Livro unico
   de vendas segue decisao pendente de Gleison. */
function sincronizarCadastro(){ const C=window.KFoodCadastroProducao; if(!C)return;
 let cat=[]; try{cat=C.catalogo()}catch(e){return}
 const setores=(typeof state!=='undefined'&&state.cadastroKFood?.setores)||[];
 const demo=S.produtos.filter(p=>!p.cadastro);
 const ponte=cat.filter(c=>c.meta.vende).map(c=>{ const id='cad:'+c.ref;
  const antes=S.produtos.find(p=>p.id===id);
  if(c.foto&&String(c.foto).startsWith('data:'))FOTOS[id]=c.foto;
  return {id,codigo:String(c.meta.codigoInterno||c.barras||c.idCurto||c.ref),
   nome:c.nome,preco:Number(c.meta.precoCentavos)||0,
   setor:setores.find(s=>s.id===c.meta.setorId)?.nome||'Cozinha',
   foto:FOTOS[id]?id:'',estoque:antes?antes.estoque:999,un:c.unidade||'un',
   cadastro:{ref:c.ref,categoria:c.categoria?.nome||'',
    balcao:C.visivel(c,'balcao'),mesa:C.visivel(c,'mesa'),
    comanda:C.visivel(c,'comanda'),delivery:C.visivel(c,'delivery')}}; });
 S.produtos=[...demo,...ponte];
 ponte.forEach(p=>{ if(S.configKardapio&&S.configKardapio.itensVisiveis[p.id]===undefined)
   S.configKardapio.itensVisiveis[p.id]=!!p.preco; }); }
const noCanal=(p,can)=>!p.cadastro||!!p.cadastro[can];
function render(){ const r=$('#kfm'); if(!r)return; sincronizarCadastro(); const t0=performance.now();
 r.classList.toggle('kfm-leve',!!S.config.modoLeve); r.dataset.aparencia=MODO_VITRINE?'padrao':aparenciaAtual;
 const avisos=`${erro?`<div class="erro" role="alert" data-kfm-erro="${esc(erro.codigo)}">${ic('alerta')} ${esc(erro.mensagem)}</div>`:''}
 ${sucesso?`<div class="okbox" role="status">${esc(sucesso)}</div>`:''}`;
 const rodape=`<nav class="kfm-rodape" aria-label="Operação">
  ${Object.entries(ATENDIMENTOS).map(([k,n])=>`<button type="button" data-acao="ir" data-tela="${k}" data-guia="nav-${k}" aria-pressed="${tela===k}">${ic(k)}<span>${n}</span></button>`).join('')}</nav>`;
 if(MODO_VITRINE){
  r.innerHTML=`<header class="kfm-topo"><div><span class="kfm-marca">${K('ardápio','Kardápio')}</span><small>vitrine pública separada · ${esc(S.loja)} · cópia local de teste</small></div>
  ${KZ?`<img class="mascote" style="height:58px;margin-left:auto" src="${KZ}" alt="K'Zinho oficial">`:''}</header>
  <main class="kfm-corpo kfm-sem-rodape">${avisos}${telaVitrine()}
  <p class="direitos">© 2026 KINFOR · Todos os direitos reservados · dados fictícios, nada de cliente</p></main>`;
 } else if(MODO_CELULAR&&!usuarioCelular()){
  r.innerHTML=`<header class="kfm-topo"><div><span class="kfm-marca">${K('Food')}</span><small>celular da equipe · cópia local de teste · ${esc(S.loja)}</small></div></header>
  <main class="kfm-corpo kfm-sem-rodape">${avisos}${telaCelularLogin()}
  <p class="direitos">© 2026 KINFOR · Todos os direitos reservados · dados fictícios</p></main>`;
 } else if(MODO_CELULAR){
  const u=usuarioCelular();
  r.innerHTML=`<header class="kfm-topo"><div><span class="kfm-marca">${K('Food')}</span><small>celular · ${esc(u.nome)} · ${esc(PAPEIS[u.papel])} · loja fictícia</small></div>
  <nav class="kfm-nav"><button type="button" data-acao="ir" data-tela="aparencia" aria-pressed="${tela==='aparencia'}">${ic('tela')}<span>Tela</span></button><button type="button" data-acao="celular-sair">${ic('voltar')}<span>Sair</span></button></nav></header>
  <main class="kfm-corpo">${avisos}${(TELAS[tela]||telaSemAcesso)()}
  <p class="direitos">© 2026 KINFOR · Todos os direitos reservados · dados fictícios</p></main>${rodape}`;
 } else if(!usuarioAtual()){
  r.innerHTML=`<header class="kfm-topo"><div><span class="kfm-marca">${K('Food')}</span><small>usuário da equipe · cópia local de teste · ${esc(S.loja)}</small></div></header>
  <main class="kfm-corpo kfm-sem-rodape">${avisos}${telaLogin()}
  <p class="direitos">© 2026 KINFOR · Todos os direitos reservados · dados fictícios</p></main>`;
 } else {
  const nav=[['inicio','inicio','Início'],['caixa','caixa','Caixa'],['kardapio','cardapio','Cardápio'],['celular','celular','Celular'],
   ['producao','panela','Produção'],['ponte','de_novo','Ponte KStore'],['consulta','lupa',"K'Consulta"],['cartaz','cartaz',"K'Cartaz"],['modulos','modulos','Módulos'],['aparencia','tela','Tela']];
  r.innerHTML=`<header class="kfm-topo"><div><span class="kfm-marca">${K('Food')}</span><small>modular com Balcão · cópia local de teste · ${esc(S.loja)} · ${esc(usuarioAtual().nome)} · ${esc(PAPEIS[papelAtual()])}</small></div>
  <nav class="kfm-nav">${nav.map(([t,i,n])=>`<button type="button" data-acao="ir" data-tela="${t}" aria-pressed="${tela===t}">${ic(i)}<span>${n}</span></button>`).join('')}
  <button type="button" data-acao="ajuda-ajustes" id="kfm-ajustes-ajuda">${ic('chat')}<span>Ajustes da ajuda</span></button>
  <button type="button" data-acao="sair-equipe">${ic('pessoa')}<span>Trocar usuário</span></button>
  <button type="button" data-acao="base">${ic('voltar')}<span>Base KFood</span></button></nav></header>
  <main class="kfm-corpo">${avisos}${(TELAS[tela]||telaInicio)()}
  <p class="direitos">© 2026 KINFOR · Todos os direitos reservados · dados fictícios, nada de cliente</p></main>${rodape}`;
 }
 S.metricas.telaMs=Math.max(1,Math.round(performance.now()-t0));
 talvezApitar();
 if(erro)r.scrollTop=0; /* erro onde a pessoa olha, não escondido lá em cima fora da vista */
 const enter=(sel,f)=>{ const e=$(sel); if(e)e.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();f(e);}}); };
 enter('#kfm-busca',()=>buscarProduto());
 enter('#kfm-consulta',e=>abrirConsulta(e.value));
 enter('#kfm-mesa-busca',e=>{ buscaMesa=e.value; sucesso=''; render(); $('#kfm-mesa-busca')?.focus(); });
 enter('#kfm-v-busca',e=>{ capturarVitrine(); buscaVitrine=e.value; sucesso=''; render(); $('#kfm-v-busca')?.focus(); });
 enter('#kfm-m-busca',()=>buscarManual());
 enter('#kfm-login-pin',()=>$('button[data-acao="login-equipe"]')?.click());
 const kb=$('#kfm-k-bairro'); if(kb)kb.addEventListener('change',()=>{capturarVitrine();erro=null;sucesso='';render();});
 const mb=$('#kfm-m-bairro'); if(mb)mb.addEventListener('change',()=>{capturarManual();render();});
 const mc=$('#kfm-m-categoria'); if(mc)mc.addEventListener('change',()=>{capturarManual();render();});
 const tx=$('#kfm-mesa-taxa'); if(tx)tx.addEventListener('change',()=>{const m=(tela==='mesa'?S.mesas:S.comandas).find(x=>x.n===(tela==='mesa'?selMesa:selComanda)); if(m){m.taxa=tx.checked;salvar();render();}});
 const pu=$('#kfm-perm-usuario'); if(pu)pu.addEventListener('change',()=>{ selUsuarioCel=pu.value; render(); });
 [['#kfm-cel-quem','#kfm-cel-dica'],['#kfm-login-quem','#kfm-login-dica']].forEach(([a,b])=>{
  const quem=$(a); if(!quem)return; const dica=()=>{ const u=S.usuarios.find(x=>x.id===quem.value);
   const d=$(b); if(d&&u)d.textContent='PIN de teste de '+u.nome+': '+u.pin+' (só nesta cópia fictícia).'; };
  quem.addEventListener('change',dica); dica(); });
}
function navegar(t){ if(!TELAS[t])t='inicio'; const mod=MODULO_DA_TELA[t];
 $('#kfm').hidden=false; const en=$('#kfm-entrar'); if(en)en.hidden=true; document.body.classList.add('kfm-aberto');
 if(MODO_VITRINE){ tela='vitrine'; render(); return true; }
 if(MODO_CELULAR&&!usuarioCelular()){ tela='celular'; render(); return true; }
 if(!MODO_CELULAR&&!usuarioAtual()){ destinoLogin=t==='login'?'inicio':t; tela='login'; render(); return true; }
 if(mod&&!S.modulos[mod]&&!MODO_CELULAR){ tela='modulos'; return trava('modulo-bloqueado',{tela:t,modulo:mod}); }
 const atend=ATENDIMENTOS[t]?t:t==='delivery-manual'?'delivery':null;
 if(atend&&!temAcesso(atend)){ atendimentoBloqueado=atend; tela='sem-acesso'; erro=null; sucesso='';
  render(); $('#kfm').scrollTop=0; auditar('Sem acesso a '+atend); return false; }
 if(MODO_CELULAR&&!ATENDIMENTOS[t]&&!['sem-acesso','aparencia','delivery-manual'].includes(t))t=Object.keys(ATENDIMENTOS).find(k=>temAcesso(k))||'sem-acesso';
 tela=t; erro=null; sucesso=''; render(); $('#kfm').scrollTop=0; return true; }
function buscarProduto(){ busca=$('#kfm-busca')?.value||''; const q=busca.trim();
 const exato=S.produtos.find(p=>p.codigo===q&&noCanal(p,'balcao'));
 if(exato){ adicionarBalcao(exato.id); return; }
 sucesso=''; render(); const b=$('#kfm-busca'); b?.focus(); b?.setSelectionRange(b.value.length,b.value.length); }
function buscarManual(){ capturarManual(); const q=buscaManual.trim();
 const exato=S.produtos.find(p=>p.codigo===q&&p.preco&&noCanal(p,'delivery'));
 if(exato){ if(!exigir('delivery',{},'delivery'))return; S.rascunhoManual.itens.push(itemDe(exato,1)); buscaManual='';
  return bem(exato.nome+' lançado pelo código.'); }
 sucesso=''; render(); $('#kfm-m-busca')?.focus(); }
async function copiarTexto(texto){ try{await navigator.clipboard.writeText(texto);return true}catch(e){
 const a=document.createElement('textarea');a.value=texto;document.body.appendChild(a);a.select();
 let ok=false;try{ok=document.execCommand('copy')}catch(x){}a.remove();return ok;} }
function baixarQrCardapio(){ const url=enderecoLocal('?kfm=vitrine');
 const qr=QR.svg(url).replace('<svg ','<svg x="110" y="330" width="580" height="580" ');
 const partes=[]; for(let i=0;i<url.length;i+=58)partes.push(url.slice(i,i+58));
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1130" viewBox="0 0 800 1130">
 <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#171344"/><stop offset=".62" stop-color="#3524A8"/><stop offset="1" stop-color="#7028D9"/></linearGradient></defs>
 <rect width="800" height="1130" fill="url(#g)"/><rect x="45" y="45" width="710" height="1040" rx="42" fill="#FFFFFF"/>
 <text x="400" y="135" text-anchor="middle" font-family="Arial,sans-serif" font-size="42" font-weight="800" fill="#171344">${esc(S.loja)}</text>
 <text x="400" y="205" text-anchor="middle" font-family="Arial,sans-serif" font-size="54" font-weight="900" fill="#7028D9">Peça pelo cardápio</text>
 <text x="400" y="258" text-anchor="middle" font-family="Arial,sans-serif" font-size="27" fill="#4B4766">Aponte a câmera do celular</text>
 ${qr}
 ${partes.map((x,i)=>`<text x="400" y="${945+i*24}" text-anchor="middle" font-family="Arial,sans-serif" font-size="18" fill="#4B4766">${esc(x)}</text>`).join('')}
 ${KSRC?`<image href="${KSRC}" x="282" y="1010" width="42" height="42"/>`:''}
 <text x="${KSRC?330:400}" y="1040" text-anchor="${KSRC?'start':'middle'}" font-family="Arial,sans-serif" font-size="22" font-weight="700" fill="#171344">Food · cópia de teste</text>
 <text x="400" y="1070" text-anchor="middle" font-family="Arial,sans-serif" font-size="16" fill="#6d678a">© 2026 KINFOR · Todos os direitos reservados</text></svg>`;
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
 a.download='QR-cardapio-loja-ficticia.svg';document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 return bem('QR bonito baixado para impressão. Ele guarda exatamente o link escrito na tela.'); }
function adicionarBalcao(id){ if(!exigir('balcao',{},'balcao'))return; const p=prod(id); if(!p)return;
 if(!p.preco)return trava('produto-sem-preco',{produto:p.nome});
 if(S.processados[S.rascunho.chave])S.rascunho.chave=chave('balcao'); // rascunho restaurado já vendido vira pedido novo ao editar
 S.rascunho.cliente=$('#kfm-cliente')?.value??S.rascunho.cliente;
 S.rascunho.itens.push(itemDe(p,$('#kfm-qtd')?.value||1,$('#kfm-adicional')?.value||'',$('#kfm-obs-item')?.value||''));
 bem(p.nome+' entrou no pedido.'); }
function abrirConsulta(texto){ consultaTexto=texto??$('#kfm-consulta')?.value??consultaTexto;
 if(!S.modulos.kconsulta)return trava('modulo-bloqueado',{modulo:'kconsulta'});
 if(!window.KConsultaWidget)return trava('erro-desconhecido',{onde:'kconsulta'});
 document.querySelector('#kconsulta-modal')?.remove(); window.KConsultaWidget.abrir({});
 setTimeout(()=>{ const i=$('#kconsulta-modal input'); if(i&&consultaTexto){ i.value=consultaTexto;
   i.dispatchEvent(new Event('input',{bubbles:true})); const b=$('#kconsulta-modal [data-buscar]'); if(b&&!b.disabled)b.click(); } },60);
 return true; }

/* Ponte sombra: mesmas regras da prova de 2026-12-14, só com o evento
   fictício. Identidade caixa+sequencial+item; mesma chave e mesmo conteúdo
   = repetido, sem baixa; cancelamento usa o retrato da baixa original. */
function processarPonte(ev){ const P=S.ponteKstore;
 const identidade=[ev.fonte,ev.lojaId,ev.caixaId,ev.vendaId,ev.itemId].join('|');
 const chaveEv=identidade+'|'+ev.tipoEvento+'|'+ev.revisao, conteudo=JSON.stringify(ev);
 if(P.processados[chaveEv]){
   P.ultimo=P.processados[chaveEv]===conteudo
    ? 'Mesma venda de novo (caixa '+ev.caixaId+', venda '+ev.vendaId+', item '+ev.itemId+'): repetida, NÃO baixou de novo.'
    : 'Conflito: mesma chave com conteúdo diferente. Nada baixou no escuro.';
   if(ev.tipoEvento==='cancelamento'&&P.processados[chaveEv]===conteudo)
     P.ultimo='Mesmo cancelamento de novo: repetido, saldo não mexeu outra vez.';
   auditar('Ponte sombra: '+P.ultimo); return bem(P.ultimo); }
 if(ev.produtoCodigo!==PONTE_FICHA.codigoKStore){ P.ultimo='Produto sem ficha mapeada: quarentena, sem baixa.'; return bem(P.ultimo); }
 if(ev.tipoEvento==='cancelamento'){
   const original=P.baixas[identidade];
   if(!original){ erro={codigo:'ponte-sem-venda',mensagem:'Ainda não há venda fictícia para cancelar. Receba a venda primeiro; nada foi mexido.'}; return render(); }
   const qtd=+ev.quantidade;
   if(original.revertido+qtd>original.quantidade){ erro={codigo:'ponte-reversao',mensagem:'Cancelamento maior que a venda original. Nada foi mexido.'}; return render(); }
   const fracao=qtd/original.quantidade, linhas=[]; let custo=0;
   original.linhas.forEach(l=>{ const q=l.qtd*fracao, antes=P.saldos[l.itemId];
     P.saldos[l.itemId]=Math.round((antes+q)*1000)/1000; custo+=l.valor*fracao;
     linhas.push({itemId:l.itemId,qtd:q,antes,depois:P.saldos[l.itemId]}); });
   original.revertido+=qtd; P.processados[chaveEv]=conteudo;
   P.movimentos.push({titulo:'Cancelamento de teste: 1 de 3 '+PONTE_FICHA.prato,resultado:'revertido pelo retrato',linhas,custo});
   P.ultimo='Cancelamento de 1 unidade estornou pelo retrato da venda original (política fictícia: retorna). Banco real continua não ligado.';
   auditar('Ponte sombra: cancelamento fictício revertido'); return bem(P.ultimo); }
 const qtd=+ev.quantidade, linhas=[]; let custo=0;
 PONTE_FICHA.linhas.forEach(l=>{ const q=l.qtd/PONTE_FICHA.rende*qtd, antes=P.saldos[l.itemId];
   const valor=q*PONTE_INSUMOS[l.itemId].custo; custo+=valor;
   P.saldos[l.itemId]=Math.round((antes-q)*1000)/1000;
   linhas.push({itemId:l.itemId,qtd:q,valor,antes,depois:P.saldos[l.itemId]}); });
 P.processados[chaveEv]=conteudo;
 P.baixas[identidade]={evento:ev,linhas,custo,quantidade:qtd,revertido:0};
 P.movimentos.push({titulo:'Venda fictícia KStore: 3 × '+PONTE_FICHA.prato,resultado:'baixou uma vez só',linhas,custo});
 P.ultimo='Venda fictícia baixou a ficha uma vez só no saldo simulado. Repetir a mesma venda não baixa de novo.';
 auditar('Ponte sombra: venda fictícia processada'); return bem(P.ultimo); }
function receberKardapio(pedido){ if(S.processados[pedido.chave])return S.deliveries.find(d=>d.chave===pedido.chave);
 S.processados[pedido.chave]=agora(); S.deliveries.push(pedido); selDelivery=pedido.chave;
 baixarEstoque(pedido.chave,pedido.itens);
 criarProducao(pedido.chave,pedido.pedido,'DELIVERY '+pedido.pedido,pedido.itens);
 auditar('Delivery '+pedido.pedido+' caiu uma vez só'); return pedido; }
async function medir(simular=false){ const t0=performance.now();
 if(simular)await new Promise(r=>setTimeout(r,LIMIAR_LENTO_MS+150));
 let servidor=null;
 if(location.protocol.startsWith('http')){ const a=performance.now();
   try{ await fetch('/api/saude',{cache:'no-store'}); servidor=Math.max(1,Math.round(performance.now()-a)); }catch(e){} }
 const total=Math.round(performance.now()-t0);
 if(servidor!=null)S.metricas.servidorMs=servidor;
 const detalhe={telaMs:S.metricas.telaMs,servidorMs:S.metricas.servidorMs,internet:S.metricas.internet,
   medidoMs:total,limiarMs:LIMIAR_LENTO_MS,simulado:simular};
 window.dispatchEvent(new CustomEvent('kfood:desempenho',{detail:detalhe}));
 if(total>LIMIAR_LENTO_MS)return trava('desempenho-lento',detalhe);
 return bem('Medi agora: '+total+' ms nesta cópia, abaixo do limiar de '+LIMIAR_LENTO_MS+' ms.'); }
function travaDeTeste(codigo){ const antes=JSON.stringify(S.rascunho);
 if(codigo==='produto-sem-preco')return trava(codigo,{produto:prod('sem-preco').nome,teste:true});
 if(codigo==='mesa-ja-aberta'){ const m=S.mesas.find(x=>x.aberta)||S.mesas[5]; if(!m.aberta){m.aberta=true;m.abertaEm=agora();}
   return trava(codigo,{mesa:m.n,teste:true}); }
 if(codigo==='kardapio-em-fila'&&!S.filaKardapio.length){
   S.filaKardapio.push({chave:chave('kardapio-teste'),pedido:++S.seqPedido,cliente:'Cliente Fictícia da Fila',
    bairro:bairros()[0].nome,endereco:'Rua de Teste, 456',taxa:bairros()[0].taxa,estado:'na fila',
    itens:[itemDe(prod('suco'),1)],total:prod('suco').preco+bairros()[0].taxa}); }
 if(codigo==='desempenho-lento')return medir(true);
 if(codigo==='erro-desconhecido'){ try{ throw new Error('falha simulada do teste'); }
   catch(e){ return trava(codigo,{teste:true,rascunhoGuardado:antes===JSON.stringify(S.rascunho)}); } }
 return trava(codigo,{teste:true,tela}); }
document.addEventListener('click',async e=>{ const el=e.target.closest('#kfm [data-acao], #kfm-entrar'); if(!el)return;
 if(el.id==='kfm-entrar')return navegar('inicio');
 const a=el.dataset.acao; sucesso='';
 try{
 if(a==='ir')return navegar(el.dataset.tela);
 if(a==='aparencia'){ const o=APARENCIA_OPCOES.find(x=>x[0]===el.dataset.id); if(!o)return;
  aparenciaAtual=o[0]; try{localStorage.setItem(APARENCIA_CHAVE,o[0])}catch(e){}
  sucesso='Tela deste aparelho: '+o[1]+'. Ficou salva só aqui.'; erro=null; render();
  $('#kfm [data-acao="aparencia"][aria-checked="true"]')?.focus(); return; }
 if(a==='ajuda-ajustes'){ if(window.KzinhoGuia?.abrirAjustes){ window.KzinhoGuia.abrirAjustes(); return; }
   return bem('A ajuda do K\'Zinho não carregou nesta abertura. O sistema continua funcionando e o erro continua claro na tela.'); }
 if(a==='base'){ $('#kfm').hidden=true; $('#kfm-entrar').hidden=false; document.body.classList.remove('kfm-aberto'); return; }
 if(a==='caixa-abrir-pedir'){ if(S.caixa.aberto)return bem('O caixa já está aberto.');
   const d=$('#kfm-caixa-dica'); if(d)d.innerHTML='<b>Confira o valor e toque em Confirmar abertura.</b> Nada abriu ainda.'; el.dataset.pedido='1'; return; }
 if(a==='caixa-confirmar'){ if(!exigir('caixa'))return; if(S.caixa.aberto)return bem('O caixa já está aberto.');
   S.caixa={aberto:true,fundo:cent($('#kfm-caixa-valor').value),abertoEm:agora(),fechadoEm:null,contado:null};
   auditar('Caixa aberto com fundo de '+brl(S.caixa.fundo)); return bem('Caixa aberto e confirmado. Pode vender no balcão.'); }
 if(a==='caixa-fechar-pedir'){ if(!S.caixa.aberto)return trava('caixa-fechado',{onde:'fechar'}); confirmandoFecho=true; return render(); }
 if(a==='caixa-fechar-confirmar'){ if(!exigir('caixa'))return;
   S.caixa.contado=cent($('#kfm-caixa-contado')?.value); S.caixa.aberto=false; S.caixa.fechadoEm=agora(); confirmandoFecho=false;
   auditar('Caixa fechado, contado '+brl(S.caixa.contado)); return bem('Caixa fechado com confirmação. Pedidos guardados não se perderam.'); }
 if(a==='buscar-produto')return buscarProduto();
 if(a==='buscar-mesa'){ buscaMesa=$('#kfm-mesa-busca')?.value||''; sucesso=''; render(); $('#kfm-mesa-busca')?.focus(); return; }
 if(a==='buscar-vitrine'){ buscaVitrine=$('#kfm-v-busca')?.value||''; sucesso=''; render(); $('#kfm-v-busca')?.focus(); return; }
 if(a==='kardapio-config-salvar'){ S.configKardapio.aberta=!!$('#kfm-kcfg-aberta')?.checked;
   $$('[data-kardapio-item]').forEach(x=>S.configKardapio.itensVisiveis[x.dataset.kardapioItem]=x.checked);
   auditar('Configuração do cardápio guardada');
   return bem('Configuração guardada. A vitrine separada mostra só o que ficou marcado; pedido continua caindo no Delivery.'); }
 if(a==='permissoes-salvar'){ const u=S.usuarios.find(x=>x.id===selUsuarioCel); if(!u)return;
   Object.keys(ATENDIMENTOS).forEach(k=>{ u.lancamentos[k]=!!$(`[data-perm-lancamento="${k}"]`)?.checked;
     u.acessos[k]=u.lancamentos[k]||!!$(`[data-perm-acesso="${k}"]`)?.checked; });
   auditar('Permissões do celular ajustadas: '+u.nome);
   return bem('Permissões de '+u.nome+' guardadas nesta cópia. Lançar ligou o entrar junto, quando preciso.'); }
 if(a==='delivery-atualizar'){ if(!location.protocol.startsWith('http'))
     return bem('Arquivo solto: vitrine e loja estão neste mesmo navegador. Com o servidor local, este botão busca o estado de teste.');
   await salvamentoEmCurso;
   try{ const j=await (await fetch('/api/estado',{cache:'no-store'})).json();
     if(j?.versao===1){ S=j; normalizarEstado(); selDelivery=S.deliveries.at(-1)?.chave||null; } }catch(e){}
   return bem('Delivery atualizado do servidor local de teste: '+S.deliveries.length+' pedido(s), sem painel duplicado.'); }
 if(a==='ponte-venda'||a==='ponte-repetir')return processarPonte(eventoPonte('venda'));
 if(a==='ponte-cancelar')return processarPonte(eventoPonte('cancelamento'));
 if(a==='ponte-zerar'){ S.ponteKstore=ponteNova(); return bem('Ponte fictícia recomeçada, saldos fictícios de volta ao início.'); }

 if(a==='login-equipe'){ const u=S.usuarios.find(x=>x.id===$('#kfm-login-quem')?.value);
   if(!u||$('#kfm-login-pin').value!==u.pin){ erro={codigo:'pin',mensagem:'PIN de teste errado para essa pessoa. Confira a dica desta cópia fictícia e tente de novo.'}; return render(); }
   sessaoUsuarioId=u.id; S.papel=u.papel; try{sessionStorage.setItem('kfood-modular.usuario-aparelho',u.id)}catch(e){}
   auditar(u.nome+' entrou neste aparelho'); const d=destinoLogin||'inicio'; destinoLogin='inicio';
   if(navegar(d)===false)return; return bem(u.nome+' entrou. Balcão, Mesa, Comanda e Delivery seguem a permissão deste usuário.'); }
 if(a==='sair-equipe'){ sessaoUsuarioId=null; try{sessionStorage.removeItem('kfood-modular.usuario-aparelho')}catch(e){}
   tela='login'; erro=null; sucesso=''; window.KzinhoGuia?.atualizar?.(); return render(); }
 if(a==='copiar-cardapio'){ const url=enderecoLocal('?kfm=vitrine');
   return bem(await copiarTexto(url)?'Link do cardápio copiado: '+url:'Não consegui copiar sozinho neste navegador. O link continua escrito na tela: '+url); }
 if(a==='baixar-qr-cardapio')return baixarQrCardapio();
 if(a==='bairro-add'){ const nome=$('#kfm-bairro-nome').value.trim(), cru=$('#kfm-bairro-taxa').value.trim();
   if(!nome||cru===''){erro={codigo:'bairro',mensagem:'Preencha o nome do bairro e a taxa. Taxa 0,00 pode, e aparece como grátis.'};return render();}
   if(bairros().some(b=>b.nome.toLowerCase()===nome.toLowerCase())){erro={codigo:'bairro',mensagem:'Este bairro já está cadastrado. Ajuste a taxa na lista.'};return render();}
   S.bairros.push({id:chave('bairro'),nome,taxa:cent(cru)}); auditar('Bairro cadastrado: '+nome);
   return bem(nome+' cadastrado com taxa '+taxaTxt(cent(cru))+'. Já aparece no cardápio.'); }
 if(a==='bairro-salvar'){ const b=bairros().find(x=>x.id===el.dataset.id),cru=$(`[data-bairro-taxa="${el.dataset.id}"]`).value.trim();
   if(!b||cru===''){erro={codigo:'bairro',mensagem:'Escreva a taxa antes de salvar.'};return render();}
   b.taxa=cent(cru); return bem('Taxa de '+b.nome+' agora é '+taxaTxt(b.taxa)+'. Pedido já feito não muda.'); }
 if(a==='bairro-tirar'){ const b=bairros().find(x=>x.id===el.dataset.id); S.bairros=bairros().filter(x=>x.id!==el.dataset.id);
   return bem((b?.nome||'Bairro')+' saiu da lista nova. Pedido já feito continua como estava.'); }
 if(a==='buscar-manual')return buscarManual();
 if(a==='add-manual'){ capturarManual(); if(!exigir('delivery',{},'delivery'))return; const p=prod(el.dataset.id);
   S.rascunhoManual.itens.push(itemDe(p,1)); return bem(p.nome+' entrou no pedido manual.'); }
 if(a==='tirar-manual'){ capturarManual(); S.rascunhoManual.itens.splice(+el.dataset.n,1); return bem('Item tirado.'); }
 if(a==='manual-restante'){ capturarManual(); const r=S.rascunhoManual;
   const taxa=r.bairro==='retirada'?0:(bairros()[+r.bairro]?.taxa||0), total=totalItens(r.itens)+taxa;
   const outros=$$('.kfm-pag-manual').filter(i=>i.dataset.forma!=='Pix').reduce((x,i)=>x+cent(i.value),0);
   const pix=$('.kfm-pag-manual[data-forma="Pix"]'); if(pix)pix.value=Math.max(0,(total-outros)/100).toFixed(2).replace('.',','); return; }
 if(a==='manual-finalizar'){ const r=capturarManual(); if(!exigir('delivery',{},'delivery'))return;
   if(!r.itens.length){erro={codigo:'sem-itens',mensagem:'Bote pelo menos um item.'};return render();}
   if(!r.cliente.trim()){erro={codigo:'cliente',mensagem:'Falta o nome do cliente.'};return render();}
   const retirada=r.bairro==='retirada', b=retirada?null:bairros()[+r.bairro];
   if(!retirada&&!b){erro={codigo:'bairro',mensagem:'Cadastre o bairro e a taxa antes de lançar.'};return render();}
   if(!retirada&&!r.endereco.trim())return trava('delivery-sem-endereco',{onde:'manual'});
   const taxa=retirada?0:b.taxa,total=totalItens(r.itens)+taxa;
   const pagamentos=$$('.kfm-pag-manual').map(i=>({forma:i.dataset.forma,valor:cent(i.value)})).filter(x=>x.valor>0);
   if(!S.config.pagamentoMultiplo&&pagamentos.length>1){erro={codigo:'pagamento',mensagem:'Pagamento de várias formas está desligado nesta loja.'};return render();}
   const pago=pagamentos.reduce((x,y)=>x+y.valor,0);
   if(pago!==total){erro={codigo:'pagamento',mensagem:'O pagamento tem de fechar: total '+brl(total)+', informado '+brl(pago)+'. O rascunho continua aqui.'};return render();}
   const pedido={chave:r.chave,pedido:++S.seqPedido,cliente:r.cliente.trim(),telefone:r.telefone.trim(),
    bairro:retirada?'Retirada na loja':b.nome,endereco:retirada?'Retirada na loja':r.endereco.trim(),taxa,total,
    estado:'recebido',origem:'Manual — WhatsApp',lancadoPor:usuarioAtual().nome,observacao:r.observacao,
    itens:structuredClone(r.itens),pagamentos,quando:agora()};
   receberKardapio(pedido); S.rascunhoManual={chave:chave('manual'),itens:[],cliente:'',telefone:'',bairro:'0',endereco:'',observacao:''};
   tela='delivery'; return bem('Pedido manual '+pedido.pedido+' caiu uma vez só no Delivery e foi para a produção.'); }
 if(a==='delivery-taxa-nova'){ if(!exigir('delivery',{},'delivery'))return;
   const d=S.deliveries.find(x=>x.chave===selDelivery)||S.deliveries[0],cru=$('#kfm-d-taxa-nova')?.value.trim();
   if(!d||cru===''){erro={codigo:'bairro',mensagem:'Escreva a taxa combinada antes de aceitar.'};return render();}
   d.taxa=cent(cru); d.total=totalItens(d.itens)+d.taxa; d.estado='aceito';
   if(!bairros().some(b=>b.nome.toLowerCase()===d.bairro.toLowerCase()))S.bairros.push({id:chave('bairro'),nome:d.bairro,taxa:d.taxa});
   baixarEstoque(d.chave,d.itens); criarProducao(d.chave,d.pedido,'DELIVERY '+d.pedido,d.itens);
   return bem('Taxa de '+d.bairro+' cadastrada, pedido aceito e produção criada uma vez só.'); }
 if(a==='add-balcao')return adicionarBalcao(el.dataset.id);
 if(a==='tirar-balcao'){ S.rascunho.itens.splice(+el.dataset.n,1); return bem('Item tirado.'); }
 if(a==='pag-restante'){ const total=totalItens(S.rascunho.itens);
   const outros=$$('.kfm-pag').filter(i=>i.dataset.forma!=='Pix').reduce((x,i)=>x+cent(i.value),0);
   const pix=$('.kfm-pag[data-forma="Pix"]'); if(pix)pix.value=Math.max(0,(total-outros)/100).toFixed(2).replace('.',','); return; }
 if(a==='finalizar-balcao'){ busca=$('#kfm-busca')?.value??busca; if(!exigir('balcao',{},'balcao'))return;
   S.rascunho.cliente=$('#kfm-cliente')?.value||'';
   if(!S.caixa.aberto)return trava('caixa-fechado',{onde:'balcao'});
   if(!S.rascunho.itens.length){ erro={codigo:'sem-itens',mensagem:'Bote pelo menos um item antes de finalizar.'}; return render(); }
   const total=totalItens(S.rascunho.itens);
   const pagamentos=$$('.kfm-pag').map(i=>({forma:i.dataset.forma,valor:cent(i.value)})).filter(p=>p.valor>0);
   if(!S.config.pagamentoMultiplo&&pagamentos.length>1){ erro={codigo:'pagamento',mensagem:'Nesta loja o pagamento de várias formas está desligado. Use uma forma só ou ligue em Módulos.'}; return render(); }
   const pago=pagamentos.reduce((x,p)=>x+p.valor,0);
   if(pago!==total){ erro={codigo:'pagamento',mensagem:'O pagamento tem de fechar no centavo: total '+brl(total)+', informado '+brl(pago)+(pago<total?', faltam '+brl(total-pago):', passaram '+brl(pago-total))+'. O pedido continua aqui.'}; return render(); }
   if(S.processados[S.rascunho.chave])return bem('Esta venda já tinha entrado; não dupliquei nada.');
   const pedido=++S.seqPedido, venda={chave:S.rascunho.chave,pedido,cliente:S.rascunho.cliente,itens:structuredClone(S.rascunho.itens),
     total,pagamentos,quando:agora(),quem:usuarioAtual()?.nome||PAPEIS[papelAtual()]};
   S.processados[venda.chave]=agora(); S.vendas.push(venda); baixarEstoque(venda.chave,venda.itens);
   const prods=criarProducao(venda.chave,pedido,'BALCAO '+pedido,venda.itens);
   auditar('Venda de balcão '+pedido+' de '+brl(total));
   S.rascunho={chave:chave('balcao'),itens:[],cliente:'',observacao:''}; busca='';
   const job=S.filaImpressao.find(j=>j.producao===prods[0]?.chave);
   if(job&&job.estado!=='enviado à impressora (simulado)'){ tela='producao'; return processarImpressao(job,true),render(); }
   return bem('Venda '+pedido+' finalizada, estoque baixado uma vez e produção mandada por setor.'); }
 if(a==='sel-mesa'){ if(el.dataset.tipo==='mesa')selMesa=+el.dataset.n; else selComanda=+el.dataset.n; return render(); }
 const listaDe=t=>t==='mesa'?S.mesas:S.comandas, selDe=t=>listaDe(t).find(x=>x.n===(t==='mesa'?selMesa:selComanda));
 if(a==='mesa-abrir'){ if(!exigir('mesa',{},el.dataset.tipo))return; const m=selDe(el.dataset.tipo);
   if(m.aberta)return trava('mesa-ja-aberta',{mesa:m.n,tipo:el.dataset.tipo});
   m.aberta=true; m.pessoas=Math.max(1,+$('#kfm-pessoas').value||1); m.abertaEm=agora(); m.garcom=usuarioAtual()?.nome||PAPEIS[papelAtual()];
   auditar(el.dataset.tipo+' '+m.n+' aberta'); return bem('Aberta. Pode lançar.'); }
 if(a==='mesa-lancar'){ if(!exigir('mesa',{},el.dataset.tipo))return; const m=selDe(el.dataset.tipo);
   if(!m.aberta){ erro={codigo:'mesa-livre',mensagem:'Abra primeiro; depois lance. Nada foi lançado no escuro.'}; return render(); }
   const p=prod($('#kfm-mesa-produto')?.value);
   if(!p){ erro={codigo:'sem-produto',mensagem:'Nenhum produto nessa busca. Apague a busca, toque em Buscar e escolha o produto.'}; return render(); }
   const item=itemDe(p,$('#kfm-mesa-qtd').value,$('#kfm-mesa-adicional')?.value||'',$('#kfm-mesa-obs')?.value||'');
   m.itens.push(item); const k=chave('rodada');
   criarProducao(k,el.dataset.tipo.toUpperCase()+'-'+m.n,(el.dataset.tipo==='mesa'?'MESA ':'COMANDA ')+m.n,[item]);
   auditar('Lançamento em '+el.dataset.tipo+' '+m.n+': '+p.nome); return bem('Lançado em '+(el.dataset.tipo==='mesa'?'Mesa ':'Comanda ')+m.n+' e enviado à produção do setor '+p.setor+'. Total da conta: '+brl(contaMesa(m).total)+'.'); }
 if(a==='mesa-transferir'||a==='mesa-juntar'){ if(!exigir('mesa',{},el.dataset.tipo))return; const t=el.dataset.tipo,m=selDe(t),
    d=listaDe(t).find(x=>x.n===+$('#kfm-mesa-destino').value);
   if(!m.aberta){ erro={codigo:'mesa-livre',mensagem:'Não há conta aberta aqui para mover.'}; return render(); }
   if(a==='mesa-transferir'&&d.aberta)return trava('mesa-ja-aberta',{mesa:d.n,onde:'transferir'});
   if(a==='mesa-juntar'&&!d.aberta){ erro={codigo:'mesa-livre',mensagem:'Juntar é com mesa/comanda aberta. Para livre, use Transferir.'}; return render(); }
   d.itens.push(...m.itens); d.aberta=true; d.pessoas=a==='mesa-juntar'?d.pessoas+m.pessoas:m.pessoas; d.taxa=m.taxa;
   if(a==='mesa-transferir')d.acrescimo=m.acrescimo||null; else if(m.acrescimo&&!d.acrescimo)d.acrescimo=m.acrescimo;
   m.itens=[]; m.aberta=false; m.acrescimo=null; if(t==='mesa')selMesa=d.n; else selComanda=d.n;
   auditar((a==='mesa-juntar'?'Juntou ':'Transferiu ')+t+' para '+d.n); return bem('Conta agora está em '+d.n+', sem perder item.'); }
 if(a==='mesa-acrescimo'){ if(!exigir('mesa',{},el.dataset.tipo))return; const m=selDe(el.dataset.tipo);
   if(!m.aberta){ erro={codigo:'mesa-livre',mensagem:'Abra a mesa/comanda antes de lançar o acréscimo.'}; return render(); }
   const modo=$('#kfm-mesa-acresc-modo')?.value||'pct', obs=($('#kfm-mesa-acresc-obs')?.value||'').trim(), bruto=($('#kfm-mesa-acresc-valor')?.value||'').replace('%','').trim();
   const numPct=parseFloat(bruto.replace(/\./g,'').replace(',','.'));
   const valor=modo==='pct'?(Number.isFinite(numPct)?numPct:0):cent(bruto);
   if(!(valor>0)){ erro={codigo:'acrescimo',mensagem:'Diga o valor do acréscimo: em % do consumo (ex.: 10) ou em R$ fixo (ex.: 15,00).'}; return render(); }
   m.acrescimo={modo,valor,obs}; salvar();
   auditar('Acréscimo em '+el.dataset.tipo+' '+m.n+': '+(modo==='pct'?fmtQtd(valor)+'% do consumo':brl(valor))+(obs?' ('+obs+')':''));
   return bem('Acréscimo na conta: '+brl(contaMesa(m).acrescimo)+(obs?' — '+obs:'')+'. Já entrou no total.'); }
 if(a==='mesa-acrescimo-tirar'){ const m=selDe(el.dataset.tipo); m.acrescimo=null; salvar();
   auditar('Acréscimo tirado de '+el.dataset.tipo+' '+m.n); return bem('Acréscimo tirado da conta.'); }
 if(a==='mesa-fechar'){ if(!exigir('fechar-mesa',{},el.dataset.tipo))return; const m=selDe(el.dataset.tipo), c=contaMesa(m);
   if(!m.aberta||!c.total){ erro={codigo:'mesa-livre',mensagem:'Não há conta para fechar aqui.'}; return render(); }
   if(!S.caixa.aberto)return trava('caixa-fechado',{onde:el.dataset.tipo});
   if(cent($('#kfm-mesa-pago').value)!==c.total){ erro={codigo:'pagamento',mensagem:'O recebido tem de fechar com a conta de '+brl(c.total)+'. A conta continua aberta.'}; return render(); }
   baixarEstoque('mesa:'+el.dataset.tipo+':'+m.n+':'+m.abertaEm,m.itens);
   S.fechamentos.push({tipo:el.dataset.tipo,n:m.n,total:c.total,taxa:c.taxa,acrescimo:c.acrescimo,acrescimoInfo:m.acrescimo?{...m.acrescimo}:null,itens:structuredClone(m.itens),quando:agora(),quem:usuarioAtual()?.nome||PAPEIS[papelAtual()]});
   auditar(el.dataset.tipo+' '+m.n+' fechada em '+brl(c.total)); m.itens=[]; m.aberta=false; m.abertaEm=null; m.acrescimo=null;
   return bem('Conta recebida no centavo e fechada.'); }
 if(a==='add-kardapio'){ capturarVitrine(); const p=prod(el.dataset.id); S.carrinhoKardapio.itens.push(itemDe(p,1)); return bem(p.nome+' na sacolinha.'); }
 if(a==='kardapio-retirada'){ capturarVitrine(); vBairro='retirada'; return bem('Trocado para retirada na loja, sem taxa. A sacolinha continua igual.'); }
 if(a==='kardapio-solicitar'||a==='kardapio-pedir'){ capturarVitrine(); S.config.falhaKardapio=!!$('#kfm-k-falha')?.checked;
   if(!S.carrinhoKardapio.itens.length){ erro={codigo:'sem-itens',mensagem:'Bote algo na sacolinha primeiro.'}; return render(); }
   const novo=String(vBairro)===String(bairros().length), retirada=vBairro==='retirada';
   const b=!novo&&!retirada?bairros()[+vBairro]:null;
   if(novo&&a==='kardapio-pedir')return trava('delivery-sem-taxa',{bairro:vBairroNovo||'bairro novo'});
   if(novo&&!vBairroNovo.trim()){erro={codigo:'bairro',mensagem:'Digite o nome do bairro para a loja saber onde é.'};return render();}
   if(!retirada&&!vEndereco.trim())return trava('delivery-sem-endereco',{});
   const taxa=novo?null:retirada?0:b.taxa;
   const pedido={chave:S.carrinhoKardapio.chave,pedido:S.carrinhoKardapio.numero||(S.carrinhoKardapio.numero=++S.seqPedido),
     cliente:vNome||'Cliente Fictícia',bairro:novo?vBairroNovo.trim():retirada?'Retirada na loja':b.nome,
     endereco:retirada?'Retirada na loja':vEndereco.trim(),taxa,estado:novo?'aguardando taxa do bairro':'recebido',
     origem:novo?'Cardápio — bairro novo':'Cardápio',itens:structuredClone(S.carrinhoKardapio.itens),
     total:totalItens(S.carrinhoKardapio.itens)+(taxa||0),quando:agora()};
   S.carrinhoKardapio={chave:chave('kardapio'),itens:[]};
   if(novo){ if(!S.processados[pedido.chave]){S.processados[pedido.chave]=agora();S.deliveries.push(pedido);selDelivery=pedido.chave;}
     return bem('Solicitação '+pedido.pedido+' enviada aguardando taxa do bairro. Nenhuma taxa foi inventada e nada foi produzido ainda.'); }
   if(S.config.falhaKardapio){ if(!S.filaKardapio.some(x=>x.chave===pedido.chave))S.filaKardapio.push({...pedido,estado:'na fila'});
     return trava('kardapio-em-fila',{pedido:pedido.pedido}); }
   receberKardapio(pedido); return bem('Pedido '+pedido.pedido+' enviado: cai uma vez só no Delivery da loja.'); }
 if(a==='kardapio-reenviar'){ S.config.falhaKardapio=false; const fila=S.filaKardapio.splice(0);
   fila.forEach(p=>receberKardapio({...p,estado:'recebido'}));
   return bem(fila.length+' pedido(s) da fila entregue(s) ao delivery, sem duplicar.'); }
 if(a==='sel-delivery'){ selDelivery=el.dataset.chave; return render(); }
 if(a==='delivery-aceitar'||a==='delivery-status'||a==='delivery-cancelar'){ if(!exigir('delivery',{},'delivery'))return;
   const d=S.deliveries.find(x=>x.chave===selDelivery)||S.deliveries[0]; if(!d)return;
   if(a==='delivery-cancelar'){ const motivo=$('#kfm-d-motivo').value.trim();
     if(!motivo){ erro={codigo:'motivo',mensagem:'Cancelar pede motivo escrito.'}; return render(); }
     d.estado='cancelado'; d.motivo=motivo; }
   else d.estado=a==='delivery-aceitar'?'aceito':el.dataset.estado;
   auditar('Delivery '+d.pedido+': '+d.estado); return bem('Pedido '+d.pedido+' agora está: '+d.estado+'. O Kardápio vê o mesmo status.'); }
 if(a==='celular-login'){ const u=S.usuarios.find(x=>x.id===$('#kfm-cel-quem')?.value);
   if(!u||$('#kfm-cel-pin').value!==u.pin){ erro={codigo:'pin',mensagem:'PIN de teste errado para essa pessoa. Nesta cópia fictícia ele está escrito logo acima do campo; confira e tente de novo.'}; return render(); }
   celularUsuarioId=u.id; celularLogado=true; auditar('Celular: '+u.nome+' entrou');
   const primeira=Object.keys(ATENDIMENTOS).find(k=>u.acessos[k]);
   tela=primeira||'sem-acesso'; return bem(u.nome+' entrou pelo celular. Botões de baixo: Balcão, Mesa, Comanda e Delivery, conforme a permissão.'); }
 if(a==='celular-sair'){ celularUsuarioId=null; celularLogado=false; tela='celular'; erro=null; sucesso=''; return render(); }
 if(a==='servico-modo'){ S.config.servicoImpressao=el.dataset.modo;
   if(el.dataset.modo==='ligado')S.filaImpressao.filter(j=>j.estado!=='enviado à impressora (simulado)').forEach(j=>processarImpressao(j,false));
   return bem('Simulador de impressão: '+el.dataset.modo+'.'); }
 if(a==='impressora-alternar'){ S.config.impressoraConfigurada=!S.config.impressoraConfigurada;
   return S.config.impressoraConfigurada?bem('Impressora de teste configurada por setor.'):trava('impressora-nao-configurada',{teste:true}); }
 if(a==='impressao-tentar'){ const j=S.filaImpressao.find(x=>x.chave===el.dataset.chave);
   processarImpressao(j,true); if(!erro)return bem('Enviado ao setor (simulado), sem duplicar a produção.'); return render(); }
 if(a==='producao-ver'){ ultimaProducao=el.dataset.chave; return render(); }
 if(a==='producao-pronta'){ const p=S.producoes.find(x=>x.chave===el.dataset.chave); if(p)p.estado='pronto'; return bem('Produção marcada pronta na tela da cozinha.'); }
 if(a==='papel-tamanho'){ S.config.papel=el.dataset.papel; return render(); }
 if(a==='imprimir-navegador'||a==='cartaz-imprimir'){ const alvo=$(a==='cartaz-imprimir'?'#kfm-cartaz-previa':'#kfm-papel');
   let d=$('#kfm-print'); if(!d){d=document.createElement('div');d.id='kfm-print';document.body.appendChild(d);}
   d.textContent=alvo?.textContent||''; window.print(); return; }
 if(a==='reimprimir'){ const p=S.producoes.find(x=>x.chave===ultimaProducao)||S.producoes.at(-1);
   if(!p){ erro={codigo:'sem-producao',mensagem:'Ainda não há produção para reimprimir.'}; return render(); }
   const j=enfileirarImpressao(p,true,'pedido da tela'); auditar('Reimpressão marcada do pedido '+p.pedido);
   return bem('Reimpressão marcada como REIMPRESSAO na fila ('+j.estado+'); estoque não baixou de novo.'); }
 if(a==='desempenho-medir')return medir(false);
 if(a==='desempenho-simular')return medir(true);
 if(a==='modo-leve'){ S.config.modoLeve=!S.config.modoLeve; return bem(S.config.modoLeve?'Modo leve ligado: sem foto e sem enfeite, ajuda continua.':'Modo completo de volta.'); }
 if(a==='consulta-buscar')return abrirConsulta();
 if(a==='cartaz-add'){ const id=$('#kfm-cartaz-produto').value; if(!S.cartazFila.includes(id))S.cartazFila.push(id); return bem('Produto na fila do cartaz.'); }
 if(a==='cartaz-modelo')return bem('Modelo escolhido: '+el.textContent.trim()+'. A prévia continua com o preço do cadastro.');
 if(a==='modulo-fiscal')return trava('modulo-bloqueado',{modulo:'kfiscal',motivo:'não emite nesta cópia; sem certificado nem SEFAZ'});
 if(a==='modulo-alternar'){ S.modulos[el.dataset.id]=!S.modulos[el.dataset.id]; return bem('Módulo '+el.dataset.id+(S.modulos[el.dataset.id]?' liberado':' bloqueado')+' só nesta demonstração.'); }
 if(a==='config-salvar'){ S.config.pagamentoMultiplo=!!$('#kfm-cfg-multiplo')?.checked; return bem('Configuração guardada nesta cópia.'); }
 if(a==='trava-teste')return travaDeTeste(el.dataset.codigo);
 if(a==='zerar-teste'){ const leve=S.config.modoLeve; S=estadoNovo(); S.config.modoLeve=leve; celularLogado=false; tela='inicio';
   return bem('Dados fictícios recomeçados. A base KFood não foi tocada.'); }
 }catch(err){ console.error(err); return trava('erro-desconhecido',{acao:a}); }
});
/* Contrato do guia (K'Zinho). O app funciona sem ../agente/. */
window.KFoodModular={
 navegar, telaAtual:()=>tela,
 estado:()=>structuredClone({tela,modo:document.documentElement.dataset.kfmModo,loja:S.loja,papel:papelAtual(),usuario:usuarioAtual()?USUARIOS[papelAtual()]:null,usuarioAtual:usuarioAtual()?{...usuarioAtual(),pin:undefined}:null,usuarioCelular:usuarioCelular()?{...usuarioCelular(),pin:undefined}:null,bairros:S.bairros,rascunhoManual:S.rascunhoManual,usuarios:S.usuarios.map(({pin,...u})=>u),configKardapio:S.configKardapio,ponteKstore:S.ponteKstore,caixa:S.caixa,rascunho:S.rascunho,
   vendas:S.vendas,fechamentos:S.fechamentos,mesas:S.mesas,comandas:S.comandas,deliveries:S.deliveries,filaKardapio:S.filaKardapio,carrinhoKardapio:S.carrinhoKardapio,
   producoes:S.producoes,filaImpressao:S.filaImpressao,modulos:S.modulos,config:S.config,metricas:S.metricas,
   produtos:S.produtos,auditoria:S.auditoria,erro}),
 abrirConsulta, abrirCartaz:()=>navegar('cartaz'),
 preservarRascunho:()=>{ S.rascunhoGuardado=structuredClone(S.rascunho); salvar(); return structuredClone(S.rascunhoGuardado); },
 restaurarRascunho:r=>{ if(r&&Array.isArray(r.itens))S.rascunho=structuredClone(r);
   else if(S.rascunhoGuardado)S.rascunho=structuredClone(S.rascunhoGuardado); salvar(); render(); return structuredClone(S.rascunho); },
 definirModoLeve:v=>{ S.config.modoLeve=!!v; salvar(); render(); return S.config.modoLeve; },
 sincronizar:()=>salvar(), limiarLentoMs:LIMIAR_LENTO_MS };
(async function iniciar(){
 try{ const salvo=JSON.parse(localStorage.getItem(CHAVE_LS)||'null'); if(salvo?.versao===1)S=salvo; }catch(e){}
 if(location.protocol.startsWith('http')){ try{ const a=performance.now();
   const r=await fetch('/api/estado',{cache:'no-store'}); const j=await r.json();
   S.metricas.servidorMs=Math.max(1,Math.round(performance.now()-a));
   if(j?.versao===1){ const ms=S.metricas.servidorMs; S=j; S.metricas.servidorMs=ms; }
 }catch(e){} }
 const raiz=document.createElement('div'); raiz.id='kfm'; raiz.hidden=true; document.body.appendChild(raiz);
 const b=document.createElement('button'); b.id='kfm-entrar'; b.type='button';
 b.innerHTML=ic('balcao')+'<span>Abrir Balcão modular (teste)</span>'; document.body.appendChild(b);
 normalizarEstado(); render();
 const q=new URLSearchParams(location.search);
 if(MODO_VITRINE)navegar('vitrine');
 else if(MODO_CELULAR)navegar('celular');
 else if(q.get('kfm')&&TELAS[q.get('kfm')])navegar(q.get('kfm'));
 raiz.dataset.kfmPronto='1'; document.body.dataset.kfmPronto='1';
})();
})();
