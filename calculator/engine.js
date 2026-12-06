// kin_engine.js — port of DemoKin::kin_time_invariant (one-sex, time-invariant)
// Caswell (2019) matrix kinship model. Pure JS, no dependencies.
(function (root) {
  "use strict";

  const KIN_LABELS = {
    ggm: "Great-grandmother", gm: "Grandmother", m: "Mother",
    d: "Daughter", gd: "Granddaughter", ggd: "Great-granddaughter",
    os: "Older sister", ys: "Younger sister",
    nos: "Niece via older sister", nys: "Niece via younger sister",
    oa: "Aunt older than mother", ya: "Aunt younger than mother",
    coa: "Cousin via older aunt", cya: "Cousin via younger aunt"
  };
  const ALL_KIN = ["coa", "cya", "d", "gd", "ggd", "ggm", "gm", "m", "nos", "nys", "oa", "ya", "os", "ys"];

  // Dominant right eigenvector of nonnegative A (power iteration), normalised to sum 1
  function dominantEigen(A, n) {
    let w = new Float64Array(n).fill(1 / n), lambda = 0;
    for (let it = 0; it < 100000; it++) {
      const nw = new Float64Array(n);
      for (let i = 0; i < n; i++) { let s = 0; const r = A[i]; for (let j = 0; j < n; j++) s += r[j] * w[j]; nw[i] = s; }
      let tot = 0; for (let i = 0; i < n; i++) tot += nw[i];
      lambda = tot; // since sum(w)=1
      let diff = 0; for (let i = 0; i < n; i++) { nw[i] /= tot; diff = Math.max(diff, Math.abs(nw[i] - w[i])); }
      w = nw;
      if (diff < 1e-15 && it > 50) break;
    }
    return { lambda, w };
  }

  function kinTimeInvariant(p, f, opts) {
    opts = opts || {};
    const birthFemale = opts.birthFemale != null ? opts.birthFemale : 1 / 2.04;
    const n = p.length;
    if (f.length !== n) throw new Error("p and f must have the same length");
    const N = 2 * n;

    // Ut %*% x for the 2n block matrix [[U,0],[M,0]] : living part from U, dead part from M
    // U: subdiagonal p[0..n-2], U[n-1][n-1]=p[n-1]; M = diag(1-p)
    function Ux(x) { // x length N; only first n entries matter
      const y = new Float64Array(N);
      for (let i = 1; i < n; i++) y[i] = p[i - 1] * x[i - 1];
      y[n - 1] += p[n - 1] * x[n - 1];
      for (let i = 0; i < n; i++) y[n + i] = (1 - p[i]) * x[i];
      return y;
    }
    // ft %*% x : only row 0, = sum f*bf*x[0..n-1]
    const fb = new Float64Array(n); for (let i = 0; i < n; i++) fb[i] = f[i] * birthFemale;
    function births(x) { let s = 0; for (let i = 0; i < n; i++) s += fb[i] * x[i]; return s; }
    function step(prev, src) { const y = Ux(prev); if (src) y[0] += births(src); return y; }

    // stable age distribution of mothers
    let pi = opts.pi, lambda = null;
    if (!pi) {
      const A = []; for (let i = 0; i < n; i++) A.push(new Float64Array(n));
      for (let i = 1; i < n; i++) A[i][i - 1] = p[i - 1];
      A[n - 1][n - 1] += p[n - 1];
      for (let j = 0; j < n; j++) A[0][j] += fb[j];
      const eg = dominantEigen(A, n); lambda = eg.lambda;
      const w = eg.w; let s = 0; const t = new Float64Array(n);
      for (let j = 0; j < n; j++) { t[j] = w[j] * A[0][j]; s += t[j]; }
      pi = Array.from(t, v => v / s);
    }

    const mk = () => { const a = []; for (let i = 0; i < n; i++) a.push(new Float64Array(N)); return a; };
    const K = {}; ALL_KIN.forEach(k => K[k] = mk());
    const e = i => { const v = new Float64Array(N); v[i] = 1; return v; };
    // weighted initial: sum over mother ages of kin[mother's age] * pi
    function mixLiving(arr) { const v = new Float64Array(N); for (let j = 0; j < n; j++) { const c = arr[j], w = pi[j]; if (!w) continue; for (let i = 0; i < n; i++) v[i] += c[i] * w; } return v; }

    for (let i = 0; i < n; i++) K.m[0][i] = pi[i];
    for (let i = 0; i < n - 1; i++) {
      K.d[i + 1] = step(K.d[i], e(i));
      K.gd[i + 1] = step(K.gd[i], K.d[i]);
      K.ggd[i + 1] = step(K.ggd[i], K.gd[i]);
      K.m[i + 1] = step(K.m[i]);
      K.ys[i + 1] = step(K.ys[i], K.m[i]);
      K.nys[i + 1] = step(K.nys[i], K.ys[i]);
    }
    K.gm[0] = mixLiving(K.m);
    for (let i = 0; i < n - 1; i++) K.gm[i + 1] = step(K.gm[i]);
    K.ggm[0] = mixLiving(K.gm);
    for (let i = 0; i < n - 1; i++) K.ggm[i + 1] = step(K.ggm[i]);
    K.os[0] = mixLiving(K.d); K.nos[0] = mixLiving(K.gd);
    for (let i = 0; i < n - 1; i++) { K.os[i + 1] = step(K.os[i]); K.nos[i + 1] = step(K.nos[i], K.os[i]); }
    K.oa[0] = mixLiving(K.os); K.ya[0] = mixLiving(K.ys); K.coa[0] = mixLiving(K.nos); K.cya[0] = mixLiving(K.nys);
    for (let i = 0; i < n - 1; i++) {
      K.oa[i + 1] = step(K.oa[i]);
      K.ya[i + 1] = step(K.ya[i], K.gm[i]);
      K.coa[i + 1] = step(K.coa[i], K.oa[i]);
      K.cya[i + 1] = step(K.cya[i], K.ya[i]);
    }

    // long table: living at age_focal x; dead = deaths between x and x+1 (DemoKin convention)
    const full = [];
    for (const k of ALL_KIN) {
      const arr = K[k];
      for (let x = 0; x < n; x++) for (let a = 0; a < n; a++) {
        full.push({ kin: k, age_kin: a, age_focal: x, living: arr[x][a], dead: x < n - 1 ? arr[x + 1][n + a] : null });
      }
    }
    return { full, summary: summarise(full, n), pi, lambda, ages: n };
  }

  function summarise(full, n) {
    const out = [];
    const by = {};
    for (const r of full) { (by[r.kin] = by[r.kin] || []).push(r); }
    for (const k of Object.keys(by)) {
      const rows = by[k];
      let cum = 0, cumAge = 0;
      for (let x = 0; x < n; x++) {
        let L = 0, LA = 0, LA2 = 0, D = 0, anyD = false;
        for (const r of rows) {
          if (r.age_focal !== x) continue;
          L += r.living; LA += r.living * r.age_kin; LA2 += r.living * r.age_kin * r.age_kin;
          if (r.dead !== null) { D += r.dead; anyD = true; }
        }
        const mean = L > 0 ? LA / L : NaN;
        const sd = L > 0 ? Math.sqrt(Math.max(0, LA2 / L - mean * mean)) : NaN;
        const dead = anyD ? D : null;
        if (dead !== null) { cum += dead; cumAge += dead * x; }
        out.push({ age_focal: x, kin: k, count_living: L, mean_age: mean, sd_age: sd,
          count_dead: dead, count_cum_dead: dead !== null ? cum : null,
          mean_age_lost: dead !== null ? (cum > 0 ? cumAge / cum : NaN) : null });
      }
    }
    return out;
  }

  // ---- two-sex, time-invariant: port of DemoKin::kin_time_invariant_2sex ----
  // state vector (length 4n): [living female | living male | dead female | dead male]
  function kin2sexTimeInvariant(pf, pm, ff, fm, opts) {
    opts = opts || {};
    const bf = opts.birthFemale != null ? opts.birthFemale : 1 / 2.04;
    const sexFocal = opts.sexFocal === "m" ? "m" : "f";
    const n = pf.length;
    if (![pm, ff, fm].every(v => v.length === n)) throw new Error("pf, pm, ff, fm must have the same length");
    const N = 4 * n;
    function Ux(x) {
      const y = new Float64Array(N);
      for (let i = 1; i < n; i++) { y[i] = pf[i - 1] * x[i - 1]; y[n + i] = pm[i - 1] * x[n + i - 1]; }
      y[n - 1] += pf[n - 1] * x[n - 1]; y[2 * n - 1] += pm[n - 1] * x[2 * n - 1];
      for (let i = 0; i < n; i++) { y[2 * n + i] = (1 - pf[i]) * x[i]; y[3 * n + i] = (1 - pm[i]) * x[n + i]; }
      return y;
    }
    function birthsAll(x) { let s = 0; for (let i = 0; i < n; i++) s += ff[i] * x[i] + fm[i] * x[n + i]; return s; }
    function birthsMother(x) { let s = 0; for (let i = 0; i < n; i++) s += ff[i] * x[i]; return s; }
    function step(prev, src, star) {
      const y = Ux(prev);
      if (src) { const B = star ? birthsMother(src) : birthsAll(src); y[0] += bf * B; y[n] += (1 - bf) * B; }
      return y;
    }
    // stable distribution: A = bdiag(Uf,Um) + Ft_star (2n x 2n)
    let pif = opts.pif, pim = opts.pim, lambda = null;
    if (!pif || !pim) {
      const M = 2 * n, A = [];
      for (let i = 0; i < M; i++) A.push(new Float64Array(M));
      for (let i = 1; i < n; i++) { A[i][i - 1] = pf[i - 1]; A[n + i][n + i - 1] = pm[i - 1]; }
      A[n - 1][n - 1] += pf[n - 1]; A[2 * n - 1][2 * n - 1] += pm[n - 1];
      for (let j = 0; j < n; j++) { A[0][j] += bf * ff[j]; A[n][j] += (1 - bf) * ff[j]; }
      const eg = dominantEigen(A, M); lambda = eg.lambda;
      const w = eg.w; let sf = 0, sm = 0;
      const tf = new Float64Array(n), tm = new Float64Array(n);
      for (let j = 0; j < n; j++) { tf[j] = w[j] * ff[j]; sf += tf[j]; tm[j] = w[n + j] * fm[j]; sm += tm[j]; }
      pif = Array.from(tf, v => v / sf); pim = Array.from(tm, v => v / sm);
    }
    const pis = pif.map((v, i) => v + pim[i]);
    const mk = () => { const a = []; for (let i = 0; i < n; i++) a.push(new Float64Array(N)); return a; };
    const K = {}; ALL_KIN.forEach(k => K[k] = mk());
    const sexOff = sexFocal === "f" ? 0 : n;
    const phi = i => { const v = new Float64Array(N); v[sexOff + i] = 1; return v; };
    function mix(arr, w) { const v = new Float64Array(N); for (let j = 0; j < n; j++) { const c = arr[j], wj = w[j]; if (!wj) continue; for (let i = 0; i < 2 * n; i++) v[i] += c[i] * wj; } return v; }
    for (let i = 0; i < n; i++) { K.m[0][i] = pif[i]; K.m[0][n + i] = pim[i]; }
    for (let i = 0; i < n - 1; i++) {
      K.d[i + 1] = step(K.d[i], phi(i));
      K.gd[i + 1] = step(K.gd[i], K.d[i]);
      K.ggd[i + 1] = step(K.ggd[i], K.gd[i]);
      K.m[i + 1] = step(K.m[i]);
      K.ys[i + 1] = step(K.ys[i], K.m[i], true);
      K.nys[i + 1] = step(K.nys[i], K.ys[i]);
    }
    K.gm[0] = mix(K.m, pis); for (let i = 0; i < n - 1; i++) K.gm[i + 1] = step(K.gm[i]);
    K.ggm[0] = mix(K.gm, pis); for (let i = 0; i < n - 1; i++) K.ggm[i + 1] = step(K.ggm[i]);
    const pios = sexFocal === "f" ? pif : pim;
    K.os[0] = mix(K.d, pios); K.nos[0] = mix(K.gd, pios);
    for (let i = 0; i < n - 1; i++) { K.os[i + 1] = step(K.os[i]); K.nos[i + 1] = step(K.nos[i], K.os[i]); }
    K.oa[0] = mix(K.os, pis); K.ya[0] = mix(K.ys, pis); K.coa[0] = mix(K.nos, pis); K.cya[0] = mix(K.nys, pis);
    for (let i = 0; i < n - 1; i++) {
      K.oa[i + 1] = step(K.oa[i]);
      K.ya[i + 1] = step(K.ya[i], K.gm[i], true);
      K.coa[i + 1] = step(K.coa[i], K.oa[i]);
      K.cya[i + 1] = step(K.cya[i], K.ya[i]);
    }
    const full = [];
    for (const k of ALL_KIN) {
      const arr = K[k];
      for (let x = 0; x < n; x++) for (let s = 0; s < 2; s++) for (let a = 0; a < n; a++) {
        full.push({ kin: k, sex_kin: s ? "m" : "f", age_kin: a, age_focal: x,
          living: arr[x][s * n + a], dead: x < n - 1 ? arr[x + 1][2 * n + s * n + a] : null });
      }
    }
    return { full, pi: pif.concat(pim), pif, pim, lambda, ages: n, twoSex: true };
  }

  const api = { kinTimeInvariant, kin2sexTimeInvariant, KIN_LABELS, ALL_KIN };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.KinEngine = api;
})(this);

// ======================================================================
// Summary-based engine (used by the site): one-sex & two-sex, time-invariant & time-variant
// A "summary" for one year: S[kin] = {L:[sex][x], LA, LA2, D}; sex index 0=f, 1=m
// ======================================================================
(function (root) {
  "use strict";
  const KINS = ["d","gd","ggd","m","gm","ggm","os","ys","nos","nys","oa","ya","coa","cya"];

  function powerEigen(A, M) {
    let w = new Float64Array(M).fill(1 / M);
    for (let it = 0; it < 200000; it++) {
      const nw = new Float64Array(M); let tot = 0;
      for (let i = 0; i < M; i++) { let s = 0; const r = A[i]; for (let j = 0; j < M; j++) s += r[j] * w[j]; nw[i] = s; tot += s; }
      let diff = 0; for (let i = 0; i < M; i++) { nw[i] /= tot; diff = Math.max(diff, Math.abs(nw[i] - w[i])); }
      w = nw; if (diff < 1e-15 && it > 50) break;
    }
    return w;
  }

  // Build the operators for one year. nS = number of sexes (1 or 2)
  function ops(nS, n, p, f, bf) {
    // p[s], f[s] arrays; state length 2*nS*n : living blocks then dead blocks
    const N = 2 * nS * n;
    const U = x => {
      const y = new Float64Array(N);
      for (let s = 0; s < nS; s++) {
        const o = s * n, ps = p[s];
        for (let i = 1; i < n; i++) y[o + i] = ps[i - 1] * x[o + i - 1];
        y[o + n - 1] += ps[n - 1] * x[o + n - 1];
        for (let i = 0; i < n; i++) y[nS * n + o + i] = (1 - ps[i]) * x[o + i];
      }
      return y;
    };
    const birthsAll = x => { let B = 0; for (let s = 0; s < nS; s++) { const o = s * n, fs = f[s]; for (let i = 0; i < n; i++) B += fs[i] * x[o + i]; } return B; };
    const birthsMother = x => { let B = 0; const f0 = f[0]; for (let i = 0; i < n; i++) B += f0[i] * x[i]; return B; };
    const addBirths = (y, B) => { if (nS === 1) y[0] += bf * B; else { y[0] += bf * B; y[n] += (1 - bf) * B; } };
    const step = (prev, src, star) => { const y = U(prev); if (src) addBirths(y, star ? birthsMother(src) : birthsAll(src)); return y; };
    return { N, step };
  }
  // A matrix for the stable / projected distribution of mothers (and fathers)
  function Amat(nS, n, p, f, bf) {
    const M = nS * n, A = [];
    for (let i = 0; i < M; i++) A.push(new Float64Array(M));
    for (let s = 0; s < nS; s++) { const o = s * n; for (let i = 1; i < n; i++) A[o + i][o + i - 1] = p[s][i - 1]; A[o + n - 1][o + n - 1] += p[s][n - 1]; }
    if (nS === 1) for (let j = 0; j < n; j++) A[0][j] += bf * f[0][j];
    else for (let j = 0; j < n; j++) { A[0][j] += bf * f[0][j]; A[n][j] += (1 - bf) * f[0][j]; }
    return A;
  }
  const matvec = (A, w) => { const M = w.length, y = new Float64Array(M); for (let i = 0; i < M; i++) { let s = 0; const r = A[i]; for (let j = 0; j < M; j++) s += r[j] * w[j]; y[i] = s; } return y; };
  function piFrom(nS, n, w, f) {
    const out = [];
    for (let s = 0; s < nS; s++) { const o = s * n; let t = 0; const v = new Float64Array(n); for (let j = 0; j < n; j++) { v[j] = w[o + j] * f[s][j]; t += v[j]; } for (let j = 0; j < n; j++) v[j] /= t; out.push(v); }
    return out; // [pif] or [pif, pim]
  }
  function mix(arr, w, n, nS, N) { const v = new Float64Array(N), L = nS * n; for (let j = 0; j < n; j++) { const c = arr[j], wj = w[j]; if (!wj) continue; for (let i = 0; i < L; i++) v[i] += c[i] * wj; } return v; }
  const blank = (n, N) => { const a = []; for (let i = 0; i < n; i++) a.push(new Float64Array(N)); return a; };

  // Time-invariant kin matrices (Focal age columns)
  function kinTI(nS, n, p, f, bf, pis, sexFocal) {
    const { N, step } = ops(nS, n, p, f, bf);
    const K = {}; KINS.forEach(k => K[k] = blank(n, N));
    const pif = pis[0], pim = nS === 2 ? pis[1] : null;
    const pall = nS === 2 ? pif.map((v, i) => v + pim[i]) : pif;
    const pios = nS === 2 && sexFocal === "m" ? pim : pif;
    const off = nS === 2 && sexFocal === "m" ? n : 0;
    const phi = i => { const v = new Float64Array(N); v[off + i] = 1; return v; };
    for (let i = 0; i < n; i++) { K.m[0][i] = pif[i]; if (nS === 2) K.m[0][n + i] = pim[i]; }
    const star = nS === 2;
    for (let i = 0; i < n - 1; i++) {
      K.d[i + 1] = step(K.d[i], phi(i)); K.gd[i + 1] = step(K.gd[i], K.d[i]); K.ggd[i + 1] = step(K.ggd[i], K.gd[i]);
      K.m[i + 1] = step(K.m[i]); K.ys[i + 1] = step(K.ys[i], K.m[i], star); K.nys[i + 1] = step(K.nys[i], K.ys[i]);
    }
    K.gm[0] = mix(K.m, pall, n, nS, N); for (let i = 0; i < n - 1; i++) K.gm[i + 1] = step(K.gm[i]);
    K.ggm[0] = mix(K.gm, pall, n, nS, N); for (let i = 0; i < n - 1; i++) K.ggm[i + 1] = step(K.ggm[i]);
    K.os[0] = mix(K.d, pios, n, nS, N); K.nos[0] = mix(K.gd, pios, n, nS, N);
    for (let i = 0; i < n - 1; i++) { K.os[i + 1] = step(K.os[i]); K.nos[i + 1] = step(K.nos[i], K.os[i]); }
    K.oa[0] = mix(K.os, pall, n, nS, N); K.ya[0] = mix(K.ys, pall, n, nS, N); K.coa[0] = mix(K.nos, pall, n, nS, N); K.cya[0] = mix(K.nys, pall, n, nS, N);
    for (let i = 0; i < n - 1; i++) {
      K.oa[i + 1] = step(K.oa[i]); K.ya[i + 1] = step(K.ya[i], K.gm[i], star);
      K.coa[i + 1] = step(K.coa[i], K.oa[i]); K.cya[i + 1] = step(K.cya[i], K.ya[i]);
    }
    return K;
  }
  // One time step: kin at year t+1 from kin at year t with year-t rates
  function kinStep(nS, n, p, f, bf, pis, sexFocal, P) {
    const { N, step } = ops(nS, n, p, f, bf);
    const K = {}; KINS.forEach(k => K[k] = blank(n, N));
    const pif = pis[0], pim = nS === 2 ? pis[1] : null;
    const pall = nS === 2 ? pif.map((v, i) => v + pim[i]) : pif;
    const pios = nS === 2 && sexFocal === "m" ? pim : pif;
    const off = nS === 2 && sexFocal === "m" ? n : 0;
    const star = nS === 2;
    for (let i = 0; i < n; i++) { K.m[0][i] = pif[i]; if (nS === 2) K.m[0][n + i] = pim[i]; }
    K.gm[0] = mix(P.m, pall, n, nS, N); K.ggm[0] = mix(P.gm, pall, n, nS, N);
    K.os[0] = mix(P.d, pios, n, nS, N); K.nos[0] = mix(P.gd, pios, n, nS, N);
    K.oa[0] = mix(P.os, pall, n, nS, N); K.ya[0] = mix(P.ys, pall, n, nS, N);
    K.coa[0] = mix(P.nos, pall, n, nS, N); K.cya[0] = mix(P.nys, pall, n, nS, N);
    for (let ix = 0; ix < n - 1; ix++) {
      const ph = new Float64Array(N); ph[off + ix] = 1;
      K.d[ix + 1] = step(P.d[ix], ph); K.gd[ix + 1] = step(P.gd[ix], P.d[ix]); K.ggd[ix + 1] = step(P.ggd[ix], P.gd[ix]);
      K.m[ix + 1] = step(P.m[ix]); K.gm[ix + 1] = step(P.gm[ix]); K.ggm[ix + 1] = step(P.ggm[ix]);
      K.os[ix + 1] = step(P.os[ix]); K.ys[ix + 1] = step(P.ys[ix], P.m[ix], star);
      K.nos[ix + 1] = step(P.nos[ix], P.os[ix]); K.nys[ix + 1] = step(P.nys[ix], P.ys[ix]);
      K.oa[ix + 1] = step(P.oa[ix]); K.ya[ix + 1] = step(P.ya[ix], P.gm[ix], star);
      K.coa[ix + 1] = step(P.coa[ix], P.oa[ix]); K.cya[ix + 1] = step(P.cya[ix], P.ya[ix]);
    }
    return K;
  }
  // Summaries: living from K (focal age x), dead from Knext column x+1 (deaths between x and x+1)
  // shares[s][c][i] = share of cause c among deaths at age i for sex s (rows of H normalised per age)
  function causeShares(H, n) {
    if (!H) return null;
    return H.map(Hs => { const C = Hs.length, out = Hs.map(() => new Float64Array(n));
      for (let i = 0; i < n; i++) { let t = 0; for (let c = 0; c < C; c++) t += Hs[c][i];
        for (let c = 0; c < C; c++) out[c][i] = t > 0 ? Hs[c][i] / t : 1 / C; }
      return out; });
  }
  function summarize(K, Knext, n, nS, sh) {
    const S = {};
    for (const k of KINS) {
      const o = { L: [], LA: [], LA2: [], D: [], DC: [] };
      for (let s = 0; s < nS; s++) {
        const L = new Float64Array(n), LA = new Float64Array(n), LA2 = new Float64Array(n), D = new Float64Array(n).fill(NaN);
        const DC = sh ? sh[s].map(() => new Float64Array(n).fill(NaN)) : null;
        for (let x = 0; x < n; x++) {
          const c = K[k][x]; let a = 0, b = 0, d = 0;
          for (let i = 0; i < n; i++) { const v = c[s * n + i]; a += v; b += v * i; d += v * i * i; }
          L[x] = a; LA[x] = b; LA2[x] = d;
          if (Knext && x < n - 1) { const cn = Knext[k][x + 1]; let t = 0; for (let i = 0; i < n; i++) t += cn[nS * n + s * n + i]; D[x] = t;
            if (sh) { const shs = sh[s]; for (let c = 0; c < shs.length; c++) { let u = 0; for (let i = 0; i < n; i++) u += cn[nS * n + s * n + i] * shs[c][i]; DC[c][x] = u; } } }
        }
        o.L.push(L); o.LA.push(LA); o.LA2.push(LA2); o.D.push(D); if (sh) o.DC.push(DC);
      }
      S[k] = o;
    }
    return S;
  }

  // Public: time-invariant summary
  function runTI(opt) {
    const nS = opt.twoSex ? 2 : 1, n = opt.pf.length, bf = opt.birthFemale;
    const p = nS === 2 ? [opt.pf, opt.pm] : [opt.pf], f = nS === 2 ? [opt.ff, opt.fm] : [opt.ff];
    const A = Amat(nS, n, p, f, bf), w = powerEigen(A, nS * n), pis = piFrom(nS, n, w, f);
    if (pis.some(v => v.some(x => !isFinite(x)))) throw new Error("stable");
    const K = kinTI(nS, n, p, f, bf, pis, opt.sexFocal);
    const sh = opt.H ? causeShares(opt.H, n) : null;
    return { n, nS, years: null, S: [summarize(K, K, n, nS, sh)], K, causes: opt.H ? opt.H[0].length : 0 };
  }
  // Public: time-variant summaries for each year (years[0..T-1]); rates are arrays per year
  function runTV(opt, onProgress) {
    const nS = opt.twoSex ? 2 : 1, T = opt.pf.length, n = opt.pf[0].length, bf = opt.birthFemale;
    const pY = t => nS === 2 ? [opt.pf[t], opt.pm[t]] : [opt.pf[t]], fY = t => nS === 2 ? [opt.ff[t], opt.fm[t]] : [opt.ff[t]];
    const A0 = Amat(nS, n, pY(0), fY(0), bf);
    let w = powerEigen(A0, nS * n);
    const pis0 = piFrom(nS, n, w, fY(0));
    if (pis0.some(v => v.some(x => !isFinite(x)))) throw new Error("stable");
    let K = kinTI(nS, n, pY(0), fY(0), bf, pis0, opt.sexFocal);
    const S = [];
    for (let t = 0; t < T; t++) {
      const A = Amat(nS, n, pY(t), fY(t), bf);
      w = matvec(A, w); let tot = 0; for (const v of w) tot += v; w = w.map(v => v / tot);
      const pis = piFrom(nS, n, w, fY(t));
      if (pis.some(v => v.some(x => !isFinite(x)))) throw new Error("stable");
      const Kn = kinStep(nS, n, pY(t), fY(t), bf, pis, opt.sexFocal, K);
      S.push(summarize(K, Kn, n, nS, opt.H ? causeShares(opt.H[t], n) : null));
      K = Kn;
      if (onProgress) onProgress((t + 1) / T);
    }
    return { n, nS, years: opt.years, S, causes: opt.H ? opt.H[0][0].length : 0 };
  }

  // ---------------- multistate (port of DemoKin::kin_multi_stage, one-sex, time-invariant) ----------------
  // U[a][i][j]: prob. of moving from state j to state i at age a given survival (column-stochastic)
  // D[a][j]: survival prob at age a in state j;  F[a][j]: fertility at age a in state j; newborns enter state 0
  function runMS(opt) {
    const U = opt.U, D = opt.D, F = opt.F, bf = opt.birthFemale, A = D.length, s = D[0].length, L = A * s, N = 2 * L;
    const colS = new Float64Array(L); // survival of (a,j) = colSums(Ut)
    for (let a = 0; a < A; a++) for (let j = 0; j < s; j++) { let t = 0; for (let i = 0; i < s; i++) t += U[a][i][j] * D[a][i]; colS[a * s + j] = t; }
    const Ut = x => { const y = new Float64Array(L);
      for (let a = 0; a < A; a++) for (let i = 0; i < s; i++) { let t = 0; for (let j = 0; j < s; j++) t += U[a][i][j] * x[a * s + j];
        const v = D[a][i] * t; if (a < A - 1) y[(a + 1) * s + i] += v; else y[a * s + i] += v; }
      return y; };
    const births = x => { let B = 0; for (let a = 0; a < A; a++) for (let j = 0; j < s; j++) B += F[a][j] * x[a * s + j]; return bf * B; };
    const step = (prev, src) => { const yl = Ut(prev), y = new Float64Array(N); y.set(yl);
      for (let k = 0; k < L; k++) y[L + k] = (1 - colS[k]) * prev[k] + prev[L + k];
      if (src) y[0] += births(src); return y; };
    const stepG = ph => { const z = new Float64Array(L); for (let k = 0; k < L; k++) z[k] = colS[k] > 0 ? ph[k] / colS[k] : 0; const y = new Float64Array(N); y.set(Ut(z)); return y; };
    // stable distribution: At = Ut + ft
    let w = new Float64Array(L).fill(1 / L);
    for (let it = 0; it < 200000; it++) { const nw = Ut(w); nw[0] += births(w); let tot = 0; for (const v of nw) tot += v; let diff = 0;
      for (let k = 0; k < L; k++) { nw[k] /= tot; diff = Math.max(diff, Math.abs(nw[k] - w[k])); } w = nw; if (diff < 1e-15 && it > 50) break; }
    const pi = new Float64Array(L); let tp = 0; for (let a = 0; a < A; a++) for (let j = 0; j < s; j++) { const k = a * s + j; pi[k] = w[k] * bf * F[a][j]; tp += pi[k]; }
    for (let k = 0; k < L; k++) pi[k] /= tp;
    if (!isFinite(tp) || tp <= 0) throw new Error("stable");
    const piage = new Float64Array(A); for (let a = 0; a < A; a++) for (let j = 0; j < s; j++) piage[a] += pi[a * s + j];
    const KN = ["focal"].concat(KINS), K = {}; KN.forEach(k => K[k] = blank(A, N));
    const mixAll = arr => { const v = new Float64Array(N); for (let c = 0; c < A; c++) { const wc = piage[c]; if (!wc) continue; const col = arr[c]; for (let i = 0; i < N; i++) v[i] += col[i] * wc; } return v; };
    if (opt.parity) { // mothers of parity 0 excluded, re-scaled within each age
      const m0 = new Float64Array(N);
      for (let a = 0; a < A; a++) { let t = 0; for (let j = 1; j < s; j++) t += pi[a * s + j]; if (t > 0) for (let j = 1; j < s; j++) m0[a * s + j] += piage[a] * pi[a * s + j] / t; }
      K.m[0] = m0;
    } else for (let k = 0; k < L; k++) K.m[0][k] = pi[k];
    K.focal[0][0] = 1;
    for (let i = 0; i < A - 1; i++) {
      K.focal[i + 1] = stepG(K.focal[i]);
      K.d[i + 1] = step(K.d[i], K.focal[i]); K.gd[i + 1] = step(K.gd[i], K.d[i]); K.ggd[i + 1] = step(K.ggd[i], K.gd[i]);
      K.m[i + 1] = step(K.m[i]); K.ys[i + 1] = step(K.ys[i], K.m[i]); K.nys[i + 1] = step(K.nys[i], K.ys[i]);
    }
    K.gm[0] = mixAll(K.m); for (let i = 0; i < A - 1; i++) K.gm[i + 1] = step(K.gm[i]);
    K.ggm[0] = mixAll(K.gm); for (let i = 0; i < A - 1; i++) K.ggm[i + 1] = step(K.ggm[i]);
    K.os[0] = mixAll(K.d); K.nos[0] = mixAll(K.gd);
    for (let i = 0; i < A - 1; i++) { K.os[i + 1] = step(K.os[i]); K.nos[i + 1] = step(K.nos[i], K.os[i]); }
    K.oa[0] = mixAll(K.os); K.ya[0] = mixAll(K.ys); K.coa[0] = mixAll(K.nos); K.cya[0] = mixAll(K.nys);
    for (let i = 0; i < A - 1; i++) {
      K.oa[i + 1] = step(K.oa[i]); K.ya[i + 1] = step(K.ya[i], K.gm[i]);
      K.coa[i + 1] = step(K.coa[i], K.oa[i]); K.cya[i + 1] = step(K.cya[i], K.ya[i]);
    }
    // summary by state (state plays the role of "sex" index); dead part is cumulative in DemoKin's multistate model
    const S = {};
    for (const k of KN) {
      const o = { L: [], LA: [], LA2: [], D: [], Dcum: [] };
      for (let j = 0; j < s; j++) {
        const Lv = new Float64Array(A), LA = new Float64Array(A), LA2 = new Float64Array(A), Dv = new Float64Array(A).fill(NaN), Dc = new Float64Array(A).fill(NaN), raw = new Float64Array(A);
        for (let x = 0; x < A; x++) { const c = K[k][x]; let p = 0, q = 0, r = 0, d = 0;
          for (let a = 0; a < A; a++) { const v = c[a * s + j]; p += v; q += v * a; r += v * a * a; d += c[L + a * s + j]; }
          Lv[x] = p; LA[x] = q; LA2[x] = r; raw[x] = d; }
        for (let x = 0; x < A - 1; x++) { Dv[x] = raw[x + 1] - raw[x]; Dc[x] = raw[x + 1]; }
        o.L.push(Lv); o.LA.push(LA); o.LA2.push(LA2); o.D.push(Dv); o.Dcum.push(Dc);
      }
      S[k] = o;
    }
    return { n: A, nS: s, years: null, S: [S], states: s, multistate: true };
  }
  // ---------------- multistate, one- or two-sex, fixed or time-variant ----------------
  // Port of DemoKin::kin_multi_stage_time_variant_2sex (two-sex) generalised to one sex.
  // R[t][sx] = {D:[A][s] survival by age & state, F:[A][s] fertility, U:[A][s][s] transitions (to i from j)}
  // Differences from DemoKin, both deliberate: great-grandparents at the stable boundary are built from the
  // fully projected grandparents (DemoKin's boundary leaves them ~0), and kin deaths are tracked (DemoKin's
  // version returns living kin only).
  function runMS2(opt) {
    const nX = opt.twoSex ? 2 : 1, R = opt.R, T = R.length, A = R[0][0].D.length, s = R[0][0].D[0].length, L = A * s, NL = nX * L, N = 2 * NL;
    const bf = opt.birthFemale, sfOff = opt.twoSex && opt.sexFocal === "m" ? L : 0;
    function mk(t) {
      const r = R[t], colS = [];
      for (let x = 0; x < nX; x++) { const c = new Float64Array(L), D = r[x].D, U = r[x].U;
        for (let a = 0; a < A; a++) for (let j = 0; j < s; j++) { let v = 0; for (let i = 0; i < s; i++) v += U[a][i][j] * D[a][i]; c[a * s + j] = v; }
        colS.push(c); }
      const Uliv = (src, scale) => { const y = new Float64Array(N);
        for (let x = 0; x < nX; x++) { const o = x * L, D = r[x].D, U = r[x].U, cs = colS[x];
          for (let a = 0; a < A; a++) for (let i = 0; i < s; i++) { let v = 0; const Ui = U[a][i];
            for (let j = 0; j < s; j++) { const k = o + a * s + j; v += Ui[j] * (scale ? (cs[a * s + j] > 0 ? src[k] / cs[a * s + j] : 0) : src[k]); }
            v *= D[a][i]; if (a < A - 1) y[o + (a + 1) * s + i] += v; else y[o + a * s + i] += v; }
          if (!scale) for (let k = 0; k < L; k++) y[NL + o + k] = (1 - cs[k]) * src[o + k]; }
        return y; };
      const births = (src, star) => { let B = 0; for (let x = 0; x < (star ? 1 : nX); x++) { const F = r[x].F, o = x * L; for (let a = 0; a < A; a++) for (let j = 0; j < s; j++) B += F[a][j] * src[o + a * s + j]; } return B; };
      const add = (y, B) => { y[0] += bf * B; if (nX === 2) y[L] += (1 - bf) * B; };
      const step = (prev, src, star) => { const y = Uliv(prev, false); if (src) add(y, births(src, star)); return y; };
      const G = prev => { const y = Uliv(prev, true); for (let k = NL; k < N; k++) y[k] = 0; return y; };
      const Aps = ps => { const y = Uliv(ps, false).slice(0, NL); add(y, births(ps, true)); return y; };
      // parents' joint age*state distribution from population structure ps (living, length NL)
      const parents = ps => { const out = [], ages = [];
        for (let x = 0; x < nX; x++) { const F = r[x].F, o = x * L, p = new Float64Array(L); let t = 0;
          for (let a = 0; a < A; a++) for (let j = 0; j < s; j++) { const k = a * s + j; p[k] = F[a][j] * ps[o + k]; t += p[k]; }
          for (let k = 0; k < L; k++) p[k] /= t;
          const pa = new Float64Array(A); for (let a = 0; a < A; a++) for (let j = 0; j < s; j++) pa[a] += p[a * s + j];
          if (opt.parity) { const q = new Float64Array(L); for (let a = 0; a < A; a++) { let u = 0; for (let j = 1; j < s; j++) u += p[a * s + j]; if (u > 0) for (let j = 1; j < s; j++) q[a * s + j] = pa[a] * p[a * s + j] / u; } out.push(q); }
          else out.push(p);
          ages.push(pa); }
        if (out.some(p => p.some(v => !isFinite(v)))) throw new Error("stable");
        return { joint: out, pF: ages[0], pM: nX === 2 ? ages[1] : new Float64Array(A) };
      };
      return { step, G, Aps, parents };
    }
    const blankK = () => { const K = {}; ["focal", ...KINS].forEach(k => { const a = []; for (let i = 0; i < A; i++) a.push(new Float64Array(N)); K[k] = a; }); return K; };
    const mixP = (arr, w, lim) => { const v = new Float64Array(N); for (let c = 0; c < lim; c++) { const wc = w[c]; if (!wc) continue; const col = arr[c]; for (let i = 0; i < NL; i++) v[i] += col[i] * wc; } return v; };
    const initM = (K, P) => { for (let x = 0; x < nX; x++) K.m[0].set(P.joint[x], x * L); K.focal[0][sfOff] = 1; };
    // stable boundary with year-0 rates
    function boundary(t) {
      const M = mk(t);
      let ps = new Float64Array(NL).fill(1 / NL);
      for (let it = 0; it < 200000; it++) { const y = M.Aps(ps); let tot = 0; for (const v of y) tot += v; let diff = 0; for (let k = 0; k < NL; k++) { y[k] /= tot; diff = Math.max(diff, Math.abs(y[k] - ps[k])); } ps = y; if (diff < 1e-15 && it > 50) break; }
      const P = M.parents(ps), pB = P.pF.map((v, i) => v + P.pM[i]), K = blankK(); initM(K, P);
      for (let i = 0; i < A - 1; i++) {
        K.focal[i + 1] = M.G(K.focal[i]); K.m[i + 1] = M.step(K.m[i]); K.ys[i + 1] = M.step(K.ys[i], K.m[i], true); K.nys[i + 1] = M.step(K.nys[i], K.ys[i]);
        K.d[i + 1] = M.step(K.d[i], K.focal[i]); K.gd[i + 1] = M.step(K.gd[i], K.d[i]); K.ggd[i + 1] = M.step(K.ggd[i], K.gd[i]); }
      K.gm[0] = mixP(K.m, pB, A); K.os[0] = mixP(K.d, P.pF, A); K.nos[0] = mixP(K.gd, P.pF, A); K.ya[0] = mixP(K.ys, pB, A);
      for (let i = 0; i < A - 1; i++) { K.gm[i + 1] = M.step(K.gm[i]); K.os[i + 1] = M.step(K.os[i]); K.nos[i + 1] = M.step(K.nos[i], K.os[i]); K.ya[i + 1] = M.step(K.ya[i], K.gm[i], true); }
      K.ggm[0] = mixP(K.gm, pB, A); for (let i = 0; i < A - 1; i++) K.ggm[i + 1] = M.step(K.ggm[i]);
      K.oa[0] = mixP(K.os, pB, A - 1); K.coa[0] = mixP(K.nos, pB, A - 1); K.cya[0] = mixP(K.nys, pB, A - 1);
      for (let i = 0; i < A - 1; i++) { K.oa[i + 1] = M.step(K.oa[i]); K.coa[i + 1] = M.step(K.coa[i], K.oa[i]); K.cya[i + 1] = M.step(K.cya[i], K.ya[i]); }
      return { K, ps };
    }
    function tvStep(t, P0, ps0) {
      const M = mk(t); let tot = 0; for (const v of ps0) tot += v; const ps = ps0.map(v => v / tot), psN = M.Aps(ps);
      const P = M.parents(ps), pB = P.pF.map((v, i) => v + P.pM[i]), K = blankK(); initM(K, P);
      K.gm[0] = mixP(P0.m, pB, A); K.ggm[0] = mixP(P0.gm, pB, A); K.os[0] = mixP(P0.d, P.pF, A); K.nos[0] = mixP(P0.gd, P.pF, A); K.ya[0] = mixP(P0.ys, pB, A);
      K.oa[0] = mixP(P0.os, pB, A - 1); K.coa[0] = mixP(P0.nos, pB, A - 1); K.cya[0] = mixP(P0.nys, pB, A - 1);
      for (let i = 0; i < A - 1; i++) {
        K.focal[i + 1] = M.G(P0.focal[i]); K.m[i + 1] = M.step(P0.m[i]); K.ys[i + 1] = M.step(P0.ys[i], P0.m[i], true); K.nys[i + 1] = M.step(P0.nys[i], P0.ys[i]);
        K.d[i + 1] = M.step(P0.d[i], P0.focal[i]); K.gd[i + 1] = M.step(P0.gd[i], P0.d[i]); K.ggd[i + 1] = M.step(P0.ggd[i], P0.gd[i]);
        K.gm[i + 1] = M.step(P0.gm[i]); K.ggm[i + 1] = M.step(P0.ggm[i]); K.os[i + 1] = M.step(P0.os[i]); K.nos[i + 1] = M.step(P0.nos[i], P0.os[i]);
        K.ya[i + 1] = M.step(P0.ya[i], P0.gm[i], true); K.oa[i + 1] = M.step(P0.oa[i]); K.coa[i + 1] = M.step(P0.coa[i], P0.oa[i]); K.cya[i + 1] = M.step(P0.cya[i], P0.ya[i]);
      }
      return { K, ps: psN };
    }
    // summary by group g = sex*s + state; deaths in [x, x+1) from Knext column x+1
    function summ(K, Kn) {
      const S = {};
      for (const k of ["focal", ...KINS]) { const o = { L: [], LA: [], LA2: [], D: [] };
        for (let x = 0; x < nX; x++) for (let j = 0; j < s; j++) {
          const Lv = new Float64Array(A), LA = new Float64Array(A), LA2 = new Float64Array(A), Dv = new Float64Array(A).fill(NaN);
          for (let f = 0; f < A; f++) { const c = K[k][f]; let p = 0, q = 0, r2 = 0; for (let a = 0; a < A; a++) { const v = c[x * L + a * s + j]; p += v; q += v * a; r2 += v * a * a; }
            Lv[f] = p; LA[f] = q; LA2[f] = r2;
            if (f < A - 1) { const cn = Kn[k][f + 1]; let d = 0; for (let a = 0; a < A; a++) d += cn[NL + x * L + a * s + j]; Dv[f] = d; } }
          o.L.push(Lv); o.LA.push(LA); o.LA2.push(LA2); o.D.push(Dv); }
        S[k] = o; }
      return S;
    }
    const meta = { n: A, nS: nX * s, nSex: nX, states: s, multistate: true };
    let cur = boundary(0);
    if (!opt.years) return { ...meta, years: null, S: [summ(cur.K, cur.K)] };
    const out = [];
    for (let t = 0; t < T; t++) { const nx = tvStep(t, cur.K, cur.ps); out.push(summ(cur.K, nx.K)); cur = nx; }
    return { ...meta, years: opt.years, S: out };
  }
  root.KinSummary = { runTI, runTV, runMS, runMS2, KINS };
  if (typeof module !== "undefined" && module.exports) module.exports.KinSummary = root.KinSummary;
})(typeof globalThis !== "undefined" ? globalThis : this);
