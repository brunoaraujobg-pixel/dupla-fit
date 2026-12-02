/* Dupla Fit — nuvem (Supabase) sem biblioteca: login por e-mail e senha + tabelas pelo PostgREST.
   Só usa a chave "anon". A proteção dos dados está nas políticas RLS do banco (schema.sql). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CargaCloud = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const CHAVES = { agenda: 'user_id,data,dia_plano', sessoes: 'user_id,id', pesos: 'user_id,data', resumos: 'user_id,mes', profiles: 'id' };

  function createCloud(o) {
    const base = String(o.url || '').replace(/\/+$/, ''), key = o.anon || '';
    const doFetch = o.fetch || (typeof fetch !== 'undefined' ? fetch.bind(globalThis) : null);
    const st = o.storage, SK = o.sessionKey || 'carga.auth', agora = o.now || (() => Date.now());
    let sess = lerSessao();

    function lerSessao() { try { const r = st && st.getItem(SK); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
    function gravar(s) { sess = s; try { if (s) st.setItem(SK, JSON.stringify(s)); else st.removeItem(SK); } catch (e) { /* segue em memória */ } }
    const norm = j => ({ access_token: j.access_token, refresh_token: j.refresh_token, expires_at: j.expires_at ? j.expires_at * 1000 : agora() + (j.expires_in || 3600) * 1000, user: { id: j.user && j.user.id, email: j.user && j.user.email } });

    async function http(method, path, opts) {
      opts = opts || {};
      const h = Object.assign({ apikey: key, 'Content-Type': 'application/json' }, opts.headers || {});
      if (opts.auth !== false && sess) h.Authorization = 'Bearer ' + sess.access_token;
      else if (!/^sb_/.test(key)) h.Authorization = 'Bearer ' + key; // chave nova (sb_publishable_...) não é JWT: vai só no cabeçalho apikey
      const r = await doFetch(base + path, { method, headers: h, body: opts.body === undefined ? undefined : JSON.stringify(opts.body) });
      let j = null; try { j = await r.json(); } catch (e) { /* sem corpo */ }
      return { status: r.status, ok: r.ok, json: j };
    }
    const msgErro = r => (r.json && (r.json.msg || r.json.error_description || r.json.message || r.json.error)) || ('Erro ' + r.status);

    async function entrar(email, senha) {
      const r = await http('POST', '/auth/v1/token?grant_type=password', { auth: false, body: { email, password: senha } });
      if (!r.ok) return { ok: false, erro: msgErro(r) };
      gravar(norm(r.json)); return { ok: true };
    }
    async function cadastrar(email, senha) {
      const r = await http('POST', '/auth/v1/signup', { auth: false, body: { email, password: senha } });
      if (!r.ok) return { ok: false, erro: msgErro(r) };
      if (!r.json || !r.json.access_token) return { ok: false, erro: 'Confirmação de e-mail ligada no Supabase. Desligue "Confirm email" (veja o LEIA-ME).' };
      gravar(norm(r.json)); return { ok: true };
    }
    let renovando = null; // uma renovação por vez: o refresh_token é de uso único, duas em paralelo derrubariam o login
    function renovar() { if (!renovando) renovando = renovar1().finally(() => { renovando = null; }); return renovando; }
    async function renovar1() {
      if (!sess || !sess.refresh_token) return false;
      try {
        const r = await http('POST', '/auth/v1/token?grant_type=refresh_token', { auth: false, body: { refresh_token: sess.refresh_token } });
        if (!r.ok) { if (r.status === 400 || r.status === 401 || r.status === 403) gravar(null); return false; } // sessão morta: pede login de novo
        gravar(norm(r.json)); return true;
      } catch (e) { return false; } // sem rede: tenta depois
    }
    async function sair() { try { if (sess) await http('POST', '/auth/v1/logout'); } catch (e) { /* sai mesmo assim */ } gravar(null); }

    const uid = () => sess && sess.user.id;

    /* local -> banco */
    function paraBanco(tabela, row) {
      const u = uid(), iso = ms => (ms ? new Date(ms).toISOString() : null);
      if (tabela === 'profiles') return { id: u, nome: row.nome || '', sexo: row.sexo, objetivo: row.objetivo, nivel: row.nivel, equip: row.equip, enfase: row.enfase || 'auto', dias_semana: row.dias_semana, auto_remarcar: row.auto_remarcar !== false, ajustes: row.ajustes || { sets: 0, cardio: 0 }, inicio: row.inicio, peso_meta: row.peso_meta == null ? null : row.peso_meta, ack: !!row.ack };
      if (tabela === 'agenda') return { user_id: u, data: row.data, dia_plano: row.dia_plano, status: row.status, reposicao: !!row.reposicao, origem: row.origem || null, extra: !!row.extra, nota: row.nota || null };
      if (tabela === 'sessoes') return { id: row.id, user_id: u, data: row.data, dia_plano: row.dia_plano, nome: row.nome, inicio_em: iso(row.inicio_em), fim_em: iso(row.fim_em), duracao_min: row.duracao_min, volume_kg: row.volume_kg, series: row.series, kcal: row.kcal == null ? null : row.kcal, peso_kg: row.peso_kg == null ? null : row.peso_kg, met: row.met || null, itens: row.itens || [] };
      if (tabela === 'pesos') return { user_id: u, data: row.data, peso_kg: row.peso_kg };
      if (tabela === 'resumos') return { user_id: u, mes: row.mes, aplicado: !!row.aplicado, ajuste: row.ajuste || null };
      throw new Error('tabela desconhecida: ' + tabela);
    }
    /* banco -> local */
    function doBanco(tabela, r) {
      if (tabela === 'profiles') return Object.assign({}, r);
      if (tabela === 'sessoes') return Object.assign({}, r, { inicio_em: r.inicio_em ? Date.parse(r.inicio_em) : null, fim_em: r.fim_em ? Date.parse(r.fim_em) : null, volume_kg: r.volume_kg == null ? null : +r.volume_kg, peso_kg: r.peso_kg == null ? null : +r.peso_kg });
      if (tabela === 'pesos') return { data: r.data, peso_kg: +r.peso_kg };
      if (tabela === 'agenda') return { data: r.data, dia_plano: r.dia_plano, status: r.status, reposicao: r.reposicao, origem: r.origem, extra: r.extra, nota: r.nota };
      return r;
    }

    function classificar(r) {
      if (r.ok) return { ok: true };
      if (r.status === 408 || r.status === 429 || r.status >= 500) return { transient: true };
      return { permanent: true, motivo: msgErro(r) }; // 400, 403, 404, 409, 422...
    }
    async function enviarUma(item) {
      if (item.op === 'delete') {
        const q = Object.keys(item.row).map(k => k + '=eq.' + encodeURIComponent(item.row[k])).join('&');
        return http('DELETE', '/rest/v1/' + item.tabela + '?user_id=eq.' + uid() + '&' + q, { headers: { Prefer: 'return=minimal' } });
      }
      return http('POST', '/rest/v1/' + item.tabela + '?on_conflict=' + CHAVES[item.tabela], { headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: paraBanco(item.tabela, item.row) });
    }

    const transport = {
      async send(item) {
        if (!sess) return { transient: true, auth: true }; // sem login: mantém na fila
        if (sess.expires_at && sess.expires_at - agora() < 60000) await renovar();
        if (!sess) return { transient: true, auth: true };
        let r;
        try { r = await enviarUma(item); } catch (e) { return { transient: true }; }
        if (r.status === 401) {
          if (!(await renovar())) return { transient: true, auth: true };
          try { r = await enviarUma(item); } catch (e) { return { transient: true }; }
          if (r.status === 401) return { transient: true, auth: true };
        }
        return classificar(r);
      },
      /* Apaga as linhas da pessoa nas 5 tabelas (a RLS já limita ao dono). A conta de login em si só o administrador remove no painel. */
      async apagarTudo() {
        if (!sess) return { ok: false, erro: 'Entre na conta para apagar os dados da nuvem.' };
        if (sess.expires_at && sess.expires_at - agora() < 60000) await renovar();
        if (!sess) return { ok: false, erro: 'Sessão expirada. Entre de novo.' };
        for (const t of ['agenda', 'sessoes', 'pesos', 'resumos', 'profiles']) {
          let r;
          try { r = await http('DELETE', '/rest/v1/' + t + '?' + (t === 'profiles' ? 'id' : 'user_id') + '=eq.' + uid(), { headers: { Prefer: 'return=minimal' } }); }
          catch (e) { return { ok: false, erro: 'Sem internet. Não foi possível apagar na nuvem.' }; }
          if (!r.ok) return { ok: false, erro: 'A nuvem recusou apagar (' + t + '). Nada foi apagado do aparelho.' };
        }
        return { ok: true };
      },
      async pull() {
        if (!sess) return null;
        if (sess.expires_at && sess.expires_at - agora() < 60000) await renovar();
        const out = {};
        for (const t of ['profiles', 'agenda', 'sessoes', 'pesos', 'resumos']) {
          const r = await http('GET', '/rest/v1/' + t + '?select=*');
          if (!r.ok) throw new Error('leitura falhou: ' + t + ' ' + r.status);
          const rows = (r.json || []).map(x => doBanco(t, x));
          if (t === 'profiles') out.profile = rows[0] || null;
          else if (t === 'resumos') { out.resumos = {}; rows.forEach(x => { out.resumos[x.mes] = { aplicado: x.aplicado, ajuste: x.ajuste }; }); }
          else out[t] = rows;
        }
        return out;
      }
    };

    return { sessao: () => sess, entrar, cadastrar, sair, renovar, transport, _paraBanco: paraBanco };
  }

  return { createCloud };
});
