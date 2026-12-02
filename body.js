/* Dupla Fit — boneco SVG vetorial (frente e costas, feminino e masculino). Cada músculo é uma forma própria, pintada de vermelho quando treinado. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Body = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const GRUPOS = [
    ['chest', 'Peito'], ['back', 'Costas'], ['shoulder', 'Ombros'], ['bi', 'Bíceps'], ['tri', 'Tríceps'],
    ['core', 'Abdômen'], ['glute', 'Glúteos'], ['quad', 'Quadríceps'], ['post', 'Posterior de coxa'], ['calf', 'Panturrilha']
  ];
  const NOME = {}; GRUPOS.forEach(g => { NOME[g[0]] = g[1]; });

  // medidas por sexo: ombro, cintura, quadril e coxa (metade da largura). Feminino: ombro estreito, cintura marcada, quadril largo.
  const MED = {
    m: { sh: 46, wa: 27, hi: 31, th: 15, ar: 8.5 },
    f: { sh: 37, wa: 20, hi: 37, th: 17, ar: 7 },
    n: { sh: 42, wa: 24, hi: 34, th: 16, ar: 8 }
  };

  const f1 = n => Math.round(n * 10) / 10;
  const mir = a => a.map(p => [200 - p[0], p[1]]);
  const C = 100;

  function paleta(nivel) { return ['var(--b0,#d9dde4)', '#f4a6a0', '#e0453c', '#a8221b'][nivel] || 'var(--b0,#d9dde4)'; }

  /* curva suave fechada passando pelos pontos (Catmull-Rom convertida em Bézier): contorno arredondado de músculo, sem quinas */
  function curva(p) {
    const n = p.length; let d = 'M' + f1(p[0][0]) + ' ' + f1(p[0][1]);
    for (let i = 0; i < n; i++) {
      const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
      d += 'C' + f1(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f1(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + f1(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f1(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f1(p2[0]) + ' ' + f1(p2[1]);
    }
    return d + 'Z';
  }
  const linha = p => 'M' + p.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L'); // traço aberto de definição

  function geo(sexo) {
    const m = MED[sexo] || MED.n;
    return { sh: m.sh, wa: m.wa, hi: m.hi, th: m.th, ar: m.ar, ax: C - m.sh - m.ar + 2, xl: C - m.hi * 0.5 };
  }

  /* tronco + pernas numa peça só, contorno suave; braços e cabeça à parte */
  function silhueta(sexo, attr) {
    const g = geo(sexo), c = C, xl = g.xl, th = g.th, A = attr;
    const lado = [[c - 7, 56], [c - g.sh + 8, 63], [c - g.sh + 1, 74], [c - g.sh + 3, 100], [c - g.wa - 3, 118], [c - g.wa, 152], [c - g.hi + 1, 190],
      [xl - th - 0.5, 236], [xl - th * 0.8, 280], [xl - th * 0.62, 304], [xl - th * 0.72, 334], [xl - th * 0.42, 372], [xl - th * 0.5, 392],
      [xl + th * 0.42, 393], [xl + th * 0.36, 372], [xl + th * 0.55, 334], [xl + th * 0.55, 300], [xl + th * 0.75, 250], [c - 2.5, 206]];
    const todo = lado.concat(mir(lado).reverse());
    const braco = esq => {
      const ax = esq ? g.ax : 200 - g.ax, ar = g.ar * 1.2, o = esq ? 1 : -1; // o espelha o lado
      const pts = [[ax, 70], [ax - o * ar * 1.05, 78], [ax - o * ar * 1.0, 108], [ax - o * ar * 0.85, 128], [ax - o * ar * 0.8, 150], [ax - o * ar * 0.55, 178], [ax - o * ar * 0.3, 192],
        [ax + o * ar * 0.2, 192], [ax + o * ar * 0.6, 178], [ax + o * ar * 0.85, 150], [ax + o * ar * 0.95, 128], [ax + o * ar * 1.1, 108], [ax + o * ar * 1.0, 80]];
      return curva(pts);
    };
    return '<ellipse cx="100" cy="29" rx="14" ry="17" ' + A + '/><path d="M92 40L108 40L109 58L91 58Z" ' + A + '/>' +
      '<path d="' + braco(true) + '" ' + A + '/><path d="' + braco(false) + '" ' + A + '/><path d="' + curva(todo) + '" ' + A + '/>';
  }

  /* músculos: cada um é uma forma suave (esquerda e direita espelhadas); o abdômen é uma só no centro */
  function regioes(sexo, vista) {
    const g = geo(sexo), c = C, sh = g.sh, wa = g.wa, hi = g.hi, th = g.th, ar = g.ar, ax = g.ax, xl = g.xl;
    const r = [];
    const par = (grupo, pts) => { r.push({ g: grupo, d: curva(pts) }); r.push({ g: grupo, d: curva(mir(pts)) }); };
    const delt = [[c - sh + 9, 64], [c - sh + 1, 70], [ax - ar * 1.05, 84], [ax - ar * 0.9, 98], [ax + ar * 0.5, 100], [ax + ar * 1.0, 84], [c - sh + 13, 70]];
    if (vista === 'frente') {
      par('chest', [[c - 3, 71], [c - sh + 12, 70], [c - sh + 8, 86], [c - wa - 1, 104], [c - 13, 112], [c - 3, 108]]);
      par('shoulder', delt);
      par('bi', [[ax - ar * 0.55, 96], [ax + ar * 0.7, 96], [ax + ar * 0.85, 112], [ax + ar * 0.5, 128], [ax - ar * 0.5, 128], [ax - ar * 0.85, 112]]);
      r.push({ g: 'core', d: curva([[c - 12, 116], [c, 113], [c + 12, 116], [c + 13, 142], [c + 10, 170], [c, 175], [c - 10, 170], [c - 13, 142]]) });
      par('quad', [[xl - th * 0.95, 214], [xl + th * 0.55, 208], [xl + th * 0.85, 250], [xl + th * 0.55, 296], [xl - th * 0.05, 304], [xl - th * 0.8, 282], [xl - th * 1.0, 244]]);
      par('calf', [[xl - th * 0.55, 314], [xl + th * 0.5, 314], [xl + th * 0.58, 338], [xl + th * 0.3, 366], [xl - th * 0.25, 366], [xl - th * 0.62, 338]]);
    } else {
      par('back', [[c - 3, 58], [c - sh + 8, 68], [c - sh + 10, 88], [c - wa - 2, 116], [c - wa + 1, 152], [c - 3, 158]]);
      par('shoulder', delt);
      par('tri', [[ax - ar * 0.6, 96], [ax + ar * 0.75, 96], [ax + ar * 0.9, 112], [ax + ar * 0.5, 130], [ax - ar * 0.5, 130], [ax - ar * 0.9, 112]]);
      par('glute', [[c - 2, 176], [c - hi - 1, 184], [c - hi - 0.5, 206], [c - hi * 0.55, 226], [c - 2, 216]]);
      par('post', [[xl - th * 0.95, 232], [xl + th * 0.75, 230], [xl + th * 0.7, 270], [xl + th * 0.35, 304], [xl - th * 0.2, 306], [xl - th * 0.85, 280]]);
      par('calf', [[xl - th * 0.6, 312], [xl + th * 0.6, 312], [xl + th * 0.7, 336], [xl + th * 0.3, 366], [xl - th * 0.3, 366], [xl - th * 0.72, 336]]);
    }
    return r;
  }

  /* traços finos de definição (linha do abdômen, divisão do peito, coluna, joelho): só enfeite, não recebem cor nem clique */
  function detalhes(sexo, vista) {
    const g = geo(sexo), c = C, xl = g.xl, th = g.th, d = [];
    if (vista === 'frente') {
      d.push(linha([[c, 70], [c, 112]]), linha([[c, 118], [c, 172]]), linha([[c - 11, 132], [c + 11, 132]]), linha([[c - 11, 148], [c + 11, 148]]), linha([[c - 10, 162], [c + 10, 162]]));
      [xl, 200 - xl].forEach(x => { d.push(linha([[x - th * 0.4, 304], [x, 308], [x + th * 0.4, 304]])); });
    } else {
      d.push(linha([[c, 58], [c, 176]]), linha([[c - 14, 84], [c - 5, 96]]), linha([[c + 14, 84], [c + 5, 96]]));
    }
    return '<g fill="none" stroke="#1a2233" stroke-opacity=".28" stroke-width=".8" stroke-linecap="round" pointer-events="none">' + d.map(x => '<path d="' + x + '"/>').join('') + '</g>';
  }

  /* niveis: {grupo: 0..3}; planejados: lista de grupos planejados e ainda não feitos (contorno pontilhado) */
  function svg(sexo, vista, niveis, planejados) {
    niveis = niveis || {};
    const plan = new Set(planejados || []), id = 'bv' + (vista === 'frente' ? 'f' : 'c');
    let s = '<svg class="boneco" viewBox="0 0 200 400" role="img" aria-label="Corpo ' + (vista === 'frente' ? 'de frente' : 'de costas') + ', músculos treinados em vermelho">' +
      '<defs><linearGradient id="' + id + '" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#0b1220" stop-opacity=".30"/><stop offset=".3" stop-color="#fff" stop-opacity=".18"/><stop offset=".7" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#0b1220" stop-opacity=".30"/></linearGradient></defs>' + silhueta(sexo, 'fill="var(--b0,#d9dde4)"');
    regioes(sexo, vista).forEach(x => {
      const n = niveis[x.g] || 0, feito = n > 0;
      const stroke = !feito && plan.has(x.g) ? ' stroke="var(--accent,#1B4FD6)" stroke-width="1.6" stroke-dasharray="3 2"' : ' stroke="#1a2233" stroke-opacity=".3" stroke-width=".7"';
      const t = '<title>' + NOME[x.g] + (feito ? ': treinado' : plan.has(x.g) ? ': planejado' : '') + '</title>';
      s += '<path d="' + x.d + '" class="m" data-g="' + x.g + '" fill="' + paleta(n) + '"' + stroke + '>' + t + '</path>';
    });
    // volume: sombra nas bordas e luz no centro, por cima de tudo, sem pegar clique
    s += silhueta(sexo, 'fill="url(#' + id + ')" pointer-events="none"') + detalhes(sexo, vista);
    return s + '</svg>';
  }

  /* checklist por grupo, na ordem fixa */
  function checklist(niveis, planejados) {
    const plan = new Set(planejados || []);
    return GRUPOS.map(g => ({ g: g[0], nome: g[1], nivel: (niveis || {})[g[0]] || 0, planejado: plan.has(g[0]) }));
  }

  return { GRUPOS, NOME, MED, svg, checklist, paleta };
});
