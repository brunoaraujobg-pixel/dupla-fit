/* Dupla Fit — dados. Local primeiro: toda gravação vai ao aparelho e entra na fila (outbox); depois sobe para a nuvem.
   Erro de rede = transitório (mantém na fila). Erro de permissão/validação = o item vai para "recusados" (guardado no aparelho,
   com aviso na tela); nada é apagado em silêncio. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CargaStore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const VAZIO = () => ({ v: 2, profile: null, agenda: [], sessoes: [], pesos: [], resumos: {}, drafts: {}, outbox: [], refeicoes: {}, recusados: [], avisoNuvemVazia: null, precisaLer: false });

  /* Validação de tudo que entra de fora (backup colado ou leitura da nuvem): tipo, faixa e tamanho. O que não passar é descartado.
     Assim nenhum texto estranho chega à tela, mesmo que alguém cole um backup alheio. */
  const DATA = /^\d{4}-\d{2}-\d{2}$/;
  const ANO_MIN = 2020; // o app é de 2026; datas fora de 2020..ano que vem são recusadas (evita laços enormes e dados absurdos)
  function dataValida(s) {
    if (typeof s !== 'string' || !DATA.test(s)) return false;
    const y = +s.slice(0, 4), m = +s.slice(5, 7), d = +s.slice(8, 10);
    if (y < ANO_MIN || y > new Date().getFullYear() + 1) return false;
    const t = new Date(Date.UTC(y, m - 1, d));
    return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d; // 2026-02-31 não passa
  }
  const num = (v, min, max) => (typeof v === 'number' && isFinite(v) && v >= min && v <= max ? v : null);
  const txt = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
  const inteiro = (v, min, max) => { const x = num(v, min, max); return x !== null && Math.floor(x) === x ? x : null; };
  function saneaSessao(s) {
    if (!s || typeof s !== 'object' || typeof s.id !== 'string' || !s.id || s.id.length > 40 || !dataValida(s.data) || inteiro(s.dia_plano, 0, 6) === null) return null;
    const itens = (Array.isArray(s.itens) ? s.itens : []).slice(0, 60).map(it => {
      if (!it || typeof it.id !== 'string' || !['load', 'reps', 'time', 'cardio'].includes(it.mode)) return null;
      const sets = (Array.isArray(it.sets) ? it.sets : []).slice(0, 40).map(x => (x && num(+x.kg, 0, 2000) !== null && num(+x.reps, 0, 10000) !== null ? { kg: +x.kg, reps: +x.reps } : null)).filter(Boolean);
      return { id: txt(it.id, 40), n: txt(it.n, 80), mode: it.mode, sets };
    }).filter(Boolean);
    const n = (v, min, max) => num(v == null ? null : +v, min, max);
    return { id: s.id, data: s.data, dia_plano: s.dia_plano, nome: txt(s.nome, 80), inicio_em: n(s.inicio_em, 0, 8.64e15), fim_em: n(s.fim_em, 0, 8.64e15),
      duracao_min: n(s.duracao_min, 0, 1440), volume_kg: n(s.volume_kg, 0, 1e7), series: n(s.series, 0, 1e5), kcal: n(s.kcal, 0, 1e5), kcal_min: n(s.kcal_min, 0, 1e5), kcal_max: n(s.kcal_max, 0, 1e5),
      peso_kg: n(s.peso_kg, 20, 400), met: s.met && typeof s.met === 'object' ? { musc: n(s.met.musc, 0, 30), cardio: n(s.met.cardio, 0, 30) } : null, itens };
  }
  function saneaPerfil(p) {
    if (!p || typeof p !== 'object') return null;
    const dias = [...new Set((Array.isArray(p.dias_semana) ? p.dias_semana : []).filter(d => inteiro(d, 0, 6) !== null))];
    if (!['f', 'm', 'n'].includes(p.sexo) || !['hip', 'emag', 'forca', 'cond'].includes(p.objetivo) || !['ini', 'int', 'ava'].includes(p.nivel) || !['g', 'h', 'c'].includes(p.equip) || dias.length < 2 || !dataValida(p.inicio)) return null;
    const aj = p.ajustes && typeof p.ajustes === 'object' ? p.ajustes : {};
    const extra = {};
    if (aj.comida === false) extra.comida = false;                 // comparações com comida desligadas
    if (aj.lembrete === false) extra.lembrete = false;             // lembrete de volta ao app desligado
    if (aj.peso === false) extra.peso = false;                     // esconder peso e IMC em todas as telas
    const alt = inteiro(aj.altura_cm, 100, 230); if (alt !== null) extra.altura_cm = alt;                       // para o IMC (opcional)
    const nas = inteiro(aj.nasc_ano, 1900, new Date().getFullYear() - 5); if (nas !== null) extra.nasc_ano = nas; // ano de nascimento (opcional)
    if (dataValida(aj.nivel_desde)) extra.nivel_desde = aj.nivel_desde;                                          // quando a pessoa subiu de nível
    return { id: txt(p.id, 40) || 'me', nome: txt(p.nome, 40), sexo: p.sexo, objetivo: p.objetivo, nivel: p.nivel, equip: p.equip, enfase: ['auto', 'lower', 'upper', 'bal'].includes(p.enfase) ? p.enfase : 'auto',
      dias_semana: dias.sort((a, b) => a - b), auto_remarcar: p.auto_remarcar !== false, ajustes: Object.assign({ sets: inteiro(aj.sets, 0, 6) || 0, cardio: inteiro(aj.cardio, 0, 6) || 0 }, extra), inicio: p.inicio, peso_meta: num(p.peso_meta, 20, 400), ack: !!p.ack };
  }
  function saneaRefeicoes(r) { // contagem de calorias: só no aparelho; data -> lista de { id, nome, kcal }
    const out = {}; if (!r || typeof r !== 'object') return out;
    Object.keys(r).slice(0, 120).forEach(dia => {
      if (!dataValida(dia) || !Array.isArray(r[dia])) return;
      const l = r[dia].slice(0, 60).map(x => (x && typeof x.id === 'string' && x.id.length <= 40 && num(+x.kcal, 1, 5000) !== null ? { id: x.id, nome: txt(x.nome, 60), kcal: Math.round(+x.kcal) } : null)).filter(Boolean);
      if (l.length) out[dia] = l;
    });
    return out;
  }
  function sanear(d) {
    const out = {};
    if ('profile' in d) out.profile = saneaPerfil(d.profile);
    const LIM = 5000; // teto de linhas por lista (um backup gigante só estouraria a cota do navegador)
    if (Array.isArray(d.agenda)) out.agenda = d.agenda.slice(0, LIM).map(a => (a && dataValida(a.data) && inteiro(a.dia_plano, 0, 6) !== null && ['planejado', 'feito', 'faltou'].includes(a.status)
      ? { data: a.data, dia_plano: a.dia_plano, status: a.status, reposicao: !!a.reposicao, origem: dataValida(a.origem) ? a.origem : null, extra: !!a.extra, nota: a.nota ? txt(a.nota, 200) : null } : null)).filter(Boolean);
    if (Array.isArray(d.sessoes)) out.sessoes = d.sessoes.slice(0, LIM).map(saneaSessao).filter(Boolean);
    if (Array.isArray(d.pesos)) out.pesos = d.pesos.slice(0, LIM).map(p => (p && dataValida(p.data) && num(+p.peso_kg, 20, 400) !== null ? { data: p.data, peso_kg: +p.peso_kg } : null)).filter(Boolean);
    if (d.refeicoes) out.refeicoes = saneaRefeicoes(d.refeicoes);
    if (d.resumos && typeof d.resumos === 'object') {
      out.resumos = {};
      Object.keys(d.resumos).forEach(m => { if (/^\d{4}-\d{2}$/.test(m)) { const r = d.resumos[m] || {}; out.resumos[m] = { aplicado: !!r.aplicado, ajuste: r.ajuste && typeof r.ajuste === 'object' ? { sets: inteiro(r.ajuste.sets, 0, 6) || undefined, cardio: inteiro(r.ajuste.cardio, 0, 6) || undefined, dias_menos: inteiro(r.ajuste.dias_menos, 0, 6) || undefined } : null }; } });
    }
    return out;
  }

  /* storage: objeto com getItem/setItem (localStorage no app; falso nos testes). transport: null (modo prévia) ou
     { send(item) -> {ok}|{transient:true}|{permanent:true, motivo}, pull() -> dados da nuvem } */
  function createStore(opts) {
    opts = opts || {};
    const KEY = opts.key || 'carga.v2';
    let mem = null, transport = opts.transport || null, sincronizando = false, lendo = false, escritas = 0, ultimaLeitura = 0, leituraOk = false;
    const ouvintes = [];

    function carregar() {
      try { const r = opts.storage && opts.storage.getItem(KEY); if (r) return Object.assign(VAZIO(), JSON.parse(r)); } catch (e) { /* cai para memória */ }
      return mem ? Object.assign(VAZIO(), mem) : VAZIO();
    }
    let S = carregar(), encerrado = false; // encerrado: depois de "Sair", nenhuma gravação em voo pode recriar os dados no aparelho
    function salvar() {
      if (encerrado) return;
      try { opts.storage.setItem(KEY, JSON.stringify(S)); } catch (e) { mem = S; }
      ouvintes.forEach(f => { try { f(S); } catch (e) { /* ouvinte não derruba o app */ } });
    }
    /* Envio automático (só quando o app liga autoSync): logo depois de gravar, espera um instante (junta várias gravações) e sobe a fila.
       Sem internet, o envio falha em silêncio e a fila fica guardada; o app tenta de novo ao voltar o foco/a conexão e ao abrir. */
    let timerSync = null;
    const agendarSync = () => {
      if (!opts.autoSync || !transport || encerrado) return;
      clearTimeout(timerSync);
      timerSync = setTimeout(() => { if (!encerrado) api.sincronizar().catch(() => { /* tenta de novo depois */ }); }, opts.atrasoSync == null ? 1500 : opts.atrasoSync);
    };
    const enfileira = (tabela, row) => { if (transport) { S.outbox.push({ tabela, op: 'upsert', row, ts: Date.now() }); escritas++; agendarSync(); } };
    const enfileirarTudo = () => {
      if (S.profile) enfileira('profiles', S.profile);
      S.agenda.forEach(a => enfileira('agenda', a));
      S.sessoes.forEach(x => enfileira('sessoes', x));
      S.pesos.forEach(p => enfileira('pesos', p));
      Object.keys(S.resumos).forEach(m => enfileira('resumos', Object.assign({ mes: m }, S.resumos[m])));
    };
    /* sessões e pesos só crescem (não há "excluir treino"): na leitura, o que existe só aqui é mantido e reenviado, em vez de apagado.
       A nuvem vence quando o mesmo item existe nos dois lados (ex.: treino corrigido em outro aparelho). */
    const unir = (local, nuvem, chave, tabela) => {
      const mapa = new Map(); nuvem.forEach(x => mapa.set(chave(x), x));
      local.forEach(x => { if (!mapa.has(chave(x))) { mapa.set(chave(x), x); enfileira(tabela, x); } });
      return [...mapa.values()];
    };

    const api = {
      estado: () => S,
      ouvir: f => { ouvintes.push(f); },
      comNuvem: () => !!transport,
      usarTransporte: t => { transport = t; },
      leituraOk: () => leituraOk, // houve pelo menos uma leitura bem-sucedida da nuvem nesta abertura do app

      setPerfil(p) { S.profile = p; enfileira('profiles', p); salvar(); },
      setAgenda(ag) {
        const chave = a => a.data + '|' + a.dia_plano;
        const antes = {}; S.agenda.forEach(a => { antes[chave(a)] = JSON.stringify(a); });
        const depois = {}; ag.forEach(a => { depois[chave(a)] = true; });
        if (transport) {
          S.agenda.forEach(a => { if (!depois[chave(a)]) { S.outbox.push({ tabela: 'agenda', op: 'delete', row: { data: a.data, dia_plano: a.dia_plano }, ts: Date.now() }); escritas++; } }); // linha que sumiu (ex.: treino movido)
          ag.forEach(a => { if (antes[chave(a)] !== JSON.stringify(a)) enfileira('agenda', a); }); // só o que mudou; upsert é idempotente
          agendarSync();
        }
        S.agenda = ag;
        salvar();
      },
      addSessao(s) { S.sessoes = S.sessoes.filter(x => x.id !== s.id).concat([s]); enfileira('sessoes', s); salvar(); },
      addPeso(data, kg) {
        S.pesos = S.pesos.filter(p => p.data !== data).concat([{ data, peso_kg: +kg }]).sort((a, b) => (a.data < b.data ? -1 : 1));
        enfileira('pesos', { data, peso_kg: +kg }); salvar();
      },
      setResumo(mes, r) { S.resumos[mes] = r; enfileira('resumos', Object.assign({ mes }, r)); salvar(); },
      /* contagem de calorias: fica só no aparelho (não vai para a nuvem); guarda os últimos 90 dias */
      addRefeicao(data, item) {
        const l = (S.refeicoes[data] || []).concat([item]); S.refeicoes[data] = l.slice(-60);
        const corte = Object.keys(S.refeicoes).sort().slice(0, -90); corte.forEach(k => { delete S.refeicoes[k]; });
        salvar();
      },
      delRefeicao(data, id) { const l = (S.refeicoes[data] || []).filter(x => x.id !== id); if (l.length) S.refeicoes[data] = l; else delete S.refeicoes[data]; salvar(); },
      setRascunho(dia, d) { if (d == null) delete S.drafts[dia]; else S.drafts[dia] = d; salvar(); }, // rascunho fica só no aparelho

      /* Itens que a nuvem recusou: ficam guardados (nada some) até a pessoa escolher tentar de novo ou descartar. */
      reenviarRecusados() {
        const l = S.recusados; S.recusados = [];
        l.forEach(x => { S.outbox.push({ tabela: x.tabela, op: x.op || 'upsert', row: x.row, ts: Date.now() }); });
        escritas++; agendarSync(); salvar();
      },
      descartarRecusados() { // some do aparelho também, senão a união da leitura o reenviaria e seria recusado de novo
        S.recusados.forEach(x => {
          if (x.tabela === 'sessoes') S.sessoes = S.sessoes.filter(s => s.id !== x.row.id);
          else if (x.tabela === 'pesos') S.pesos = S.pesos.filter(p => p.data !== x.row.data);
          else if (x.tabela === 'agenda') S.agenda = S.agenda.filter(a => !(a.data === x.row.data && a.dia_plano === x.row.dia_plano));
        });
        S.recusados = []; escritas++; salvar();
      },
      limparAvisoNuvemVazia() { S.avisoNuvemVazia = null; salvar(); },

      /* Apaga na nuvem primeiro; só limpa o aparelho se a nuvem confirmou (senão a leitura seguinte traria tudo de volta). */
      async apagarTudo() {
        if (transport && transport.apagarTudo) {
          let r; try { r = await transport.apagarTudo(); } catch (e) { r = { ok: false, erro: 'Sem internet. Não foi possível apagar na nuvem.' }; }
          if (!r || !r.ok) {
            S.apagando = true; salvar(); // a nuvem pode ter sido apagada em parte: trava a leitura (que traria o vazio por cima do aparelho) até concluir
            return { ok: false, erro: ((r && r.erro) || 'Não foi possível apagar na nuvem.') + ' A nuvem pode ter sido apagada em parte. Toque de novo em "Apagar meus dados" para concluir.' };
          }
        }
        escritas++; S = VAZIO(); salvar(); return { ok: true };
      },
      limparLocal() { encerrado = true; clearTimeout(timerSync); S = VAZIO(); mem = null; try { if (opts.storage && opts.storage.removeItem) opts.storage.removeItem(KEY); } catch (e) { /* segue */ } },
      exportar: () => JSON.stringify({ v: S.v, profile: S.profile, agenda: S.agenda, sessoes: S.sessoes, pesos: S.pesos, resumos: S.resumos, refeicoes: S.refeicoes }),
      importar(texto) {
        const o = JSON.parse(texto);
        if (!o || !Array.isArray(o.sessoes)) throw new Error('Backup inválido');
        const limpo = sanear(o);
        if (o.profile && !limpo.profile) throw new Error('Backup inválido');
        S = Object.assign(VAZIO(), limpo, { outbox: [] }); escritas++;
        enfileirarTudo(); // o que foi restaurado precisa subir, senão a próxima leitura da nuvem o substitui
        salvar();
      },

      /* sobe a fila; para no primeiro erro de rede (preserva a ordem) */
      async sincronizar() {
        if (!transport || sincronizando) return { enviados: 0, pendentes: S.outbox.length, recusados: S.recusados.length };
        sincronizando = true;
        let enviados = 0, novosRecusados = 0;
        try {
          while (S.outbox.length) {
            const item = S.outbox[0];
            let r;
            try { r = await transport.send(item); } catch (e) { r = { transient: true }; }
            if (r && r.ok) { S.outbox.shift(); enviados++; }
            else if (r && r.permanent) { S.recusados.push({ tabela: item.tabela, op: item.op || 'upsert', row: item.row, motivo: String(r.motivo || '').slice(0, 200), ts: Date.now() }); S.outbox.shift(); novosRecusados++; }
            else break; // transitório: mantém na fila
            salvar();
          }
          salvar();
        } finally { sincronizando = false; }
        if (!S.outbox.length && (S.precisaLer || opts.lerSempre) && !S.apagando) { if (await api.ler()) { S.precisaLer = false; salvar(); } }
        return { enviados, descartados: novosRecusados, recusados: S.recusados.length, pendentes: S.outbox.length };
      },

      /* leitura da nuvem. Só lê com a fila vazia (o que está na fila ainda não subiu e vale mais), sem itens recusados, sem outra leitura em
         andamento e respeitando o intervalo mínimo. Se a pessoa gravou algo durante a leitura, o resultado já está velho e é descartado. */
      async ler() {
        if (!transport || !transport.pull || S.apagando || lendo) return false;
        if (S.outbox.length || S.recusados.length) return false;
        if (opts.intervaloLeitura && Date.now() - ultimaLeitura < opts.intervaloLeitura) return false;
        lendo = true; const e0 = escritas;
        try {
          const d = await transport.pull();
          if (!d) return false;
          if (escritas !== e0 || S.outbox.length) return false;
          api._mesclar(d); ultimaLeitura = Date.now(); leituraOk = true; salvar();
          return true;
        } catch (e) { return false; } finally { lendo = false; }
      },
      _mesclar(bruto) {
        const d = sanear(bruto);
        const nuvemVazia = !d.profile && !(d.agenda && d.agenda.length) && !(d.sessoes && d.sessoes.length) && !(d.pesos && d.pesos.length);
        const temLocal = !!S.profile || S.agenda.length > 0 || S.sessoes.length > 0 || S.pesos.length > 0;
        if (nuvemVazia && temLocal) { // a nuvem veio vazia e o aparelho tem dados: mantém o aparelho, reenvia tudo e avisa na tela
          enfileirarTudo(); S.avisoNuvemVazia = Date.now(); return 'mantido';
        }
        if (d.profile) S.profile = d.profile;
        if (d.agenda) S.agenda = d.agenda;                                            // agenda: a nuvem manda (mover/apagar linha precisa valer)
        if (d.sessoes) S.sessoes = unir(S.sessoes, d.sessoes, x => x.id, 'sessoes');   // sessões e pesos: nunca apaga o que só existe aqui
        if (d.pesos) S.pesos = unir(S.pesos, d.pesos, p => p.data, 'pesos').sort((a, b) => (a.data < b.data ? -1 : 1));
        if (d.resumos) S.resumos = d.resumos;
        return 'ok';
      }
    };
    return api;
  }

  return { createStore, dataValida };
});
