/* ============================================================
   CONFIG DA FESTA — mude só aqui se algum dado trocar
============================================================ */
const CFG = {
  data:     new Date('2026-12-18T18:00:00-03:00'),
  telefone: '5521964735790',
  chavePix: '(21) 96473-5790',
  endereco: 'Av. Deputado Almeida Franco, 1239, Olavo Bilac, Duque de Caxias - RJ',
  totalFotos: 19,
  duracaoFoto: 5200,
  /* UMA MÚSICA PARA CADA TELA
     Todos os arquivos ficam na pasta "musica/", só com nomes diferentes.
     Se faltar algum arquivo, a música anterior continua tocando (não dá erro).
     Pode trocar .mp3 por .m4a aqui se for o caso.                          */
  musicas: {
    intro:         'musica/entrada.mp3',      // tela "Toque para abrir"
    principal:     'musica/principal.mp3',    // tela principal
    galeria:       'musica/fotos.mp3',        // Momentos (fotos + vídeo)
    'm-presentes': 'musica/presentes.mp3',    // Presentes
    'm-pix':       'musica/pix.mp3',          // Pix
    'm-local':     'musica/local.mp3',        // Local
    'm-jogo':      'musica/jogo.mp3',         // Jogo
    'm-recado':    'musica/recado.mp3',       // Recadinho
    'm-rsvp':      'musica/confirmar.mp3'     // Confirmar presença
  },

  /* RODAPÉ — seu crédito no fim da tela principal */
  dev: {
    nome:     'Armindo Web',          // é o texto que aparece e o botão
    whatsapp: '5521973207665',        // 55 + DDD + número, só dígitos
                                      // (o número não aparece na tela)
    recado:   'Olá, Armindo! Vi o convite da Karoline e gostei muito. Queria um assim.'
  },

  /* Duração da ABERTURA (a introdução com as frases), em milissegundos.
     13000 = 13 segundos. As frases estão no HTML, procure por "class=fala".
     Se mudar bastante esse número, ajuste também os tempos das frases no
     CSS (procure por "#abertura.ativa .f1").                              */
  duracaoAbertura: 13000,

  /* Cole aqui o link do Apps Script (termina em /exec) para as confirmações
     caírem na planilha e aparecerem no painel.html.
     Enquanto estiver vazio, a confirmação segue indo só pelo WhatsApp.
     O passo a passo está no arquivo LEIA-ME-PAINEL.txt              */
  urlPlanilha: 'https://script.google.com/macros/s/AKfycbxlw2-dBz87g4B1A4DBUaWD8_1zWYUHWoebreNBv3mQDzkZZAi9lJeWA3SFVurnKpNQcg/exec'
};

const $ = id => document.getElementById(id);

/* ============================================================
   TOAST
============================================================ */
let toastTimer;
function toast(msg){
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 3200);
}

/* ============================================================
   GLOBOS DE ESPELHO — SVG com facetas reais
   A tira de facetas tem 2x a largura da bola e a 2ª metade é
   idêntica à 1ª: ao deslizar -120 o loop fecha sem "pulo".
============================================================ */
function svgGlobo(id, seed){
  /* menos facetas = menos quadradinhos para o celular redesenhar.
     FW * COLS tem que dar 120, senão o loop da faixa "pula".        */
  const COLS = 6, ROWS = 8, FW = 120 / COLS, FH = 120 / ROWS;
  const paleta = ['#6b18a8','#9327d8','#b93df5','#d77bff','#f0c4ff','#ffffff'];
  let meia = '';
  for (let r = 0; r < ROWS; r++){
    for (let c = 0; c < COLS; c++){
      const n = Math.abs(Math.sin((r * 12.9898 + c * 78.233 + seed) * 437.585)) % 1;
      const cor = paleta[Math.min(5, Math.floor(n * 6))];
      const op  = (0.5 + n * 0.5).toFixed(2);
      /* só 1 ou 2 facetas piscam por globo. Cada faceta que pisca
         obriga o SVG inteiro a ser redesenhado, então poucas e boas. */
      const pisca = n > 0.965
        ? ` class="cintila" style="animation-delay:${(n * 3).toFixed(2)}s"` : '';
      meia += `<rect x="${c*FW}" y="${r*FH}" width="${FW-1.5}" height="${FH-1.5}" rx="1.8" fill="${cor}" opacity="${op}"${pisca}/>`;
    }
  }
  const tira = meia + `<g transform="translate(120,0)">${meia}</g>`;
  return `
<svg viewBox="0 0 120 120" aria-hidden="true">
  <defs>
    <clipPath id="cp${id}"><circle cx="60" cy="60" r="58"/></clipPath>
    <radialGradient id="sh${id}" cx="33%" cy="27%" r="80%">
      <stop offset="0%"   stop-color="#ffffff" stop-opacity=".60"/>
      <stop offset="26%"  stop-color="#ffffff" stop-opacity=".06"/>
      <stop offset="60%"  stop-color="#2a0a4a" stop-opacity=".20"/>
      <stop offset="86%"  stop-color="#12002a" stop-opacity=".52"/>
      <stop offset="100%" stop-color="#05000c" stop-opacity=".92"/>
    </radialGradient>
  </defs>
  <g clip-path="url(#cp${id})">
    <rect width="120" height="120" fill="#4a0d7d"/>
    <g class="faixa" style="animation-delay:-${(seed % 9).toFixed(1)}s">${tira}</g>
    <circle cx="60" cy="60" r="58" fill="url(#sh${id})"/>
    <ellipse cx="44" cy="34" rx="16" ry="11" fill="#ffffff" opacity=".28" transform="rotate(-24 44 34)"/>
  </g>
  <circle cx="60" cy="60" r="58" fill="none" stroke="rgba(238,212,255,.32)" stroke-width="1"/>
</svg>`;
}

function montarGlobos(){
  const alvo = $('globos');
  /* no celular ficam os três de cima (globo de espelho pendura no teto).
     Os dois de baixo só apareciam pela metade e ainda brigavam com o rodapé. */
  const soTopo = window.innerWidth < 720 || POUCO_MOTOR;
  const posicoes = soTopo ? ['ce','cd','tm'] : ['ce','cd','tm','be','bd'];
  alvo.innerHTML = posicoes.map((p, i) =>
    `<div class="globo ${p}"><span class="corda"></span>${svgGlobo(i, i * 7 + 3)}</div>`
  ).join('');
}

/* ============================================================
   ESTRELAS BRILHANTES
============================================================ */
function montarEstrelas(){
  const estrela = t => `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0c.5 6.4 5.1 11 11.5 11.5C17.1 12 12.5 16.6 12 23c-.5-6.4-5.1-11-11.5-11.5C6.9 11 11.5 6.4 12 0z"/></svg>`;

  /* menos estrelas. Cada uma tem um brilho (drop-shadow) que o celular
     precisa refazer a cada quadro, porque ela gira e muda de tamanho.
     De 46 para 24 quase não se nota, e o ganho é grande.            */
  const grandes = [
    [6,9],[9,33],[12,90],[24,4],[27,94],[44,79],
    [57,6],[61,95],[76,71],[90,50]
  ];
  let html = '';
  grandes.forEach(([t, l], i) => {
    const tam = 16 + (i % 4) * 7;
    html += `<div class="estrela g" style="top:${t}%;left:${l}%;animation-delay:${(i*0.31).toFixed(2)}s;animation-duration:${(3.2+(i%5)*0.6).toFixed(1)}s">${estrela(tam)}</div>`;
  });
  const miudas = POUCO_MOTOR ? 9 : 14;
  for (let i = 0; i < miudas; i++){
    const tam = 6 + Math.random() * 8;
    html += `<div class="estrela" style="top:${(Math.random()*100).toFixed(1)}%;left:${(Math.random()*100).toFixed(1)}%;animation-delay:${(Math.random()*4).toFixed(2)}s;animation-duration:${(2.4+Math.random()*3).toFixed(1)}s">${estrela(tam)}</div>`;
  }
  $('ceu').innerHTML = html;
}

/* ============================================================
   GLITTER — canvas leve
============================================================ */
const cv = $('glitter'), cx2d = cv.getContext('2d', { alpha: true });
let poeira = [];

/* aparelho fraquinho? menos enfeite. */
const POUCO_MOTOR = (navigator.hardwareConcurrency || 4) <= 4
                 || (navigator.deviceMemory || 4) <= 4;
const SEM_MOVIMENTO = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const CORES_POEIRA = [[255,255,255],[213,155,255],[181,55,242],[245,220,255]];

/* CARIMBOS: cada bolinha é desenhada UMA vez, num canvas minúsculo.
   Depois é só copiar a figurinha pronta — antes o convite criava um
   degradê novo para cada partícula, 60 vezes por segundo.            */
const carimbos = [];
function criarCarimbos(){
  carimbos.length = 0;
  CORES_POEIRA.forEach(([r,g,b]) => {
    const porCor = [];
    for (let n = 0; n < 4; n++){
      const raio = (0.5 + n * 0.5) * 5;            // 2.5 a 10 px
      const lado = Math.ceil(raio * 2) + 2;
      const c = document.createElement('canvas');
      c.width = c.height = lado;
      const cx = c.getContext('2d');
      const grd = cx.createRadialGradient(lado/2, lado/2, 0, lado/2, lado/2, raio);
      grd.addColorStop(0, `rgba(${r},${g},${b},1)`);
      grd.addColorStop(1, `rgba(${r},${g},${b},0)`);
      cx.fillStyle = grd;
      cx.fillRect(0, 0, lado, lado);
      porCor.push(c);
    }
    carimbos.push(porCor);
  });
}

function medirCanvas(){
  /* 1.5 já fica nítido para bolinhas desfocadas; em 2 o celular
     pinta quase o dobro de pixels sem ninguém perceber a diferença */
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  cv.width  = Math.round(window.innerWidth  * dpr);
  cv.height = Math.round(window.innerHeight * dpr);
  cv.style.width  = window.innerWidth  + 'px';
  cv.style.height = window.innerHeight + 'px';
  cx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function criarPoeira(){
  poeira = [];
  if (SEM_MOVIMENTO) return;
  const teto = POUCO_MOTOR ? 45 : 80;
  const qtde = Math.min(teto, Math.floor(window.innerWidth / 6));
  for (let i = 0; i < qtde; i++){
    const iCor = Math.floor(Math.random() * CORES_POEIRA.length);
    poeira.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      iCor, iTam: Math.floor(Math.random() * 4),
      vy: Math.random() * 0.45 + 0.08,
      vx: (Math.random() - 0.5) * 0.22,
      f: Math.random() * Math.PI * 2,
      vf: Math.random() * 0.035 + 0.008
    });
  }
}

/* o glitter só roda quando está aparecendo de verdade */
let animGlitter = null, ultimoQuadro = 0;
const PASSO = 1000 / 30;          // 30 quadros por segundo já é suave para poeira

function glitterVisivel(){
  return !document.hidden
      && !document.body.classList.contains('modal-aberto')
      && poeira.length > 0;
}

function animarGlitter(agora){
  animGlitter = requestAnimationFrame(animarGlitter);
  if (!glitterVisivel()) return;
  if (agora - ultimoQuadro < PASSO) return;
  ultimoQuadro = agora;

  const W = window.innerWidth, H = window.innerHeight;
  cx2d.clearRect(0, 0, W, H);
  for (const p of poeira){
    p.y += p.vy; p.x += p.vx; p.f += p.vf;
    if (p.y > H + 6){ p.y = -6; p.x = Math.random() * W; }
    if (p.x < -6) p.x = W + 6; else if (p.x > W + 6) p.x = -6;
    cx2d.globalAlpha = 0.22 + (Math.sin(p.f) * 0.5 + 0.5) * 0.78;
    const fig = carimbos[p.iCor][p.iTam];
    cx2d.drawImage(fig, p.x - fig.width/2, p.y - fig.height/2);
  }
  cx2d.globalAlpha = 1;
}

/* quando esconde a tela (modal aberto ou app em segundo plano), limpa o canvas */
function limparGlitter(){ cx2d.clearRect(0, 0, window.innerWidth, window.innerHeight); }
document.addEventListener('visibilitychange', () => { if (document.hidden) limparGlitter(); });

/* ============================================================
   INTRO → PRINCIPAL
============================================================ */
let jaAbriu = false, jaEntrou = false, tAbertura = null;

/* 1º toque: sai a capa, entra a abertura e a música de entrada começa */
function abrirConvite(){
  if (jaAbriu) return;
  jaAbriu = true;
  $('intro').classList.add('saindo');

  /* o toque do convidado é o que libera o som no celular */
  musicaLigada = true;
  tocarTrilha('intro').catch(() => {});

  const dur = Math.max(4000, CFG.duracaoAbertura || 13000);
  setTimeout(() => {
    $('intro').classList.remove('ativa');
    $('abertura').classList.add('ativa');
    /* a barrinha embaixo mostra quanto falta */
    const barra = $('barraAbertura');
    barra.style.transition = `transform ${dur}ms linear`;
    requestAnimationFrame(() => { barra.style.transform = 'scaleX(1)'; });
  }, 620);

  tAbertura = setTimeout(entrarPrincipal, 620 + dur);
}

/* fim da abertura (ou o convidado tocou em "Pular") */
function entrarPrincipal(){
  if (jaEntrou) return;
  jaEntrou = true;
  clearTimeout(tAbertura);

  /* corta a animação da barrinha, senão ela fica rodando escondida
     gastando quadros da tela principal */
  const barra = $('barraAbertura');
  barra.style.transition = 'none';
  barra.style.transform  = 'scaleX(0)';

  $('flash').classList.add('on');
  $('abertura').classList.add('saindo');
  setTimeout(() => {
    $('abertura').classList.remove('ativa');
    $('abertura').classList.add('pronta');
    $('principal').classList.add('ativa');
    $('btnMusica').classList.add('mostrar');
    atualizarTrilha();          // aqui a música de entrada vira a principal
  }, 620);
  setTimeout(() => $('flash').classList.remove('on'), 900);
}

/* ============================================================
   CONTAGEM REGRESSIVA
============================================================ */
function contar(){
  const diff = CFG.data - new Date();
  if (diff <= 0){
    $('contagem').innerHTML =
      '<div style="font-family:\'Great Vibes\',cursive;font-size:38px;color:var(--branco-quente);text-shadow:0 0 14px #fff,0 0 34px rgba(181,55,242,.9)">É hoje!</div>';
    return;
  }
  const d = Math.floor(diff / 86400000);
  const h = Math.floor(diff / 3600000) % 24;
  const m = Math.floor(diff / 60000) % 60;
  const s = Math.floor(diff / 1000) % 60;
  $('dias').textContent  = String(d).padStart(2, '0');
  $('horas').textContent = String(h).padStart(2, '0');
  $('mins').textContent  = String(m).padStart(2, '0');
  $('segs').textContent  = String(s).padStart(2, '0');
}

/* ============================================================
   MODAIS
============================================================ */
function sincronizarModais(){
  const algum = !!document.querySelector('.modal.ativa');
  document.body.classList.toggle('modal-aberto', algum);
  if (algum) limparGlitter();   // ninguém vê o fundo atrás do modal
  atualizarTrilha();            // cada tela chama a sua música
}
function abrir(id){ $(id).classList.add('ativa'); sincronizarModais(); }
function fechar(id){ $(id).classList.remove('ativa'); sincronizarModais(); }

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const aberto = document.querySelector('.modal.ativa');
  if (!aberto) return;
  if (aberto.id === 'galeria') fecharGaleria();
  else if (aberto.id === 'm-jogo') fecharJogo();
  else fechar(aberto.id);
});

/* ============================================================
   JOGO — abre o jogo.html dentro do convite.
   Ao fechar, a janela é esvaziada: o jogo para de rodar e
   não gasta bateria escondido.
============================================================ */
function abrirJogo(){
  $('frameJogo').src = 'jogo.html';
  abrir('m-jogo');
}
function fecharJogo(){
  fechar('m-jogo');
  setTimeout(() => { $('frameJogo').src = 'about:blank'; }, 400);
}

/* ============================================================
   GALERIA — stories + Ken Burns + vídeo final
============================================================ */
let idx = 0, tFoto = null, pausado = false, montada = false;

function montarGaleria(){
  const palco = $('palcoFoto');
  const barras = $('barras');
  let slides = '', bs = '';
  for (let i = 1; i <= CFG.totalFotos; i++){
    const src = `fotos/${String(i).padStart(2,'0')}.jpg`;
    slides += `<div class="slide tr${(i - 1) % 6 + 1}" data-tipo="foto">
        <div class="fundo-desfoque" data-bg="${src}"></div>
        <div class="moldura"><img data-src="${src}" alt="Karoline — momento ${i}" decoding="async"></div>
      </div>`;
  }
  for (let i = 0; i < CFG.totalFotos; i++) bs += '<i><b></b></i>';
  palco.innerHTML = slides;
  barras.innerHTML = bs;
  montada = true;
}

function abrirGaleria(){
  if (!montada) montarGaleria();
  abrir('galeria');
  idx = 0; pausado = false;
  $('btnPausa').textContent = '❚❚';
  mostrar(0);
}

/* carrega a foto só quando ela está perto de aparecer.
   Antes, abrir a galeria baixava as 19 fotos DUAS vezes de uma vez
   (a foto e o fundo desfocado) — uns 4 MB de enxurrada no 4G.      */
function carregarSlide(n){
  const slides = document.querySelectorAll('#palcoFoto .slide');
  const s = slides[n];
  if (!s) return;
  const img = s.querySelector('img[data-src]');
  if (img){ img.src = img.dataset.src; img.removeAttribute('data-src'); }
  const fundo = s.querySelector('.fundo-desfoque[data-bg]');
  if (fundo){
    fundo.style.backgroundImage = `url('${fundo.dataset.bg}')`;
    fundo.removeAttribute('data-bg');
  }
}

function mostrar(i){
  const slides = document.querySelectorAll('#palcoFoto .slide');
  const barras = document.querySelectorAll('#barras i');
  clearTimeout(tFoto);

  carregarSlide(i);                      // a de agora
  carregarSlide((i + 1) % slides.length);// e já adianta a próxima

  slides.forEach(s => s.classList.remove('ativa'));
  barras.forEach((b, n) => {
    b.classList.toggle('feita', n < i);
    const barra = b.querySelector('b');
    barra.style.transition = 'none';
    barra.style.width = n < i ? '100%' : '0%';
  });

  const slide = slides[i];
  slide.classList.add('ativa');
  $('contFoto').textContent = String(i + 1).padStart(2, '0');

  const barraAtual = barras[i].querySelector('b');
  requestAnimationFrame(() => {
    barraAtual.style.transition = `width ${CFG.duracaoFoto}ms linear`;
    barraAtual.style.width = '100%';
  });
  tFoto = setTimeout(() => { if (!pausado) proxima(); }, CFG.duracaoFoto);
}

function proxima(){
  const total = document.querySelectorAll('#palcoFoto .slide').length;
  idx = (idx + 1) % total;
  mostrar(idx);
}
function anterior(){
  const total = document.querySelectorAll('#palcoFoto .slide').length;
  idx = (idx - 1 + total) % total;
  mostrar(idx);
}

function togglePausa(){
  pausado = !pausado;
  $('btnPausa').textContent = pausado ? '▶' : '❚❚';
  const slide = document.querySelector('#palcoFoto .slide.ativa');
  const img = slide && slide.querySelector('img');
  const barra = document.querySelectorAll('#barras i')[idx].querySelector('b');

  if (pausado){
    clearTimeout(tFoto);
    if (img) img.style.animationPlayState = 'paused';
    const largura = barra.getBoundingClientRect().width;
    const total = barra.parentElement.getBoundingClientRect().width;
    barra.style.transition = 'none';
    barra.style.width = (largura / total * 100) + '%';
  } else {
    if (img) img.style.animationPlayState = 'running';
    const feito = parseFloat(barra.style.width) || 0;
    const resta = CFG.duracaoFoto * (1 - feito / 100);
    requestAnimationFrame(() => {
      barra.style.transition = `width ${resta}ms linear`;
      barra.style.width = '100%';
    });
    tFoto = setTimeout(() => { if (!pausado) proxima(); }, resta);
  }
}

function fecharGaleria(){
  clearTimeout(tFoto);
  fechar('galeria');
}

/* swipe na galeria */
let tx0 = 0, ty0 = 0;
$('galeria').addEventListener('touchstart', e => {
  tx0 = e.changedTouches[0].clientX; ty0 = e.changedTouches[0].clientY;
}, { passive: true });
$('galeria').addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - tx0;
  const dy = e.changedTouches[0].clientY - ty0;
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) dx < 0 ? proxima() : anterior();
  else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) fecharGaleria();
}, { passive: true });

/* ============================================================
   AÇÕES
============================================================ */
function copiarPix(){
  const txt = CFG.chavePix;
  const ok = () => toast('Chave Pix copiada 💜');
  if (navigator.clipboard && window.isSecureContext){
    navigator.clipboard.writeText(txt).then(ok).catch(() => fallbackCopiar(txt, ok));
  } else fallbackCopiar(txt, ok);
}
function fallbackCopiar(txt, ok){
  const ta = document.createElement('textarea');
  ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); ok(); }
  catch { prompt('Copie a chave Pix:', txt); }
  document.body.removeChild(ta);
}

function abrirMapa(){
  window.open('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(CFG.endereco), '_blank');
}

function salvarAgenda(){
  const ics = [
    'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Convite Karoline//PT-BR','BEGIN:VEVENT',
    'UID:karoline18anos@convite',
    'DTSTAMP:20260918T000000Z',
    'DTSTART:20261218T210000Z',
    'DTEND:20261219T050000Z',
    'SUMMARY:18 Anos da Karoline',
    'LOCATION:Salão Exclusive Fest - ' + CFG.endereco,
    'DESCRIPTION:Festa de 18 anos da Karoline. Confirme sua presença pelo convite.',
    'END:VEVENT','END:VCALENDAR'
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = '18-anos-karoline.ics';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  toast('Evento salvo na sua agenda 📅');
}

/* Envia para a planilha (se configurada). Fire-and-forget: o convidado
   não espera resposta, e o WhatsApp abre do mesmo jeito.               */
function registrarNaLista(dados){
  if (!CFG.urlPlanilha) return;
  try {
    fetch(CFG.urlPlanilha, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(dados)
    }).catch(() => {});
  } catch (e) {}
}

function jaConfirmei(){
  const nome = (prompt('Que bom! Me diz seu nome pra eu adicionar a lista:') || '').trim();
  if (nome.length < 2) return;
  registrarNaLista({ nome, acompanhante: '', criancas: '', total: 1, tipo: 'ja-confirmou' });
  confete();
  toast('Que alegria! Te esperamos no dia 18 💜');
}

function confirmarRapido(){
  const campo = $('nomeRapido');
  const nome = (campo.value || '').trim();
  if (nome.length < 2){
    campo.focus();
    campo.style.borderColor = '#ff6b9d';
    toast('Escreve seu nome pra Karoline saber quem vem 💜');
    return;
  }
  campo.style.borderColor = '';

  registrarNaLista({ nome, acompanhante: '', criancas: '', total: 1, tipo: 'rapida' });

  const msg = `Olá Karoline! Aqui é ${nome}. Confirmo minha presença na sua festa de 18 anos, dia 18/12/2026. Até lá! 💜`;
  window.open(`https://wa.me/${CFG.telefone}?text=${encodeURIComponent(msg)}`, '_blank');
  confete();
  toast('Presença confirmada! Até dia 18 💜');
}

function compartilhar(){
  const dados = {
    title: '18 Anos da Karoline',
    text: 'Você está convidado para os 18 anos da Karoline — 18/12/2026 💜',
    url: location.href
  };
  if (navigator.share){ navigator.share(dados).catch(()=>{}); return; }
  window.open('https://wa.me/?text=' + encodeURIComponent(dados.text + ' ' + dados.url), '_blank');
}

/* ============================================================
   FORMULÁRIO DE CONFIRMAÇÃO
============================================================ */
function mudarAba(qual){
  ['rapida','familia'].forEach(t => {
    $('tb-' + t).classList.remove('ativa');
    $('ab-' + t).classList.remove('ativa');
  });
  $('tb-' + qual).classList.add('ativa');
  $('ab-' + qual).classList.add('ativa');
}
function alternar(id, valor){
  $(id).classList.toggle('escondido', valor !== 'sim');
}
function alternarFilhos(valor){
  const qtde = $('campo-qtde');
  if (valor === 'sim'){ qtde.classList.remove('escondido'); }
  else {
    qtde.classList.add('escondido');
    $('lista-filhos').innerHTML = '';
    document.querySelector('select[name="qtdeFilhos"]').value = '';
  }
}
function gerarFilhos(qtde){
  const lista = $('lista-filhos');
  lista.innerHTML = '';
  const n = parseInt(qtde, 10);
  if (!n) return;
  let html = '';
  for (let i = 1; i <= n; i++){
    html += `<div class="filho-card">
      <div class="campo"><label>Nome da criança ${i}</label>
        <input type="text" name="filho${i}Nome" placeholder="Nome" required></div>
      <div class="campo"><label>Idade</label>
        <input type="number" name="filho${i}Idade" placeholder="Anos" min="0" max="17" required></div>
    </div>`;
  }
  lista.innerHTML = html;
}

function enviarRsvp(ev){
  ev.preventDefault();
  const d = new FormData(ev.target);
  const nome = d.get('nome');
  const temAcomp = d.get('temAcomp') === 'sim';
  const acomp = (d.get('nomeAcomp') || '').trim();
  const temFilhos = d.get('temFilhos') === 'sim';
  const qtde = parseInt(d.get('qtdeFilhos'), 10) || 0;

  let total = 1;
  let msg = '💜 CONFIRMAÇÃO — 18 ANOS DA KAROLINE 💜\n\n';
  msg += `👤 Nome: ${nome}\n`;
  if (temAcomp && acomp){ msg += `💑 Acompanhante: ${acomp}\n`; total++; }
  const listaCriancas = [];
  if (temFilhos && qtde > 0){
    msg += `\n👶 Crianças (${qtde}):\n`;
    for (let i = 1; i <= qtde; i++){
      const nomeC = d.get('filho'+i+'Nome'), idadeC = d.get('filho'+i+'Idade');
      msg += `  ${i}. ${nomeC} — ${idadeC} anos\n`;
      listaCriancas.push(`${nomeC} (${idadeC})`);
      total++;
    }
  }
  msg += `\n✨ Total de pessoas: ${total}`;
  msg += `\n📅 18/12/2026 às 18h`;
  msg += `\n📍 Salão Exclusive Fest — Duque de Caxias`;

  registrarNaLista({
    nome,
    acompanhante: (temAcomp && acomp) ? acomp : '',
    criancas: listaCriancas.join(' · '),
    total,
    tipo: 'familia'
  });

  window.open(`https://wa.me/${CFG.telefone}?text=${encodeURIComponent(msg)}`, '_blank');
  confete();
  toast('Confirmação enviada! Obrigada 💜');
}

/* ============================================================
   CONFETE
============================================================ */
const cvConf = $('confete'), ctxConf = cvConf.getContext('2d');
let pecas = [], animConf = null;

function confete(){
  cvConf.width = window.innerWidth;
  cvConf.height = window.innerHeight;
  const cores = ['#b537f2','#d59bff','#ffffff','#8b1fd8','#f4dcff'];
  pecas = [];
  for (let i = 0; i < 130; i++){
    pecas.push({
      x: Math.random() * cvConf.width,
      y: -20 - Math.random() * cvConf.height * 0.5,
      w: 5 + Math.random() * 7,
      h: 8 + Math.random() * 10,
      vy: 2.2 + Math.random() * 3.4,
      vx: (Math.random() - 0.5) * 2.4,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.24,
      cor: cores[Math.floor(Math.random() * cores.length)]
    });
  }
  if (animConf) cancelAnimationFrame(animConf);
  rodarConfete();
}

function rodarConfete(){
  ctxConf.clearRect(0, 0, cvConf.width, cvConf.height);
  let vivos = 0;
  for (const p of pecas){
    p.y += p.vy; p.x += p.vx; p.rot += p.vr;
    if (p.y < cvConf.height + 30) vivos++;
    ctxConf.save();
    ctxConf.translate(p.x, p.y);
    ctxConf.rotate(p.rot);
    ctxConf.fillStyle = p.cor;
    ctxConf.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctxConf.restore();
  }
  if (vivos > 0) animConf = requestAnimationFrame(rodarConfete);
  else ctxConf.clearRect(0, 0, cvConf.width, cvConf.height);
}

/* ============================================================
   MÚSICA
============================================================ */
const VOL_TRILHA = 0.45;   // volume das músicas (0 a 1)
const FADE_MS    = 800;    // duração da transição entre uma música e outra

const trilhas   = {};      // guarda o Audio já criado de cada tela
let trilhaAtual = null;    // o Audio que está tocando agora
let chaveAtual  = null;    // de qual tela é esse Audio
let musicaLigada   = false;// o convidado quer som?

/* sobe ou desce o volume aos pouquinhos, em vez de cortar seco */
function fade(a, ate, ms, aoFim){
  if (!a) return;
  clearInterval(a._fade);
  const de = a.volume, passos = 20, dt = Math.max(16, ms / passos);
  let i = 0;
  a._fade = setInterval(() => {
    i++;
    a.volume = Math.min(1, Math.max(0, de + (ate - de) * (i / passos)));
    if (i >= passos){ clearInterval(a._fade); if (aoFim) aoFim(); }
  }, dt);
}

/* cria (uma vez só) o Audio daquela tela */
const trilhasQuebradas = {};   // telas cujo arquivo de música não existe
function pegarTrilha(chave){
  const src = CFG.musicas[chave];
  if (!src || trilhasQuebradas[chave]) return null;
  if (!trilhas[chave]){
    const a = new Audio(src);
    a.loop = true;
    a.preload = 'auto';
    a.volume = 0;
    trilhas[chave] = a;
  }
  return trilhas[chave];
}

/* troca a trilha com transição suave.
   Se o arquivo não existir, a promessa falha e a música anterior continua. */
function tocarTrilha(chave){
  const nova = pegarTrilha(chave);
  if (!nova) return Promise.reject();

  /* já é a música dessa tela e está tocando normal: não faz nada */
  if (nova === trilhaAtual && !nova.paused){
    chaveAtual = chave;
    return Promise.resolve();
  }

  const antiga = (trilhaAtual && trilhaAtual !== nova) ? trilhaAtual : null;
  if (nova.paused) nova.volume = 0;

  return nova.play().then(() => {
    musicaLigada = true;
    trilhaAtual = nova;
    chaveAtual  = chave;
    fade(nova, VOL_TRILHA, FADE_MS);
    if (antiga) fade(antiga, 0, FADE_MS, () => antiga.pause());
    marcarBotao(true);
  }).catch(err => {
    /* arquivo inexistente/estragado: marca a tela e não tenta mais.
       Erro de autoplay (som ainda bloqueado) não marca nada.         */
    if (nova.error || (err && err.name === 'NotSupportedError')){
      trilhasQuebradas[chave] = true;
      delete trilhas[chave];
    }
    try { nova.pause(); } catch(e){}
    throw err;
  });
}

/* descobre em qual tela o convidado está agora */
function telaAtual(){
  const abertos = document.querySelectorAll('.modal.ativa');
  if (abertos.length) return abertos[abertos.length - 1].id;
  if ($('principal').classList.contains('ativa')) return 'principal';
  return 'intro';
}

/* chamado toda vez que abre ou fecha uma tela */
function atualizarTrilha(){
  if (!musicaLigada) return;
  const chave = telaAtual();
  if (chave === chaveAtual && trilhaAtual && !trilhaAtual.paused) return;
  tocarTrilha(chave).catch(() => {});
}

function marcarBotao(tocando){
  $('icMusica').textContent = tocando ? '⏸' : '♪';
  $('btnMusica').classList.toggle('tocando', tocando);
}

function avisarMusica(){
  toast('Coloque os arquivos na pasta "musica/" (entrada.mp3, principal.mp3…) 🎵');
}

/* botão ♪ — liga e desliga o som do convite inteiro */
$('btnMusica').addEventListener('click', () => {
  const tocando = !!(trilhaAtual && !trilhaAtual.paused);

  if (tocando){
    musicaLigada = false;
    const a = trilhaAtual;
    fade(a, 0, 300, () => a.pause());
    marcarBotao(false);
    return;
  }

  musicaLigada = true;
  tocarTrilha(telaAtual()).catch(() => {
    /* sem arquivo para esta tela: tenta voltar a que já existia */
    if (trilhaAtual){
      trilhaAtual.play()
        .then(() => { fade(trilhaAtual, VOL_TRILHA, 400); marcarBotao(true); })
        .catch(() => { musicaLigada = false; marcarBotao(false); avisarMusica(); });
    } else {
      musicaLigada = false;
      marcarBotao(false);
      avisarMusica();
    }
  });
});

/* ============================================================
   RODAPÉ — crédito do desenvolvedor
============================================================ */
function montarCreditos(){
  const d = CFG.dev || {};
  $('devNome').textContent = d.nome || '';
  $('devFone').href = d.whatsapp
    ? `https://wa.me/${d.whatsapp}?text=${encodeURIComponent(d.recado || '')}`
    : '#';
  $('devFone').setAttribute('aria-label', `Falar com ${d.nome} no WhatsApp`);
}

/* ============================================================
   INICIALIZAÇÃO
============================================================ */
let tResize;
window.addEventListener('resize', () => {
  clearTimeout(tResize);
  tResize = setTimeout(() => { medirCanvas(); criarPoeira(); }, 200);
});

window.addEventListener('load', () => {
  medirCanvas();
  montarGlobos();
  montarEstrelas();
  criarCarimbos();
  criarPoeira();
  requestAnimationFrame(animarGlitter);
  contar();
  setInterval(contar, 1000);
  montarCreditos();
  /* tenta já começar a música de entrada; no celular o navegador costuma
     bloquear até o primeiro toque — aí ela começa em "Toque para abrir" */
  tocarTrilha('intro').catch(() => {});
});

document.addEventListener('touchmove', e => {
  if (e.touches.length > 1) e.preventDefault();
}, { passive: false });
