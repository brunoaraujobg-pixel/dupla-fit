/* Dupla Fit — regras puras (sem tela, sem rede). Roda no navegador (window.Engine) e no Node (require). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Engine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------- datas: texto AAAA-MM-DD, semana começa na segunda ---------- */
  const pad = n => String(n).padStart(2, '0');
  const toUTC = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  const fromUTC = t => { const d = new Date(t); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); };
  const addDays = (s, n) => fromUTC(toUTC(s) + n * 864e5);
  const dow = s => new Date(toUTC(s)).getUTCDay(); // 0 = domingo
  const weekStart = s => addDays(s, -((dow(s) + 6) % 7));
  const weekEnd = s => addDays(weekStart(s), 6);
  const diffDays = (a, b) => Math.round((toUTC(b) - toUTC(a)) / 864e5);
  const hojeISO = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };

  /* ---------- catálogo ---------- */
  const GRUPOS = { quad: 'Quadríceps', post: 'Posterior de coxa', glute: 'Glúteos', calf: 'Panturrilha', chest: 'Peito', back: 'Costas', shoulder: 'Ombros', bi: 'Bíceps', tri: 'Tríceps', core: 'Abdômen', cardio: 'Cardio' };
  const OBJETIVOS = { hip: 'Hipertrofia', emag: 'Emagrecer', forca: 'Força', cond: 'Condicionamento' };
  // g = academia completa, h = halteres, c = peso do corpo. t: comp | iso | core | cardio. m: modo de registro.
  const X = (id, n, g, t, eq, p, m) => ({ id, n, g, t, eq, p, m });
  const EX = [
    X('agach', 'Agachamento livre', 'quad', 'comp', ['g'], 1),
    X('legpress', 'Leg press 45°', 'quad', 'comp', ['g'], 2),
    X('goblet', 'Agachamento goblet com halter', 'quad', 'comp', ['h'], 1),
    X('bulgaro', 'Agachamento búlgaro com halteres', 'quad', 'comp', ['g', 'h'], 3),
    X('avanco', 'Avanço com halteres', 'quad', 'comp', ['g', 'h'], 4),
    X('agachc', 'Agachamento com peso do corpo', 'quad', 'comp', ['c'], 1, 'reps'),
    X('avancoc', 'Avanço com peso do corpo', 'quad', 'comp', ['c'], 2, 'reps'),
    X('extensora', 'Cadeira extensora', 'quad', 'iso', ['g'], 5),
    X('parede', 'Agachamento isométrico na parede', 'quad', 'iso', ['c'], 5, 'time'),
    X('stiff', 'Stiff com barra', 'post', 'comp', ['g'], 1),
    X('stiffh', 'Stiff com halteres', 'post', 'comp', ['h', 'g'], 2),
    X('stiffc', 'Stiff unilateral com peso do corpo', 'post', 'comp', ['c'], 1, 'reps'),
    X('flexora', 'Mesa flexora', 'post', 'iso', ['g'], 3),
    X('flextoalha', 'Flexão de joelho deslizando com toalha', 'post', 'iso', ['c'], 2, 'reps'),
    X('hipthrust', 'Elevação pélvica com barra', 'glute', 'comp', ['g'], 1),
    X('hipthrusth', 'Elevação pélvica com halter', 'glute', 'comp', ['h'], 1),
    X('sumo', 'Agachamento sumô com halter', 'glute', 'comp', ['g', 'h'], 2),
    X('ponte', 'Ponte de glúteo no chão', 'glute', 'comp', ['c'], 1, 'reps'),
    X('ponteuni', 'Ponte de glúteo com uma perna', 'glute', 'comp', ['c'], 2, 'reps'),
    X('abdutora', 'Cadeira abdutora', 'glute', 'iso', ['g'], 3),
    X('coice', 'Extensão de quadril em quatro apoios', 'glute', 'iso', ['h', 'c'], 3, 'reps'),
    X('abdlado', 'Abdução de quadril deitada de lado', 'glute', 'iso', ['c', 'h'], 4, 'reps'),
    X('panturrilha', 'Panturrilha em pé', 'calf', 'iso', ['g', 'h', 'c'], 1),
    X('supino', 'Supino reto com barra', 'chest', 'comp', ['g'], 1),
    X('supinoh', 'Supino com halteres', 'chest', 'comp', ['g', 'h'], 2),
    X('supinoinc', 'Supino inclinado com halteres', 'chest', 'comp', ['g', 'h'], 3),
    X('peck', 'Crucifixo na máquina (peck deck)', 'chest', 'iso', ['g'], 4),
    X('crucifixo', 'Crucifixo com halteres', 'chest', 'iso', ['h', 'g'], 5),
    X('flexao', 'Flexão de braço', 'chest', 'comp', ['c'], 1, 'reps'),
    X('flexaoelev', 'Flexão com pés elevados', 'chest', 'comp', ['c'], 2, 'reps'),
    X('flexaoaberta', 'Flexão com mãos afastadas', 'chest', 'iso', ['c'], 3, 'reps'),
    X('puxada', 'Puxada na frente', 'back', 'comp', ['g'], 1),
    X('remadabaixa', 'Remada baixa na polia', 'back', 'comp', ['g'], 2),
    X('serrote', 'Remada unilateral com halter (serrote)', 'back', 'comp', ['g', 'h'], 2),
    X('remadah', 'Remada curvada com halteres', 'back', 'comp', ['h'], 2),
    X('remadacurv', 'Remada curvada com barra', 'back', 'comp', ['g'], 3),
    X('remadainv', 'Remada invertida sob a mesa', 'back', 'comp', ['c'], 1, 'reps'),
    X('remadasup', 'Remada invertida com pegada supinada', 'back', 'comp', ['c'], 2, 'reps'),
    X('pulldown', 'Puxada com braços estendidos na polia', 'back', 'iso', ['g'], 4),
    X('superman', 'Superman no chão', 'back', 'iso', ['c', 'h'], 4, 'reps'),
    X('desenv', 'Desenvolvimento com halteres', 'shoulder', 'comp', ['g', 'h'], 1),
    X('elevlat', 'Elevação lateral', 'shoulder', 'iso', ['g', 'h'], 2),
    X('facepull', 'Face pull na polia', 'shoulder', 'iso', ['g'], 3),
    X('pike', 'Flexão em V (pike)', 'shoulder', 'comp', ['c'], 1, 'reps'),
    X('elevlatc', 'Elevação lateral com garrafas de água', 'shoulder', 'iso', ['c'], 2, 'reps'),
    X('roscad', 'Rosca direta', 'bi', 'iso', ['g', 'h'], 1),
    X('roscam', 'Rosca martelo', 'bi', 'iso', ['g', 'h'], 2),
    X('roscat', 'Rosca com toalha (resistência manual)', 'bi', 'iso', ['c'], 1, 'reps'),
    X('tricorda', 'Tríceps na polia com corda', 'tri', 'iso', ['g'], 1),
    X('tricfranc', 'Tríceps francês com halter', 'tri', 'iso', ['g', 'h'], 2),
    X('mergulho', 'Mergulho no banco', 'tri', 'comp', ['c'], 1, 'reps'),
    X('flexaodiam', 'Flexão com mãos próximas', 'tri', 'comp', ['c'], 2, 'reps'),
    X('prancha', 'Prancha', 'core', 'core', ['g', 'h', 'c'], 1, 'time'),
    X('abdinfra', 'Abdominal infra (elevação de pernas)', 'core', 'core', ['g', 'h', 'c'], 2, 'reps'),
    X('crunch', 'Abdominal crunch', 'core', 'core', ['g', 'h', 'c'], 3, 'reps'),
    X('abdpolia', 'Abdominal na polia', 'core', 'core', ['g'], 4),
    X('esteira', 'Esteira ou bicicleta em ritmo intervalado', 'cardio', 'cardio', ['g'], 1, 'cardio'),
    X('polichinelo', 'Polichinelo e corrida parada, 30 s forte e 30 s leve', 'cardio', 'cardio', ['h', 'c'], 1, 'cardio')
  ];
  const EXMAP = {}; EX.forEach(e => { EXMAP[e.id] = e; });

  /* ---------- perfil ---------- */
  function validarPerfil(p) {
    const erros = [], avisos = [];
    if (!['f', 'm', 'n'].includes(p.sexo)) erros.push('Escolha o sexo.');
    if (!OBJETIVOS[p.objetivo]) erros.push('Escolha o objetivo.');
    if (!['ini', 'int', 'ava'].includes(p.nivel)) erros.push('Escolha o nível.');
    if (!['g', 'h', 'c'].includes(p.equip)) erros.push('Escolha o equipamento.');
    const d = Array.isArray(p.dias_semana) ? [...new Set(p.dias_semana)] : [];
    if (d.some(x => !(x >= 0 && x <= 6))) erros.push('Dia da semana inválido.');
    if (d.length < 2) erros.push('Escolha no mínimo 2 dias de treino por semana.');
    if (d.length === 7) avisos.push('Treinar 7 dias seguidos não deixa tempo de descanso. Considere pelo menos 1 dia livre.');
    if (!p.ack) erros.push('Confirme o aviso de saúde.');
    return { ok: !erros.length, erros, avisos };
  }
  const nDias = p => (p.dias_semana || []).length;
  function resolveFocus(p) {
    if (p.enfase && p.enfase !== 'auto') return p.enfase;
    return { f: 'lower', m: 'upper' }[p.sexo] || 'bal';
  }

  /* ---------- plano ---------- */
  function pick(g, k, n, off, eq, used) {
    let c = EX.filter(e => e.g === g && e.eq.includes(eq) && (k === 'main' ? e.t === 'comp' : e.t !== 'comp'));
    if (!c.length) c = EX.filter(e => e.g === g && e.eq.includes(eq));
    c.sort((a, b) => a.p - b.p);
    const out = [];
    for (let i = 0; i < c.length && out.length < n; i++) {
      const e = c[(off + i) % c.length];
      if (!used.has(e.id)) { out.push(e); used.add(e.id); }
    }
    return out;
  }

  function rxFor(e, p, focus, leve) {
    const aj = p.ajustes || {};
    if (e.m === 'cardio') {
      const extra = 5 * (aj.cardio || 0);
      return { mode: 'cardio', sets: 1, lo: 15 + extra, hi: 20 + extra, rest: 0 };
    }
    if (e.m === 'time') return { mode: 'time', sets: leve ? 2 : 3, lo: 30, hi: 45, rest: 45 };
    const comp = e.t === 'comp', g = p.objetivo, lv = p.nivel;
    const B = {
      hip: comp ? [3, 8, 12, 90] : [3, 10, 15, 60],
      forca: comp ? [4, 3, 6, 150] : [3, 8, 10, 75],
      emag: comp ? [3, 10, 15, 60] : [3, 12, 15, 45],
      cond: comp ? [3, 12, 15, 45] : [3, 15, 20, 30]
    }[g] || [3, 8, 12, 90];
    let s = B[0], lo = B[1], hi = B[2], rest = B[3];
    if (e.t === 'core') { s = 3; lo = 12; hi = 20; rest = 45; }
    let mode = e.m || 'load';
    if (mode === 'load' && p.equip === 'c') mode = 'reps';
    if (lv === 'ini') { s = Math.min(s, 3); if (g === 'forca' && comp) { lo = 5; hi = 8; } }
    if (lv === 'ava' && comp) s = Math.min(s + 1, 5);
    if (lv !== 'ini' && comp && ((focus === 'lower' && (e.g === 'glute' || e.g === 'post')) ||
      (focus === 'upper' && (e.g === 'chest' || e.g === 'back' || e.g === 'shoulder')))) s = Math.min(s + 1, 5);
    if (mode === 'reps' && comp && g === 'forca') { lo = 8; hi = 15; }
    s = Math.max(1, Math.min(s + (aj.sets || 0), 6));
    if (leve && s > 2) s -= 1; // semana leve (descarga): uma série a menos, mínimo de 2
    return { mode, sets: s, lo, hi, rest };
  }

  /* rodízio: a cada 3 semanas (contadas da semana de início) começa um novo bloco, com exercícios e ordem diferentes.
     3 semanas ainda dá tempo de evoluir a carga em cada exercício antes de trocar. Bloco 0 é o plano original. */
  const SEMANAS_BLOCO = 3;
  function blocoDe(p, hoje) {
    if (!p || !p.inicio || !hoje) return 0;
    return Math.max(0, Math.floor(diffDays(weekStart(p.inicio), weekStart(hoje)) / (7 * SEMANAS_BLOCO)));
  }
  /* semana leve (descarga): a cada 4 semanas, a 4ª semana é mais leve; só para quem não é iniciante (iniciante ainda evolui rápido) */
  const SEMANAS_LEVE = 4;
  const semanaLeve = (p, hoje) => !!(p && p.nivel !== 'ini' && p.inicio && hoje && Math.floor(diffDays(weekStart(p.inicio), weekStart(hoje)) / 7) % SEMANAS_LEVE === SEMANAS_LEVE - 1);
  function buildPlan(p, bloco, leve) {
    bloco = bloco > 0 ? Math.floor(bloco) : 0;
    const eq = p.equip, focus = resolveFocus(p), Lw = focus === 'lower', Up = focus === 'upper';
    const sl = (g, k, n) => ({ g, k, n: n || 1 });
    const arm = v => (v % 2 ? sl('tri', 'acc') : sl('bi', 'acc'));
    const lowerSlots = Lw ? [sl('quad', 'main'), sl('glute', 'main', 2), sl('post', 'main'), sl('glute', 'acc'), sl('calf', 'acc'), sl('core', 'acc')]
      : Up ? [sl('quad', 'main'), sl('post', 'main'), sl('glute', 'main'), sl('calf', 'acc'), sl('core', 'acc')]
        : [sl('quad', 'main'), sl('post', 'main'), sl('glute', 'main'), sl('quad', 'acc'), sl('calf', 'acc'), sl('core', 'acc')];
    const T = {
      full: v => ({ name: 'Corpo todo', slots: Lw ? [sl('quad', 'main'), sl('glute', 'main'), sl('post', 'main'), sl('back', 'main'), sl('chest', 'main'), sl('core', 'acc')]
        : Up ? [sl('quad', 'main'), sl('chest', 'main'), sl('back', 'main'), sl('shoulder', 'main'), sl('bi', 'acc'), sl('tri', 'acc'), sl('core', 'acc')]
          : [sl('quad', 'main'), sl('post', 'main'), sl('chest', 'main'), sl('back', 'main'), sl('shoulder', 'main'), arm(v), sl('core', 'acc')] }),
      upper: v => ({ name: 'Superior', slots: Lw ? [sl('chest', 'main'), sl('back', 'main'), sl('shoulder', 'main'), sl('bi', 'acc'), sl('tri', 'acc')]
        : [sl('chest', 'main', Up ? 2 : 1), sl('back', 'main', Up ? 2 : 1), sl('shoulder', 'main'), sl('shoulder', 'acc'), sl('bi', 'acc'), sl('tri', 'acc')] }),
      lower: () => ({ name: 'Inferior', slots: lowerSlots }),
      push: () => ({ name: 'Empurrar', slots: [sl('chest', 'main', Up ? 2 : 1), sl('shoulder', 'main'), sl('chest', 'acc'), sl('shoulder', 'acc'), sl('tri', 'acc')] }),
      pull: () => ({ name: 'Puxar', slots: [sl('back', 'main', 2), sl('back', 'acc'), sl('bi', 'acc', 2), sl('shoulder', 'acc'), sl('core', 'acc')] }),
      legs: () => ({ name: 'Pernas', slots: lowerSlots }),
      glpost: () => ({ name: 'Glúteos e posteriores', slots: [sl('glute', 'main', 2), sl('post', 'main'), sl('post', 'acc'), sl('glute', 'acc'), sl('calf', 'acc')] }),
      armsh: () => ({ name: 'Ombros e braços', slots: [sl('shoulder', 'main'), sl('shoulder', 'acc'), sl('bi', 'acc', 2), sl('tri', 'acc', 2), sl('core', 'acc')] })
    };
    const n = nDias(p);
    const D = {
      2: [T.full(0), T.full(1)],
      3: [T.full(0), T.full(1), T.full(2)],
      4: [T.upper(0), T.lower(), T.upper(1), T.lower()],
      5: [T.push(), T.pull(), T.legs(), T.upper(1), Lw ? T.glpost() : Up ? T.armsh() : T.lower()],
      6: [T.push(), T.pull(), T.legs(), T.push(), T.pull(), T.legs()],
      7: [T.push(), T.pull(), T.legs(), T.upper(1), T.lower(), T.armsh(), T.full(0)]
    }[n] || [];
    const cardio = EX.find(e => e.g === 'cardio' && e.eq.includes(eq));
    const L = 'ABCDEFG';
    return D.map((d, idx) => {
      const used = new Set(), items = [];
      // bloco > 0: outro exercício de cada grupo e outra ordem (principais giram entre si, depois os acessórios giram entre si)
      const giro = (a, b) => (a.length ? a.slice(b % a.length).concat(a.slice(0, b % a.length)) : a);
      const slots = bloco ? giro(d.slots.filter(s => s.k === 'main'), bloco).concat(giro(d.slots.filter(s => s.k !== 'main'), bloco)) : d.slots;
      slots.forEach(s => pick(s.g, s.k, s.n, idx + bloco, eq, used).forEach(ex => items.push({ ex, rx: rxFor(ex, p, focus, leve) })));
      if ((p.objetivo === 'emag' || p.objetivo === 'cond') && cardio) items.push({ ex: cardio, rx: rxFor(cardio, p, focus) });
      return { name: d.name, letter: L[idx], items };
    });
  }

  /* grupos que o plano trabalha em cada dia do plano (para o boneco "planejado") */
  function gruposPlanejados(plan, diaPlanoList) {
    const set = new Set();
    (diaPlanoList || plan.map((_, i) => i)).forEach(i => {
      if (plan[i]) plan[i].items.forEach(it => { if (it.ex.g !== 'cardio') set.add(it.ex.g); });
    });
    return [...set];
  }

  /* ---------- agenda ---------- */
  function genAgenda(p, from, weeks) {
    const dias = [...new Set(p.dias_semana)].sort((a, b) => a - b);
    const total = (weeks || 4) * 7, out = [];
    let k = 0;
    for (let i = 0; i < total; i++) {
      const d = addDays(from, i);
      if (dias.includes(dow(d))) {
        out.push({ data: d, dia_plano: k % dias.length, status: 'planejado', reposicao: false, origem: null, extra: false, nota: null });
        k++;
      }
    }
    return out;
  }

  /* Reconciliação: dia que passou sem treino vira "faltou"; remarca na mesma semana se couber. Pura (não altera a entrada). */
  function reconcile(agenda, sessoes, hoje, opts) {
    const auto = !opts || opts.autoRemarcar !== false;
    const ag = agenda.map(a => Object.assign({}, a)), avisos = [];
    const treinouEm = new Set(soForca(sessoes).map(s => s.data));
    const novas = [];
    ag.forEach(a => {
      if (a.status === 'planejado' && a.data < hoje && !treinouEm.has(a.data)) a.status = 'faltou';
    });
    if (!auto) return { agenda: ag, avisos };
    const semHoje = weekStart(hoje), fimSem = weekEnd(hoje);
    const ocupado = d => ag.concat(novas).some(a => a.data === d && (a.status === 'planejado' || a.status === 'feito')) || treinouEm.has(d);
    ag.filter(a => a.status === 'faltou' && !a.reposicao && weekStart(a.data) === semHoje).forEach(f => {
      if (ag.concat(novas).some(a => a.reposicao && a.origem === f.data)) return; // já remarcada
      let livre = null;
      for (let d = hoje; d <= fimSem; d = addDays(d, 1)) { if (!ocupado(d)) { livre = d; break; } }
      if (livre) {
        novas.push({ data: livre, dia_plano: f.dia_plano, status: 'planejado', reposicao: true, origem: f.data, extra: false, nota: null });
        avisos.push({ tipo: 'remarcado', de: f.data, para: livre });
      } else {
        avisos.push({ tipo: 'sem_vaga', de: f.data });
      }
    });
    const res = ag.concat(novas).sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0));
    return { agenda: res, avisos };
  }

  /* Treino feito: marca o item do mesmo dia; senão o próximo planejado do mesmo treino; senão registra como extra. */
  function settle(agenda, sessao) {
    const ag = agenda.map(a => Object.assign({}, a));
    let alvo = ag.find(a => a.data === sessao.data && a.status === 'planejado');
    if (!alvo) {
      alvo = ag.filter(a => a.status === 'planejado' && a.dia_plano === sessao.dia_plano && a.data > sessao.data)
        .sort((a, b) => (a.data < b.data ? -1 : 1))[0];
      if (alvo) alvo.nota = 'adiantado de ' + alvo.data;
    }
    if (alvo) { alvo.status = 'feito'; return { agenda: ag, tipo: alvo.data === sessao.data ? 'no_dia' : 'adiantado' }; }
    ag.push({ data: sessao.data, dia_plano: sessao.dia_plano, status: 'feito', reposicao: false, origem: null, extra: true, nota: null });
    ag.sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0));
    return { agenda: ag, tipo: 'extra' };
  }

  /* treino extra: a pessoa foi num dia que não estava marcado. Entra como feito (extra) e os próximos dias marcados seguem a sequência
     a partir do treino seguinte ao que ela fez, mantendo as datas que ela já vai. Se o dia já tinha treino marcado, usa o fluxo normal. */
  function registrarExtra(agenda, sessao, p) {
    if (agenda.some(a => a.data === sessao.data && (a.status === 'planejado' || a.status === 'feito'))) return settle(agenda, sessao);
    const n = new Set(p.dias_semana).size || 1;
    const ag = agenda.map(a => Object.assign({}, a));
    ag.push({ data: sessao.data, dia_plano: sessao.dia_plano, status: 'feito', reposicao: false, origem: null, extra: true, nota: null });
    ag.sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0));
    return { agenda: recomecarPor(ag, p, sessao.data, (sessao.dia_plano + 1) % n), tipo: 'extra' };
  }

  function mover(agenda, data, novaData) {
    const ag = agenda.map(a => Object.assign({}, a));
    const item = ag.find(a => a.data === data && a.status === 'planejado');
    if (!item) return { agenda: ag, ok: false, motivo: 'Treino não encontrado.' };
    if (ag.some(a => a.data === novaData && (a.status === 'planejado' || a.status === 'feito'))) return { agenda: ag, ok: false, motivo: 'Esse dia já tem treino.' };
    item.data = novaData;
    ag.sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0));
    return { agenda: ag, ok: true };
  }

  /* Mudou os dias: refaz só de hoje em diante; o passado (feito/faltou) fica. */
  function refazAgendaFutura(agenda, p, hoje) {
    const passado = agenda.filter(a => a.data < hoje || a.status === 'feito');
    const futuro = genAgenda(p, hoje, 4).filter(a => !passado.some(x => x.data === a.data));
    return passado.concat(futuro).sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0));
  }

  /* a pessoa escolhe por qual treino do plano começar: da data de hoje em diante a sequência é refeita a partir dele.
     Não mexe no que já passou, no que foi feito, nem em reposições e treinos extras. Se hoje já foi feito, vale do próximo dia. */
  function recomecarPor(agenda, p, hoje, dia) {
    const n = new Set(p.dias_semana).size; if (!(n > 0)) return agenda;
    const d0 = Math.max(0, Math.min(n - 1, Math.floor(dia) || 0));
    const feitoHoje = agenda.some(a => a.data === hoje && a.status === 'feito');
    const desde = feitoHoje ? addDays(hoje, 1) : hoje;
    const alvos = agenda.filter(a => a.data >= desde && a.status === 'planejado' && !a.reposicao && !a.extra).map(a => a.data).sort();
    const pos = {}; alvos.forEach((d, i) => { pos[d] = (d0 + i) % n; });
    return agenda.map(a => (a.data in pos && a.data >= desde && a.status === 'planejado' && !a.reposicao && !a.extra ? Object.assign({}, a, { dia_plano: pos[a.data] }) : a));
  }

  /* ---------- carga inicial sugerida (1ª vez num exercício) ----------
     ESTIMATIVA do app, não norma: parte de padrões de força por peso corporal (carga máxima de 1 repetição / peso do corpo, homem intermediário,
     valores aproximados de tabelas de força populares), usa 60% disso (peso de trabalho de 8 a 12 repetições, de propósito conservador) e ajusta
     por nível (iniciante 0,7 / intermediário 1,0 / avançado 1,3) e sexo (feminino 0,6 / sem preferência 0,8). Em halteres o valor é POR MÃO.
     tipo: barra (passo 2,5 kg, mín. 10), maq = máquina/polia (passo 2,5, mín. 5), hal = halter (passo 1, mín. 2). */
  const CARGA_REF = {
    agach: ['barra', 1.5], legpress: ['maq', 3.0], goblet: ['hal', 0.35], bulgaro: ['hal', 0.3], avanco: ['hal', 0.3], extensora: ['maq', 0.7],
    stiff: ['barra', 1.4], stiffh: ['hal', 0.35], flexora: ['maq', 0.55], hipthrust: ['barra', 1.7], hipthrusth: ['hal', 0.5], sumo: ['hal', 0.4], abdutora: ['maq', 0.8],
    panturrilha: ['maq', 1.2], supino: ['barra', 1.0], supinoh: ['hal', 0.4], supinoinc: ['hal', 0.33], peck: ['maq', 0.6], crucifixo: ['hal', 0.15],
    puxada: ['maq', 0.9], remadabaixa: ['maq', 0.85], serrote: ['hal', 0.4], remadah: ['hal', 0.35], remadacurv: ['barra', 0.9], pulldown: ['maq', 0.4],
    desenv: ['hal', 0.3], elevlat: ['hal', 0.09], facepull: ['maq', 0.35], roscad: ['hal', 0.22], roscam: ['hal', 0.22], tricorda: ['maq', 0.55], tricfranc: ['hal', 0.3], abdpolia: ['maq', 0.6]
  };
  function cargaInicial(exId, pesoKg, sexo, nivel) {
    const ref = CARGA_REF[exId]; if (!ref || !(pesoKg >= 20 && pesoKg <= 400)) return null;
    const niv = { ini: 0.7, int: 1.0, ava: 1.3 }[nivel] || 1.0, sx = { f: 0.6, n: 0.8, m: 1.0 }[sexo] || 0.8;
    const bruto = pesoKg * ref[1] * 0.6 * niv * sx, t = ref[0];
    const passo = t === 'hal' ? 1 : 2.5, minimo = t === 'barra' ? 10 : t === 'maq' ? 5 : 2;
    return Math.max(minimo, Math.round(bruto / passo) * passo);
  }

  /* ---------- progressão: carga, frequência e nível ---------- */
  // Aumento de carga: 2% a 10% quando a pessoa completa todas as repetições (ACSM, Progression Models in Resistance Training, 2009).
  // Os percentuais por nível são escolha do app dentro dessa faixa: quanto mais avançado, menor o salto.
  const PCT_CARGA = { ini: 0.05, int: 0.035, ava: 0.025 };
  function passoCarga(topKg, nivel, ex) {
    const baixo = ex && ['quad', 'post', 'glute'].includes(ex.g) && ex.t === 'comp';
    const bruto = topKg * (PCT_CARGA[nivel] || PCT_CARGA.int) * (baixo ? 1.5 : 1);
    return Math.max(1, Math.round(bruto * 2) / 2); // múltiplo de 0,5 kg, no mínimo 1 kg
  }
  /* frequência real: treinos feitos / (feitos + faltas) nos últimos N dias (extra não conta). null se houver menos de 3 registros. */
  function aderencia(agenda, hoje, dias) {
    const de = addDays(hoje, -((dias || 28) - 1)); let f = 0, x = 0;
    (agenda || []).forEach(a => { if (a.extra || a.data < de || a.data > hoje) return; if (a.status === 'feito') f++; else if (a.status === 'faltou') x++; });
    return f + x >= 3 ? f / (f + x) : null;
  }
  const NIVEL_NOME = { ini: 'Iniciante', int: 'Intermediário', ava: 'Avançado' };
  const PROX_NIVEL = { ini: 'int', int: 'ava' };
  const SEMANAS_NIVEL = { ini: 12, int: 26 }; // tempo mínimo no nível antes de sugerir subir (escolha do app)
  function sugestaoNivel(p, agenda, hoje) {
    if (!p || !PROX_NIVEL[p.nivel]) return null;
    const desde = (p.ajustes && p.ajustes.nivel_desde) || p.inicio; if (!desde) return null;
    const semanas = Math.floor(diffDays(desde, hoje) / 7), ad = aderencia(agenda, hoje, 56);
    if (semanas < SEMANAS_NIVEL[p.nivel] || ad === null || ad < 0.7) return null;
    return { de: p.nivel, para: PROX_NIVEL[p.nivel], semanas, aderencia: Math.round(ad * 100), deNome: NIVEL_NOME[p.nivel], paraNome: NIVEL_NOME[PROX_NIVEL[p.nivel]] };
  }

  /* ---------- calorias (ESTIMATIVA) ---------- */
  // MET = gasto relativo ao repouso. Conferido em 20/10/2026 na tabela do Compêndio de Atividades Físicas 2024 (pacompendium.com, coluna 2024):
  //   02054 = 3,5 (musculação, vários exercícios, 8-15 repetições)   02052 = 5,0 (agachamento/terra)   02050 = 6,0 (musculação vigorosa)
  //   01228 = 8,0 (bicicleta ergométrica 126-150 W)   02040 = 7,5 (calistenia/circuito vigoroso)   02214 = 11,0 (HIIT vigoroso)
  // Usamos 5,0 para a musculação (valor do meio entre 3,5 e 6,0) e 8,0 para o cardio final. São escolhas do app dentro da faixa oficial,
  // por isso o gasto em calorias é sempre mostrado como estimativa, com variação.
  const MET = { musc: 5.0, cardio: 8.0, fonte: 'Compêndio de Atividades Físicas 2024 (códigos 02052 e 01228)' };
  const VARIACAO = 0.25; // estimativa varia de 20 a 30%; usamos ±25% como faixa
  function calcKcal(met, pesoKg, minutos) {
    if (!(pesoKg > 0)) return { kcal: null, precisaPeso: true };
    const k = met * pesoKg * (Math.max(0, minutos) / 60);
    return { kcal: Math.round(k), min: Math.round(k * (1 - VARIACAO)), max: Math.round(k * (1 + VARIACAO)) };
  }
  function sessionStats(itens, duracaoMin) {
    let volume = 0, series = 0, minCardio = 0;
    itens.forEach(it => {
      it.sets.forEach(s => {
        series++;
        if (it.mode === 'load') volume += (+s.kg || 0) * (+s.reps || 0);
        if (it.mode === 'cardio') minCardio += +s.reps || 0;
      });
    });
    return { volume: Math.round(volume), series, minCardio, duracaoMin: Math.round(duracaoMin || 0) };
  }
  function sessionKcal(itens, duracaoMin, pesoKg) {
    const st = sessionStats(itens, duracaoMin);
    const minMusc = Math.max(0, st.duracaoMin - st.minCardio);
    if (!(pesoKg > 0)) return { kcal: null, precisaPeso: true };
    const a = calcKcal(MET.musc, pesoKg, minMusc), b = calcKcal(MET.cardio, pesoKg, st.minCardio);
    return { kcal: a.kcal + b.kcal, min: a.min + b.min, max: a.max + b.max, met: { musc: MET.musc, cardio: MET.cardio }, estimativa: true };
  }

  function recordesDaSessao(itens, anteriores) {
    const best = {};
    (anteriores || []).forEach(s => s.itens.forEach(it => {
      if (it.mode !== 'load') return;
      it.sets.forEach(st => { if (!(best[it.id] >= st.kg)) best[it.id] = st.kg; });
    }));
    const rec = [];
    itens.forEach(it => {
      if (it.mode !== 'load') return;
      const top = Math.max.apply(null, it.sets.map(s => +s.kg || 0));
      if (top > 0 && best[it.id] !== undefined && top > best[it.id]) rec.push({ id: it.id, n: it.n, kg: top, anterior: best[it.id] });
    });
    return rec;
  }

  /* ---------- peso ---------- */
  function pesoEm(pesos, data) {
    let r = null;
    pesos.forEach(p => { if (p.data <= data && (!r || p.data > r.data)) r = p; });
    return r ? r.peso_kg : null;
  }
  /* IMC = kg / m². Faixas: OMS para adultos (18 a 59 anos); idosos (60+) usam 22 e 27, como no padrão de Lipschitz adotado em triagem
     nutricional; menores de 18 usam curvas por idade e sexo, então NÃO são classificados aqui. IMC não mede gordura: pode enganar em quem tem muita massa muscular. */
  function imc(pesoKg, alturaCm) {
    if (!(pesoKg >= 20 && pesoKg <= 400) || !(alturaCm >= 100 && alturaCm <= 230)) return null;
    const m = alturaCm / 100; return Math.round(pesoKg / (m * m) * 10) / 10;
  }
  function idadeAprox(nascAno, hoje) { return nascAno ? (+String(hoje).slice(0, 4)) - nascAno : null; } // aproximada (só o ano é guardado)
  function faixaImc(valor, idade) {
    if (valor == null) return null;
    if (idade != null && idade < 18) return { faixa: 'menor', texto: 'Para menores de 18 anos o IMC é avaliado por curvas de idade e sexo; fale com o pediatra ou médico.' };
    const idoso = idade != null && idade >= 60, baixo = idoso ? 22 : 18.5, alto = idoso ? 27 : 25;
    if (valor < baixo) return { faixa: 'baixo', texto: 'Seu IMC está um pouco abaixo da faixa de referência. Vale conversar com um profissional de saúde.' };
    if (valor < alto) return { faixa: 'normal', texto: 'Seu IMC está na faixa de referência. Continue no seu ritmo.' };
    if (!idoso && valor >= 30) return { faixa: 'alto', texto: 'Seu IMC está acima da faixa de referência. Um profissional de saúde pode ajudar a entender o que isso significa para você.' };
    return { faixa: 'acima', texto: 'Seu IMC está um pouco acima da faixa de referência. Treinar com constância já ajuda.' };
  }

  const pesoDesatualizado = (pesos, hoje) => {
    if (!pesos.length) return true;
    const ult = pesos.reduce((m, p) => (p.data > m ? p.data : m), '0000-00-00');
    return diffDays(ult, hoje) >= 14;
  };

  /* ---------- séries por grupo / boneco ---------- */
  function setsPorGrupo(sessoes, de, ate) {
    const out = {};
    sessoes.filter(s => s.data >= de && s.data <= ate).forEach(s => (s.itens || []).forEach(it => {
      const e = EXMAP[it.id]; if (!e || e.g === 'cardio') return;
      out[e.g] = (out[e.g] || 0) + it.sets.length;
    }));
    return out;
  }
  // 0 = não treinado, 1 = pouco, 2 = médio, 3 = muito. O mês usa limites maiores.
  function nivelGrupo(series, periodo) {
    const lim = periodo === 'mes' ? [1, 8, 16] : [1, 4, 8];
    if (!series || series < lim[0]) return 0;
    return series >= lim[2] ? 3 : series >= lim[1] ? 2 : 1;
  }

  const resumoAerobicoPeriodo = l => { const a = soAerobico(l); return { atividades: a.length, min: a.reduce((x, y) => x + aeroDados(y).min, 0), km: Math.round(a.reduce((x, y) => x + aeroDados(y).km, 0) * 100) / 100 }; };
  /* ---------- resumo mensal e sugestão ---------- */
  function resumoMes(mes, dados, hoje) {
    const y = +mes.slice(0, 4), m = +mes.slice(5);
    const de = mes + '-01';
    const proximo = m === 12 ? (y + 1) + '-01-01' : y + '-' + pad(m + 1) + '-01';
    const fim = addDays(proximo, -1);
    const ag = dados.agenda.filter(a => a.data >= de && a.data <= fim && !a.extra);
    const limite = hoje && hoje < fim ? hoje : fim;
    const passados = ag.filter(a => a.data <= limite);
    const todas = dados.sessoes.filter(s => s.data >= de && s.data <= fim), feitos = soForca(todas);
    const planejados = passados.filter(a => a.status === 'feito' || a.status === 'faltou' || (a.status === 'planejado' && a.data < (hoje || fim))).length;
    const doPlano = passados.filter(a => a.status === 'feito').length;
    const faltas = passados.filter(a => a.status === 'faltou').length;
    const kcal = todas.reduce((s, x) => s + (x.kcal || 0), 0);
    const pesosMes = dados.pesos.filter(p => p.data >= de && p.data <= fim).sort((a, b) => (a.data < b.data ? -1 : 1));
    const pIni = pesosMes.length ? pesosMes[0].peso_kg : null, pFim = pesosMes.length ? pesosMes[pesosMes.length - 1].peso_kg : null;
    return {
      mes, feitos: feitos.length, planejados, doPlano, faltas,
      adesao: planejados ? Math.round(100 * doPlano / planejados) : null,
      kcal, volume: feitos.reduce((s, x) => s + (x.volume_kg || 0), 0), minutos: todas.reduce((s, x) => s + (x.duracao_min || 0), 0), aero: resumoAerobicoPeriodo(todas),
      pesoIni: pIni, pesoFim: pFim, variacao: pIni !== null && pesosMes.length > 1 ? Math.round((pFim - pIni) * 10) / 10 : null,
      grupos: setsPorGrupo(dados.sessoes, de, fim)
    };
  }

  /* Regras simples e explicáveis. Limiares são regras do app (não vêm de norma): mudam só séries, cardio e dias. Nunca dieta. */
  function sugestao(r, p) {
    if (r.feitos + r.faltas < 4) return { tipo: 'dados', texto: 'Ainda há poucos treinos neste mês para ajustar o plano. Continue registrando.', ajuste: null };
    if (r.variacao !== null && r.variacao <= -4) {
      return { tipo: 'alerta_peso', texto: 'Você perdeu ' + Math.abs(r.variacao).toLocaleString('pt-BR') + ' kg no mês, o que é rápido. Procure um médico ou nutricionista antes de mudar o treino.', ajuste: null };
    }
    const n = nDias(p);
    if (r.adesao !== null && r.adesao < 60) {
      if (n > 2) return { tipo: 'reduzir_dias', texto: 'Você cumpriu ' + r.adesao + '% dos treinos. Um plano com ' + (n - 1) + ' dias por semana é mais fácil de manter.', ajuste: { dias_menos: 1 } };
      return { tipo: 'manter', texto: 'Você cumpriu ' + r.adesao + '% dos treinos e já está no mínimo de 2 dias. Tente manter a regularidade.', ajuste: null };
    }
    const comPeso = r.pesoIni !== null && r.variacao !== null;
    if (p.objetivo === 'emag' && comPeso && r.variacao >= -0.5 && r.adesao >= 80) {
      return { tipo: 'mais_cardio', texto: 'Boa regularidade, mas o peso não caiu. Sugerimos mais 5 minutos de cardio no fim do treino. Para dieta, procure um nutricionista.', ajuste: { cardio: 1 } };
    }
    if (p.objetivo === 'hip' && comPeso && r.variacao <= 0.3 && r.adesao >= 80) {
      return { tipo: 'mais_volume', texto: 'Boa regularidade, mas o peso não subiu. Sugerimos 1 série a mais por exercício.', ajuste: { sets: 1 } };
    }
    return { tipo: 'manter', texto: 'Tudo certo. Mantenha o plano.', ajuste: null };
  }

  /* ---------- lembrete de volta ao app: 3, 5 e 10 dias sem abrir ---------- */
  // Regra (decidida pelo Bruno): o app anota o dia em que a pessoa abriu da última vez. Ao abrir de novo, se passaram 3 dias ou mais,
  // mostra uma mensagem; o texto muda nas faixas de 3 a 4, de 5 a 9 e de 10 dias ou mais. O registro do último acesso é feito pelo app.js.
  const MSG_ACESSO = {
    3: [d => 'Faz ' + d + ' dias que você não aparece por aqui. Vamos voltar a malhar? Hoje é um bom dia para recomeçar.',
      () => 'Sentimos a sua falta! Que tal retomar com o treino de hoje e manter o foco?'],
    5: [d => 'Já se passaram ' + d + ' dias sem você por aqui. Bora retomar? Até um treino mais curto já conta.',
      () => 'Vamos manter o foco? Faz alguns dias que você não aparece, e um treino hoje já ajuda a voltar ao ritmo.'],
    10: [d => 'Faz ' + d + ' dias que a gente não se vê! Sem pressão: que tal recomeçar hoje com um treino leve?',
      () => 'Tudo bem ter feito uma pausa longa. Bora recomeçar hoje, com calma, e manter o foco?']
  };
  function lembreteAcesso(dias, seed) {
    if (!(dias >= 3)) return null;
    const nivel = dias >= 10 ? 10 : dias >= 5 ? 5 : 3, lista = MSG_ACESSO[nivel];
    return { dias, nivel, texto: lista[semente(seed == null ? dias : seed) % lista.length](dias) };
  }

  /* ---------- comparação com comida (só informativa: não é dieta, não é meta, não é "perda de gordura") ---------- */
  // kcal100 = calorias por 100 g. fonte 'taco' = Tabela Brasileira de Composição de Alimentos, 4ª ed., NEPA/Unicamp
  // (conferido em 20/10/2026: 9 linhas direto no PDF oficial; as 16 pela conta de energia 4P+9L+4C). As PORÇÕES (g) são medidas
  // caseiras aproximadas do Carga. fonte 'aprox' = alimento que NÃO consta na TACO: valor aproximado de tabelas comerciais
  // (usamos o valor mais alto da faixa observada, para o app não exagerar a quantidade).
  // modo 'un': conta em unidades (cont = "fatia", de = " de bolo de chocolate"); modo 'g': mostra em gramas (nome = "bacon").
  const un = (id, g, cont, contPl, de, kcal100, porcaoG, fonte) => ({ id, modo: 'un', g, cont, contPl, de, kcal100, porcaoG, fonte, kcalPorcao: Math.round(kcal100 * porcaoG / 100) });
  const gr = (id, nome, kcal100, fonte) => ({ id, modo: 'g', nome, kcal100, fonte });
  const ALIMENTOS = [
    un('banana', 'f', 'banana', 'bananas', '', 98, 70, 'taco'),                                   // banana prata crua
    un('maca', 'f', 'maçã', 'maçãs', '', 56, 130, 'taco'),                                        // maçã Fuji com casca
    un('bolo', 'f', 'fatia', 'fatias', ' de bolo de chocolate', 410, 60, 'taco'),                 // bolo pronto de chocolate
    un('coxinha', 'f', 'coxinha', 'coxinhas', '', 283, 80, 'taco'),                               // coxinha de frango frita
    un('refri', 'f', 'lata', 'latas', ' de refrigerante de cola', 34, 350, 'taco'),               // lata de 350 ml
    un('pastel', 'm', 'pastel', 'pastéis', ' de queijo', 422, 80, 'taco'),                        // pastel de queijo frito
    un('ovo', 'm', 'ovo cozido', 'ovos cozidos', '', 146, 50, 'taco'),
    un('empada', 'f', 'empada', 'empadas', ' de frango', 358, 60, 'taco'),
    un('tapioca', 'f', 'tapioca', 'tapiocas', ' com manteiga', 348, 60, 'taco'),
    un('biscoito', 'm', 'biscoito recheado', 'biscoitos recheados', '', 472, 12, 'taco'),
    un('acai', 'm', 'copo', 'copos', ' de açaí com xarope', 110, 200, 'taco'),                    // copo de 200 g
    un('pacoca', 'f', 'paçoca', 'paçocas', '', 487, 20, 'taco'),
    un('paofrances', 'm', 'pão francês', 'pães franceses', '', 300, 50, 'taco'),                    // pão, trigo, francês
    un('paoqueijo', 'm', 'pão de queijo', 'pães de queijo', '', 363, 20, 'taco'),                   // pão de queijo assado
    un('doceleite', 'f', 'colher de sopa', 'colheres de sopa', ' de doce de leite', 306, 20, 'taco'), // doce de leite cremoso
    un('leitecond', 'f', 'colher de sopa', 'colheres de sopa', ' de leite condensado', 313, 20, 'taco'),
    un('hamb', 'm', 'hambúrguer de carne', 'hambúrgueres de carne', ' (só a carne)', 210, 90, 'taco'), // hambúrguer bovino grelhado
    un('quibe', 'm', 'quibe frito', 'quibes fritos', '', 254, 60, 'taco'),
    un('wafer', 'm', 'pacotinho de wafer', 'pacotinhos de wafer', ' de chocolate', 502, 30, 'taco'),  // wafer recheado de chocolate
    un('pamonha', 'f', 'pamonha', 'pamonhas', '', 171, 150, 'taco'),                                  // barra pré-cozida
    gr('mandioca', 'mandioca frita', 300, 'taco'),
    gr('amendoim', 'amendoim torrado e salgado', 606, 'taco'),
    gr('caju', 'castanha-de-caju torrada e salgada', 570, 'taco'),
    gr('chocolate', 'chocolate ao leite', 540, 'taco'),
    gr('batata', 'batata frita', 267, 'taco'),
    gr('pipoca', 'pipoca', 448, 'taco'),
    gr('cuscuz', 'cuscuz de milho', 113, 'taco')
  ];
  /* texto em português com concordância: meia fatia de…, uma fatia de…, uma fatia e meia de…, duas fatias de…, 3 fatias de… */
  function qtdTexto(n, a) {
    const fem = a.g === 'f', um = fem ? 'uma' : 'um', dois = fem ? 'duas' : 'dois', meia = fem ? 'meia' : 'meio';
    if (n === 0.5) return meia + ' ' + a.cont + a.de;
    if (n === 1) return um + ' ' + a.cont + a.de;
    if (n === 1.5) return um + ' ' + a.cont + ' e ' + meia + a.de;
    if (n === 2) return dois + ' ' + a.contPl + a.de;
    return n + ' ' + a.contPl + a.de;
  }
  const semente = s => { let h = 7; String(s == null ? '' : s).split('').forEach(c => { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return h; };
  /* kcal = estimativa; kcalMin = limite mínimo da faixa (usamos o MÍNIMO para não exagerar). Devolve null se for pouco para comparar.
     "seed" escolhe o alimento de forma estável (o mesmo treino mostra sempre o mesmo alimento). */
  function equivalenciaComida(kcal, kcalMin, seed) {
    const base = kcalMin > 0 ? kcalMin : Math.round((kcal || 0) * (1 - VARIACAO));
    if (!(base >= 50)) return null;
    const cands = [];
    ALIMENTOS.forEach(a => {
      if (a.modo === 'g') {
        const g = Math.floor(base / a.kcal100 * 100 / 10) * 10;
        if (g >= 30 && g <= 500) cands.push({ a, texto: 'cerca de ' + g + ' g de ' + a.nome, n: g });
      } else {
        const bruto = base / a.kcalPorcao;
        if (bruto < 0.5 || bruto > 20) return;
        const n = bruto < 1 ? 0.5 : bruto < 2 ? (bruto >= 1.5 ? 1.5 : 1) : Math.floor(bruto);
        cands.push({ a, texto: 'cerca de ' + qtdTexto(n, a), n });
      }
    });
    if (!cands.length) return null;
    const c = cands[semente(seed) % cands.length];
    return { texto: c.texto, alimento: c.a.id, fonte: c.a.fonte, n: c.n, seed: String(seed) };
  }

  /* frases de fim de treino: primeiro uma brincadeira com a comida ("tanto esforço, só queimou X"), depois uma frase de motivação.
     Humor sobre a comida, nunca sobre o corpo da pessoa. */
  const BRINCADEIRAS = [
    "Nossa, tanto esforço, hein? Queimou só {x}. 😅",
    "Suou a camisa toda para gastar apenas {x}. A comida ganhou essa. 😂",
    "Esse treino todo e o resultado foi {x}. 🤭",
    "Parabéns! Você acaba de queimar {x}. Quase um lanche, mas só quase. 😄",
    "Trabalho de campeão: {x} a menos. A sobremesa nem sentiu. 🍰",
    "Placar do dia: treino 1, {x} 1. Empate técnico! ⚽",
    "Sabe todo aquele suor? Valeu {x}. 💦",
    "Parecia uma maratona e rendeu {x}. A geladeira está rindo. 😆",
    "Calculadora da academia: {x}. A matemática é cruel, mas justa. 🧮",
    "Foi um treino de respeito, que rendeu {x}. 🏅",
    "Lançamento contábil: débito de {x}, crédito de orgulho. 📒",
    "Balanço do treino: baixa de {x} no estoque. O contador aprova. 🧾",
    "Boleto do dia quitado: {x}. Sem juros e sem multa. 💸",
    "Conta fechada: você pagou {x} em suor. Aceita o troco em alongamento? 🤝",
    "O garçom da vida trouxe a conta: {x}. Você pagou à vista, com carga e repetição. 🍽️",
    "Se treino fosse cardápio, esse seria {x}. Uma entradinha. 😋",
    "Gastou {x}. Em compensação, o ego subiu uns bons pontos. 📈",
    "Seu esforço de hoje: {x}. O prêmio de consolação é a sensação de dever cumprido. 🏆",
    "Uau! {x} a menos. Se continuar assim, em um mês já vira uma refeição inteira. 📅",
    "Hoje valeu {x}. Pouco? Pergunta pro sofá se ele aguentaria. 🛋️",
    "O medidor do app piscou: {x}. Ele também está impressionado. 🚨",
    "Treino concluído, {x} para o saldo. O gerente do banco de energia agradece. 🏦",
    "Gastou {x} e ainda sobrou ânimo para reclamar do último exercício. 😂",
    "Diz a lenda que quem conta {x} depois do treino fica mais forte pelo menos de humor. 😄",
    "{x} foi o que rendeu hoje. Parece pouco, mas ninguém queima nada sentado. 🔥",
    "Hoje o treino rendeu {x}. Amanhã tem mais, e a comida que se prepare. 😈",
    "Missão cumprida: você derrotou {x}. Falta só o resto do cardápio. ⚔️",
    "Seu treino foi tão bom que quase compensou {x}. Quase! 😅",
    "Você queimou {x}. A pergunta que não quer calar: valeu a pena o último agachamento? Valeu! 🍑",
    "Quem diria: uma hora de treino e o prêmio é {x}. O universo tem senso de humor. 🌌",
    "Chegou o resultado da perícia: {x}. Laudo assinado pelo seu suor. 📋",
    "Pesquisa de satisfação do treino: nota 10, e {x} a menos. ⭐",
    "Por esse esforço, a equipe esperava um banquete, mas deu {x}. 😂",
    "Saldo do dia: você queimou {x} e uns músculos reclamaram. Tudo dentro do esperado. 🙃",
    "Seu treino virou {x}. Já a vontade de ir embora virou maratona. 🏃",
    "Tanta máquina, tanta carga, e saiu {x}. A física é teimosa. ⚙️",
    "O personagem principal hoje foi você, e o coadjuvante foi {x}. 🎬",
    "O resultado está aí: {x}. Pode chorar de emoção ou de dor, vale os dois. 😭",
    "Você queimou {x} e o ar-condicionado da academia nem notou. ❄️",
    "Parabéns, atleta! Pelas contas do app, deu {x} a menos. Contas de padaria, mas com carinho. 🥖",
    "Um treino, uma conquista, e {x} de saldo. Pode botar na moldura. 🖼️",
    "Se esforço rendesse juros, hoje seria muito mais que {x}. 💰",
    "Resultado oficial: {x}. Sem recurso, sem apelação e sem choro. ⚖️",
    "O app fez a conta duas vezes e deu {x} nas duas. Não adianta pedir revisão. 🔍",
    "Terminou o treino e a conta bateu em {x}. O resto do cansaço é de brinde. 🎁",
    "Treinou, suou e queimou {x}. Hora de decidir: água ou mais água? 🚰",
    "O treino terminou e você deixou {x} para trás, mas as dores musculares chegam amanhã. 😬",
    "Deu {x}. E o melhor: sem cobrança de taxa de serviço. 🛎️",
    "Você acaba de gastar {x}. Pode contar para os amigos e arredondar para cima. 🤥",
    "Esforço do dia convertido em {x}. Câmbio justo, sem spread. 💱",
    "{x}: é o que o seu treino valeu hoje. Ninguém pode tirar isso de você. 🙌",
    "Teve gente que ficou na cama e você gastou {x}. Já ganhou o dia. 🛏️",
    "O app calculou: {x}. Qualquer semelhança com sorvete derretendo é coincidência. 🍦",
    "Seu treino rendeu {x} e uma história para contar no happy hour. 🍻",
    "Se o suor fosse moeda, hoje você ganhou {x}. 🪙",
    "{x}. Uma conta pequena para uma disposição enorme. 🌟",
    "Nota fiscal do treino: {x}. Dá para deduzir no imposto de renda? Infelizmente não. 🧾",
    "Seu corpo é uma máquina, e hoje ela consumiu {x} de combustível. ⛽",
    "Gráfico do dia: uma subidinha de {x}. Já é tendência de alta. 📊",
    "Você treinou e deu {x}. A balança de pesar ego agradece. 😎",
    "Seus músculos entregaram {x}. Mande um agradecimento por escrito para eles. 💌",
    "Orçamento aprovado: você gastou {x} com muita disposição. 🖋️",
    "Fechou o treino com {x} no caixa. Pode comemorar com um copo de água. 🥤",
    "O ranking do dia: 1º lugar, você. 2º lugar, {x}. 🥇",
    "Teve treino, teve suor, teve {x}. Só faltou a medalha. 🥈",
    "Se o treino fosse uma série, o episódio de hoje se chamaria {x}. 📺",
    "Você não gastou pouco: gastou {x}. Tudo na vida é questão de perspectiva. 🔭",
    "Chegou ao fim: você queimou {x}. Sinal de que o plano está funcionando. 📈",
    "A foto do pódio está pronta: você, o halter e {x} para trás. 📸",
    "Treino finalizado. Resultado da prova: {x}, com louvor. 🎓",
    "{x} a menos, e o dia ainda nem acabou. Que moral! 💪",
    "Surpresa! O treino rendeu {x}. Pode deixar que a surpresa boa é o hábito. 🎉"
  ];
  const BRINCADEIRAS_COMIDA = {
    leitecond: ["Você acaba de queimar {x}. Sim, é aquele ingrediente do brigadeiro! 🍫", "Hoje o treino rendeu {x}. Tradução: dá para fazer uns brigadeiros e ainda sobra panela para lamber. 😋", "Foi um treino de {x}. A panela de brigadeiro pergunta se você aceita a troca. 🥄", "{x}: o suficiente para o brigadeiro de festa de aniversário sentir um frio na barriga. 🎂"],
    coxinha: ["Seu treino rendeu {x}. Sim, é isso mesmo, a coxinha passou a respeitar você. 🐔", "Hoje você gastou {x}. A coxinha da padaria já está até mais humilde. 🥟", "{x}: o treino inteiro valeu um salgadinho de festa. Mas que salgadinho respeitado! 🎈"],
    pastel: ["Treino feito, {x} para o saldo. A feira já está até com saudade de você. 🥟", "Você queimou {x}. O caldo de cana ao lado do pastel fica na torcida. 🌿", "{x}: foi o que o treino rendeu hoje, e olhe lá. Mas é pastel de feira, hein! 🎪"],
    bolo: ["Parabéns! Hoje você queimou {x}. Pode cantar parabéns para você mesmo. 🎂", "O treino rendeu {x}, que é mais ou menos o tamanho da fatia de bolo que a vovó ofereceria. 👵", "{x}: o bolo de aniversário finge que não liga, mas reconhece o esforço. 🍰"],
    chocolate: ["O treino de hoje rendeu {x}. O chocolate ao leite está tremendo na prateleira. 🍫", "Você acaba de queimar {x}. Pode dividir com um quadradinho, ninguém vai saber. 🤫", "Parabéns: {x}. Equivale ao tempo que o chocolate leva para derreter na bolsa. 👜"],
    refri: ["Hoje você queimou {x}. A bolhinha do refrigerante ainda tenta entender como. 🥤", "{x}: o refri que você tomaria de uma vez e o treino que levou uma hora. Justo? 😅"],
    paoqueijo: ["O treino rendeu {x}. Pão de queijo quentinho não perdoa, mas hoje você ganhou de lavada. 🧀", "Gastou {x}. Aquele pão de queijo da lanchonete vai ficar até sem graça. 🥐", "{x}: o café da tarde de hoje ficou um pouquinho mais leve. ☕"],
    paofrances: ["Você queimou {x}. O pãozinho com manteiga da padaria ficou até com ciúme. 🥖", "Hoje o treino valeu {x}. Pão na chapa é bom, mas suor também rende. 🍞"],
    pacoca: ["O treino rendeu {x}. Paçoca é pequena, mas respeita quem treina. 🥜", "{x}: a paçoca nunca mais vai olhar para você do mesmo jeito. 🍬"],
    pipoca: ["Seu treino valeu {x}. É a pipoca do cinema que não vai ter coragem de te encarar. 🍿", "Hoje você gastou {x}. Dá para ver um filme inteiro sem fazer conta. 🎬"],
    acai: ["Hoje o treino rendeu {x}. Açaí com xarope é bom, mas o seu esforço também. 🍇", "Você queimou {x}. O copo de açaí que não leva granola olha para você com respeito. 🥣"],
    banana: ["Hoje você queimou {x}. Ao menos uma banana ainda é bem mais fácil de conseguir que esse treino. 🍌", "O treino rendeu {x}. Macaco que se prepare, a competição ficou acirrada. 🐒"],
    ovo: ["O treino rendeu {x}. Ovo cozido é o café da manhã de quem vai direto para a academia. 🥚", "Você queimou {x}. Já deu para fazer uma omelete de comemoração. 🍳"],
    hamb: ["Parabéns! O treino rendeu {x}, sem a batata e sem o milk-shake. 🍔", "Você queimou {x}. O hambúrguer da esquina nem sabe o que o espera. 🏁"],
    quibe: ["Hoje você gastou {x}. Quibe frito de festa que se cuide. 🧆", "{x}: a festa da família tem um convidado a menos, o quibe frito. 🎉"],
    wafer: ["O treino rendeu {x}. Aquele pacotinho de wafer não sobrevive em cima da mesa. 🍫", "Você gastou {x}. Dá para equilibrar com um pacotinho de wafer? Só o equivalente, não o pacote. 😅"],
    pamonha: ["Seu treino valeu {x}. É São João fora de época, só que em forma de esforço. 🌽", "Você queimou {x}. A pamonha da festa junina mandou lembranças. 🎶"],
    mandioca: ["Você queimou {x}. Mandioca frita na beira da estrada rende uma boa conversa, mas o seu treino rendeu mais. 🛣️"],
    amendoim: ["O treino rendeu {x}. Amendoim torrado é pequeno, mas ninguém come um só. 🥜", "Hoje você queimou {x}. É aquele punhado que some do pacote sem ninguém ver. 🕵️"],
    caju: ["Você gastou {x}. Castanha-de-caju é cara e boa, e o seu treino também. 🌰"],
    doceleite: ["O treino rendeu {x}. Doce de leite na colher é o tipo de coisa que não se conta, mas o app conta. 🥄", "Hoje você queimou {x}. A colher de doce de leite agradece a oportunidade de mais um dia. 😋"],
    cuscuz: ["Hoje você queimou {x}. O cuscuz do café da manhã nordestino está de olho. 🌽"],
    batata: ["Você gastou {x}. A porção de batata frita da mesa do bar não aguenta esse ritmo. 🍟"],
    tapioca: ["O treino rendeu {x}. Tapioca com manteiga de feira, só que agora com esforço de academia. 🥞"],
    empada: ["Hoje você queimou {x}. A empada de frango não esperava tanta disposição. 🥧"],
    biscoito: ["Seu treino rendeu {x}. Biscoito recheado costuma sumir do pacote em três mordidas, e o seu esforço demorou uma hora. 🍪"],
    maca: ["Você queimou {x}. Uma maçã por dia afasta o médico, e esse treino afasta o sofá. 🍎"]
  };
  const preenche = (t, x) => { const s = t.replace('{x}', x); return s.charAt(0).toUpperCase() + s.slice(1); };
  function frasesTreino(eq, seed) {
    if (!eq) return null;
    const x = eq.texto.replace(/^cerca de /, ''), esp = BRINCADEIRAS_COMIDA[eq.alimento] || [];
    const h = semente(String(seed) + 'b'); // metade das vezes, a frase é da comida sorteada (quando existe); senão, uma geral
    const t = esp.length && h % 2 === 0 ? esp[Math.floor(h / 2) % esp.length] : BRINCADEIRAS[h % BRINCADEIRAS.length];
    return { brincadeira: preenche(t, x) };
  }

  /* Referências GERAIS de alimentação para quem treina (educativo, não é plano alimentar nem prescrição).
     Proteína: 1,2 a 2,0 g/kg/dia (ACSM, Academy of Nutrition and Dietetics e Dietitians of Canada, 2016; ISSN, 2017: 1,4 a 2,0).
     Sono: adultos devem dormir 7 horas ou mais (AASM e Sleep Research Society, 2015). */
  function referenciasAlimentacao(p, pesoKg) {
    const obj = { hip: 'Para ganhar massa muscular: um leve excesso de calorias e proteína bem distribuída ao longo do dia ajudam; o treino com carga progressiva é o principal estímulo.',
      emag: 'Para emagrecer: um déficit de calorias moderado, sem dietas extremas, e proteína suficiente ajudam a preservar o músculo. Uma referência comum de ritmo é perder cerca de 0,5% a 1% do peso por semana.',
      forca: 'Para ganhar força: coma o suficiente para sustentar os treinos pesados e não pule refeições antes de treinar.',
      cond: 'Para condicionamento: carboidratos em quantidade suficiente dão energia para treinar, e a água ao longo do dia faz diferença no rendimento.' }[p && p.objetivo] || '';
    const prot = pesoKg >= 20 ? { min: Math.round(pesoKg * 1.2), max: Math.round(pesoKg * 2.0) } : null;
    return { objetivo: obj, proteina: prot,
      itens: ['Proteína em todas as refeições principais (ovos, carnes, peixe, leite e derivados, feijão com arroz, soja).',
        'Beba água ao longo do dia. Urina clara é um bom sinal.',
        'Antes de treinar: uma refeição com carboidrato e proteína 2 a 3 horas antes, ou um lanche leve 30 a 60 minutos antes.',
        'Depois de treinar: uma refeição com proteína e carboidrato nas próximas horas.',
        'Durma 7 horas ou mais por noite: é quando o corpo se recupera do treino.'],
      aviso: 'São referências gerais, não um plano alimentar. Para uma dieta feita para você, procure um nutricionista. Quem tem doença nos rins, diabetes, está grávida ou tem outra condição de saúde deve falar com um profissional antes de mudar a alimentação.' };
  }

  /* ---------- progresso da semana (anel da tela Hoje): dias treinados na semana (seg-dom) / dias que o plano pede ---------- */
  function progressoSemana(sessoes, hoje, p) {
    const ini = weekStart(hoje), fim = weekEnd(hoje);
    const feitos = new Set(soForca(sessoes).filter(s => s.data >= ini && s.data <= fim).map(s => s.data)).size;
    const alvo = p && p.dias_semana ? new Set(p.dias_semana).size : 0;
    return { feitos, alvo, pct: alvo ? Math.min(100, Math.round(100 * feitos / alvo)) : 0 };
  }


  /* ---------- aeróbico: corrida, caminhada, bicicleta (registro avulso, a qualquer momento) ---------- */
  // MET conferidos em 02/12/2026 nas páginas de caminhada, corrida e bicicleta do Compêndio de Atividades Físicas 2024 (pacompendium.com, coluna 2024).
  // Velocidades: mph do Compêndio convertidas para km/h (1 mph = 1,609 km/h). Mesma lógica do restante do app: é ESTIMATIVA (MET × peso × tempo), com faixa de erro.
  const AEROBICOS = [
    { id: 'aer_cam_leve', tipo: 'Caminhada', n: 'Caminhada leve (cerca de 3 a 4 km/h)', met: 2.8, cod: '17152' },
    { id: 'aer_cam_mod', tipo: 'Caminhada', n: 'Caminhada moderada (cerca de 4,5 a 5,5 km/h)', met: 3.8, cod: '17190' },
    { id: 'aer_cam_rap', tipo: 'Caminhada', n: 'Caminhada rápida (cerca de 5,6 a 6,3 km/h)', met: 4.8, cod: '17200' },
    { id: 'aer_cor_leve', tipo: 'Corrida', n: 'Corrida leve (cerca de 8 km/h)', met: 8.5, cod: '12030' },
    { id: 'aer_cor_mod', tipo: 'Corrida', n: 'Corrida moderada (cerca de 10 km/h)', met: 9.3, cod: '12050' },
    { id: 'aer_cor_forte', tipo: 'Corrida', n: 'Corrida forte (cerca de 11 km/h)', met: 11.0, cod: '12070' },
    { id: 'aer_bic_leve', tipo: 'Bicicleta', n: 'Bicicleta ergométrica leve', met: 5.0, cod: '01216' },
    { id: 'aer_bic_mod', tipo: 'Bicicleta', n: 'Bicicleta em ritmo moderado', met: 7.0, cod: '01016' }
  ];
  const AERMAP = {}; AEROBICOS.forEach(a => { AERMAP[a.id] = a; });
  const AEROBICO_FONTE = 'Compêndio de Atividades Físicas 2024 (pacompendium.com), códigos ' + AEROBICOS.map(a => a.cod).join(', ');
  const AERO_JANELA_DIAS = 14;   // dá para registrar/corrigir atividade dos últimos 14 dias (não no futuro)
  /* o aeróbico é guardado como uma sessão comum (mesma tabela da nuvem, sem mudar o schema): 1 item com id "aer_…", mode "cardio",
     e uma série {kg: distância em km (0 = não informada), reps: minutos}. Ele NÃO conta como treino de musculação (agenda, sequência, conquistas, anel). */
  const ehAerobico = s => !!(s && Array.isArray(s.itens) && s.itens.length === 1 && /^aer_/.test(String(s.itens[0].id)));
  const soForca = l => (l || []).filter(s => !ehAerobico(s));
  const soAerobico = l => (l || []).filter(ehAerobico);
  const aeroDados = s => { const it = s.itens[0], st = (it.sets && it.sets[0]) || {}; return { op: AERMAP[it.id] || null, min: +st.reps || 0, km: +st.kg || 0 }; };
  function aerobicoSessao(o, hoje, pesoKg) {
    const op = AERMAP[o && o.opId];
    if (!op) return { erro: 'Escolha a atividade.' };
    const min = typeof o.minutos === 'number' ? o.minutos : parseFloat(String(o.minutos).replace(',', '.'));
    if (!(min >= 1 && min <= 600) || Math.floor(min) !== min) return { erro: 'Digite a duração em minutos inteiros, de 1 a 600.' };
    const kmTxt = o.km == null || o.km === '' ? 0 : (typeof o.km === 'number' ? o.km : parseFloat(String(o.km).replace(',', '.')));
    if (!(kmTxt >= 0 && kmTxt <= 300)) return { erro: 'A distância deve ficar entre 0 e 300 km (ou deixe em branco).' };
    const km = Math.round(kmTxt * 100) / 100;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(o.data)) || o.data > hoje || o.data < addDays(hoje, -AERO_JANELA_DIAS)) return { erro: 'A data precisa ser de hoje ou dos últimos ' + AERO_JANELA_DIAS + ' dias.' };
    const k = calcKcal(op.met, pesoKg, min), tem = k.kcal != null;
    return { sessao: { id: o.id || 'a' + Date.now(), data: o.data, dia_plano: 0, nome: op.n.split(' (')[0], inicio_em: null, fim_em: null, duracao_min: min, volume_kg: 0, series: 1,
      kcal: tem ? k.kcal : null, kcal_min: tem ? k.min : null, kcal_max: tem ? k.max : null, peso_kg: tem ? pesoKg : null, met: { musc: 0, cardio: op.met },
      itens: [{ id: op.id, n: op.n, mode: 'cardio', sets: [{ kg: km, reps: min }] }] } };
  }
  /* resumo do aeróbico: semana (seg-dom), mês e total. Soma só o que tem os dados; calorias só das atividades com peso informado. */
  function resumoAerobico(sessoes, hoje) {
    const ini = weekStart(hoje), fim = weekEnd(hoje), mes = hoje.slice(0, 7), lista = soAerobico(sessoes);
    const soma = l => { const r = { atividades: l.length, min: 0, km: 0, kcal: 0, kcalMin: 0, kcalMax: 0 };
      l.forEach(s => { const d = aeroDados(s); r.min += d.min; r.km += d.km; if (s.kcal > 0) { r.kcal += s.kcal; r.kcalMin += s.kcal_min > 0 ? s.kcal_min : Math.round(s.kcal * (1 - VARIACAO)); r.kcalMax += s.kcal_max > 0 ? s.kcal_max : Math.round(s.kcal * (1 + VARIACAO)); } });
      r.km = Math.round(r.km * 100) / 100; return r; };
    return { semana: soma(lista.filter(s => s.data >= ini && s.data <= fim)), mes: soma(lista.filter(s => s.data.slice(0, 7) === mes)), total: soma(lista) };
  }

  /* ---------- resumo de calorias gastas (ESTIMATIVA) ---------- */
  // Soma só os treinos que têm calorias (precisam do peso informado). Sem faixa guardada, usa a variação padrão.
  function resumoCalorias(sessoes, hoje) {
    const ini = weekStart(hoje), fim = weekEnd(hoje), mes = hoje.slice(0, 7), lista = sessoes || [];
    const soma = l => {
      let kcal = 0, min = 0, max = 0, treinos = 0;
      l.forEach(s => {
        if (!(s.kcal > 0)) return;
        kcal += s.kcal; treinos++;
        min += s.kcal_min > 0 ? s.kcal_min : Math.round(s.kcal * (1 - VARIACAO));
        max += s.kcal_max > 0 ? s.kcal_max : Math.round(s.kcal * (1 + VARIACAO));
      });
      return { kcal, min, max, treinos };
    };
    const semanas = [];
    for (let i = 5; i >= 0; i--) { const w = addDays(ini, -7 * i), r = soma(lista.filter(s => weekStart(s.data) === w)); semanas.push({ semana: w, kcal: r.kcal, treinos: r.treinos }); }
    const total = soma(lista);
    return {
      semana: soma(lista.filter(s => s.data >= ini && s.data <= fim)),
      mes: soma(lista.filter(s => s.data.slice(0, 7) === mes)),
      total, semanas,
      mediaPorTreino: total.treinos ? Math.round(total.kcal / total.treinos) : 0,
      semPeso: lista.filter(s => !(s.kcal > 0)).length
    };
  }

  /* ---------- conquistas (calculadas dos treinos registrados; nada é guardado à parte) ---------- */
  // Marcos escolhidos pelo app (podem ser ajustados aqui). "Dia treinado" = dia com pelo menos um treino finalizado.
  const MARCOS = { seq: [5, 10, 20, 30, 50, 100], mes: [10, 15, 20, 25], aniv: [[3, '3 meses'], [6, '6 meses'], [12, '1 ano'], [24, '2 anos']] };
  const NOMES_MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  function addMonths(iso, n) {
    const y = +iso.slice(0, 4), m = +iso.slice(5, 7) - 1 + n, d = +iso.slice(8, 10);
    const ny = y + Math.floor(m / 12), nm = ((m % 12) + 12) % 12, dim = new Date(Date.UTC(ny, nm + 1, 0)).getUTCDate();
    return ny + '-' + pad(nm + 1) + '-' + pad(Math.min(d, dim));
  }
  function textoConquista(c) {
    if (c.tipo === 'seq') return 'Parabéns! ' + c.n + ' dias de treino seguidos, sem faltar. Que sequência!';
    if (c.tipo === 'mes') return 'Parabéns! Você já treinou ' + c.n + ' dias em ' + NOMES_MES[+c.mes.slice(5) - 1] + '.';
    if (c.tipo === 'aniv') return 'Parabéns! Você está há ' + c.rotulo + ' treinando. Que constância!';
    return 'Parabéns! Você fechou a semana: todos os treinos planejados foram feitos.';
  }
  /* Lista de tudo que foi conquistado até agora, em ordem de data. Cada item tem um id estável (não repete). */
  function conquistas(sessoes, agenda, p) {
    const dias = [...new Set(soForca(sessoes).map(s => s.data))].sort(), out = [];
    if (!dias.length) return out;
    const add = c => { c.texto = textoConquista(c); out.push(c); };
    const setDias = new Set(dias), faltou = new Set((agenda || []).filter(a => a.status === 'faltou').map(a => a.data));
    // dias seguidos: dia de descanso do plano não quebra; falta quebra
    let run = 0;
    for (let d = dias[0]; d <= dias[dias.length - 1]; d = addDays(d, 1)) {
      if (setDias.has(d)) { run++; MARCOS.seq.forEach(n => { if (run === n) add({ id: 'seq:' + n + ':' + d, tipo: 'seq', n, data: d }); }); }
      else if (faltou.has(d)) run = 0;
    }
    // dias treinados no mês
    const porMes = {};
    dias.forEach(d => { const m = d.slice(0, 7); porMes[m] = (porMes[m] || 0) + 1; MARCOS.mes.forEach(n => { if (porMes[m] === n) add({ id: 'mes:' + n + ':' + m, tipo: 'mes', n, mes: m, data: d }); }); });
    // tempo de treino, contado do primeiro treino; vale no primeiro treino em ou depois da data
    MARCOS.aniv.forEach(([meses, rotulo]) => {
      const alvo = addMonths(dias[0], meses), quando = dias.find(d => d >= alvo);
      if (quando) add({ id: 'aniv:' + meses, tipo: 'aniv', meses, rotulo, data: quando });
    });
    // semana fechada: treinou tantos dias na semana (segunda a domingo) quantos o plano pede
    const alvoSem = p && p.dias_semana ? new Set(p.dias_semana).size : 0;
    if (alvoSem >= 2) {
      const porSem = {};
      dias.forEach(d => { const w = weekStart(d); (porSem[w] = porSem[w] || []).push(d); });
      Object.keys(porSem).forEach(w => { if (porSem[w].length >= alvoSem) add({ id: 'sem:' + w, tipo: 'sem', semana: w, data: porSem[w][alvoSem - 1] }); });
    }
    return out.sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : a.id < b.id ? -1 : 1));
  }
  const novasConquistas = (antes, depois) => depois.filter(c => !antes.some(x => x.id === c.id));
  /* sequência atual: dias treinados seguidos, sem falta, até o último treino */
  function sequenciaAtual(sessoes, agenda) {
    const dias = [...new Set(soForca(sessoes).map(s => s.data))].sort(); if (!dias.length) return 0;
    const setDias = new Set(dias), faltou = new Set((agenda || []).filter(a => a.status === 'faltou').map(a => a.data)), ultimo = dias[dias.length - 1];
    let run = 0;
    for (let d = dias[0]; d <= ultimo; d = addDays(d, 1)) { if (setDias.has(d)) run++; else if (faltou.has(d)) run = 0; }
    for (const f of faltou) if (f > ultimo) return 0; // faltou depois do último treino: a sequência acabou
    return run;
  }

  /* ---------- anilhas ---------- */
  const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];
  function platesFor(total, bar) {
    const side0 = (total - bar) / 2;
    if (!(total > 0) || side0 < 0) return { err: 'A carga total precisa ser maior que o peso da barra (' + bar + ' kg).' };
    let side = side0; const out = [];
    for (const p of PLATES) { while (side + 1e-9 >= p) { out.push(p); side -= p; } }
    return { out, rest: Math.round(side * 2 * 100) / 100 };
  }

  return {
    EX, EXMAP, GRUPOS, OBJETIVOS, MET, VARIACAO, AEROBICOS, AERMAP, AEROBICO_FONTE, AERO_JANELA_DIAS, ehAerobico, soForca, soAerobico, aeroDados, aerobicoSessao, resumoAerobico,
    addDays, dow, weekStart, weekEnd, diffDays, hojeISO,
    validarPerfil, resolveFocus, buildPlan, cargaInicial, CARGA_REF, passoCarga, aderencia, sugestaoNivel, NIVEL_NOME, blocoDe, semanaLeve, recomecarPor, registrarExtra, SEMANAS_BLOCO, referenciasAlimentacao, gruposPlanejados,
    genAgenda, reconcile, settle, mover, refazAgendaFutura,
    calcKcal, sessionStats, sessionKcal, recordesDaSessao,
    pesoEm, pesoDesatualizado, imc, idadeAprox, faixaImc, setsPorGrupo, nivelGrupo, resumoMes, sugestao, platesFor,
    MARCOS, conquistas, novasConquistas, sequenciaAtual, textoConquista, addMonths, resumoCalorias, progressoSemana, ALIMENTOS, qtdTexto, equivalenciaComida, frasesTreino, BRINCADEIRAS, BRINCADEIRAS_COMIDA, lembreteAcesso, MSG_ACESSO
  };
});
