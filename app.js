/* Dupla Fit — interface. Modo prévia (sem nuvem) quando config.js está vazio. */
(function () {
  'use strict';
  const E = window.Engine, B = window.Body;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => (+n).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
  const fmtK = v => (v >= 1000 ? (v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' t' : fmt(v) + ' kg');
  const dm = s => s.slice(8, 10) + '/' + s.slice(5, 7);
  const DOW = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const DOWL = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const CHECK = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const ICON = {
    hoje: '<path d="M4 11l8-7 8 7v9H4z"/>', semana: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    evolucao: '<path d="M5 20v-7M12 20V5M19 20v-10"/>', resumo: '<path d="M6 3h9l4 4v14H6zM9 12h7M9 16h7"/>', calorias: '<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>', perfil: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'
  };
  const TABS = [['hoje', 'Hoje'], ['semana', 'Semana'], ['evolucao', 'Evolução'], ['resumo', 'Resumo'], ['calorias', 'Calorias'], ['perfil', 'Perfil']];

  let ls = null; try { ls = window.localStorage; ls.getItem('x'); } catch (e) { ls = null; }
  /* Nuvem só liga se config.js tiver URL e chave; senão é o modo prévia (tudo local). Cada pessoa tem a própria store no aparelho. */
  const CFG = window.CARGA_CONFIG || {};
  const cloud = CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY ? CargaCloud.createCloud({ url: CFG.SUPABASE_URL, anon: CFG.SUPABASE_ANON_KEY, storage: ls }) : null;
  const abrirStore = () => CargaStore.createStore(cloud ? { storage: ls, key: 'carga.v2.' + cloud.sessao().user.id, transport: cloud.transport, autoSync: true } : { storage: ls });
  let store = !cloud || cloud.sessao() ? abrirStore() : null;
  const VAZIO = { profile: null, agenda: [], sessoes: [], pesos: [], resumos: {}, drafts: {}, outbox: [] };
  let tab = 'hoje', histN = 12, extraHoje = false, treinoDia = null, resultado = null, mesSel = null, avisos = [], form = null, pform = null, wipe = false;
  let editSessao = null, editDraft = null; // correção de treino já finalizado
  let hoje = E.hojeISO();
  const S = () => (store ? store.estado() : VAZIO);
  const P = () => S().profile;
  const MSG = { 'Invalid login credentials': 'E-mail ou senha incorretos.', 'Signups not allowed for this instance': 'Cadastro desativado. Peça ao Bruno para criar a sua conta.' };

  function vLogin() {
    return '<h1>Entrar</h1><p class="lead">Use o e-mail e a senha da sua conta. Cada pessoa vê só os próprios dados.</p><div class="card stack" style="margin-top:16px">' +
      '<label class="fs"><span class="tag">E-mail</span><input type="text" id="l-email" inputmode="email" autocomplete="username"></label>' +
      '<label class="fs"><span class="tag">Senha (mínimo 10 caracteres)</span><input type="password" id="l-pw" autocomplete="current-password" style="width:100%;min-height:48px;border-radius:10px;border:1.5px solid var(--line);background:var(--surface-2);padding:0 12px"></label>' +
      '<button class="btn primary" id="btn-login" type="button">Entrar</button>' + (CFG.PERMITIR_CADASTRO ? '<button class="btn" id="btn-signup" type="button">Criar conta</button>' : '') + '</div>' +
      (CFG.PERMITIR_CADASTRO ? '' : '<p class="hint" style="margin-top:12px">Não tem conta? Peça ao Bruno para criar a sua.</p>') +
      '<p class="hint" style="margin-top:12px">Peso e treino são dados sensíveis. Ficam guardados no Supabase (nuvem contratada pelo Bruno) e os outros usuários não conseguem ver os seus. Quem administra o projeto (Bruno) tecnicamente consegue ver. Veja Perfil → Privacidade.</p>';
  }
  async function entrarOuCriar(criar) {
    const email = ($('#l-email').value || '').trim(), pw = $('#l-pw').value || '';
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast('Digite um e-mail válido.');
    if (pw.length < 10) return toast('A senha precisa ter pelo menos 10 caracteres.');
    if (criar && !CFG.PERMITIR_CADASTRO) return;
    let r; try { r = await (criar ? cloud.cadastrar(email, pw) : cloud.entrar(email, pw)); } catch (e) { return toast('Sem internet. Para entrar pela primeira vez é preciso estar conectado.'); }
    if (!r.ok) return toast(MSG[r.erro] || r.erro);
    store = abrirStore(); await store.ler(); reconciliar(); tab = 'hoje'; render(); window.scrollTo(0, 0);
  }

  let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3000); }

  /* ---------- reconciliação (ao abrir e ao voltar o foco) ---------- */
  function reconciliar() {
    hoje = E.hojeISO();
    const p = P(); if (!p) return;
    registrarAcesso(); // anota este acesso (e guarda quantos dias a pessoa ficou sem abrir)
    let ag = S().agenda.slice();
    const futuro = ag.filter(a => a.status === 'planejado').map(a => a.data).sort().pop();
    if (!futuro || futuro < E.addDays(hoje, 14)) { // estende a agenda mantendo a sequência do plano
      const n = p.dias_semana.length, k0 = ag.filter(a => !a.reposicao && !a.extra).length;
      const ini = futuro && futuro >= hoje ? E.addDays(futuro, 1) : hoje;
      E.genAgenda(p, ini, 4).forEach((a, i) => { a.dia_plano = (k0 + i) % n; ag.push(a); });
      ag.sort((a, b) => (a.data < b.data ? -1 : 1));
    }
    const r = E.reconcile(ag, S().sessoes, hoje, { autoRemarcar: p.auto_remarcar !== false });
    avisos = r.avisos;
    if (JSON.stringify(r.agenda) !== JSON.stringify(S().agenda)) store.setAgenda(r.agenda);
  }

  /* ---------- ajudantes de dados ---------- */
  const plano = () => E.buildPlan(P(), E.blocoDe(P(), hoje), E.semanaLeve(P(), hoje)); // muda a cada 4 semanas (rodízio de exercícios)
  const pesoAtual = () => E.pesoEm(S().pesos, hoje);
  function lastFor(id) { const ss = S().sessoes.slice().sort((a, b) => (a.data < b.data ? -1 : 1)); for (let i = ss.length - 1; i >= 0; i--) { const it = ss[i].itens.find(x => x.id === id); if (it) return it; } return null; }
  function suggest(ex, rx) {
    const l = lastFor(ex.id), nivel = (P() && P().nivel) || 'int';
    if (!l || !l.sets.length) { // primeira vez: estimativa pelo peso do corpo, nível e sexo (já vem preenchida; a pessoa só ajusta)
      if (rx.mode !== 'load') return null;
      const kg = E.cargaInicial(ex.id, pesoAtual(), P() && P().sexo, nivel), sobra = { ini: 'duas repetições sobrando', int: 'uma ou duas repetições sobrando', ava: 'no máximo uma repetição sobrando' }[nivel] || 'uma repetição sobrando';
      if (kg) return { kg, up: false, text: 'Primeira vez neste exercício: ' + fmt(kg) + ' kg é uma estimativa pelo seu peso e nível' + ((E.CARGA_REF[ex.id] || [])[0] === 'hal' ? ' (por halter)' : '') + '. Ajuste: a carga certa deixa ' + sobra + ' na última série. Anote; na próxima eu sugiro quanto subir.' };
      return { kg: '', up: false, text: 'Primeira vez neste exercício: comece leve, com uma carga em que você faça ' + rx.hi + ' repetições com ' + sobra + ' na última série. Informe seu peso na aba Evolução para eu sugerir a carga. Anote a carga; na próxima eu sugiro quanto subir.' };
    }
    if (rx.mode === 'load') {
      const top = Math.max.apply(null, l.sets.map(s => +s.kg || 0)), hit = l.sets.every(s => (+s.reps || 0) >= rx.hi), ad = E.aderencia(S().agenda, hoje, 28);
      if (hit) {
        if (ad !== null && ad < 0.5) return { kg: top, up: false, text: 'Você completou todas as séries com ' + fmt(top) + ' kg, mas foi a ' + Math.round(ad * 100) + '% dos treinos marcados nas últimas 4 semanas. Mantenha a carga hoje e consolide; com mais frequência eu sugiro subir.' };
        const passo = E.passoCarga(top, nivel, ex);
        return { kg: top + passo, up: true, text: 'Última vez: ' + fmt(top) + ' kg, todas as séries com ' + rx.hi + ' ou mais repetições. Hoje suba para ' + fmt(top + passo) + ' kg (+' + fmt(passo) + ').' + (ad !== null && ad >= 0.85 ? ' Sua frequência está ótima (' + Math.round(ad * 100) + '%).' : '') };
      }
      return { kg: top, up: false, text: 'Última vez: ' + l.sets.map(s => fmt(s.kg) + '×' + s.reps).join(' · ') + '. Mantenha a carga e busque ' + rx.hi + ' repetições.' };
    }
    const un = rx.mode === 'time' ? ' s' : rx.mode === 'cardio' ? ' min' : ' reps', best = Math.max.apply(null, l.sets.map(s => +s.reps || 0));
    return { kg: '', up: false, text: 'Última vez: ' + l.sets.map(s => s.reps).join(' · ') + un + '. Tente ' + (rx.mode === 'cardio' ? best : best + (rx.mode === 'time' ? 5 : 1)) + un + '.' };
  }
  function makeRows(it) {
    const sg = suggest(it.ex, it.rx), l = lastFor(it.ex.id), out = [];
    for (let i = 0; i < it.rx.sets; i++) {
      const ls = l && l.sets[Math.min(i, l.sets.length - 1)]; let kg = '', reps = '';
      if (it.rx.mode === 'load') { kg = sg && sg.kg !== '' ? fmt(sg.kg) : ''; reps = ls ? (sg && sg.up ? String(it.rx.lo) : String(ls.reps)) : (sg && sg.kg !== '' ? String(it.rx.lo) : ''); } else reps = ls ? String(ls.reps) : '';
      out.push({ kg, reps, done: false, auto: { kg: kg !== '', reps: reps !== '' } }); // preenchido pelo app: é trocado se a pessoa digitar numa série anterior
    }
    return out;
  }
  const rangeText = rx => (rx.mode === 'time' ? rx.lo + '–' + rx.hi + ' s' : rx.mode === 'cardio' ? rx.lo + '–' + rx.hi + ' min' : rx.lo + '–' + rx.hi);
  function nivelSemana() {
    const de = E.weekStart(hoje), ate = E.weekEnd(hoje), g = E.setsPorGrupo(S().sessoes, de, ate), n = {};
    Object.keys(g).forEach(k => { n[k] = E.nivelGrupo(g[k], 'semana'); }); return n;
  }
  function planejadosSemana() {
    const pl = plano(), de = hoje, ate = E.weekEnd(hoje);
    const dias = S().agenda.filter(a => a.status === 'planejado' && a.data >= de && a.data <= ate).map(a => a.dia_plano);
    return E.gruposPlanejados(pl, dias);
  }

  /* ---------- formulário de perfil ---------- */
  function chips(label, f, opts, o, hint, cls) {
    return '<fieldset class="fs"><legend>' + label + '</legend><div class="chips ' + (cls || '') + '" role="group">' + opts.map(x =>
      '<button type="button" class="chip" data-f="' + f + '" data-v="' + x[0] + '" aria-pressed="' + (String(o[f]) === String(x[0])) + '"><b>' + x[1] + '</b>' + (x[2] ? '<small>' + x[2] + '</small>' : '') + '</button>').join('') + '</div>' + (hint ? '<p class="hint">' + hint + '</p>' : '') + '</fieldset>';
  }
  function diasChips(o) {
    return '<fieldset class="fs"><legend>Dias de treino (mínimo 2)</legend><div class="chips num" role="group">' + [1, 2, 3, 4, 5, 6, 0].map(d =>
      '<button type="button" class="chip" data-dia="' + d + '" aria-pressed="' + o.dias_semana.includes(d) + '"><b>' + DOW[d] + '</b></button>').join('') + '</div>' +
      (o.dias_semana.length === 7 ? '<p class="hint" style="color:var(--warn)">Treinar 7 dias seguidos não deixa tempo de descanso. Considere pelo menos 1 dia livre.</p>' : '') + '</fieldset>';
  }
  function formHTML(o) {
    return chips('Sexo', 'sexo', [['f', 'Feminino'], ['m', 'Masculino'], ['n', 'Prefiro não informar']], o, 'O sexo muda só a ênfase inicial do plano e o desenho do corpo. Você pode mudar a ênfase abaixo.') +
      chips('Objetivo', 'objetivo', [['hip', 'Hipertrofia', 'ganhar massa'], ['emag', 'Emagrecer', 'treino e cardio no fim'], ['forca', 'Força', 'cargas altas'], ['cond', 'Condicionamento', 'resistência']], o) +
      chips('Nível', 'nivel', [['ini', 'Iniciante', 'até 6 meses'], ['int', 'Intermediário', '6 meses a 2 anos'], ['ava', 'Avançado', 'mais de 2 anos']], o) +
      chips('Equipamento', 'equip', [['g', 'Academia completa'], ['h', 'Só halteres'], ['c', 'Só peso do corpo']], o) +
      chips('Ênfase', 'enfase', [['auto', 'Automática', 'segue o sexo'], ['lower', 'Pernas e glúteos'], ['upper', 'Parte superior'], ['bal', 'Equilibrada']], o) +
      diasChips(o) +
      '<label class="check" for="f-auto"><input type="checkbox" id="f-auto"' + (o.auto_remarcar !== false ? ' checked' : '') + '><span>Remarcar sozinho: se eu faltar, o app coloca o treino em outro dia livre da mesma semana.</span></label>';
  }
  function onChip(btn) {
    const o = btn.closest('#view').querySelector('#onb') ? form : pform; if (!o) return;
    if (btn.dataset.dia !== undefined) {
      const d = +btn.dataset.dia, i = o.dias_semana.indexOf(d);
      if (i >= 0) o.dias_semana.splice(i, 1); else o.dias_semana.push(d);
      return render();
    }
    o[btn.dataset.f] = btn.dataset.v;
    btn.closest('.chips').querySelectorAll('.chip').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    if ($('#onb')) updateOnbCta();
  }

  /* ---------- telas ---------- */
  function vOnb() {
    if (!form) form = { nome: '', sexo: '', objetivo: 'hip', nivel: 'ini', equip: 'g', enfase: 'auto', dias_semana: [1, 3, 5], auto_remarcar: true, ack: false };
    return '<div id="onb"><h1>Seu treino, do seu jeito</h1><p class="lead">Responda e receba um plano com séries, repetições, descanso e uma agenda das próximas semanas.</p>' +
      '<div class="card stack" style="margin-top:16px"><label class="fs"><span class="tag">Seu nome</span><input type="text" id="f-nome" maxlength="40" value="' + esc(form.nome) + '"></label>' +
      '<label class="fs"><span class="tag">Peso atual em kg (opcional, serve para estimar calorias)</span><input type="number" id="f-peso" inputmode="decimal" min="20" max="400" step="0.1" value="' + esc(form.peso || '') + '"></label></div>' +
      '<div class="card stack" style="margin-top:14px">' + formHTML(form) + '</div>' +
      '<div class="card" style="margin-top:14px"><label class="check" for="ack"><input type="checkbox" id="ack"' + (form.ack ? ' checked' : '') + '><span>Li o aviso de saúde. Este app não substitui médico, nutricionista ou treinador. Converse com um médico antes de começar. Menores de 18 anos devem treinar com um responsável. Dados de peso são sensíveis: ' + (cloud ? 'ficam guardados no Supabase, um serviço de nuvem contratado pelo Bruno. Os outros usuários não os veem, mas o administrador (Bruno) tecnicamente consegue ver. O e-mail da sua conta também é guardado lá.' : 'ficam só neste aparelho.') + '</span></label></div>' +
      '<h2>Prévia do plano</h2><div class="stack-sm" id="prev"></div></div>' +
      '<div class="cta"><div><p class="hint" id="cta-h"></p><button class="btn primary" id="btn-start" type="button" disabled>Montar meu treino</button></div></div>';
  }
  function previewHTML() {
    if (!form.sexo || form.dias_semana.length < 2) return '<p class="hint">Escolha o sexo e pelo menos 2 dias para ver o plano.</p>';
    const pl = E.buildPlan(Object.assign({}, form));
    return '<label class="fs"><span class="tag">Começar por qual treino?</span><select id="f-comecar">' + pl.map((d, i) => '<option value="' + i + '"' + ((form.comecar || 0) === i ? ' selected' : '') + '>' + d.letter + ' · ' + esc(d.name) + '</option>').join('') + '</select></label>' +
      pl.map(d => '<div class="card"><h3>' + d.letter + ' · ' + d.name + '</h3><p class="hint">' + d.items.map(i => esc(i.ex.n)).join(' · ') + '</p></div>').join('');
  }
  function updateOnbCta() {
    const v = E.validarPerfil(form), b = $('#btn-start'); if (!b) return;
    b.disabled = !v.ok; $('#cta-h').textContent = v.ok ? '' : v.erros[0];
    $('#prev').innerHTML = previewHTML();
  }

  /* "como fazer": figuras (início e meio do movimento) e passos de cada exercício (dados-exercicios.js) */
  function comoConteudo(id, nome) {
    const x = (window.EXINFO || {})[id]; if (!x) return '<p class="hint">Sem instruções para este exercício.</p>';
    return (x.img.length ? '<div class="figs">' + x.img.map((s, i) => '<img src="' + esc(s) + '" alt="' + esc(nome) + (i ? ', durante o movimento' : ', posição inicial') + '" loading="lazy">').join('') + '</div>' : '') +
      '<ol class="passos">' + x.passos.map(p => '<li>' + esc(p) + '</li>').join('') + '</ol>' + (x.nota ? '<p class="hint">' + esc(x.nota) + '</p>' : '');
  }
  const comoFazer = (id, nome) => '<details class="como"><summary>Como fazer</summary>' + comoConteudo(id, nome) + '</details>';
  /* lista dos exercícios do treino com séries × repetições (na tela Hoje, antes de começar); tocar no exercício mostra como fazer */
  function listaEx(d) {
    return '<div style="margin-top:10px">' + d.items.map(it => '<details class="exd"><summary class="rec"><b>' + esc(it.ex.n) + '</b><span>' + (it.rx.mode === 'cardio' ? rangeText(it.rx) : it.rx.sets + ' × ' + rangeText(it.rx)) + '</span></summary>' + comoConteudo(it.ex.id, it.ex.n) + '</details>').join('') + '</div>';
  }
  /* ---------- aeróbico (corrida, caminhada, bicicleta): registro avulso, a qualquer momento; não mexe no plano de musculação ---------- */
  function aeroCardHTML() {
    const r = E.resumoAerobico(S().sessoes, hoje).semana;
    return '<h2>Aeróbico</h2><div class="card"><div class="stats">' +
      '<div class="stat"><b>' + r.atividades + '</b><span>atividade(s) na semana</span></div>' +
      '<div class="stat"><b>' + (r.min ? fmt(r.min) + ' min' : '–') + '</b><span>tempo na semana</span></div>' +
      '<div class="stat"><b>' + (r.km ? fmt(r.km) + ' km' : '–') + '</b><span>distância (se informada)</span></div>' +
      '<div class="stat"><b>' + (r.kcal ? '≈ ' + fmt(r.kcal) : '–') + '</b><span>kcal (estimativa)</span></div></div>' +
      '<button class="btn" style="margin-top:12px" data-aero="novo" type="button">Registrar corrida, caminhada ou bicicleta</button>' +
      '<p class="hint" style="margin-top:4px">Pode registrar a qualquer hora, também de um dia que passou (até ' + E.AERO_JANELA_DIAS + ' dias). Não muda o seu plano de musculação.</p></div>';
  }
  function aeroEvoHTML(todas) {
    const lista = E.soAerobico(todas); if (!lista.length) return '';
    const r = E.resumoAerobico(todas, hoje), un = x => x.atividades + ' atividade' + (x.atividades === 1 ? '' : 's') + ' · ' + fmt(x.min) + ' min' + (x.km ? ' · ' + fmt(x.km) + ' km' : '') + (x.kcal ? ' · ≈ ' + fmt(x.kcal) + ' kcal' : '');
    return '<h2>Aeróbico</h2><div class="card"><div class="rec"><span>Esta semana</span><span>' + un(r.semana) + '</span></div><div class="rec"><span>Este mês</span><span>' + un(r.mes) + '</span></div><div class="rec"><span>Total</span><span>' + un(r.total) + '</span></div>' +
      '<p class="hint" style="margin-top:8px">Calorias: estimativa (MET × peso × tempo), com variação de 20 a 30%. Atividades sem peso informado ficam fora das calorias.</p></div>' +
      '<div class="stack-sm" style="margin-top:10px">' + lista.slice().sort((a, b) => (a.data < b.data ? 1 : -1)).slice(0, 8).map(s => {
        const d = E.aeroDados(s);
        return '<div class="card"><div class="rec"><b>' + esc(s.nome) + '</b><span>' + dm(s.data) + '</span></div><p class="hint">' + fmt(d.min) + ' min' + (d.km ? ' · ' + fmt(d.km) + ' km' : '') + (s.kcal > 0 ? ' · ≈ ' + fmt(s.kcal) + ' kcal' : '') + '</p>' +
          (s.data >= E.addDays(hoje, -E.AERO_JANELA_DIAS) ? '<button class="btn sm" data-aero="' + esc(s.id) + '" type="button">Corrigir</button>' : '') + '</div>';
      }).join('') + '</div>';
  }
  function sheetAerobico(id) {
    const s = id && id !== 'novo' ? S().sessoes.find(x => x.id === id) : null;
    if (id && id !== 'novo' && (!s || !E.ehAerobico(s))) return;
    const d = s ? E.aeroDados(s) : { min: '', km: 0 }, sel = s ? s.itens[0].id : 'aer_cam_mod', dt = s ? s.data : hoje;
    const tipos = [...new Set(E.AEROBICOS.map(a => a.tipo))], dias = [];
    for (let i = 0; i <= E.AERO_JANELA_DIAS; i++) dias.push(E.addDays(hoje, -i));
    if (!dias.includes(dt)) dias.push(dt);
    $('#sheet-in').innerHTML = '<div class="row" style="justify-content:space-between"><h2 style="margin:0">' + (s ? 'Corrigir aeróbico' : 'Registrar aeróbico') + '</h2><button class="btn sm" id="sheet-x" type="button">Fechar</button></div>' +
      '<div class="stack-sm" style="margin-top:10px"><label>Atividade<select id="aer-op">' + tipos.map(t => '<optgroup label="' + t + '">' + E.AEROBICOS.filter(a => a.tipo === t).map(a => '<option value="' + a.id + '"' + (a.id === sel ? ' selected' : '') + '>' + esc(a.n) + '</option>').join('') + '</optgroup>').join('') + '</select></label>' +
      '<label>Dia<select id="aer-data">' + dias.map((x, i) => '<option value="' + x + '"' + (x === dt ? ' selected' : '') + '>' + (i === 0 ? 'Hoje' : i === 1 ? 'Ontem' : DOWL[E.dow(x)]) + ', ' + dm(x) + '</option>').join('') + '</select></label>' +
      '<label>Duração (minutos)<input type="number" id="aer-min" inputmode="numeric" min="1" max="600" step="1" value="' + esc(d.min) + '" placeholder="ex.: 30"></label>' +
      '<label>Distância em km (opcional)<input type="text" id="aer-km" inputmode="decimal" value="' + (d.km ? esc(String(d.km).replace('.', ',')) : '') + '" placeholder="ex.: 5,2"></label>' +
      (pesoAtual() ? '' : '<label>Seu peso em kg (opcional, para estimar as calorias)<input type="number" id="aer-peso" inputmode="decimal" step="0.1" min="20" max="400" placeholder="kg"></label>') +
      '<p class="hint">Escolha a intensidade mais parecida com o seu ritmo. As calorias são uma <b>estimativa</b> (MET do Compêndio de Atividades Físicas 2024 × peso × tempo), com variação de 20 a 30%.</p>' +
      '<button class="btn primary" id="btn-aero-save" data-aero-id="' + (s ? esc(s.id) : '') + '" type="button">Salvar</button></div>';
    $('#sheet').hidden = false;
  }
  function salvarAerobico(id) {
    const pEl = $('#aer-peso'), pv = pEl ? parseFloat(String(pEl.value).replace(',', '.')) : NaN;
    if (pEl && pEl.value !== '' && !(pv >= 20 && pv <= 400)) return toast('Digite um peso entre 20 e 400 kg.');
    if (pv >= 20 && pv <= 400) store.addPeso(hoje, pv);
    const r = E.aerobicoSessao({ id: id || undefined, opId: $('#aer-op').value, data: $('#aer-data').value, minutos: $('#aer-min').value, km: $('#aer-km').value }, hoje, pesoAtual());
    if (r.erro) return toast(r.erro);
    store.addSessao(r.sessao); $('#sheet').hidden = true; toast(id ? 'Aeróbico corrigido.' : 'Aeróbico registrado.'); render();
  }
  function weekStrip() {
    const ini = E.weekStart(hoje); let h = '<div class="week" role="list">';
    for (let i = 0; i < 7; i++) {
      const d = E.addDays(ini, i), its = S().agenda.filter(a => a.data === d);
      let cls = 'livre', sym = '–', lab = 'livre';
      if (its.some(a => a.status === 'feito')) { cls = 'feito'; sym = '✓'; lab = 'feito'; }
      else if (its.some(a => a.status === 'planejado')) { cls = 'plan'; sym = '●'; lab = 'planejado'; }
      else if (its.some(a => a.status === 'faltou')) { cls = 'faltou'; sym = '✕'; lab = 'faltou'; }
      const aer = S().sessoes.some(x => x.data === d && E.ehAerobico(x));
      h += '<div class="wd ' + cls + (aer ? ' aero' : '') + (d === hoje ? ' hoje' : '') + '" role="listitem" aria-label="' + DOWL[E.dow(d)] + ' ' + dm(d) + ', ' + lab + (aer ? ', com aeróbico' : '') + '">' + DOW[E.dow(d)] + '<b>' + d.slice(8) + '</b><span class="st">' + sym + '</span></div>';
    }
    return h + '</div><div class="legend"><span>✓ feito</span><span>● planejado</span><span>✕ faltou</span><span>– livre</span><span class="aer-l">▁ aeróbico</span></div>';
  }
  /* comparação com comida: só uma referência de energia (não é dieta); cada pessoa pode desligar (Perfil ou botão na própria mensagem) */
  /* PIN do peso (opcional): fica só neste aparelho (hash SHA-256 com sal), nunca na nuvem. Digitou certo uma vez, o aparelho lembra; "Travar de novo" ou sair da conta apaga. */
  const pinReg = () => { try { return JSON.parse(lerLS(chaveLS('pin')) || 'null'); } catch (e) { return null; } };
  const pinLiberado = () => lerLS(chaveLS('pinok')) === '1';
  const pesoTravado = () => !!pinReg() && !pinLiberado();
  const pesoVisivel = () => !pesoOculto() && !pesoTravado();
  async function hashPin(pin, sal) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(sal + ':' + pin));
    return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('');
  }
  const pesoOculto = () => !!(P() && P().ajustes && P().ajustes.peso === false);
  const comidaLigada = () => !(P() && P().ajustes && P().ajustes.comida === false);
  function compararHTML(eq, quando, botao) {
    if (!eq || !comidaLigada()) return '';
    const fonte = 'Calorias por 100 g da TACO (Unicamp, 4ª edição); a porção é uma medida caseira aproximada.';
    const fr = E.frasesTreino(eq, (eq.seed || '') + eq.texto + (quando || '')), pre = quando ? quando.charAt(0).toUpperCase() + quando.slice(1) + ': ' : '';
    return '<div class="cmp"><p><b>' + esc(pre + fr.brincadeira) + '</b></p><p class="hint">Equivalência em energia, um número verdadeiro: ' + esc(fonte) + ' É só uma referência, não é orientação de dieta.' +
      (botao === false ? '' : ' <button class="btn sm" data-semcomida="1" type="button" style="margin-left:4px">Desligar comparações</button>') + '</p></div>';
  }
  /* lembrete de volta ao app: o app anota o dia da última abertura (neste aparelho); ao abrir de novo depois de 3, 5 ou 10+ dias,
     mostra uma mensagem na tela Hoje. Dá para dispensar por hoje ("Agora não") ou desligar ("Não mostrar mais" / Perfil). */
  const lembreteLigado = () => !(P() && P().ajustes && P().ajustes.lembrete === false);
  const chaveLS = tipo => 'dupla.' + tipo + '.' + (cloud && cloud.sessao() ? cloud.sessao().user.id : 'local');
  const lerLS = k => { try { return ls ? ls.getItem(k) : null; } catch (e) { return null; } };
  const gravarLS = (k, v) => { try { if (ls) ls.setItem(k, v); } catch (e) { /* sem armazenamento: só não será lembrado */ } };
  function registrarAcesso() {
    if (!P()) return;
    const ant = lerLS(chaveLS('acesso')); if (ant === hoje) return;
    if (ant && /^\d{4}-\d{2}-\d{2}$/.test(ant)) { const gap = E.diffDays(ant, hoje); if (gap >= 3) gravarLS(chaveLS('volta'), JSON.stringify({ data: hoje, gap })); }
    gravarLS(chaveLS('acesso'), hoje);
  }
  function lembreteHTML() {
    if (!lembreteLigado() || lerLS(chaveLS('lembrete')) === hoje) return '';
    let v = null; try { v = JSON.parse(lerLS(chaveLS('volta')) || 'null'); } catch (e) { v = null; }
    if (!v || v.data !== hoje) return '';
    const r = E.lembreteAcesso(v.gap, hoje); if (!r) return '';
    return '<div class="card warn lembrete"><b>' + esc(r.texto) + '</b><div class="row" style="margin-top:10px"><button class="btn sm" data-lembrete-agora="1" type="button">Agora não</button><button class="btn sm" data-lembrete-off="1" type="button">Não mostrar mais</button></div></div>';
  }
  /* parabéns: cartão de comemoração (conquistas calculadas dos treinos registrados) */
  const conquistaCard = c => '<div class="card ok conq"><span class="conq-i" aria-hidden="true">🏆</span><div><b>' + esc(c.texto) + '</b></div></div>';
  const conquistasDe = () => (P() ? E.conquistas(S().sessoes, S().agenda, P()) : []);
  function avisosHTML() {
    let h = '';
    conquistasDe().filter(c => c.data === hoje).forEach(c => { h += conquistaCard(c); }); // o que foi conquistado hoje
    const rec = S().recusados || [];
    if (rec.length) h += '<div class="card warn"><b>' + rec.length + ' item(ns) não foram aceitos pela nuvem.</b> Estão guardados neste aparelho, nada foi apagado.<div class="row" style="margin-top:10px"><button class="btn sm" data-recusados="reenviar" type="button">Tentar de novo</button><button class="btn sm" data-recusados="descartar" type="button">Descartar</button></div></div>';
    if (S().avisoNuvemVazia) h += '<div class="card warn"><b>A nuvem veio vazia.</b> Mantive os dados deste aparelho e estou enviando tudo de novo.<div class="row" style="margin-top:10px"><button class="btn sm" data-nuvem-ok="1" type="button">Entendi</button></div></div>';
    const bl = P() ? E.blocoDe(P(), hoje) : 0;
    if (bl > 0 && lerLS(chaveLS('bloco')) !== String(bl)) h += '<div class="card ok"><b>Novo bloco de treino!</b> Passaram-se ' + E.SEMANAS_BLOCO * bl + ' semanas, então trocamos exercícios e a ordem para o treino não ficar repetido. As cargas novas começam do zero nos exercícios novos.<div class="row" style="margin-top:10px"><button class="btn sm" data-bloco-ok="' + bl + '" type="button">Entendi</button></div></div>';
    const sn = E.sugestaoNivel(P(), S().agenda, hoje);
    if (sn && lerLS(chaveLS('nivel')) !== hoje.slice(0, 7) + '-' + sn.para) h += '<div class="card ok"><b>Seu treino está no nível ' + sn.deNome + '.</b> Você treina nesse nível há ' + sn.semanas + ' semanas, com frequência de ' + sn.aderencia + '%. Para não estagnar, que tal subir para <b>' + sn.paraNome + '</b>? Mais séries e mais carga nos exercícios. Você pode voltar depois no Perfil.<div class="row" style="margin-top:10px"><button class="btn sm" data-nivel-subir="' + sn.para + '" type="button">Subir para ' + sn.paraNome + '</button><button class="btn sm" data-nivel-depois="' + sn.para + '" type="button">Agora não</button></div></div>';
    h += lembreteHTML();
    avisos.forEach(a => {
      if (a.tipo === 'remarcado') h += '<div class="card warn"><b>Treino remarcado.</b> Você faltou em ' + dm(a.de) + '. O treino foi para ' + DOWL[E.dow(a.para)] + ', ' + dm(a.para) + '.</div>';
      if (a.tipo === 'sem_vaga') h += '<div class="card warn"><b>Falta em ' + dm(a.de) + '.</b> Não coube na semana, então o plano segue normal. Treino perdido não acumula.</div>';
    });
    const faltas = S().agenda.filter(a => a.status === 'faltou' && a.data >= E.weekStart(hoje)).length;
    if (faltas && !avisos.length) h += '<div class="card warn">Você tem ' + faltas + ' falta(s) nesta semana.</div>';
    if (E.pesoDesatualizado(S().pesos, hoje)) h += '<div class="card warn"><b>Atualize seu peso.</b><div class="row" style="margin-top:8px"><input type="number" id="peso-in" inputmode="decimal" step="0.1" min="20" max="400" style="max-width:140px" placeholder="kg"><button class="btn sm" id="btn-peso" type="button">Salvar peso</button></div></div>';
    const m = prevMes(hoje);
    if (S().sessoes.some(s => s.data.slice(0, 7) === m) && !S().resumos[m]) h += '<div class="card ok"><b>Seu resumo de ' + m.slice(5) + '/' + m.slice(0, 4) + ' está pronto.</b> <button class="btn sm" data-tab="resumo" type="button">Ver resumo</button></div>';
    return h;
  }
  const prevMes = d => { const y = +d.slice(0, 4), m = +d.slice(5, 7); return m === 1 ? (y - 1) + '-12' : y + '-' + String(m - 1).padStart(2, '0'); };

  /* tela Hoje no estilo painel: data, frase, anel da semana, cartões do dia */
  const FRASES = ['O seu limite é só o começo.', 'Disciplina hoje, resultado amanhã.', 'Um treino de cada vez.', 'Constância vence motivação.', 'O que você faz hoje constrói o seu amanhã.',
    'Dupla que treina junto evolui junto.', 'Não precisa ser perfeito, precisa ser feito.', 'Hoje é dia de se superar.'];
  const MES3 = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
  function fraseDoDia() { const d = Math.floor((Date.UTC(+hoje.slice(0, 4), +hoje.slice(5, 7) - 1, +hoje.slice(8, 10)) - Date.UTC(+hoje.slice(0, 4), 0, 0)) / 864e5); return FRASES[d % FRASES.length]; }
  const dataLonga = () => DOW[E.dow(hoje)].toUpperCase() + ', ' + hoje.slice(8, 10) + ' ' + MES3[+hoje.slice(5, 7) - 1] + ' ' + hoje.slice(0, 4);
  function ringSVG(pct) {
    const C = 2 * Math.PI * 42;
    return '<svg class="ring-svg" viewBox="0 0 100 100" role="img" aria-label="Progresso da semana: ' + pct + '%"><circle cx="50" cy="50" r="42" fill="none" stroke="var(--line)" stroke-width="9"/>' +
      '<circle cx="50" cy="50" r="42" fill="none" stroke="var(--accent)" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + (C * pct / 100).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 50 50)"/>' +
      '<text x="50" y="57" text-anchor="middle" class="ring-t">' + pct + '%</text></svg>';
  }
  function vHoje() {
    const p = P(), pl = plano(), item = S().agenda.find(a => a.data === hoje && (a.status === 'planejado' || a.status === 'feito'));
    const hora = new Date().getHours(), sau = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';
    const prog = E.progressoSemana(S().sessoes, hoje, p), calSem = E.resumoCalorias(S().sessoes, hoje).semana;
    const sesHoje = S().sessoes.filter(s => s.data === hoje), sesForcaHoje = E.soForca(sesHoje), kcalHoje = sesHoje.reduce((a, s) => a + (s.kcal > 0 ? s.kcal : 0), 0), minHoje = sesHoje.reduce((a, s) => a + (s.duracao_min || 0), 0);
    const prox = item && item.status === 'planejado' ? item : S().agenda.find(a => a.status === 'planejado' && a.data > hoje);
    const nomeTreino = sesForcaHoje.length ? sesForcaHoje[sesForcaHoje.length - 1].nome : (prox && pl[prox.dia_plano] ? pl[prox.dia_plano].name : '–');
    const rotTreino = sesForcaHoje.length || (item && item.status === 'planejado') ? 'treino de hoje' : 'próximo treino', livre = !sesForcaHoje.length && !item;
    let h = '<div class="hero"><div class="hero-d">' + dataLonga() + '</div><h1>' + sau + (p.nome ? ', ' + esc(p.nome.split(' ')[0]) : '') + '</h1><p class="quote">“' + esc(fraseDoDia()) + '”</p></div>' +
      '<div class="stack-sm" style="margin-top:14px">' + avisosHTML() + '</div>' +
      '<div class="card prog" style="margin-top:14px"><div class="ring">' + ringSVG(prog.pct) + '</div><ul class="prog-l"><li><span>Treinos da semana</span><b>' + prog.feitos + '/' + prog.alvo + '</b></li>' +
      '<li><span>Calorias da semana</span><b>≈ ' + fmt(calSem.kcal) + ' kcal</b></li></ul></div>' + // o peso não aparece na tela Hoje (pedido do Bruno: deixa de ser exposto)
      '<div class="stats" style="margin-top:12px"><div class="stat"><b class="t">' + esc(nomeTreino) + '</b><span>' + rotTreino + '</span></div>' +
      '<div class="stat"><b>' + (kcalHoje ? '≈ ' + fmt(kcalHoje) : '–') + '</b><span>calorias hoje (estimativa)</span></div>' +
      '<div class="stat"><b>' + (minHoje ? fmt(minHoje) + ' min' : '–') + '</b><span>tempo treinando hoje</span></div>' +
      '<div class="stat"><b>' + E.sequenciaAtual(S().sessoes, S().agenda) + '</b><span>dia(s) de treino seguidos</span></div></div>' +
      '<h2>' + (livre ? 'Próximo treino' : 'Hoje') + '</h2>';
    if (E.soForca(S().sessoes).some(s => s.data === hoje) || (item && item.status === 'feito')) h +='<div class="card ok"><h3>Treino feito hoje</h3><p class="hint">Bom trabalho. Veja a evolução na aba Evolução.</p></div>';
    else if (item) {
      const d = pl[item.dia_plano] || pl[0]; // se a agenda aponta para um dia que o plano não tem (dado antigo), usa o primeiro
      h += '<div class="card"><div class="tag">' + (item.reposicao && item.origem ? 'Reposição de ' + dm(item.origem) : 'Treino ' + d.letter) + '</div><h3>' + esc(d.name) + '</h3><p class="hint">' + d.items.length + ' exercícios</p>' + listaEx(d) + '<button class="btn primary" style="margin-top:12px" data-abrir="' + item.dia_plano + '" type="button">' + (S().drafts[item.dia_plano] ? 'Continuar treino' : 'Começar treino') + '</button>' +
        (podeEscolherInicio(pl) ? '<button class="btn sm" style="margin-top:8px" data-comecar-outro="1" type="button">Começar por outro treino</button>' : '') + '</div>';
    } else {
      const prox = S().agenda.find(a => a.status === 'planejado' && a.data > hoje);
      h += '<div class="card"><h3>Dia livre</h3><p class="hint">' + (prox ? 'Próximo treino: ' + DOWL[E.dow(prox.data)] + ', ' + dm(prox.data) + '.' : '') + '</p>' + (prox && pl[prox.dia_plano] ? listaEx(pl[prox.dia_plano]) : '') +
        (prox ? '<button class="btn" style="margin-top:12px" data-abrir="' + prox.dia_plano + '" type="button">Adiantar treino ' + pl[prox.dia_plano].letter + '</button><p class="hint" style="margin-top:4px">Adiantar: faz hoje o treino do próximo dia marcado e aquele dia fica como feito.</p>' : '') +
        '<button class="btn" style="margin-top:12px" data-extra-hoje="1" type="button">Treinar hoje (dia extra)</button><p class="hint" style="margin-top:4px">Extra: você foi num dia não marcado. Os próximos dias marcados seguem a sequência a partir do treino seguinte.</p></div>';
    }
    h += aeroCardHTML() + '<h2>Semana</h2>' + weekStrip();
    return h;
  }

  function rowHTML(it, r, i) {
    const m = it.rx.mode, id = it.ex.id, un = m === 'time' ? 's' : m === 'cardio' ? 'min' : 'reps';
    const kg = m === 'load' ? '<div class="field"><input data-k="kg" type="text" inputmode="decimal" value="' + esc(r.kg) + '" placeholder="kg" aria-label="Carga em kg, série ' + (i + 1) + '"><u>kg</u></div>' : '';
    return '<div class="set' + (m === 'load' ? '' : ' rep') + (r.done ? ' done' : '') + '" data-ex="' + id + '" data-i="' + i + '"><span class="i">' + (i + 1) + '</span>' + kg +
      '<div class="field"><input data-k="reps" type="text" inputmode="numeric" value="' + esc(r.reps) + '" placeholder="' + it.rx.lo + '" aria-label="' + (m === 'time' ? 'Segundos' : m === 'cardio' ? 'Minutos' : 'Repetições') + ', série ' + (i + 1) + '"><u>' + un + '</u></div>' +
      '<button type="button" class="ck" aria-pressed="' + r.done + '" aria-label="Marcar série ' + (i + 1) + ' como feita">' + CHECK + '</button></div>';
  }
  function vTreino() {
    const d = plano()[treinoDia]; if (!d) { treinoDia = null; return vHoje(); }
    const dr = S().drafts[treinoDia] || { inicio: Date.now(), ex: {} };
    let h = '<button class="btn sm" id="btn-voltar" type="button">← Voltar</button><div style="margin:12px 0"><div class="tag">Treino ' + d.letter + '</div><h1>' + esc(d.name) + '</h1></div>' +
      '<p class="hint" style="margin-bottom:10px">Aquecimento: 5 a 10 minutos de movimento leve e 1 ou 2 séries leves do primeiro exercício antes de começar.</p>' + (E.semanaLeve(P(), hoje) ? '<div class="card ok" style="margin-bottom:10px"><b>Semana leve.</b> Esta é uma semana leve (a cada 4 semanas): uma série a menos em cada exercício, para o corpo recuperar. Mantenha a técnica e não force a carga.</div>' : '') +
      '<div class="row" style="margin-bottom:12px"><button class="btn sm" id="btn-plates" type="button">Anilhas</button></div><div class="stack-sm">';
    d.items.forEach(it => {
      const rows = dr.ex[it.ex.id] || (dr.ex[it.ex.id] = makeRows(it)), sg = suggest(it.ex, it.rx);
      h += '<article class="card"><div class="ex-h"><div><div class="tag">' + E.GRUPOS[it.ex.g] + '</div><div class="ex-n">' + esc(it.ex.n) + '</div></div><div class="rx">' + (it.rx.mode === 'cardio' ? rangeText(it.rx) : it.rx.sets + ' × ' + rangeText(it.rx)) + (it.rx.rest ? '<small>descanso ' + it.rx.rest + ' s</small>' : '') + '</div></div>' +
        (sg ? '<p class="note' + (sg.up ? ' up' : '') + '">' + esc(sg.text) + '</p>' : '') + comoFazer(it.ex.id, it.ex.n) + '<div class="sets">' + rows.map((r, i) => rowHTML(it, r, i)).join('') + '</div></article>';
    });
    S().drafts[treinoDia] = dr; // rascunho persistido ao marcar/digitar
    return h + '</div><div style="margin-top:16px"><button class="btn primary" id="btn-fim" type="button">Finalizar treino</button></div>';
  }

  function finalizar() {
    const d = plano()[treinoDia], dr = S().drafts[treinoDia] || { ex: {} }, itens = [];
    d.items.forEach(it => {
      const rows = (dr.ex[it.ex.id] || []).filter(r => r.done); if (!rows.length) return;
      itens.push({ id: it.ex.id, n: it.ex.n, mode: it.rx.mode, sets: rows.map(r => ({ kg: +String(r.kg).replace(',', '.') || 0, reps: +r.reps || 0 })) });
    });
    if (!itens.length) return toast('Marque ao menos uma série como feita.');
    if (itens.some(it => it.sets.some(x => x.kg > 2000 || x.reps > 10000 || x.kg < 0 || x.reps < 0))) return toast('Confira os números: carga até 2000 kg e até 10000 repetições.');
    const fim = Date.now(), dur = Math.max(1, Math.min(180, Math.round((fim - (dr.inicio || fim)) / 60000)));
    const st = E.sessionStats(itens, dur), peso = pesoAtual(), kc = E.sessionKcal(itens, dur, peso);
    const rec = E.recordesDaSessao(itens, S().sessoes);
    const sessao = { id: 's' + fim, data: hoje, dia_plano: treinoDia, nome: d.letter + ' · ' + d.name, inicio_em: dr.inicio, fim_em: fim, duracao_min: dur, volume_kg: st.volume, series: st.series, kcal: kc.kcal, kcal_min: kc.min || null, kcal_max: kc.max || null, peso_kg: peso, met: kc.met || null, itens };
    const conqAntes = conquistasDe(); // para saber o que este treino conquistou de novo
    store.addSessao(sessao);
    store.setAgenda((extraHoje ? E.registrarExtra(S().agenda, sessao, P()) : E.settle(S().agenda, sessao)).agenda); extraHoje = false;
    store.setRascunho(treinoDia, null);
    resultado = { id: sessao.id, rec, conq: E.novasConquistas(conqAntes, conquistasDe()) };
    treinoDia = null; $('#rest').hidden = true; clearInterval(restTimer); window.scrollTo(0, 0); render();
  }
  function vResultado() {
    const s = S().sessoes.find(x => x.id === resultado.id); if (!s) { resultado = null; return vHoje(); }
    const semPeso = !(s.kcal > 0);
    return '<h1>Treino concluído</h1><p class="lead">' + esc(s.nome) + '</p>' + (resultado.conq || []).map(conquistaCard).join('') + '<div class="stats" style="margin-top:14px">' +
      '<div class="stat"><b>' + (s.volume_kg ? fmtK(s.volume_kg) : '–') + '</b><span>carga total (kg × repetições)</span></div>' +
      '<div class="stat"><b>' + s.duracao_min + ' min</b><span>duração</span></div><div class="stat"><b>' + s.series + '</b><span>séries</span></div>' +
      '<div class="stat"><b>' + (semPeso ? '–' : '≈ ' + fmt(s.kcal)) + '</b><span>calorias (estimativa)</span></div></div>' +
      (semPeso ? '<div class="card warn" style="margin-top:12px"><b>Informe seu peso para estimar as calorias.</b><div class="row" style="margin-top:8px"><input type="number" id="peso-res" inputmode="decimal" step="0.1" min="20" max="400" style="max-width:140px" placeholder="kg"><button class="btn sm" id="btn-peso-res" type="button">Calcular</button></div></div>'
        : '<p class="hint" style="margin-top:8px">Calorias são uma estimativa (MET × peso × tempo), com variação de 20 a 30%: entre ' + fmt(s.kcal_min || Math.round(s.kcal * (1 - E.VARIACAO))) + ' e ' + fmt(s.kcal_max || Math.round(s.kcal * (1 + E.VARIACAO))) + ' kcal.</p>' + (semPeso ? '' : compararHTML(E.equivalenciaComida(s.kcal, s.kcal_min, s.id), ''))) +
      (resultado.rec.length ? '<h2>Recordes de carga</h2><div class="card">' + resultado.rec.map(r => '<div class="rec"><b>' + esc(r.n) + '</b><span>' + fmt(r.kg) + ' kg <small class="hint">(antes ' + fmt(r.anterior) + ')</small></span></div>').join('') + '</div>' : '') +
      '<div style="margin-top:16px"><button class="btn primary" id="btn-ok" type="button">Concluir</button></div>';
  }

  function vSemana() {
    const ini = E.weekStart(hoje), pl = plano();
    let h = '<h1>Semana</h1><div class="two"><div class="stack-sm" style="margin-top:12px">';
    for (let i = 0; i < 7; i++) {
      const d = E.addDays(ini, i), its = S().agenda.filter(a => a.data === d);
      h += '<div class="card"><div class="row" style="justify-content:space-between"><b>' + DOWL[E.dow(d)] + ' ' + dm(d) + '</b>' + (d === hoje ? '<span class="tag">hoje</span>' : '') + '</div>';
      if (!its.length) h += '<p class="hint">Dia livre</p>';
      its.forEach(a => {
        const nm = pl[a.dia_plano] ? pl[a.dia_plano].letter + ' · ' + pl[a.dia_plano].name : 'Treino';
        const st = { feito: '✓ feito', faltou: '✕ faltou', planejado: '● planejado' }[a.status];
        h += '<div class="row" style="justify-content:space-between;margin-top:6px"><span>' + esc(nm) + (a.reposicao ? ' <span class="tag">reposição</span>' : '') + (a.extra ? ' <span class="tag">extra</span>' : '') + '<br><span class="hint">' + st + (a.nota ? ' · ' + esc(a.nota) : '') + '</span></span>' +
          (a.status === 'planejado' && a.data >= hoje ? '<button class="btn sm" data-mover="' + a.data + '" type="button">Mover</button>' : '') + '</div>';
      });
      h += '</div>';
    }
    h += '</div><div class="card" style="margin-top:12px"><h3>Músculos da semana</h3><p class="hint">Vermelho: treinado. Contorno pontilhado: planejado e ainda não feito.</p>' + corpos(nivelSemana(), planejadosSemana()) + '</div></div>';
    return h;
  }
  function corpos(niveis, planejados) {
    const sx = P().sexo, ck = B.checklist(niveis, planejados);
    return '<div class="bodies">' + B.svg(sx, 'frente', niveis, planejados) + B.svg(sx, 'costas', niveis, planejados) + '</div><div class="chk">' +
      ck.map(c => '<div><span class="dot ' + (c.nivel ? 'n' + c.nivel : c.planejado ? 'p' : '') + '"></span>' + c.nome + '</div>').join('') + '</div>';
  }
  /* escolher por qual treino do plano começar: só aparece se os treinos trabalham músculos diferentes entre si */
  const gruposDe = d => [...new Set(d.items.filter(i => i.ex.g !== 'cardio').map(i => i.ex.g))];
  const podeEscolherInicio = pl => pl.length > 1 && new Set(pl.map(d => gruposDe(d).sort().join())).size > 1;
  function sheetComecar() {
    const pl = plano(), sx = P().sexo;
    const ontem = S().agenda.find(a => a.data === E.addDays(hoje, -1) && a.status === 'feito'), gOntem = ontem && pl[ontem.dia_plano] ? gruposDe(pl[ontem.dia_plano]) : [];
    $('#sheet-in').innerHTML = '<div class="row" style="justify-content:space-between"><h2 style="margin:0">Começar por qual treino?</h2><button class="btn sm" id="sheet-x" type="button">Fechar</button></div>' +
      '<p class="hint">A sequência dos próximos treinos é refeita a partir do que você escolher. O que já foi feito não muda.</p><div class="stack-sm">' +
      pl.map((d, i) => { const g = gruposDe(d), rep = g.some(x => gOntem.indexOf(x) >= 0);
        return '<button class="card" data-comecar="' + i + '" type="button" style="text-align:left;display:flex;gap:12px;align-items:center"><span style="width:56px;flex:none">' + B.svg(sx, 'frente', {}, g) + '</span><span><b>' + d.letter + ' · ' + esc(d.name) + '</b><br><small class="hint">' + g.map(x => esc(B.NOME[x])).join(', ') + '</small>' +
          (rep ? '<br><small class="hint">Trabalha músculos que você treinou ontem.</small>' : '') + '</span></button>'; }).join('') + '</div>';
    $('#sheet').hidden = false;
  }
  function sheetExtra() {
    const pl = plano(), sx = P().sexo, prox = S().agenda.find(a => a.status === 'planejado' && a.data > hoje), sug = prox ? prox.dia_plano : 0;
    $('#sheet-in').innerHTML = '<div class="row" style="justify-content:space-between"><h2 style="margin:0">Qual treino fazer hoje?</h2><button class="btn sm" id="sheet-x" type="button">Fechar</button></div>' +
      '<p class="hint">Hoje não estava marcado. Depois de fazer, os próximos dias marcados seguem a sequência a partir do treino seguinte.</p><div class="stack-sm">' +
      pl.map((d, i) => { const g = gruposDe(d);
        return '<button class="card" data-extra-dia="' + i + '" type="button" style="text-align:left;display:flex;gap:12px;align-items:center"><span style="width:56px;flex:none">' + B.svg(sx, 'frente', {}, g) + '</span><span><b>' + d.letter + ' · ' + esc(d.name) + '</b>' + (i === sug ? ' <span class="tag">próximo da sequência</span>' : '') + '<br><small class="hint">' + g.map(x => esc(B.NOME[x])).join(', ') + '</small></span></button>'; }).join('') + '</div>';
    $('#sheet').hidden = false;
  }
  function sheetMover(data) {
    const livres = []; for (let i = 0; i <= 14; i++) { const d = E.addDays(hoje, i); if (d !== data && !S().agenda.some(a => a.data === d && (a.status === 'planejado' || a.status === 'feito'))) livres.push(d); }
    $('#sheet-in').innerHTML = '<div class="row" style="justify-content:space-between"><h2 style="margin:0">Mover treino</h2><button class="btn sm" id="sheet-x" type="button">Fechar</button></div><p class="hint">Escolha um dia livre para o treino de ' + dm(data) + '.</p><div class="chips">' +
      livres.map(d => '<button class="chip" data-novo="' + d + '" data-de="' + data + '" type="button"><b>' + DOW[E.dow(d)] + ' ' + dm(d) + '</b></button>').join('') + '</div>';
    $('#sheet').hidden = false;
  }

  function chartPeso(pesos) {
    const l = pesos.slice(-12); if (l.length < 2) return '<p class="hint">Registre o peso pelo menos 2 vezes para ver o gráfico.</p>';
    const W = 320, H = 150, pd = 24, vs = l.map(p => p.peso_kg), mn = Math.min.apply(null, vs), mx = Math.max.apply(null, vs), rg = Math.max(mx - mn, 1);
    const x = i => pd + (W - pd * 2) * i / (l.length - 1), y = v => H - 28 - (H - 56) * (v - mn) / rg;
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Gráfico do peso corporal"><polyline class="ln" points="' + l.map((p, i) => x(i).toFixed(1) + ',' + y(p.peso_kg).toFixed(1)).join(' ') + '"/>' +
      l.map((p, i) => '<circle class="pt" cx="' + x(i).toFixed(1) + '" cy="' + y(p.peso_kg).toFixed(1) + '" r="3.5"/>' + (i === 0 || i === l.length - 1 ? '<text class="vl" x="' + x(i).toFixed(1) + '" y="' + (y(p.peso_kg) - 9).toFixed(1) + '" text-anchor="middle">' + fmt(p.peso_kg) + '</text>' : '') + '<text class="lb" x="' + x(i).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' + dm(p.data) + '</text>').join('') + '</svg>';
  }
  function chartVol(ss) {
    const l = ss.slice(-8); if (!l.length) return '';
    const W = 320, H = 160, T = 24, Bt = 24, pd = 10, mx = Math.max(1, Math.max.apply(null, l.map(s => s.volume_kg))), st = (W - pd * 2) / l.length, bw = Math.min(30, st * 0.62);
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Volume por treino"><line class="ax" x1="' + pd + '" x2="' + (W - pd) + '" y1="' + (H - Bt) + '" y2="' + (H - Bt) + '"/>' + l.map((s, i) => {
      const h = (H - T - Bt) * s.volume_kg / mx, x = pd + st * i + (st - bw) / 2, y = H - Bt - h;
      return '<rect class="bar' + (i === l.length - 1 ? ' last' : '') + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(h, 1).toFixed(1) + '" rx="3"/><text class="vl" x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 5).toFixed(1) + '" text-anchor="middle">' + fmtK(s.volume_kg) + '</text><text class="lb" x="' + (x + bw / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' + dm(s.data) + '</text>';
    }).join('') + '</svg>';
  }
  /* resumo de calorias gastas: semana, mês, total e últimas 6 semanas (estimativa, depende do peso informado) */
  function chartKcal(sems) {
    const W = 320, H = 150, T = 24, Bt = 24, pd = 10, mx = Math.max(1, Math.max.apply(null, sems.map(s => s.kcal))), st = (W - pd * 2) / sems.length, bw = Math.min(30, st * 0.62);
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Calorias gastas por semana, últimas 6 semanas"><line class="ax" x1="' + pd + '" x2="' + (W - pd) + '" y1="' + (H - Bt) + '" y2="' + (H - Bt) + '"/>' + sems.map((s, i) => {
      const h = (H - T - Bt) * s.kcal / mx, x = pd + st * i + (st - bw) / 2, y = H - Bt - h;
      return '<rect class="bar' + (i === sems.length - 1 ? ' last' : '') + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(h, 1).toFixed(1) + '" rx="3"/>' +
        (s.kcal ? '<text class="vl" x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 5).toFixed(1) + '" text-anchor="middle">' + fmt(s.kcal) + '</text>' : '') + '<text class="lb" x="' + (x + bw / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' + dm(s.semana) + '</text>';
    }).join('') + '</svg>';
  }
  function calCard(ss) {
    if (!ss.length) return '';
    const c = E.resumoCalorias(ss, hoje), fx = r => (r.treinos ? 'entre ' + fmt(r.min) + ' e ' + fmt(r.max) + ' kcal' : 'sem treino com peso informado');
    return '<h2>Calorias gastas</h2><div class="card"><div class="stats">' +
      '<div class="stat"><b>≈ ' + fmt(c.semana.kcal) + '</b><span>nesta semana (' + c.semana.treinos + ' treino' + (c.semana.treinos === 1 ? '' : 's') + ')</span></div>' +
      '<div class="stat"><b>≈ ' + fmt(c.mes.kcal) + '</b><span>neste mês (' + c.mes.treinos + ')</span></div>' +
      '<div class="stat"><b>≈ ' + fmt(c.total.kcal) + '</b><span>no total (' + c.total.treinos + ')</span></div>' +
      '<div class="stat"><b>≈ ' + fmt(c.mediaPorTreino) + '</b><span>em média por treino</span></div></div>' +
      '<p class="hint" style="margin-top:10px">Neste mês: ' + fx(c.mes) + '. É uma <b>estimativa</b> (MET × peso × tempo) com variação de 20 a 30%. Calorias gastas no treino não são o mesmo que gordura perdida.</p>' +
      (c.semana.treinos ? compararHTML(E.equivalenciaComida(c.semana.kcal, c.semana.min, 'sem' + E.weekStart(hoje)), 'nesta semana', false) : '') +
      (c.mes.treinos ? compararHTML(E.equivalenciaComida(c.mes.kcal, c.mes.min, 'mes' + hoje.slice(0, 7)), 'neste mês') : '') +
      '<div style="margin-top:10px">' + chartKcal(c.semanas) + '</div>' +
      (c.semPeso ? '<p class="hint" style="margin-top:8px">' + c.semPeso + ' treino(s) ficaram de fora porque o peso não estava informado. Registre seu peso para os próximos entrarem na conta.</p>' : '') + '</div>';
  }
  /* quadro de peso: gráfico, registro e tabela com a variação entre pesagens; IMC com texto leve (só se houver altura) */
  function pesoCardHTML(pw) {
    if (pesoTravado()) return '<div class="card" style="margin-top:12px"><h3>Peso corporal</h3><p class="hint">Protegido por PIN. Digite o PIN para ver o peso, o IMC e o quadro.</p><div class="row" style="margin-top:8px"><input type="password" id="pin-in" inputmode="numeric" maxlength="4" autocomplete="off" style="max-width:120px" placeholder="PIN"><button class="btn sm" id="btn-pin-abrir" type="button">Ver</button></div></div>';
    if (pesoOculto()) return '<div class="card" style="margin-top:12px"><h3>Peso corporal</h3><p class="hint">Escondido a seu pedido. Para mostrar de novo, desmarque a opção no Perfil.</p></div>';
    const ps = S().pesos, aj = (P() && P().ajustes) || {}, v = E.imc(pw, aj.altura_cm), f = v == null ? null : E.faixaImc(v, E.idadeAprox(aj.nasc_ano, hoje));
    let h = '<div class="card" style="margin-top:12px"><h3>Peso corporal</h3><p class="hint">' + (pw ? 'Último: ' + fmt(pw) + ' kg' : 'Sem registro ainda') + '</p>' + chartPeso(ps) +
      '<div class="row" style="margin-top:10px"><input type="number" id="peso-in" inputmode="decimal" step="0.1" min="20" max="400" style="max-width:140px" placeholder="kg"><button class="btn sm" id="btn-peso" type="button">Salvar peso de hoje</button></div>';
    if (f) h += '<p style="margin-top:12px"><b>IMC ' + fmt(v) + '</b></p><p class="hint">' + esc(f.texto) + ' O IMC é só uma referência: não mede gordura e pode enganar em quem tem muito músculo.</p>';
    else if (pw) h += '<p class="hint" style="margin-top:12px">Quer ver o IMC? Informe sua altura no Perfil.</p>';
    if (ps.length) h += '<table class="tab-peso" style="width:100%;margin-top:12px;border-collapse:collapse"><thead><tr><th align="left">Data</th><th align="right">Peso</th><th align="right">Variação</th></tr></thead><tbody>' +
      ps.slice(-10).reverse().map((p, i, a) => { const ant = ps[ps.length - 1 - i - 1], d = ant ? p.peso_kg - ant.peso_kg : null; return '<tr><td>' + dm(p.data) + '</td><td align="right">' + fmt(p.peso_kg) + ' kg</td><td align="right">' + (d == null ? '–' : (d > 0 ? '+' : '') + fmt(Math.round(d * 10) / 10)) + '</td></tr>'; }).join('') + '</tbody></table>';
    return h + '</div>';
  }
  function vEvolucao() {
    const todas = S().sessoes.slice().sort((a, b) => (a.data < b.data ? -1 : 1)), ss = E.soForca(todas), best = {};
    ss.forEach(s => s.itens.forEach(it => { if (it.mode !== 'load') return; it.sets.forEach(st => { const b = best[it.id]; if (!b || st.kg > b.kg || (st.kg === b.kg && st.reps > b.reps)) best[it.id] = { n: it.n, kg: st.kg, reps: st.reps }; }); }));
    const rec = Object.keys(best).map(k => best[k]).sort((a, b) => b.kg - a.kg).slice(0, 8), pw = pesoAtual();
    let h = '<h1>Evolução</h1>' + pesoCardHTML(pw);
    h += '<div class="card" style="margin-top:12px"><h3>Carga por treino</h3>' + (ss.length ? chartVol(ss) : '<p class="hint">Finalize um treino para ver o gráfico.</p>') + '</div>' + calCard(todas) + aeroEvoHTML(todas);
    if (rec.length) h += '<h2>Recordes de carga</h2><div class="card">' + rec.map(r => '<div class="rec"><b>' + esc(r.n) + '</b><span>' + fmt(r.kg) + ' kg × ' + esc(r.reps) + '</span></div>').join('') + '</div>';
    if (ss.length) { // conquistas: sequência atual, dias no mês e tudo que já foi comemorado
      const seq = E.sequenciaAtual(ss, S().agenda), mesAtual = hoje.slice(0, 7), diasMes = new Set(ss.filter(s => s.data.slice(0, 7) === mesAtual).map(s => s.data)).size;
      const lista = E.conquistas(ss, S().agenda, P()).slice().reverse().slice(0, 12);
      h += '<h2>Conquistas</h2><div class="stats"><div class="stat"><b>' + seq + '</b><span>dia(s) de treino seguidos, sem faltar</span></div><div class="stat"><b>' + diasMes + '</b><span>dia(s) treinados neste mês</span></div></div>' +
        (lista.length ? '<div class="card" style="margin-top:12px">' + lista.map(c => '<div class="rec"><span style="font-weight:600">' + esc(c.texto.replace(/^Parabéns!\s*/, '')) + '</span><span class="hint" style="font-weight:400">' + dm(c.data) + '</span></div>').join('') + '</div>'
          : '<p class="hint" style="margin-top:8px">Próximos marcos: 5 dias seguidos, 10 dias no mês, uma semana fechada, 3 meses de treino.</p>');
    }
    if (ss.length) h += '<h2>Histórico</h2><div class="stack-sm">' + ss.slice().reverse().slice(0, histN).map(s => '<details class="hist"><summary><b>' + esc(s.nome) + '</b><span>' + dm(s.data) + ' · ' + fmtK(s.volume_kg) + '</span></summary><div style="padding-bottom:12px" class="hint">' +
      s.itens.map(it => '<div><b>' + esc(it.n) + '</b>: ' + it.sets.map(x => (it.mode === 'load' ? fmt(x.kg) + '×' : '') + esc(x.reps)).join(' · ') + '</div>').join('') + (s.data === hoje ? '<button class="btn sm" style="margin-top:10px" data-edsessao="' + esc(s.id) + '" type="button">Corrigir este treino (só hoje)</button>' : '<p class="hint" style="margin-top:8px">Treino de dias anteriores: só para consultar, não pode ser alterado.</p>') + '</div></details>').join('') + '</div>' +
      (ss.length > histN ? '<div style="margin-top:10px"><button class="btn sm" data-hist-mais="1" type="button">Ver treinos mais antigos</button></div>' : '');
    return h;
  }

  /* corrigir um treino já finalizado: cargas, repetições, remover/adicionar série; o resumo é recalculado */
  function vEditarSessao() {
    const s = S().sessoes.find(x => x.id === editSessao); if (!s || !editDraft || s.data !== hoje) { editSessao = null; editDraft = null; return vEvolucao(); }
    let h = '<button class="btn sm" id="btn-es-cancel" type="button">← Cancelar</button><div style="margin:12px 0"><div class="tag">Corrigir treino de ' + dm(s.data) + '</div><h1>' + esc(s.nome) + '</h1>' +
      '<p class="hint">Corrija cargas e repetições, ou remova uma série registrada por engano. Volume e calorias são recalculados.</p></div><div class="stack-sm">';
    editDraft.forEach((it, i) => {
      const load = it.mode === 'load', un = it.mode === 'time' ? 's' : it.mode === 'cardio' ? 'min' : 'reps';
      h += '<article class="card"><div class="ex-n">' + esc(it.n) + '</div><div class="sets">' + it.sets.map((st, j) =>
        '<div class="set' + (load ? '' : ' rep') + '"><span class="i">' + (j + 1) + '</span>' +
        (load ? '<div class="field"><input data-es="' + i + ',' + j + ',kg" type="text" inputmode="decimal" value="' + esc(st.kg) + '" aria-label="Carga em kg, série ' + (j + 1) + '"><u>kg</u></div>' : '') +
        '<div class="field"><input data-es="' + i + ',' + j + ',reps" type="text" inputmode="numeric" value="' + esc(st.reps) + '" aria-label="' + (load ? 'Repetições' : 'Valor') + ', série ' + (j + 1) + '"><u>' + un + '</u></div>' +
        '<button type="button" class="ck" data-esrm="' + i + ',' + j + '" aria-label="Remover série ' + (j + 1) + '">✕</button></div>').join('') + '</div>' +
        '<div class="row" style="margin-top:10px"><button class="btn sm" data-esadd="' + i + '" type="button">+ série</button></div></article>';
    });
    return h + '</div><div style="margin-top:16px"><button class="btn primary" id="btn-es-save" type="button">Salvar correção</button></div>';
  }
  function salvarEdicao() {
    const s = S().sessoes.find(x => x.id === editSessao); if (!s || !editDraft) return;
    if (s.data !== hoje) { editSessao = null; editDraft = null; toast('Treinos de dias anteriores não podem ser alterados.'); return render(); }
    const itens = []; let erro = '';
    editDraft.forEach(it => {
      const sets = it.sets.map(st => ({ kg: +String(st.kg == null ? 0 : st.kg).replace(',', '.') || 0, reps: +String(st.reps == null ? 0 : st.reps).replace(',', '.') || 0 })).filter(st => st.reps > 0 || st.kg > 0);
      sets.forEach(st => { if (st.kg < 0 || st.kg > 2000 || st.reps < 0 || st.reps > 10000) erro = 'Valor fora do limite (carga até 2.000 kg, repetições até 10.000).'; });
      if (sets.length) itens.push({ id: it.id, n: it.n, mode: it.mode, sets });
    });
    if (erro) return toast(erro);
    if (!itens.length) return toast('O treino precisa ter ao menos uma série. Para apagar tudo, use Perfil → Apagar meus dados.');
    const st = E.sessionStats(itens, s.duracao_min), peso = s.peso_kg || pesoAtual(), kc = E.sessionKcal(itens, s.duracao_min, peso);
    store.addSessao(Object.assign({}, s, { itens, volume_kg: st.volume, series: st.series, kcal: kc.kcal, kcal_min: kc.min || null, kcal_max: kc.max || null, peso_kg: peso || null, met: kc.met || null }));
    editSessao = null; editDraft = null; toast('Treino corrigido.'); render();
  }

  function vResumo() {
    const meses = [hoje.slice(0, 7), prevMes(hoje)]; if (!mesSel) mesSel = meses[0];
    const dados = { agenda: S().agenda, sessoes: S().sessoes, pesos: S().pesos }, r = E.resumoMes(mesSel, dados, hoje), sg = E.sugestao(r, P());
    const niv = {}; Object.keys(r.grupos).forEach(k => { niv[k] = E.nivelGrupo(r.grupos[k], 'mes'); });
    const dec = S().resumos[mesSel];
    let h = '<h1>Resumo do mês</h1><div class="chips" style="margin:12px 0">' + meses.map(m => '<button class="chip" data-mes="' + m + '" aria-pressed="' + (m === mesSel) + '" type="button"><b>' + m.slice(5) + '/' + m.slice(0, 4) + '</b></button>').join('') + '</div>' +
      '<div class="stats"><div class="stat"><b>' + r.doPlano + ' de ' + r.planejados + '</b><span>treinos feitos de planejados</span></div><div class="stat"><b>' + (r.adesao === null ? '–' : r.adesao + '%') + '</b><span>adesão</span></div>' +
      '<div class="stat"><b>' + r.faltas + '</b><span>faltas</span></div><div class="stat"><b>≈ ' + fmt(r.kcal) + '</b><span>kcal (estimativa)</span></div>' +
      '<div class="stat"><b>' + fmtK(r.volume) + '</b><span>carga total</span></div><div class="stat"><b>' + fmt(r.minutos) + ' min</b><span>tempo treinando</span></div>' +
      '<div class="stat"><b>' + (r.pesoIni == null || !pesoVisivel() ? '–' : fmt(r.pesoIni) + ' → ' + fmt(r.pesoFim)) + '</b><span>peso (kg)' + (r.variacao == null ? '' : ', variação ' + (r.variacao > 0 ? '+' : '') + fmt(r.variacao)) + '</span></div></div>' +
      '<p class="hint" style="margin-top:8px">Calorias são estimativa com variação de 20 a 30%.</p>' +
      '<h2>Equilíbrio entre músculos</h2><div class="card">' + corpos(niv, []) + '</div><h2>Sugestão do app</h2>';
    h += '<div class="card ' + (sg.tipo === 'alerta_peso' ? 'warn' : '') + '"><p>' + esc(sg.texto) + '</p><p class="hint" style="margin-top:6px">Sugestão baseada em regras simples. Não é prescrição médica nem de dieta.</p>';
    if (dec) h += '<p style="margin-top:10px"><b>' + (dec.aplicado ? 'Você aplicou este ajuste.' : 'Você dispensou este ajuste.') + '</b></p>';
    else if (sg.ajuste) h += '<div class="row" style="margin-top:10px"><button class="btn sm" id="btn-aplicar" type="button">Aplicar ajuste</button><button class="btn sm" id="btn-dispensar" type="button">Dispensar</button></div>';
    h += '</div>' + alimentacaoHTML();
    return h;
  }
  /* alimentação: referências gerais e educativas (sem dieta, sem calorias alvo). Os gramas de proteína só aparecem se o peso estiver visível. */
  function alimentacaoHTML() {
    const r = E.referenciasAlimentacao(P(), pesoVisivel() ? pesoAtual() : null);
    return '<h2>Alimentação e treino</h2><div class="card stack-sm"><p>' + esc(r.objetivo) + '</p>' +
      (r.proteina ? '<p><b>Proteína de referência para quem treina: ' + r.proteina.min + ' a ' + r.proteina.max + ' g por dia</b> (1,2 a 2,0 g por kg de peso).</p>' : '<p><b>Proteína de referência para quem treina: 1,2 a 2,0 g por kg de peso por dia.</b></p>') +
      '<ul class="hint" style="padding-left:18px;margin:0">' + r.itens.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' +
      '<p class="hint">' + esc(r.aviso) + ' Fontes: ACSM, Academy of Nutrition and Dietetics e Dietitians of Canada (2016); ISSN (2017); AASM e Sleep Research Society (2015).</p></div>';
  }
  function aplicarAjuste(mes, aplicar) {
    const r = E.resumoMes(mes, { agenda: S().agenda, sessoes: S().sessoes, pesos: S().pesos }, hoje), sg = E.sugestao(r, P());
    if (aplicar && sg.ajuste) {
      const p = Object.assign({}, P(), { ajustes: Object.assign({ sets: 0, cardio: 0 }, P().ajustes) }), a = sg.ajuste;
      if (a.sets) p.ajustes.sets = Math.min(6, p.ajustes.sets + a.sets); if (a.cardio) p.ajustes.cardio = Math.min(6, p.ajustes.cardio + a.cardio); // teto igual ao que a validação aceita
      if (a.dias_menos) { p.dias_semana = p.dias_semana.slice(); p.dias_semana.sort((x, y) => x - y).pop(); store.setPerfil(p); store.setAgenda(E.refazAgendaFutura(S().agenda, p, hoje)); }
      else store.setPerfil(p);
    }
    store.setResumo(mes, { aplicado: !!aplicar, ajuste: sg.ajuste || null });
    toast(aplicar ? 'Ajuste aplicado.' : 'Ajuste dispensado.');
  }

  function vPerfil() {
    if (!pform) pform = JSON.parse(JSON.stringify(P()));
    return '<h1>Perfil</h1><div class="card stack" style="margin-top:12px"><label class="fs"><span class="tag">Seu nome</span><input type="text" id="p-nome" maxlength="40" value="' + esc(pform.nome) + '"></label>' + formHTML(pform) +
      '<div class="row"><label class="fs"><span class="tag">Altura em cm (opcional, para o IMC)</span><input type="number" id="f-altura" inputmode="numeric" min="100" max="230" value="' + esc((pform.ajustes && pform.ajustes.altura_cm) || '') + '"></label>' +
      '<label class="fs"><span class="tag">Ano de nascimento (opcional)</span><input type="number" id="f-nasc" inputmode="numeric" min="1900" max="' + (+hoje.slice(0, 4) - 5) + '" value="' + esc((pform.ajustes && pform.ajustes.nasc_ano) || '') + '"></label></div>' +
      '<label class="check" for="f-peso-ocultar"><input type="checkbox" id="f-peso-ocultar"' + (pesoOculto() ? ' checked' : '') + '><span>Esconder meu peso, IMC e quadro de peso na tela Evolução. Você pode mostrar de novo quando quiser.</span></label>' +
      '<div class="card stack-sm"><b>PIN do peso (opcional)</b><p class="hint">Com PIN, o peso, o IMC e o quadro só aparecem depois de digitar 4 números. O PIN fica só neste aparelho. Se esquecer, saia da conta e entre de novo: o PIN é apagado e seus dados continuam salvos.</p>' +
      (pinReg() ? '<div class="row"><button class="btn sm" id="btn-pin-travar" type="button">Travar de novo</button><button class="btn sm danger" id="btn-pin-tirar" type="button">Remover PIN</button></div>' + (pinLiberado() ? '' : '<p class="hint">Digite o PIN na tela Evolução para liberar.</p>')
        : '<div class="row"><input type="password" id="pin-novo" inputmode="numeric" maxlength="4" autocomplete="off" style="max-width:120px" placeholder="4 números"><button class="btn sm" id="btn-pin-criar" type="button">Criar PIN</button></div>') + '</div>' +
      '<label class="check" for="f-comida"><input type="checkbox" id="f-comida"' + (comidaLigada() ? ' checked' : '') + '><span>Mostrar comparações com comida (por exemplo, "equivale a uma fatia de bolo"). É só uma referência de energia, não é dieta. Desmarque para esconder.</span></label>' +
      '<label class="check" for="f-lembrete"><input type="checkbox" id="f-lembrete"' + (lembreteLigado() ? ' checked' : '') + '><span>Mostrar uma mensagem na tela Hoje quando eu voltar ao app depois de 3 dias ou mais sem abrir. Só aparece dentro do app, não é notificação no celular.</span></label>' +
      '<button class="btn primary" id="btn-salvar-perfil" type="button">Atualizar plano</button><p class="hint">O histórico de treinos continua guardado. Só a agenda futura é refeita.</p></div>' +
      '<h2>Privacidade</h2><div class="card stack-sm"><p class="hint">' + (cloud ? 'Seu peso, seus treinos, seu plano e o e-mail da sua conta ficam guardados no Supabase, um serviço de nuvem contratado pelo Bruno, só para o uso deste grupo. O app não vende nem repassa seus dados. Os outros usuários não conseguem ver os seus, mas quem administra o projeto (Bruno) tecnicamente consegue. Para pedir uma cópia, correção ou exclusão da conta, fale com o Bruno. "Apagar meus dados" remove tudo do aparelho e da nuvem; a conta de login quem exclui é o Bruno.' : 'Seus dados ficam só neste aparelho.') + ' O backup é um texto com peso e treino: guarde-o com cuidado.</p></div>' +
      '<h2>Seus dados</h2><div class="card stack-sm"><p class="hint">' + (store.comNuvem() ? 'Seus dados são sincronizados com a sua conta.' : 'Modo prévia: os dados ficam só neste aparelho. Se trocar de aparelho ou limpar o navegador, use o backup.') + '</p>' +
      '<div class="row"><button class="btn sm" id="bk-copy" type="button">Copiar backup</button><button class="btn sm" id="bk-restore" type="button">Restaurar</button></div><textarea id="bk" placeholder="Cole aqui o backup para restaurar" aria-label="Texto do backup"></textarea>' +
      '<div class="row"><button class="btn sm danger" id="btn-wipe" type="button">Apagar meus dados</button>' + (cloud ? '<button class="btn sm" id="btn-sair" type="button">Sair da conta</button>' : '') + '</div></div><p class="hint" style="margin-top:14px">Aviso de saúde: este app não substitui médico, nutricionista ou treinador. O app não prescreve dieta.</p>';
  }

  /* ---------- anilhas ---------- */
  const PCOL = { 25: '#D3262E', 20: '#1F55C4', 15: '#C9970F', 10: '#2E8B4F', 5: '#8A8F99', 2.5: '#3A404A', 1.25: '#3A404A' };
  let barra = 20;
  function sheetAnilhas() {
    barra = P().sexo === 'f' ? 15 : 20;
    $('#sheet-in').innerHTML = '<div class="row" style="justify-content:space-between"><h2 style="margin:0">Anilhas</h2><button class="btn sm" id="sheet-x" type="button">Fechar</button></div><p class="hint">Quanto colocar em cada lado da barra.</p>' +
      '<label class="fs"><span class="tag">Carga total (kg)</span><input class="big" id="pl-total" inputmode="decimal" value="60"></label><div class="chips" id="pl-bar">' + [20, 15, 10].map(b => '<button class="chip" data-bar="' + b + '" aria-pressed="' + (b === barra) + '" type="button"><b>' + b + ' kg</b></button>').join('') + '</div><div id="pl-out" class="stack-sm"></div>';
    $('#sheet').hidden = false; anilhasOut();
  }
  function anilhasOut() {
    const t = parseFloat(String($('#pl-total').value).replace(',', '.')), r = E.platesFor(t, barra), o = $('#pl-out');
    if (r.err) { o.innerHTML = '<p class="hint">' + r.err + '</p>'; return; }
    o.innerHTML = (r.out.length ? '<div class="row">' + r.out.map(p => '<span class="pl" style="background:' + PCOL[p] + '">' + fmt(p) + '</span>').join('') + '</div><p class="hint">em cada lado</p>' : '<p class="hint">Só a barra.</p>') + (r.rest > 0 ? '<p class="hint">Faltam ' + fmt(r.rest) + ' kg para chegar exato (menor anilha: 1,25 kg).</p>' : '');
  }

  /* ---------- descanso ---------- */
  let restEnd = 0, restTimer = null;
  function startRest(sec) { if (!sec) return; restEnd = Date.now() + sec * 1000; $('#rest').hidden = false; tickRest(); clearInterval(restTimer); restTimer = setInterval(tickRest, 250); }
  function tickRest() {
    const left = Math.max(0, Math.ceil((restEnd - Date.now()) / 1000)); $('#rest-t').textContent = left > 0 ? mmss(left) : 'Pronto';
    if (left <= 0) { clearInterval(restTimer); try { if (navigator.vibrate) navigator.vibrate(200); } catch (e) { /* sem vibração */ } setTimeout(() => { if (Date.now() >= restEnd) $('#rest').hidden = true; }, 3000); }
  }


  /* ---------- contagem de calorias simples (só no aparelho; não é dieta) ---------- */
  const alimentoTxt = a => (a.modo === 'g' ? '100 g de ' + a.nome : E.qtdTexto(1, a)) + ' (≈ ' + (a.modo === 'g' ? a.kcal100 : a.kcalPorcao) + ' kcal)';
  function vCalorias() {
    const ref = S().refeicoes || {}, hojeL = ref[hoje] || [], tot = l => l.reduce((x, y) => x + y.kcal, 0);
    const gasto = S().sessoes.filter(s => s.data === hoje).reduce((x, s) => x + (s.kcal > 0 ? s.kcal : 0), 0);
    const dias = []; for (let i = 6; i >= 0; i--) { const d = E.addDays(hoje, -i); dias.push([d, tot(ref[d] || [])]); }
    return '<h1>Calorias</h1><div class="card" style="margin-top:12px"><div class="stats"><div class="stat"><b>' + fmt(tot(hojeL)) + '</b><span>kcal comidas hoje</span></div><div class="stat"><b>' + (gasto ? '≈ ' + fmt(gasto) : '–') + '</b><span>kcal gastas no treino hoje (estimativa)</span></div></div>' +
      '<p class="hint" style="margin-top:8px">Contagem simples. Não é dieta nem meta. As calorias do treino são estimativa; o gasto do dia inteiro é maior que isso.</p></div>' +
      '<div class="card stack-sm" style="margin-top:12px"><b>Adicionar o que você comeu</b><div class="row" style="flex-wrap:wrap"><input type="text" id="cal-nome" maxlength="60" placeholder="O que comeu (opcional)" style="flex:1;min-width:160px"><input type="number" id="cal-kcal" inputmode="numeric" min="1" max="5000" placeholder="kcal" style="max-width:110px"><button class="btn sm" id="btn-cal-add" type="button">Adicionar</button></div>' +
      '<div class="row" style="flex-wrap:wrap"><select id="cal-taco" aria-label="Alimento da tabela TACO" style="flex:1;min-width:200px">' + E.ALIMENTOS.map(x => '<option value="' + x.id + '">' + esc(alimentoTxt(x)) + '</option>').join('') + '</select><button class="btn sm" id="btn-cal-taco" type="button">Adicionar da tabela</button></div>' +
      '<p class="hint">Valores da tabela: TACO (Unicamp); a porção é uma medida caseira aproximada.</p></div>' +
      '<h2>Hoje</h2>' + (hojeL.length ? '<div class="card">' + hojeL.map(x => '<div class="rec"><span>' + esc(x.nome || 'Sem nome') + '</span><span>' + fmt(x.kcal) + ' kcal <button class="btn sm" data-cal-del="' + esc(x.id) + '" type="button" aria-label="Remover">✕</button></span></div>').join('') + '</div>' : '<p class="hint">Nada anotado hoje.</p>') +
      '<h2>Últimos 7 dias</h2><div class="card">' + dias.map(d => '<div class="rec"><span>' + dm(d[0]) + '</span><span>' + (d[1] ? fmt(d[1]) + ' kcal' : '–') + '</span></div>').join('') + '</div>' +
      '<p class="hint" style="margin-top:12px">Esses registros ficam só neste aparelho (não vão para a nuvem). Entram no backup do Perfil.</p>';
  }

  /* ---------- navegação ---------- */
  function navHTML() { return TABS.map(t => '<button type="button" data-tab="' + t[0] + '"' + (tab === t[0] && treinoDia === null && !resultado ? ' aria-current="page"' : '') + '><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[t[0]] + '</svg>' + t[1] + '</button>').join(''); }
  function render() {
    const has = !!P(), v = $('#view');
    $('#tabs').hidden = !has; $('#side').hidden = !has;
    if (!store) { v.innerHTML = vLogin(); return; }
    if (!has) { v.innerHTML = vOnb(); updateOnbCta(); return; }
    $('#tabs').innerHTML = navHTML(); $('#side').innerHTML = navHTML();
    v.innerHTML = resultado ? vResultado() : treinoDia !== null ? vTreino() : editSessao ? vEditarSessao() : { hoje: vHoje, semana: vSemana, evolucao: vEvolucao, resumo: vResumo, calorias: vCalorias, perfil: vPerfil }[tab]();
    const n = $('#net'); n.hidden = navigator.onLine !== false && !(store.comNuvem() && S().outbox.length); n.textContent = navigator.onLine === false ? 'Sem internet' : 'Sincronizando…';
  }

  document.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.matches('.chip[data-f],.chip[data-dia]')) return onChip(t);
    if (t.dataset.recusados) { if (t.dataset.recusados === 'reenviar') store.reenviarRecusados(); else store.descartarRecusados(); return render(); }
    if (t.dataset.calDel) { store.delRefeicao(hoje, t.dataset.calDel); return render(); }
    if (t.dataset.nivelSubir) { const p = Object.assign({}, P(), { nivel: t.dataset.nivelSubir, ajustes: Object.assign({ sets: 0, cardio: 0 }, P().ajustes, { nivel_desde: hoje }) }); store.setPerfil(p); toast('Nível atualizado para ' + E.NIVEL_NOME[p.nivel] + '. O plano já mudou.'); return render(); }
    if (t.dataset.nivelDepois) { gravarLS(chaveLS('nivel'), hoje.slice(0, 7) + '-' + t.dataset.nivelDepois); return render(); }
    if (t.dataset.blocoOk) { gravarLS(chaveLS('bloco'), t.dataset.blocoOk); return render(); }
    if (t.dataset.nuvemOk !== undefined) { store.limparAvisoNuvemVazia(); return render(); }
    if (t.dataset.lembreteAgora !== undefined) { gravarLS(chaveLS('lembrete'), hoje); return render(); }
    if (t.dataset.lembreteOff !== undefined) {
      store.setPerfil(Object.assign({}, P(), { ajustes: Object.assign({ sets: 0, cardio: 0 }, P().ajustes, { lembrete: false }) }));
      toast('Lembretes desligados. Para ligar de novo: Perfil.'); return render();
    }
    if (t.dataset.semcomida !== undefined) { // desliga as comparações com comida para esta pessoa
      store.setPerfil(Object.assign({}, P(), { ajustes: Object.assign({ sets: 0, cardio: 0 }, P().ajustes, { comida: false }) }));
      toast('Comparações com comida desligadas. Para ligar de novo: Perfil.'); return render();
    }
    if (t.dataset.histMais !== undefined) { histN += 12; return render(); }
    if (t.dataset.edsessao) { const s = S().sessoes.find(x => x.id === t.dataset.edsessao); if (!s) return; if (s.data !== hoje) return toast('Treinos de dias anteriores não podem ser alterados.'); editSessao = s.id; editDraft = JSON.parse(JSON.stringify(s.itens)); render(); return window.scrollTo(0, 0); }
    if (t.dataset.esrm) { const [i, j] = t.dataset.esrm.split(',').map(Number); editDraft[i].sets.splice(j, 1); return render(); }
    if (t.dataset.esadd) { const it = editDraft[+t.dataset.esadd], l = it.sets[it.sets.length - 1]; it.sets.push({ kg: l ? l.kg : '', reps: l ? l.reps : '' }); return render(); }
    if (t.dataset.tab) { tab = t.dataset.tab; treinoDia = null; resultado = null; editSessao = null; editDraft = null; if (tab === 'perfil') pform = null; render(); return window.scrollTo(0, 0); }
    if (t.dataset.abrir !== undefined) { treinoDia = +t.dataset.abrir; render(); return window.scrollTo(0, 0); }
    if (t.dataset.mover) return sheetMover(t.dataset.mover);
    if (t.dataset.comecarOutro !== undefined) return sheetComecar();
    if (t.dataset.aero !== undefined) return sheetAerobico(t.dataset.aero);
    if (t.dataset.extraHoje !== undefined) return sheetExtra();
    if (t.dataset.extraDia !== undefined) { extraHoje = true; treinoDia = +t.dataset.extraDia; $('#sheet').hidden = true; render(); return window.scrollTo(0, 0); }
    if (t.dataset.comecar !== undefined) { store.setAgenda(E.recomecarPor(S().agenda, P(), hoje, +t.dataset.comecar)); $('#sheet').hidden = true; toast('Sequência refeita a partir do treino escolhido.'); return render(); }
    if (t.dataset.novo) { const r = E.mover(S().agenda, t.dataset.de, t.dataset.novo); if (r.ok) { store.setAgenda(r.agenda); $('#sheet').hidden = true; toast('Treino movido.'); render(); } else toast(r.motivo); return; }
    if (t.dataset.mes) { mesSel = t.dataset.mes; return render(); }
    if (t.dataset.bar) { barra = +t.dataset.bar; document.querySelectorAll('#pl-bar .chip').forEach(b => b.setAttribute('aria-pressed', String(b === t))); return anilhasOut(); }
    if (t.classList.contains('ck')) return onCheck(t);
    switch (t.id) {
      case 'btn-login': entrarOuCriar(false); break;
      case 'btn-signup': entrarOuCriar(true); break;
      case 'btn-cal-add': {
        const k = Math.round(parseFloat(String($('#cal-kcal').value).replace(',', '.'))); if (!(k >= 1 && k <= 5000)) return toast('Digite as calorias, de 1 a 5000.');
        store.addRefeicao(hoje, { id: 'r' + Date.now(), nome: ($('#cal-nome').value || '').trim().slice(0, 60), kcal: k }); render(); break;
      }
      case 'btn-cal-taco': {
        const al = E.ALIMENTOS.find(x => x.id === $('#cal-taco').value); if (!al) return;
        store.addRefeicao(hoje, { id: 'r' + Date.now(), nome: alimentoTxt(al).replace(/ \(≈.*$/, ''), kcal: al.modo === 'g' ? al.kcal100 : al.kcalPorcao }); render(); break;
      }
      case 'btn-pin-criar': {
        const v = ($('#pin-novo').value || '').trim(); if (!/^\d{4}$/.test(v)) return toast('O PIN tem 4 números.');
        const sal = String(Date.now()) + Math.random();
        hashPin(v, sal).then(h => { gravarLS(chaveLS('pin'), JSON.stringify({ sal, h })); gravarLS(chaveLS('pinok'), '1'); toast('PIN criado.'); render(); }); break;
      }
      case 'btn-pin-abrir': {
        const v = ($('#pin-in').value || '').trim(), r = pinReg(); if (!r) return render();
        hashPin(v, r.sal).then(h => { if (h === r.h) { gravarLS(chaveLS('pinok'), '1'); render(); } else toast('PIN incorreto.'); }); break;
      }
      case 'btn-pin-travar': try { ls.removeItem(chaveLS('pinok')); } catch (err) { /* segue */ } render(); break;
      case 'btn-pin-tirar': if (!pinLiberado()) return toast('Digite o PIN na Evolução antes de remover.'); try { ls.removeItem(chaveLS('pin')); ls.removeItem(chaveLS('pinok')); } catch (err) { /* segue */ } toast('PIN removido.'); render(); break;
      case 'btn-sair':
        if (store.estado().outbox.length) return toast('Há dados que ainda não foram enviados. Conecte-se à internet antes de sair.');
        try { ls.removeItem(chaveLS('pin')); ls.removeItem(chaveLS('pinok')); } catch (err) { /* segue */ }
        cloud.sair().then(() => { store.limparLocal(); store = null; form = null; pform = null; render(); }); break; // sai e apaga a cópia deste aparelho (a nuvem continua com os dados)
      case 'btn-start': {
        const v = E.validarPerfil(form); if (!v.ok) return;
        const p = { id: 'me', nome: form.nome.trim(), sexo: form.sexo, objetivo: form.objetivo, nivel: form.nivel, equip: form.equip, enfase: form.enfase, dias_semana: form.dias_semana.slice().sort((a, b) => a - b), auto_remarcar: form.auto_remarcar !== false, ajustes: { sets: 0, cardio: 0 }, inicio: hoje, ack: true };
        store.setPerfil(p); store.setAgenda(E.recomecarPor(E.genAgenda(p, hoje, 4), p, hoje, form.comecar || 0)); if (+form.peso > 0) store.addPeso(hoje, +form.peso);
        form = null; tab = 'hoje'; reconciliar(); render(); window.scrollTo(0, 0); break;
      }
      case 'btn-voltar': extraHoje = false; treinoDia = null; render(); break;
      case 'btn-fim': finalizar(); break;
      case 'btn-ok': resultado = null; tab = 'hoje'; render(); break;
      case 'btn-es-cancel': editSessao = null; editDraft = null; render(); break;
      case 'btn-es-save': salvarEdicao(); break;
      case 'btn-aero-save': salvarAerobico(t.dataset.aeroId); break;
      case 'btn-plates': sheetAnilhas(); break;
      case 'sheet-x': $('#sheet').hidden = true; break;
      case 'rest-add': restEnd += 15000; tickRest(); clearInterval(restTimer); restTimer = setInterval(tickRest, 250); break;
      case 'rest-skip': clearInterval(restTimer); restEnd = 0; $('#rest').hidden = true; break;
      case 'btn-peso': { const v = parseFloat(String($('#peso-in').value).replace(',', '.')); if (!(v >= 20 && v <= 400)) return toast('Digite um peso entre 20 e 400 kg.'); store.addPeso(hoje, v); toast('Peso salvo.'); render(); break; }
      case 'btn-peso-res': {
        const v = parseFloat(String($('#peso-res').value).replace(',', '.')); if (!(v >= 20 && v <= 400)) return toast('Digite um peso entre 20 e 400 kg.');
        store.addPeso(hoje, v); const s = Object.assign({}, S().sessoes.find(x => x.id === resultado.id)), k = E.sessionKcal(s.itens, s.duracao_min, v);
        Object.assign(s, { kcal: k.kcal, kcal_min: k.min, kcal_max: k.max, peso_kg: v, met: k.met }); store.addSessao(s); render(); break;
      }
      case 'btn-aplicar': aplicarAjuste(mesSel, true); render(); break;
      case 'btn-dispensar': aplicarAjuste(mesSel, false); render(); break;
      case 'btn-salvar-perfil': {
        pform.nome = ($('#p-nome').value || '').trim(); pform.auto_remarcar = $('#f-auto').checked;
        pform.ajustes = Object.assign({ sets: 0, cardio: 0 }, pform.ajustes); if ($('#f-comida').checked) delete pform.ajustes.comida; else pform.ajustes.comida = false;
        if ($('#f-lembrete').checked) delete pform.ajustes.lembrete; else pform.ajustes.lembrete = false;
        if ($('#f-peso-ocultar').checked) pform.ajustes.peso = false; else delete pform.ajustes.peso;
        const alt = parseInt($('#f-altura').value, 10), nas = parseInt($('#f-nasc').value, 10);
        if ($('#f-altura').value && !(alt >= 100 && alt <= 230)) return toast('Altura entre 100 e 230 cm.');
        if ($('#f-nasc').value && !(nas >= 1900 && nas <= +hoje.slice(0, 4) - 5)) return toast('Confira o ano de nascimento.');
        if (alt) pform.ajustes.altura_cm = alt; else delete pform.ajustes.altura_cm;
        if (nas) pform.ajustes.nasc_ano = nas; else delete pform.ajustes.nasc_ano;
        const v = E.validarPerfil(Object.assign({}, pform, { ack: true })); if (!v.ok) return toast(v.erros[0]);
        const antes = P().dias_semana.slice().sort().join(), depois = pform.dias_semana.slice().sort().join();
        pform.dias_semana.sort((a, b) => a - b); store.setPerfil(pform);
        if (antes !== depois) store.setAgenda(E.refazAgendaFutura(S().agenda, pform, hoje));
        pform = null; reconciliar(); tab = 'hoje'; render(); toast('Plano atualizado.'); window.scrollTo(0, 0); break;
      }
      case 'bk-copy': { const ta = $('#bk'), txt = store.exportar(); ta.value = txt; try { navigator.clipboard.writeText(txt).then(() => toast('Backup copiado.')).catch(() => { ta.select(); toast('Selecione o texto e copie.'); }); } catch (err) { ta.select(); toast('Selecione o texto e copie.'); } break; }
      case 'bk-restore': try { store.importar($('#bk').value); pform = null; reconciliar(); tab = 'hoje'; render(); toast('Backup restaurado.'); } catch (err) { toast('Backup inválido. Cole o texto completo.'); } break;
      case 'btn-wipe':
        if (!wipe) { wipe = true; t.textContent = 'Toque de novo para apagar tudo'; setTimeout(() => { wipe = false; if (t.isConnected) t.textContent = 'Apagar meus dados'; }, 4000); } else { wipe = false; store.apagarTudo().then(r => { if (!r.ok) return toast(r.erro); form = null; pform = null; toast('Seus dados foram apagados' + (cloud ? ' do aparelho e da nuvem.' : '.')); render(); }); }
        break;
    }
  });
  function onCheck(btn) {
    const el = btn.closest('.set'), ex = el.dataset.ex, i = +el.dataset.i, dr = S().drafts[treinoDia], rows = dr && dr.ex[ex]; if (!rows) return;
    const row = rows[i], it = plano()[treinoDia].items.find(x => x.ex.id === ex);
    if (!row.done) {
      const okR = String(row.reps).trim() !== '', okK = it.rx.mode !== 'load' || String(row.kg).trim() !== '';
      if (!okR || !okK) { el.querySelectorAll('.field').forEach(f => f.classList.toggle('bad', !f.querySelector('input').value.trim())); return toast(it.rx.mode === 'load' ? 'Preencha a carga e as repetições.' : 'Preencha o valor da série.'); }
    }
    row.done = !row.done; el.classList.toggle('done', row.done); btn.setAttribute('aria-pressed', String(row.done)); store.setRascunho(treinoDia, dr);
    if (row.done) startRest(it.rx.rest);
  }
  /* digitar não re-renderiza (não rouba o foco) */
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'pl-total') return anilhasOut();
    if (t.id === 'f-nome') form.nome = t.value;
    else if (t.id === 'f-peso') form.peso = t.value;
    else if (t.id === 'f-comecar') form.comecar = +t.value || 0;
    else if (t.dataset.es) { const [i, j, f] = t.dataset.es.split(','); editDraft[+i].sets[+j][f] = t.value; }
    else if (t.matches('.set input')) {
      const el = t.closest('.set'), dr = S().drafts[treinoDia], rows = dr && dr.ex[el.dataset.ex]; if (!rows) return;
      const i0 = +el.dataset.i, k = t.dataset.k; rows[i0][k] = t.value; (rows[i0].auto = rows[i0].auto || {})[k] = false; t.closest('.field').classList.remove('bad');
      // preenche automaticamente as séries seguintes (só as que não foram feitas nem digitadas pela pessoa); falta só marcar "feito"
      for (let j = i0 + 1; j < rows.length; j++) {
        const r = rows[j]; if (r.done || (!(r.auto && r.auto[k]) && r[k] !== '')) continue;
        r[k] = t.value; (r.auto = r.auto || {})[k] = true;
        const inp = document.querySelector('.set[data-ex="' + el.dataset.ex + '"][data-i="' + j + '"] input[data-k="' + k + '"]'); if (inp) inp.value = t.value;
      }
      store.setRascunho(treinoDia, dr);
    }
  });
  document.addEventListener('change', e => {
    if (e.target.id === 'ack') { form.ack = e.target.checked; updateOnbCta(); }
    if (e.target.id === 'f-auto') (form && $('#onb') ? form : pform).auto_remarcar = e.target.checked;
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#sheet').hidden = true; });
  $('#sheet').addEventListener('click', e => { if (e.target === $('#sheet')) $('#sheet').hidden = true; });

  /* ao voltar o foco / reconectar: reconcilia e sincroniza, sem redesenhar enquanto a pessoa treina ou digita */
  function aoVoltar() {
    if (!store || !P()) return; reconciliar();
    const ativo = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (!ativo && treinoDia === null) render();
    store.sincronizar().then(r => { if (r && r.descartados) toast(r.descartados + ' item(ns) foram recusados pela nuvem e não foram salvos lá.'); return store.ler(); }).then(novo => { if (novo && !ativo && treinoDia === null) { reconciliar(); render(); } }).catch(() => { /* tenta de novo depois */ });
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) aoVoltar(); });
  window.addEventListener('online', aoVoltar);
  window.addEventListener('offline', () => { if (P()) render(); });

  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { /* app funciona sem */ });
  reconciliar(); render();
  if (store && cloud) aoVoltar(); // ao abrir: sobe o que ficou na fila e lê a nuvem (também é o que mantém o projeto Supabase ativo)
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.__carga = { get store() { return store; }, E, B }; // gancho de teste: só em localhost, nunca no site publicado
})();
