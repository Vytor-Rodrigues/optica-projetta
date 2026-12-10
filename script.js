/* =========================================================
   Óptica Projetta — comportamento da página
   ========================================================= */

/* ---------- DADOS DA LOJA: edite aqui ---------- */
const LOJA = {
  // Número do WhatsApp com DDI + DDD, só dígitos
  whatsapp: '5551992411067',
  // Endereço usado no link "Como chegar" (Google Maps)
  mapa: 'Óptica Projetta, Rua Dona Laura, 129 - Rio Branco, Porto Alegre - RS, 90430-090',
  // Horário por dia da semana (0 = domingo). [abre, fecha] em horas; null = fechado
  horario: [null, [9, 18], [9, 18], [9, 18], [9, 18], [9, 18], [9, 13]],
};

/* ---------- PRODUTOS da coleção ----------
   tipo: 'grau' ou 'sol'. Preços são exemplos: ajuste à vontade. */
const PRODUTOS = [
  { id: 'bento',  nome: 'Bento',  tipo: 'sol',  material: 'Acetato', preco: 389,
    img: 'photo-1587310311582-aa7610e90826', alt: 'Óculos de sol redondo com armação tartaruga' },
  { id: 'ponto',  nome: 'Ponto',  tipo: 'grau', material: 'Metal', preco: 459,
    img: 'photo-1634046873488-4c088fd62ed3', alt: 'Óculos de grau redondo com aro fino de metal' },
  { id: 'lapa',   nome: 'Lapa',   tipo: 'sol',  material: 'Acetato', preco: 329,
    img: 'photo-1659506425360-f04a041e90df', alt: 'Óculos de sol preto de armação quadrada' },
  { id: 'ines',   nome: 'Inês',   tipo: 'grau', material: 'Acetato', preco: 419,
    img: 'photo-1686165862816-ed104011f9a9', alt: 'Óculos de grau redondo preto sobre mesa branca' },
  { id: 'atelie', nome: 'Ateliê', tipo: 'sol',  material: 'Misto', preco: 449,
    img: 'photo-1599838082471-71ca4aa8e0c8', alt: 'Óculos de sol com sobrancelha preta e aro metálico' },
  { id: 'brisa',  nome: 'Brisa',  tipo: 'sol',  material: 'Metal', preco: 359,
    img: 'photo-1747731141445-7656d7467969', alt: 'Óculos de sol aviador com lente rosada' },
];

const fmtPreco = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const linkWhats = (msg) => `https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(msg)}`;
const iconeCoracao = '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9.2-8.6C1.3 8.4 3 5 6.4 5c2 0 3.4 1.1 4.1 2.4h3C14.2 6.1 15.6 5 17.6 5 21 5 22.7 8.4 21.2 11.4 19 15.6 12 20 12 20z"/></svg>';

/* ---------- Favoritos (guardados no navegador) ---------- */
const CHAVE_FAVS = 'projetta-favoritos';
let favoritos = new Set(JSON.parse(localStorage.getItem(CHAVE_FAVS) || '[]'));

function salvarFavoritos() {
  localStorage.setItem(CHAVE_FAVS, JSON.stringify([...favoritos]));
  const n = favoritos.size;
  document.querySelectorAll('[data-favs-count]').forEach((el) => {
    el.textContent = n;
    el.classList.toggle('on', n > 0);
  });
}

function sincronizarCorações() {
  document.querySelectorAll('.card-prod[data-id]').forEach((card) => {
    const btn = card.querySelector('.fav');
    if (btn) btn.setAttribute('aria-pressed', favoritos.has(card.dataset.id));
  });
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('.fav');
  if (!btn) return;
  const id = btn.closest('.card-prod').dataset.id;
  favoritos.has(id) ? favoritos.delete(id) : favoritos.add(id);
  salvarFavoritos();
  sincronizarCorações();
  if (filtroAtual === 'favs') renderGrade();
});

/* ---------- Grade da coleção ---------- */
const grade = document.getElementById('grade');
const vazio = document.getElementById('vazio');
let filtroAtual = 'todos';

function cardHTML(p) {
  const tipo = p.tipo === 'sol' ? 'Solar' : 'Grau';
  return `
    <article class="card-prod" data-id="${p.id}">
      <header>
        <span class="tag">${p.nome}</span>
        <button class="fav" aria-pressed="false" aria-label="Favoritar ${p.nome}">${iconeCoracao}</button>
      </header>
      <img src="https://images.unsplash.com/${p.img}?w=800&q=80&auto=format&fit=crop" alt="${p.alt}" loading="lazy">
      <footer><span class="ref">${tipo} · ${p.material}</span><strong>${fmtPreco(p.preco)}</strong></footer>
      <a class="zap" href="${linkWhats(`Olá! Tenho interesse no modelo ${p.nome} (${tipo}). Ele está disponível na loja?`)}" target="_blank" rel="noopener">
        Perguntar sobre este modelo <span aria-hidden="true">↗</span>
      </a>
    </article>`;
}

function renderGrade() {
  const lista = PRODUTOS.filter((p) =>
    filtroAtual === 'todos' ? true :
    filtroAtual === 'favs' ? favoritos.has(p.id) :
    p.tipo === filtroAtual);
  grade.innerHTML = lista.map(cardHTML).join('');
  vazio.hidden = !(filtroAtual === 'favs' && lista.length === 0);
  sincronizarCorações();
}

function aplicarFiltro(f) {
  filtroAtual = f;
  document.querySelectorAll('[data-filtro]').forEach((b) =>
    b.setAttribute('aria-selected', b.dataset.filtro === f));
  renderGrade();
}

document.querySelectorAll('[data-filtro]').forEach((b) =>
  b.addEventListener('click', () => aplicarFiltro(b.dataset.filtro)));
document.querySelectorAll('[data-filtro-link]').forEach((a) =>
  a.addEventListener('click', () => aplicarFiltro(a.dataset.filtroLink)));
// o contador de favoritos do topo abre a aba de favoritos
document.querySelector('.favs').addEventListener('click', () => { if (favoritos.size) aplicarFiltro('favs'); });

/* ---------- Links de WhatsApp, mapa e Instagram ---------- */
document.querySelectorAll('[data-whats]').forEach((a) => {
  a.href = linkWhats(a.dataset.whats);
  a.target = '_blank';
  a.rel = 'noopener';
});
document.getElementById('como-chegar').href =
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(LOJA.mapa)}`;

/* ---------- Aberto agora? (no horário de Porto Alegre) ---------- */
function statusLoja() {
  const el = document.querySelector('[data-aberto]');
  if (!el) return;
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
  }).formatToParts(new Date());
  const pega = (t) => partes.find((p) => p.type === t).value;
  const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(pega('weekday'));
  const agora = Number(pega('hour')) + Number(pega('minute')) / 60;
  const hoje = LOJA.horario[dia];
  const aberta = hoje && agora >= hoje[0] && agora < hoje[1];
  el.classList.toggle('aberta', !!aberta);
  if (aberta) { el.textContent = `Aberta agora · até as ${hoje[1]}h`; return; }
  // próxima abertura
  for (let i = 0; i < 7; i++) {
    const d = (dia + i) % 7;
    const h = LOJA.horario[d];
    if (!h || (i === 0 && agora >= h[0])) continue;
    const quando = i === 0 ? 'hoje' : i === 1 ? 'amanhã' : ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][d];
    el.textContent = `Fechada · abre ${quando} às ${h[0]}h`;
    return;
  }
}
statusLoja();
setInterval(statusLoja, 60000);

/* ---------- Cabeçalho: fundo ao rolar + item ativo ---------- */
const topo = document.getElementById('topo');
const onScroll = () => topo.classList.toggle('rolado', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const linksMenu = [...document.querySelectorAll('.menu a')];
const secoes = linksMenu.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
const obsMenu = new IntersectionObserver((entradas) => {
  entradas.forEach((en) => {
    if (!en.isIntersecting) return;
    linksMenu.forEach((a) => a.classList.toggle('ativo', a.getAttribute('href') === `#${en.target.id}`));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
secoes.forEach((s) => obsMenu.observe(s));

/* ---------- Menu no celular ---------- */
const toggle = document.querySelector('.menu-toggle');
const menu = document.getElementById('menu');
toggle.addEventListener('click', () => {
  const aberto = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', !aberto);
  toggle.setAttribute('aria-label', aberto ? 'Abrir menu' : 'Fechar menu');
  menu.classList.toggle('aberto', !aberto);
});
menu.addEventListener('click', (e) => {
  if (e.target.matches('a')) {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menu');
    menu.classList.remove('aberto');
  }
});

/* ---------- Parallax leve na foto do topo ---------- */
const fotoHero = document.querySelector('.hero-foto');
const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');
let agendado = false;
function parallax() {
  agendado = false;
  if (semMovimento.matches) return;
  const y = Math.min(window.scrollY, 900);
  fotoHero.style.setProperty('--parallax', `${(y * 0.12).toFixed(1)}px`);
}
window.addEventListener('scroll', () => {
  if (!agendado) { agendado = true; requestAnimationFrame(parallax); }
}, { passive: true });

/* ---------- Revelar ao rolar ---------- */
const obsReveal = new IntersectionObserver((entradas) => {
  entradas.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('visto'); obsReveal.unobserve(en.target); }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => obsReveal.observe(el));

/* ---------- Início ---------- */
document.getElementById('ano').textContent = new Date().getFullYear();
renderGrade();
salvarFavoritos();
