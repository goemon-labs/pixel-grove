window.pixelBatch("4901-iso",[
function(){
const leafcutter_ant_iso = (() => {
  // ハキリアリ　12fps・48コマ（アイソメトリック立体）
  function engine(build, cfg) {
    const size = cfg.size, K = cfg.K, OX = cfg.OX, OY = cfg.OY, N = 48;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(size, size);
    const out = new Uint32Array(img.data.buffer);
    const len = size * size;
    const col = new Uint32Array(len), lin = new Uint32Array(len);
    const dep = new Float32Array(len), oid = new Int32Array(len);
    const PAL = {
      K: "#251728", W: "#fffdf8", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
      f: "#9a3a16", g: "#d45a1c", h: "#f58426", i: "#ffab3e", j: "#ffd27a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
      q: "#3f2118", r: "#673522", s: "#925030", t: "#bd7444", u: "#e2a265", A: "#123f32", B: "#1d6b3a", C: "#34994a", D: "#66c64c", E: "#b0ea72",
      F: "#1b2a63", G: "#27489c", H: "#3472d0", I: "#52a8ee", J: "#a9e2fa", L: "#2c1646", M: "#4d2672", N: "#7a3fa6", O: "#b06cd0",
      P: "#b03a6a", Q: "#e4648c", R: "#ff9ab0", S: "#ffcbd4", T: "#3a3f58", U: "#5d6580", V: "#8a93ad", X: "#bcc5d8", Y: "#e6ecf5",
      l: "#b56a4a", k: "#e39a6c", v: "#ffc595", w: "#ffe0bc", y: "#c9a98f", z: "#ecd6b4", x: "#fff2dc"
    };
    const rgb = {};
    for (const key in PAL) {
      const n = parseInt(PAL[key].slice(1), 16);
      rgb[key] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    const cache = {};
    // 5文字＝[縁・右面・左面・上面・光]
    function ramp(s) {
      if (typeof s !== "string") return s;
      let r = cache[s];
      if (!r) {
        r = cache[s] = s.length === 1 ? [rgb[s], rgb[s], rgb[s], rgb[s], rgb[s]] : [0, 1, 2, 3, 4].map(i => rgb[s[i]]);
      }
      return r;
    }
    const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    function mul(A, B) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
      return o;
    }
    const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  
    let prims, lines, post, sprites, M, T, gid, nextId, F = 0;
    const world = p => { if (!M) return p; const q = ap(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; };
    function add(k, o, c, r, mat, pat) {
      o.k = k; o.c = c; o.r = r; o.mat = ramp(mat); o.pat = pat; o.M = M; o.t = T;
      o.bc = world(c);
      o.id = gid || ++nextId;
      prims.push(o);
    }
    function planesBox(pts) {
      let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
      for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
      return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
    }
    function withM(m2, t2, fn) {
      const sm = M, st = T;
      M = m2; T = t2; fn(); M = sm; T = st;
    }
    const S = {
      f: 0,
      sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); },
      Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; },
      Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; },
      Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; },
      rot(m, pivot, fn) {
        const base = M || I3, bt = M ? T : [0, 0, 0];
        const q = ap(m, pivot), d = ap(base, [pivot[0] - q[0], pivot[1] - q[1], pivot[2] - q[2]]);
        withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], fn);
      },
      move(x, y, z, fn) {
        const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, [x, y, z]);
        withM(base, [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], fn);
      },
      group(fn) { const old = gid; gid = old || ++nextId; fn(); gid = old; },
      box(x0, x1, y0, y1, z0, z1, mat, pat) {
        const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
        add(0, { pl }, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
      },
      // 凸多角形の柱。axis="z"ならptsは[x,y]、"y"なら[x,z]、"x"なら[y,z]
      prism(axis, a0, a1, pts, mat, pat) {
        const ax = axis === "x" ? 0 : axis === "y" ? 1 : 2;
        const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
        let area = 0;
        for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
        const list = area < 0 ? pts.slice().reverse() : pts;
        const pl = [], corners = [];
        for (let i = 0; i < list.length; i++) {
          const p = list[i], q = list[(i + 1) % list.length];
          const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
          const n = [0, 0, 0];
          n[u] = ey / l; n[v] = -ex / l;
          pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
          for (const a of [a0, a1]) { const c = [0, 0, 0]; c[ax] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
        }
        const n1 = [0, 0, 0], n2 = [0, 0, 0];
        n1[ax] = 1; n2[ax] = -1;
        pl.push(n1[0], n1[1], n1[2], a1, n2[0], n2[1], n2[2], -a0);
        const bb = planesBox(corners);
        add(0, { pl }, bb[0], bb[1], mat, pat);
      },
      cyl(x, y, z0, z1, r0, r1, mat, pat) {
        add(1, { q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)] }, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat);
      },
      ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { e: [rx, ry, rz] }, [x, y, z], Math.max(rx, ry, rz), mat, pat); },
      ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
      // 2点を結ぶ丸棒
      rod(a, b, r0, r1, mat, pat) {
        const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
        S.group(() => {
          S.ball(a, r0, mat, pat);
          S.ball(b, r1, mat, pat);
          if (l < 0.01) return;
          const yaw = Math.atan2(dy, dx), pit = Math.acos(dz / l);
          const m = mul(S.Rz(yaw), S.Ry(pit));
          const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, a);
          withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
        });
      },
      chain(pts, r, mat, pat) { S.group(() => { for (let i = 0; i + 1 < pts.length; i++) S.rod(pts[i], pts[i + 1], r, r, mat, pat); }); },
      // 輪。axisは穴の向き。a0..a1で弧にできる
      tor(c, R, r, axis, mat, pat, a0, a1) {
        const m = axis === "x" ? S.Ry(Math.PI / 2) : axis === "y" ? S.Rx(-Math.PI / 2) : I3;
        const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, c);
        withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], () => add(3, { R, tr: r, a0: a0 || 0, span: a1 === undefined ? 7 : a1 - (a0 || 0) }, [0, 0, 0], R + r, mat, pat));
      },
      proj(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
      // 輪郭がつく細い線
      line(a, b, c) { lines.push([world(a), world(b), rgb[c], true]); },
      // 輪郭なしの細い線（奥行き判定あり）
      thin(a, b, c, bias) { lines.push([world(a), world(b), rgb[c], false, bias || 0]); },
      dot(p, c, bias) { const w = world(p); lines.push([w, w, rgb[c], false, bias === undefined ? 4 : bias]); },
      px(x, y, c) { post.push(x, y, rgb[c]); },
      at(p, dx, dy, c) { const q = S.proj(p); S.px(q[0] + (dx || 0), q[1] + (dy || 0), c); },
      spark(p, r, c, c2) {
        const q = S.proj(p);
        S.px(q[0], q[1], c2 || "W");
        for (let k = 1; k <= r; k++) {
          const cc = k === r ? c : c2 || "W";
          S.px(q[0] - k, q[1], cc); S.px(q[0] + k, q[1], cc); S.px(q[0], q[1] - k, cc); S.px(q[0], q[1] + k, cc);
        }
      },
      glyph(p, rows, c) { const q = S.proj(p); sprites.push([q[0], q[1], rows, rgb[c]]); }
    };
  
    let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
    function hit(p, X0, Y0) {
      let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
      const m = p.M;
      if (m) {
        const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
        ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
        dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
      }
      let s;
      if (p.k === 0) {
        let lo = -1e9, hi = 1e9, bi = -1;
        const P = p.pl;
        for (let i = 0; i < P.length; i += 4) {
          const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
          if (hi < lo) return false;
        }
        if (bi < 0) return false;
        s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
      } else if (p.k === 1) {
        const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
        const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
        let lo = -1e9, hi = 1e9, cap = 0;
        if (Math.abs(dz) > 1e-6) {
          const za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
          lo = Math.min(za, zb); hi = Math.max(za, zb); cap = 1;
        } else if (oz < q[2] || oz > q[3]) return false;
        if (Math.abs(A) < 1e-6) {
          if (C > 0 || !cap) return false;
          s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          const D = B * B - A * C;
          if (D < 0) return false;
          const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
          const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
          if (A > 0 && sb >= hi && cap) {
            if (hi < Math.max(sa, lo)) return false;
            s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
          } else {
            if (sb < lo || sb > hi) return false;
            s = sb;
            const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
            const l = Math.hypot(x, y, kk * r) || 1;
            hnx = x / l; hny = y / l; hnz = -kk * r / l;
          }
        }
      } else if (p.k === 2) {
        const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
        const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
        const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
        if (D < 0) return false;
        s = (-B + Math.sqrt(D)) / A;
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      } else {
        const R = p.R, r = p.tr, br = R + r;
        const A = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, C = ox * ox + oy * oy + oz * oz - br * br, D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D), lo = (-B - sq) / A, dl = Math.sqrt(A);
        s = (-B + sq) / A;
        let ok = false;
        for (let i = 0; i < 40 && s >= lo; i++) {
          const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
          let a = Math.atan2(y, x) - p.a0;
          while (a < 0) a += Math.PI * 2;
          if (p.span < 6.28 && a > p.span) a = a - p.span < Math.PI * 2 - a ? p.span : 0;
          const cx = R * Math.cos(a + p.a0), cy = R * Math.sin(a + p.a0);
          const ex = x - cx, ey = y - cy, d = Math.hypot(ex, ey, z) - r;
          if (d < 0.08) { const l = Math.hypot(ex, ey, z) || 1; hnx = ex / l; hny = ey / l; hnz = z / l; ok = true; break; }
          s -= d / dl;
        }
        if (!ok) return false;
      }
      hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
      return true;
    }
  
    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  
    function render(t) {
      F = t; S.f = t;
      prims = []; lines = []; post = []; sprites = []; M = null; T = null; gid = 0; nextId = 0;
      build(t, S);
      col.fill(0); dep.fill(-1e9); oid.fill(0);
      for (const p of prims) {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
        const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
        const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
        const m = p.M;
        for (let y = ya; y <= yb; y++) {
          for (let x = xa; x <= xb; x++) {
            const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
            const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
            if (!hit(p, X0, Y0)) continue;
            const i = y * size + x, dv = X0 + Y0 + 3 * hs;
            if (dv <= dep[i]) continue;
            let r = p.mat;
            if (p.pat) {
              r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
              if (!r) continue;
              r = ramp(r);
            }
            let nx = hnx, ny = hny, nz = hnz;
            if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
            const l = (nx * LX + ny * LY + nz * LZ) / LL;
            dep[i] = dv; oid[i] = p.id;
            col[i] = r[l > 0.92 ? 4 : l > 0.66 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0];
            lin[i] = r[0];
          }
        }
      }
      for (const q of lines) {
        if (!q[3]) continue;
        trace(q, (i, dv) => { if (dv > dep[i] - 1) { col[i] = q[2]; lin[i] = q[2]; dep[i] = dv; oid[i] = -1; } });
      }
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!col[i]) { out[i] = 0; continue; }
          const d = dep[i] + 6, o = oid[i];
          out[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
        }
      }
      const K0 = rgb.K;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x;
          if (col[i]) continue;
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? K0 : 0;
        }
      }
      for (const q of lines) {
        if (q[3]) continue;
        trace(q, (i, dv) => { if (dv + q[4] > dep[i]) out[i] = q[2]; });
      }
      for (const sp of sprites) {
        const cells = [];
        sp[2].forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([sp[0] + i, sp[1] + j]); });
        for (const c of cells) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) plot(c[0] + d[0], c[1] + d[1], K0);
        for (const c of cells) plot(c[0], c[1], sp[3]);
      }
      for (let i = 0; i < post.length; i += 3) plot(post[i], post[i + 1], post[i + 2]);
      ctx.putImageData(img, 0, 0);
    }
    function plot(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c;
    }
    function trace(q, fn) {
      const a = q[0], b = q[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
      for (let k = 0; k <= n; k++) {
        const u = k / n, x = Math.floor(ax + (bx - ax) * u), y = Math.floor(ay + (by - ay) * u);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u;
        fn(y * size + x, dv);
      }
    }
  
    return function(frame = 0) {
      render(((frame % N) + N) % N);
      return canvas;
    };
  }

  function build(f, S) {
  // 葉片（厚みのある板）。右上を虫食いの形に欠く
  const leaf = (cx, cy, cz, s, ph) => {
    S.rot(S.Ry(S.sn(2, ph) * 0.11), [cx, cy, cz - 10 * s], () => {
      const pts = [[-17, -2], [-13, 8], [-3, 13], [9, 13], [18, 8], [17, -1], [9, -9], [-3, -11], [-12, -9]];
      S.prism("y", cy - 1.5, cy + 1.5, pts.map(p => [cx + p[0] * s, cz + p[1] * s]), "ABCDE", (x, y, z) => {
        const u = (x - cx) / s, v = (z - cz) / s;
        if (Math.hypot(u - 18, v - 3) < 6) return null;
        const mid = v - (u * 0.34 + 1);
        if (Math.abs(mid) < 0.9 / s) return "CDEEE";
        const k = ((u - mid * 0.7) % 8 + 8) % 8;
        if (k < 1.2 / s && Math.abs(mid) < 8) return "BCDEE";
        return mid > 0 ? "ABDDE" : "ABCCD";
      });
    });
  };
  const ant = (ox, oy, s, ph) => {
    const bob = Math.round(S.sn(8, ph) * 0.6);
    const P = (x, y, z) => [ox + x * s, oy + y * s, z * s + bob];
    for (const side of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const sw = S.sn(6, ph + k * 2.1 + (side < 0 ? Math.PI : 0)) * 2.4;
        const hip = P(-4 + k * 4, side * 2.5, 9), foot = [ox + (-10 + k * 10 + sw) * s, oy + side * 10 * s, 0.8];
        const knee = [(hip[0] + foot[0]) / 2, oy + side * 9 * s, 10 * s + bob];
        S.rod(hip, knee, 1.2 * s + 0.2, 1.1 * s + 0.2, "qrrst");
        S.rod(knee, foot, 1.1 * s + 0.2, 0.9 * s + 0.2, "qrrst");
      }
    }
    S.ell(ox - 12 * s, oy, 12 * s + bob, 8.5 * s, 6.5 * s, 6 * s, "qrstu");
    S.rod(P(-5, 0, 11), P(4, 0, 11), 2.8 * s, 3.6 * s, "qrstu");
    S.ell(ox + 10 * s, oy, 13 * s + bob, 6.8 * s, 6.5 * s, 6.2 * s, "qrstu");
    for (const side of [-1, 1]) {
      S.ball(P(13, side * 4.8, 15), 2 * s, "K");
      S.dot(P(13.5, side * 6.4, 16.4), "W", 6);
      S.line(P(12, side * 3, 18), P(17, side * 7, 24), "r");
      S.line(P(17, side * 7, 24), P(22, side * 8, 21), "s");
      S.rod(P(15, side * 2.5, 9), P(19, side * 0.5, 9), 1.3 * s, 0.7 * s, "qqrrs");
    }
  };
  // 後ろの小さい蟻
  ant(-23, 7, 0.62, 2);
  S.rod([-13, 7, 8], [-17, 6, 17], 0.9, 0.9, "ABCDD");
  leaf(-19, 6, 23, 0.5, 2);
  // 先頭の大きい蟻
  ant(8, 0, 1.1, 0);
  S.rod([29, 0, 10], [15, -2, 30], 1.4, 1.3, "ABCDD");
  leaf(6, -2, 36, 1.05, 0);
}

  return engine(build, { size: 80, K: 0.782, OX: 41, OY: 53 });
})();
return leafcutter_ant_iso;
},
function(){
const wanyudo_iso = (() => {
  // 輪入道　12fps・48コマ（アイソメトリック立体）
  function engine(build, cfg) {
    const size = cfg.size, K = cfg.K, OX = cfg.OX, OY = cfg.OY, N = 48;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(size, size);
    const out = new Uint32Array(img.data.buffer);
    const len = size * size;
    const col = new Uint32Array(len), lin = new Uint32Array(len);
    const dep = new Float32Array(len), oid = new Int32Array(len);
    const PAL = {
      K: "#251728", W: "#fffdf8", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
      f: "#9a3a16", g: "#d45a1c", h: "#f58426", i: "#ffab3e", j: "#ffd27a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
      q: "#3f2118", r: "#673522", s: "#925030", t: "#bd7444", u: "#e2a265", A: "#123f32", B: "#1d6b3a", C: "#34994a", D: "#66c64c", E: "#b0ea72",
      F: "#1b2a63", G: "#27489c", H: "#3472d0", I: "#52a8ee", J: "#a9e2fa", L: "#2c1646", M: "#4d2672", N: "#7a3fa6", O: "#b06cd0",
      P: "#b03a6a", Q: "#e4648c", R: "#ff9ab0", S: "#ffcbd4", T: "#3a3f58", U: "#5d6580", V: "#8a93ad", X: "#bcc5d8", Y: "#e6ecf5",
      l: "#b56a4a", k: "#e39a6c", v: "#ffc595", w: "#ffe0bc", y: "#c9a98f", z: "#ecd6b4", x: "#fff2dc"
    };
    const rgb = {};
    for (const key in PAL) {
      const n = parseInt(PAL[key].slice(1), 16);
      rgb[key] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    const cache = {};
    // 5文字＝[縁・右面・左面・上面・光]
    function ramp(s) {
      if (typeof s !== "string") return s;
      let r = cache[s];
      if (!r) {
        r = cache[s] = s.length === 1 ? [rgb[s], rgb[s], rgb[s], rgb[s], rgb[s]] : [0, 1, 2, 3, 4].map(i => rgb[s[i]]);
      }
      return r;
    }
    const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    function mul(A, B) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
      return o;
    }
    const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  
    let prims, lines, post, sprites, M, T, gid, nextId, F = 0;
    const world = p => { if (!M) return p; const q = ap(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; };
    function add(k, o, c, r, mat, pat) {
      o.k = k; o.c = c; o.r = r; o.mat = ramp(mat); o.pat = pat; o.M = M; o.t = T;
      o.bc = world(c);
      o.id = gid || ++nextId;
      prims.push(o);
    }
    function planesBox(pts) {
      let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
      for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
      return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
    }
    function withM(m2, t2, fn) {
      const sm = M, st = T;
      M = m2; T = t2; fn(); M = sm; T = st;
    }
    const S = {
      f: 0,
      sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); },
      Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; },
      Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; },
      Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; },
      rot(m, pivot, fn) {
        const base = M || I3, bt = M ? T : [0, 0, 0];
        const q = ap(m, pivot), d = ap(base, [pivot[0] - q[0], pivot[1] - q[1], pivot[2] - q[2]]);
        withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], fn);
      },
      move(x, y, z, fn) {
        const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, [x, y, z]);
        withM(base, [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], fn);
      },
      group(fn) { const old = gid; gid = old || ++nextId; fn(); gid = old; },
      box(x0, x1, y0, y1, z0, z1, mat, pat) {
        const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
        add(0, { pl }, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
      },
      // 凸多角形の柱。axis="z"ならptsは[x,y]、"y"なら[x,z]、"x"なら[y,z]
      prism(axis, a0, a1, pts, mat, pat) {
        const ax = axis === "x" ? 0 : axis === "y" ? 1 : 2;
        const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
        let area = 0;
        for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
        const list = area < 0 ? pts.slice().reverse() : pts;
        const pl = [], corners = [];
        for (let i = 0; i < list.length; i++) {
          const p = list[i], q = list[(i + 1) % list.length];
          const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
          const n = [0, 0, 0];
          n[u] = ey / l; n[v] = -ex / l;
          pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
          for (const a of [a0, a1]) { const c = [0, 0, 0]; c[ax] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
        }
        const n1 = [0, 0, 0], n2 = [0, 0, 0];
        n1[ax] = 1; n2[ax] = -1;
        pl.push(n1[0], n1[1], n1[2], a1, n2[0], n2[1], n2[2], -a0);
        const bb = planesBox(corners);
        add(0, { pl }, bb[0], bb[1], mat, pat);
      },
      cyl(x, y, z0, z1, r0, r1, mat, pat) {
        add(1, { q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)] }, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat);
      },
      ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { e: [rx, ry, rz] }, [x, y, z], Math.max(rx, ry, rz), mat, pat); },
      ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
      // 2点を結ぶ丸棒
      rod(a, b, r0, r1, mat, pat) {
        const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
        S.group(() => {
          S.ball(a, r0, mat, pat);
          S.ball(b, r1, mat, pat);
          if (l < 0.01) return;
          const yaw = Math.atan2(dy, dx), pit = Math.acos(dz / l);
          const m = mul(S.Rz(yaw), S.Ry(pit));
          const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, a);
          withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
        });
      },
      chain(pts, r, mat, pat) { S.group(() => { for (let i = 0; i + 1 < pts.length; i++) S.rod(pts[i], pts[i + 1], r, r, mat, pat); }); },
      // 輪。axisは穴の向き。a0..a1で弧にできる
      tor(c, R, r, axis, mat, pat, a0, a1) {
        const m = axis === "x" ? S.Ry(Math.PI / 2) : axis === "y" ? S.Rx(-Math.PI / 2) : I3;
        const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, c);
        withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], () => add(3, { R, tr: r, a0: a0 || 0, span: a1 === undefined ? 7 : a1 - (a0 || 0) }, [0, 0, 0], R + r, mat, pat));
      },
      proj(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
      // 輪郭がつく細い線
      line(a, b, c) { lines.push([world(a), world(b), rgb[c], true]); },
      // 輪郭なしの細い線（奥行き判定あり）
      thin(a, b, c, bias) { lines.push([world(a), world(b), rgb[c], false, bias || 0]); },
      dot(p, c, bias) { const w = world(p); lines.push([w, w, rgb[c], false, bias === undefined ? 4 : bias]); },
      px(x, y, c) { post.push(x, y, rgb[c]); },
      at(p, dx, dy, c) { const q = S.proj(p); S.px(q[0] + (dx || 0), q[1] + (dy || 0), c); },
      spark(p, r, c, c2) {
        const q = S.proj(p);
        S.px(q[0], q[1], c2 || "W");
        for (let k = 1; k <= r; k++) {
          const cc = k === r ? c : c2 || "W";
          S.px(q[0] - k, q[1], cc); S.px(q[0] + k, q[1], cc); S.px(q[0], q[1] - k, cc); S.px(q[0], q[1] + k, cc);
        }
      },
      glyph(p, rows, c) { const q = S.proj(p); sprites.push([q[0], q[1], rows, rgb[c]]); }
    };
  
    let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
    function hit(p, X0, Y0) {
      let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
      const m = p.M;
      if (m) {
        const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
        ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
        dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
      }
      let s;
      if (p.k === 0) {
        let lo = -1e9, hi = 1e9, bi = -1;
        const P = p.pl;
        for (let i = 0; i < P.length; i += 4) {
          const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
          if (hi < lo) return false;
        }
        if (bi < 0) return false;
        s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
      } else if (p.k === 1) {
        const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
        const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
        let lo = -1e9, hi = 1e9, cap = 0;
        if (Math.abs(dz) > 1e-6) {
          const za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
          lo = Math.min(za, zb); hi = Math.max(za, zb); cap = 1;
        } else if (oz < q[2] || oz > q[3]) return false;
        if (Math.abs(A) < 1e-6) {
          if (C > 0 || !cap) return false;
          s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          const D = B * B - A * C;
          if (D < 0) return false;
          const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
          const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
          if (A > 0 && sb >= hi && cap) {
            if (hi < Math.max(sa, lo)) return false;
            s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
          } else {
            if (sb < lo || sb > hi) return false;
            s = sb;
            const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
            const l = Math.hypot(x, y, kk * r) || 1;
            hnx = x / l; hny = y / l; hnz = -kk * r / l;
          }
        }
      } else if (p.k === 2) {
        const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
        const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
        const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
        if (D < 0) return false;
        s = (-B + Math.sqrt(D)) / A;
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      } else {
        const R = p.R, r = p.tr, br = R + r;
        const A = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, C = ox * ox + oy * oy + oz * oz - br * br, D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D), lo = (-B - sq) / A, dl = Math.sqrt(A);
        s = (-B + sq) / A;
        let ok = false;
        for (let i = 0; i < 40 && s >= lo; i++) {
          const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
          let a = Math.atan2(y, x) - p.a0;
          while (a < 0) a += Math.PI * 2;
          if (p.span < 6.28 && a > p.span) a = a - p.span < Math.PI * 2 - a ? p.span : 0;
          const cx = R * Math.cos(a + p.a0), cy = R * Math.sin(a + p.a0);
          const ex = x - cx, ey = y - cy, d = Math.hypot(ex, ey, z) - r;
          if (d < 0.08) { const l = Math.hypot(ex, ey, z) || 1; hnx = ex / l; hny = ey / l; hnz = z / l; ok = true; break; }
          s -= d / dl;
        }
        if (!ok) return false;
      }
      hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
      return true;
    }
  
    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  
    function render(t) {
      F = t; S.f = t;
      prims = []; lines = []; post = []; sprites = []; M = null; T = null; gid = 0; nextId = 0;
      build(t, S);
      col.fill(0); dep.fill(-1e9); oid.fill(0);
      for (const p of prims) {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
        const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
        const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
        const m = p.M;
        for (let y = ya; y <= yb; y++) {
          for (let x = xa; x <= xb; x++) {
            const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
            const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
            if (!hit(p, X0, Y0)) continue;
            const i = y * size + x, dv = X0 + Y0 + 3 * hs;
            if (dv <= dep[i]) continue;
            let r = p.mat;
            if (p.pat) {
              r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
              if (!r) continue;
              r = ramp(r);
            }
            let nx = hnx, ny = hny, nz = hnz;
            if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
            const l = (nx * LX + ny * LY + nz * LZ) / LL;
            dep[i] = dv; oid[i] = p.id;
            col[i] = r[l > 0.92 ? 4 : l > 0.66 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0];
            lin[i] = r[0];
          }
        }
      }
      for (const q of lines) {
        if (!q[3]) continue;
        trace(q, (i, dv) => { if (dv > dep[i] - 1) { col[i] = q[2]; lin[i] = q[2]; dep[i] = dv; oid[i] = -1; } });
      }
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!col[i]) { out[i] = 0; continue; }
          const d = dep[i] + 6, o = oid[i];
          out[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
        }
      }
      const K0 = rgb.K;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x;
          if (col[i]) continue;
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? K0 : 0;
        }
      }
      for (const q of lines) {
        if (q[3]) continue;
        trace(q, (i, dv) => { if (dv + q[4] > dep[i]) out[i] = q[2]; });
      }
      for (const sp of sprites) {
        const cells = [];
        sp[2].forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([sp[0] + i, sp[1] + j]); });
        for (const c of cells) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) plot(c[0] + d[0], c[1] + d[1], K0);
        for (const c of cells) plot(c[0], c[1], sp[3]);
      }
      for (let i = 0; i < post.length; i += 3) plot(post[i], post[i + 1], post[i + 2]);
      ctx.putImageData(img, 0, 0);
    }
    function plot(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c;
    }
    function trace(q, fn) {
      const a = q[0], b = q[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
      for (let k = 0; k <= n; k++) {
        const u = k / n, x = Math.floor(ax + (bx - ax) * u), y = Math.floor(ay + (by - ay) * u);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u;
        fn(y * size + x, dv);
      }
    }
  
    return function(frame = 0) {
      render(((frame % N) + N) % N);
      return canvas;
    };
  }

  function build(f, S) {
  const rot = f * Math.PI / 2 / 48;
  const at = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
  // 炎は車輪の面に沿って全周へ（左上ほど長い）
  for (let k = 0; k < 11; k++) {
    const a = k * Math.PI * 2 / 11 + 0.2;
    const up = Math.max(0, Math.sin(a)) * 3 + Math.max(0, -Math.cos(a)) * 4;
    const l = 7 + up + S.sn(3, k * 3.4) * 2, w = S.sn(4, k * 1.7) * 0.12;
    S.group(() => {
      S.rod(at(a, 22, -5), at(a + 0.2 + w, 24 + l, -5), 4.8, 0.7, "abcde");
      S.rod(at(a, 23.5, -1), at(a + 0.16 + w, 23 + l * 0.7, -2), 2.4, 0.5, "ghioo");
    });
  }
  // 車輪：鉄の外輪と木の内輪（中を抜いた円盤）
  const ring = (y0, y1, ro, ri, mat) => S.rot(S.Rx(-Math.PI / 2), [0, 0, 0], () =>
    S.cyl(0, 0, y0, y1, ro, ro, mat, (x, y, z, nx, ny, nz) => Math.hypot(x, y) < ri ? null : mat));
  ring(-3, 3, 23, 19.5, "KTUVX");
  ring(-2, -1, 20, 0, "KKqqK");
  ring(-1, 3, 13.8, 0, "qqrrs");
  for (let k = 0; k < 8; k++) {
    const a = rot + k * Math.PI / 4;
    S.rod(at(a, 13, 1), at(a, 19, 1), 1.8, 1.8, "rtuuj");
    S.ball(at(a + 0.39, 21.3, 3.4), 1.1, "UXYWW");
  }
  // 中央の坊主の顔
  const disc = [];
  for (let k = 0; k < 20; k++) disc.push([Math.cos(k * Math.PI / 10) * 12.4, Math.sin(k * Math.PI / 10) * 12.8]);
  const glare = S.sn(2) > 0.6;
  S.prism("y", -3, 4, disc, "lkvww", (x, y, z, nx, ny) => {
    if (ny < 0.5) return "llkvv";
    const u = Math.round(x), v = Math.round(-z), au = Math.abs(u);
    // 眉
    if (au >= 2 && au <= 10 && Math.abs(v - (-2 - (au - 2) * 0.5)) <= 1.2) return "K";
    if (au >= 3 && au <= 7 && v >= 0 && v <= 2) return au >= 3 && au <= 4 ? (glare ? "c" : "K") : "W";
    if (au >= 2 && au <= 7 && v === 3) return "l";
    if (au <= 1 && v >= 1 && v <= 4 && (u === 0 || v === 4)) return "l";
    if (au <= 6 && v >= 6 && v <= 9) return (v === 7 && au <= 5) || (v === 8 && au === 4) ? "W" : "K";
    if (au === 7 && v === 9) return "K";
    if (au <= 2 && v === 11) return "l";
    if (Math.hypot(u + 4, v + 9) < 2.2) return "w";
    return Math.hypot(u, v) > 11.5 ? "lkkvv" : "kkvvw";
  });
  S.ell(0, 4.5, -2.5, 2, 1.8, 2, "lkvvw");
  // 火の粉
  for (let k = 0; k < 9; k++) {
    const t = ((f + k * 11) % 24) / 24;
    const p = [-13 - t * 14 + (k % 3) * 5, 0, 17 + t * 11 - (k % 4) * 3 - (k > 4 ? 30 : 0)];
    S.at(p, 0, 0, t < 0.4 ? "p" : t < 0.7 ? "i" : "d");
    if (t < 0.5) S.at(p, 1, 0, "h");
  }
}

  return engine(build, { size: 80, K: 0.85, OX: 37, OY: 44 });
})();
return wanyudo_iso;
},
function(){
const andean_weaver_iso = (() => {
  // アンデスの織り手　12fps・48コマ（アイソメトリック立体）
  function engine(build, cfg) {
    const size = cfg.size, K = cfg.K, OX = cfg.OX, OY = cfg.OY, N = 48;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(size, size);
    const out = new Uint32Array(img.data.buffer);
    const len = size * size;
    const col = new Uint32Array(len), lin = new Uint32Array(len);
    const dep = new Float32Array(len), oid = new Int32Array(len);
    const PAL = {
      K: "#251728", W: "#fffdf8", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
      f: "#9a3a16", g: "#d45a1c", h: "#f58426", i: "#ffab3e", j: "#ffd27a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
      q: "#3f2118", r: "#673522", s: "#925030", t: "#bd7444", u: "#e2a265", A: "#123f32", B: "#1d6b3a", C: "#34994a", D: "#66c64c", E: "#b0ea72",
      F: "#1b2a63", G: "#27489c", H: "#3472d0", I: "#52a8ee", J: "#a9e2fa", L: "#2c1646", M: "#4d2672", N: "#7a3fa6", O: "#b06cd0",
      P: "#b03a6a", Q: "#e4648c", R: "#ff9ab0", S: "#ffcbd4", T: "#3a3f58", U: "#5d6580", V: "#8a93ad", X: "#bcc5d8", Y: "#e6ecf5",
      l: "#b56a4a", k: "#e39a6c", v: "#ffc595", w: "#ffe0bc", y: "#c9a98f", z: "#ecd6b4", x: "#fff2dc"
    };
    const rgb = {};
    for (const key in PAL) {
      const n = parseInt(PAL[key].slice(1), 16);
      rgb[key] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    const cache = {};
    // 5文字＝[縁・右面・左面・上面・光]
    function ramp(s) {
      if (typeof s !== "string") return s;
      let r = cache[s];
      if (!r) {
        r = cache[s] = s.length === 1 ? [rgb[s], rgb[s], rgb[s], rgb[s], rgb[s]] : [0, 1, 2, 3, 4].map(i => rgb[s[i]]);
      }
      return r;
    }
    const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    function mul(A, B) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
      return o;
    }
    const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  
    let prims, lines, post, sprites, M, T, gid, nextId, F = 0;
    const world = p => { if (!M) return p; const q = ap(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; };
    function add(k, o, c, r, mat, pat) {
      o.k = k; o.c = c; o.r = r; o.mat = ramp(mat); o.pat = pat; o.M = M; o.t = T;
      o.bc = world(c);
      o.id = gid || ++nextId;
      prims.push(o);
    }
    function planesBox(pts) {
      let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
      for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
      return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
    }
    function withM(m2, t2, fn) {
      const sm = M, st = T;
      M = m2; T = t2; fn(); M = sm; T = st;
    }
    const S = {
      f: 0,
      sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); },
      Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; },
      Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; },
      Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; },
      rot(m, pivot, fn) {
        const base = M || I3, bt = M ? T : [0, 0, 0];
        const q = ap(m, pivot), d = ap(base, [pivot[0] - q[0], pivot[1] - q[1], pivot[2] - q[2]]);
        withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], fn);
      },
      move(x, y, z, fn) {
        const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, [x, y, z]);
        withM(base, [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], fn);
      },
      group(fn) { const old = gid; gid = old || ++nextId; fn(); gid = old; },
      box(x0, x1, y0, y1, z0, z1, mat, pat) {
        const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
        add(0, { pl }, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
      },
      // 凸多角形の柱。axis="z"ならptsは[x,y]、"y"なら[x,z]、"x"なら[y,z]
      prism(axis, a0, a1, pts, mat, pat) {
        const ax = axis === "x" ? 0 : axis === "y" ? 1 : 2;
        const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
        let area = 0;
        for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
        const list = area < 0 ? pts.slice().reverse() : pts;
        const pl = [], corners = [];
        for (let i = 0; i < list.length; i++) {
          const p = list[i], q = list[(i + 1) % list.length];
          const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
          const n = [0, 0, 0];
          n[u] = ey / l; n[v] = -ex / l;
          pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
          for (const a of [a0, a1]) { const c = [0, 0, 0]; c[ax] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
        }
        const n1 = [0, 0, 0], n2 = [0, 0, 0];
        n1[ax] = 1; n2[ax] = -1;
        pl.push(n1[0], n1[1], n1[2], a1, n2[0], n2[1], n2[2], -a0);
        const bb = planesBox(corners);
        add(0, { pl }, bb[0], bb[1], mat, pat);
      },
      cyl(x, y, z0, z1, r0, r1, mat, pat) {
        add(1, { q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)] }, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat);
      },
      ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { e: [rx, ry, rz] }, [x, y, z], Math.max(rx, ry, rz), mat, pat); },
      ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
      // 2点を結ぶ丸棒
      rod(a, b, r0, r1, mat, pat) {
        const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
        S.group(() => {
          S.ball(a, r0, mat, pat);
          S.ball(b, r1, mat, pat);
          if (l < 0.01) return;
          const yaw = Math.atan2(dy, dx), pit = Math.acos(dz / l);
          const m = mul(S.Rz(yaw), S.Ry(pit));
          const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, a);
          withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
        });
      },
      chain(pts, r, mat, pat) { S.group(() => { for (let i = 0; i + 1 < pts.length; i++) S.rod(pts[i], pts[i + 1], r, r, mat, pat); }); },
      // 輪。axisは穴の向き。a0..a1で弧にできる
      tor(c, R, r, axis, mat, pat, a0, a1) {
        const m = axis === "x" ? S.Ry(Math.PI / 2) : axis === "y" ? S.Rx(-Math.PI / 2) : I3;
        const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, c);
        withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], () => add(3, { R, tr: r, a0: a0 || 0, span: a1 === undefined ? 7 : a1 - (a0 || 0) }, [0, 0, 0], R + r, mat, pat));
      },
      proj(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
      // 輪郭がつく細い線
      line(a, b, c) { lines.push([world(a), world(b), rgb[c], true]); },
      // 輪郭なしの細い線（奥行き判定あり）
      thin(a, b, c, bias) { lines.push([world(a), world(b), rgb[c], false, bias || 0]); },
      dot(p, c, bias) { const w = world(p); lines.push([w, w, rgb[c], false, bias === undefined ? 4 : bias]); },
      px(x, y, c) { post.push(x, y, rgb[c]); },
      at(p, dx, dy, c) { const q = S.proj(p); S.px(q[0] + (dx || 0), q[1] + (dy || 0), c); },
      spark(p, r, c, c2) {
        const q = S.proj(p);
        S.px(q[0], q[1], c2 || "W");
        for (let k = 1; k <= r; k++) {
          const cc = k === r ? c : c2 || "W";
          S.px(q[0] - k, q[1], cc); S.px(q[0] + k, q[1], cc); S.px(q[0], q[1] - k, cc); S.px(q[0], q[1] + k, cc);
        }
      },
      glyph(p, rows, c) { const q = S.proj(p); sprites.push([q[0], q[1], rows, rgb[c]]); }
    };
  
    let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
    function hit(p, X0, Y0) {
      let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
      const m = p.M;
      if (m) {
        const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
        ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
        dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
      }
      let s;
      if (p.k === 0) {
        let lo = -1e9, hi = 1e9, bi = -1;
        const P = p.pl;
        for (let i = 0; i < P.length; i += 4) {
          const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
          if (hi < lo) return false;
        }
        if (bi < 0) return false;
        s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
      } else if (p.k === 1) {
        const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
        const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
        let lo = -1e9, hi = 1e9, cap = 0;
        if (Math.abs(dz) > 1e-6) {
          const za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
          lo = Math.min(za, zb); hi = Math.max(za, zb); cap = 1;
        } else if (oz < q[2] || oz > q[3]) return false;
        if (Math.abs(A) < 1e-6) {
          if (C > 0 || !cap) return false;
          s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          const D = B * B - A * C;
          if (D < 0) return false;
          const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
          const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
          if (A > 0 && sb >= hi && cap) {
            if (hi < Math.max(sa, lo)) return false;
            s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
          } else {
            if (sb < lo || sb > hi) return false;
            s = sb;
            const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
            const l = Math.hypot(x, y, kk * r) || 1;
            hnx = x / l; hny = y / l; hnz = -kk * r / l;
          }
        }
      } else if (p.k === 2) {
        const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
        const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
        const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
        if (D < 0) return false;
        s = (-B + Math.sqrt(D)) / A;
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      } else {
        const R = p.R, r = p.tr, br = R + r;
        const A = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, C = ox * ox + oy * oy + oz * oz - br * br, D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D), lo = (-B - sq) / A, dl = Math.sqrt(A);
        s = (-B + sq) / A;
        let ok = false;
        for (let i = 0; i < 40 && s >= lo; i++) {
          const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
          let a = Math.atan2(y, x) - p.a0;
          while (a < 0) a += Math.PI * 2;
          if (p.span < 6.28 && a > p.span) a = a - p.span < Math.PI * 2 - a ? p.span : 0;
          const cx = R * Math.cos(a + p.a0), cy = R * Math.sin(a + p.a0);
          const ex = x - cx, ey = y - cy, d = Math.hypot(ex, ey, z) - r;
          if (d < 0.08) { const l = Math.hypot(ex, ey, z) || 1; hnx = ex / l; hny = ey / l; hnz = z / l; ok = true; break; }
          s -= d / dl;
        }
        if (!ok) return false;
      }
      hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
      return true;
    }
  
    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  
    function render(t) {
      F = t; S.f = t;
      prims = []; lines = []; post = []; sprites = []; M = null; T = null; gid = 0; nextId = 0;
      build(t, S);
      col.fill(0); dep.fill(-1e9); oid.fill(0);
      for (const p of prims) {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
        const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
        const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
        const m = p.M;
        for (let y = ya; y <= yb; y++) {
          for (let x = xa; x <= xb; x++) {
            const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
            const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
            if (!hit(p, X0, Y0)) continue;
            const i = y * size + x, dv = X0 + Y0 + 3 * hs;
            if (dv <= dep[i]) continue;
            let r = p.mat;
            if (p.pat) {
              r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
              if (!r) continue;
              r = ramp(r);
            }
            let nx = hnx, ny = hny, nz = hnz;
            if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
            const l = (nx * LX + ny * LY + nz * LZ) / LL;
            dep[i] = dv; oid[i] = p.id;
            col[i] = r[l > 0.92 ? 4 : l > 0.66 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0];
            lin[i] = r[0];
          }
        }
      }
      for (const q of lines) {
        if (!q[3]) continue;
        trace(q, (i, dv) => { if (dv > dep[i] - 1) { col[i] = q[2]; lin[i] = q[2]; dep[i] = dv; oid[i] = -1; } });
      }
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!col[i]) { out[i] = 0; continue; }
          const d = dep[i] + 6, o = oid[i];
          out[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
        }
      }
      const K0 = rgb.K;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x;
          if (col[i]) continue;
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? K0 : 0;
        }
      }
      for (const q of lines) {
        if (q[3]) continue;
        trace(q, (i, dv) => { if (dv + q[4] > dep[i]) out[i] = q[2]; });
      }
      for (const sp of sprites) {
        const cells = [];
        sp[2].forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([sp[0] + i, sp[1] + j]); });
        for (const c of cells) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) plot(c[0] + d[0], c[1] + d[1], K0);
        for (const c of cells) plot(c[0], c[1], sp[3]);
      }
      for (let i = 0; i < post.length; i += 3) plot(post[i], post[i + 1], post[i + 2]);
      ctx.putImageData(img, 0, 0);
    }
    function plot(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c;
    }
    function trace(q, fn) {
      const a = q[0], b = q[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
      for (let k = 0; k <= n; k++) {
        const u = k / n, x = Math.floor(ax + (bx - ax) * u), y = Math.floor(ay + (by - ay) * u);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u;
        fn(y * size + x, dv);
      }
    }
  
    return function(frame = 0) {
      render(((frame % N) + N) % N);
      return canvas;
    };
  }

  function build(f, S) {
  const beat = S.sn(4), sh = Math.round(S.sn(3) * 4);
  // 支柱
  S.rod([29, -8, 0], [29, -8, 22], 1.5, 1.5, "qrstu");
  S.rod([29, 8, 0], [29, 8, 22], 1.5, 1.5, "qrstu");
  S.rod([29, -9, 19], [29, 9, 19], 1.6, 1.6, "qrstu");
  // 経糸
  for (let k = 0; k < 6; k++) S.line([20, -6 + k * 2.4, 16.5], [29, -6 + k * 2.4, 19], k % 2 ? "c" : "H");
  // 織り上がった布（模様が送られる）
  S.prism("y", -7, 7, [[5, 14], [21, 15.8], [21, 17.3], [5, 16]], "cccdd", (x, y, z) => {
    const m = (Math.floor(x) + Math.floor(f / 4)) % 6;
    const v = Math.abs(y) / 7;
    if (v > 0.72) return "bccdd";
    if (v > 0.55) return "nnoop";
    const d = Math.abs(m - 3) / 6 + v * 0.7;
    return d < 0.25 ? "W" : d < 0.55 ? "GHHII" : "bcddd";
  });
  S.rod([14 + sh * 0.3, -8, 18], [14 + sh * 0.3, 8, 18], 1, 1, "rsttu");
  S.rod([19 + sh * 0.6, -6, 19], [19 + sh * 0.6, 4, 19], 1.6, 1.6, "rtuuj");
  // スカートと足
  S.ell(-8, 0, 6, 14, 13, 6.5, "LMNOO", (x, y, z) => z > 6 && z < 7.6 ? "PPQRR" : z > 2.6 && z < 3.8 ? "mnoop" : "LMNOO");
  S.ell(7, 8, 2.5, 4.5, 3, 2.5, "qrstu");
  // 肩掛け
  const cols = ["bcdde", "bcdde", "mnoop", "GHHII", "XYWWW", "ABCCD", "ABCCD", "PQQRR"];
  S.cyl(-8, 0, 9, 29, 11.5, 4.5, "bcdde", (x, y, z) => cols[(((29 - z) + (Math.abs(Math.atan2(y, x + 8) * 3) % 2)) | 0) % 8]);
  // おさげ
  for (const s of [-1, 1]) {
    S.rod([-10, s * 7, 34], [-9 + s, s * 10, 21], 2.3, 1.5, "KLLTT");
    S.ball([-9 + s, s * 10, 21], 1.9, "bcdde");
  }
  // 頭と顔（やや手前向き）
  S.ell(-7, 0, 35.5, 7.6, 7.6, 7.6, "lkvvw");
  S.ell(-9, -1, 37.5, 7.8, 8.4, 7.4, "KKLTT", (x, y, z) => (x + 9) * 0.8 + (y + 1) * 0.55 > 3.5 && z < 41 ? null : "KKLTT");
  const face = (a, z, r) => [-7 + Math.cos(a) * r, Math.sin(a) * r, z];
  const blink = f % 24 > 21;
  for (const a of [0.28, 1.12]) {
    S.dot(face(a, 36, 7.5), "K", 9);
    if (!blink) { S.dot(face(a, 37, 7.5), "K", 9); S.dot(face(a - 0.1, 37, 7.6), "W", 10); }
    S.dot(face(a, 33.5, 7.4), "R", 9);
    S.dot(face(a + 0.15, 33.5, 7.3), "R", 9);
  }
  S.dot(face(0.7, 32, 7.3), "b", 9);
  S.dot(face(0.85, 32, 7.3), "b", 9);
  // 山高帽
  S.cyl(-7, 0, 41, 42.6, 10, 10, "qrsst");
  S.ell(-7, 0, 43, 7, 7, 8, "qrsst", (x, y, z) => z < 42.5 ? null : z < 44.6 ? "bccdd" : "qrsst");
  // 織る手
  const hy = beat * 1.5;
  for (const [s, h] of [[-1, hy], [1, -hy]]) {
    const hand = [12, s * 5, 19.5 + h];
    S.rod([-6, s * 7.5, 25], [3, s * 8, 19], 2.6, 2.2, "yzxxW");
    S.rod([3, s * 8, 19], [10, s * 6, 19.5 + h], 2, 1.7, "lkvvw");
    S.ball(hand, 2.3, "lkvww");
  }
  S.spark([22, -8, 25 + sh], beat > 0.5 ? 2 : 1, "o");
}

  return engine(build, { size: 80, K: 0.895, OX: 34, OY: 56 });
})();
return andean_weaver_iso;
},
function(){
const dashiki_iso = (() => {
  // ダシキ　12fps・48コマ（アイソメトリック立体）
  function engine(build, cfg) {
    const size = cfg.size, K = cfg.K, OX = cfg.OX, OY = cfg.OY, N = 48;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(size, size);
    const out = new Uint32Array(img.data.buffer);
    const len = size * size;
    const col = new Uint32Array(len), lin = new Uint32Array(len);
    const dep = new Float32Array(len), oid = new Int32Array(len);
    const PAL = {
      K: "#251728", W: "#fffdf8", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
      f: "#9a3a16", g: "#d45a1c", h: "#f58426", i: "#ffab3e", j: "#ffd27a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
      q: "#3f2118", r: "#673522", s: "#925030", t: "#bd7444", u: "#e2a265", A: "#123f32", B: "#1d6b3a", C: "#34994a", D: "#66c64c", E: "#b0ea72",
      F: "#1b2a63", G: "#27489c", H: "#3472d0", I: "#52a8ee", J: "#a9e2fa", L: "#2c1646", M: "#4d2672", N: "#7a3fa6", O: "#b06cd0",
      P: "#b03a6a", Q: "#e4648c", R: "#ff9ab0", S: "#ffcbd4", T: "#3a3f58", U: "#5d6580", V: "#8a93ad", X: "#bcc5d8", Y: "#e6ecf5",
      l: "#b56a4a", k: "#e39a6c", v: "#ffc595", w: "#ffe0bc", y: "#c9a98f", z: "#ecd6b4", x: "#fff2dc"
    };
    const rgb = {};
    for (const key in PAL) {
      const n = parseInt(PAL[key].slice(1), 16);
      rgb[key] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    const cache = {};
    // 5文字＝[縁・右面・左面・上面・光]
    function ramp(s) {
      if (typeof s !== "string") return s;
      let r = cache[s];
      if (!r) {
        r = cache[s] = s.length === 1 ? [rgb[s], rgb[s], rgb[s], rgb[s], rgb[s]] : [0, 1, 2, 3, 4].map(i => rgb[s[i]]);
      }
      return r;
    }
    const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    function mul(A, B) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
      return o;
    }
    const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  
    let prims, lines, post, sprites, M, T, gid, nextId, F = 0;
    const world = p => { if (!M) return p; const q = ap(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; };
    function add(k, o, c, r, mat, pat) {
      o.k = k; o.c = c; o.r = r; o.mat = ramp(mat); o.pat = pat; o.M = M; o.t = T;
      o.bc = world(c);
      o.id = gid || ++nextId;
      prims.push(o);
    }
    function planesBox(pts) {
      let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
      for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
      return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
    }
    function withM(m2, t2, fn) {
      const sm = M, st = T;
      M = m2; T = t2; fn(); M = sm; T = st;
    }
    const S = {
      f: 0,
      sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); },
      Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; },
      Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; },
      Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; },
      rot(m, pivot, fn) {
        const base = M || I3, bt = M ? T : [0, 0, 0];
        const q = ap(m, pivot), d = ap(base, [pivot[0] - q[0], pivot[1] - q[1], pivot[2] - q[2]]);
        withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], fn);
      },
      move(x, y, z, fn) {
        const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, [x, y, z]);
        withM(base, [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], fn);
      },
      group(fn) { const old = gid; gid = old || ++nextId; fn(); gid = old; },
      box(x0, x1, y0, y1, z0, z1, mat, pat) {
        const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
        add(0, { pl }, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
      },
      // 凸多角形の柱。axis="z"ならptsは[x,y]、"y"なら[x,z]、"x"なら[y,z]
      prism(axis, a0, a1, pts, mat, pat) {
        const ax = axis === "x" ? 0 : axis === "y" ? 1 : 2;
        const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
        let area = 0;
        for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
        const list = area < 0 ? pts.slice().reverse() : pts;
        const pl = [], corners = [];
        for (let i = 0; i < list.length; i++) {
          const p = list[i], q = list[(i + 1) % list.length];
          const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
          const n = [0, 0, 0];
          n[u] = ey / l; n[v] = -ex / l;
          pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
          for (const a of [a0, a1]) { const c = [0, 0, 0]; c[ax] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
        }
        const n1 = [0, 0, 0], n2 = [0, 0, 0];
        n1[ax] = 1; n2[ax] = -1;
        pl.push(n1[0], n1[1], n1[2], a1, n2[0], n2[1], n2[2], -a0);
        const bb = planesBox(corners);
        add(0, { pl }, bb[0], bb[1], mat, pat);
      },
      cyl(x, y, z0, z1, r0, r1, mat, pat) {
        add(1, { q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)] }, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat);
      },
      ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { e: [rx, ry, rz] }, [x, y, z], Math.max(rx, ry, rz), mat, pat); },
      ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
      // 2点を結ぶ丸棒
      rod(a, b, r0, r1, mat, pat) {
        const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
        S.group(() => {
          S.ball(a, r0, mat, pat);
          S.ball(b, r1, mat, pat);
          if (l < 0.01) return;
          const yaw = Math.atan2(dy, dx), pit = Math.acos(dz / l);
          const m = mul(S.Rz(yaw), S.Ry(pit));
          const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, a);
          withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
        });
      },
      chain(pts, r, mat, pat) { S.group(() => { for (let i = 0; i + 1 < pts.length; i++) S.rod(pts[i], pts[i + 1], r, r, mat, pat); }); },
      // 輪。axisは穴の向き。a0..a1で弧にできる
      tor(c, R, r, axis, mat, pat, a0, a1) {
        const m = axis === "x" ? S.Ry(Math.PI / 2) : axis === "y" ? S.Rx(-Math.PI / 2) : I3;
        const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, c);
        withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], () => add(3, { R, tr: r, a0: a0 || 0, span: a1 === undefined ? 7 : a1 - (a0 || 0) }, [0, 0, 0], R + r, mat, pat));
      },
      proj(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
      // 輪郭がつく細い線
      line(a, b, c) { lines.push([world(a), world(b), rgb[c], true]); },
      // 輪郭なしの細い線（奥行き判定あり）
      thin(a, b, c, bias) { lines.push([world(a), world(b), rgb[c], false, bias || 0]); },
      dot(p, c, bias) { const w = world(p); lines.push([w, w, rgb[c], false, bias === undefined ? 4 : bias]); },
      px(x, y, c) { post.push(x, y, rgb[c]); },
      at(p, dx, dy, c) { const q = S.proj(p); S.px(q[0] + (dx || 0), q[1] + (dy || 0), c); },
      spark(p, r, c, c2) {
        const q = S.proj(p);
        S.px(q[0], q[1], c2 || "W");
        for (let k = 1; k <= r; k++) {
          const cc = k === r ? c : c2 || "W";
          S.px(q[0] - k, q[1], cc); S.px(q[0] + k, q[1], cc); S.px(q[0], q[1] - k, cc); S.px(q[0], q[1] + k, cc);
        }
      },
      glyph(p, rows, c) { const q = S.proj(p); sprites.push([q[0], q[1], rows, rgb[c]]); }
    };
  
    let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
    function hit(p, X0, Y0) {
      let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
      const m = p.M;
      if (m) {
        const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
        ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
        dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
      }
      let s;
      if (p.k === 0) {
        let lo = -1e9, hi = 1e9, bi = -1;
        const P = p.pl;
        for (let i = 0; i < P.length; i += 4) {
          const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
          if (hi < lo) return false;
        }
        if (bi < 0) return false;
        s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
      } else if (p.k === 1) {
        const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
        const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
        let lo = -1e9, hi = 1e9, cap = 0;
        if (Math.abs(dz) > 1e-6) {
          const za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
          lo = Math.min(za, zb); hi = Math.max(za, zb); cap = 1;
        } else if (oz < q[2] || oz > q[3]) return false;
        if (Math.abs(A) < 1e-6) {
          if (C > 0 || !cap) return false;
          s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          const D = B * B - A * C;
          if (D < 0) return false;
          const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
          const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
          if (A > 0 && sb >= hi && cap) {
            if (hi < Math.max(sa, lo)) return false;
            s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
          } else {
            if (sb < lo || sb > hi) return false;
            s = sb;
            const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
            const l = Math.hypot(x, y, kk * r) || 1;
            hnx = x / l; hny = y / l; hnz = -kk * r / l;
          }
        }
      } else if (p.k === 2) {
        const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
        const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
        const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
        if (D < 0) return false;
        s = (-B + Math.sqrt(D)) / A;
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      } else {
        const R = p.R, r = p.tr, br = R + r;
        const A = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, C = ox * ox + oy * oy + oz * oz - br * br, D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D), lo = (-B - sq) / A, dl = Math.sqrt(A);
        s = (-B + sq) / A;
        let ok = false;
        for (let i = 0; i < 40 && s >= lo; i++) {
          const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
          let a = Math.atan2(y, x) - p.a0;
          while (a < 0) a += Math.PI * 2;
          if (p.span < 6.28 && a > p.span) a = a - p.span < Math.PI * 2 - a ? p.span : 0;
          const cx = R * Math.cos(a + p.a0), cy = R * Math.sin(a + p.a0);
          const ex = x - cx, ey = y - cy, d = Math.hypot(ex, ey, z) - r;
          if (d < 0.08) { const l = Math.hypot(ex, ey, z) || 1; hnx = ex / l; hny = ey / l; hnz = z / l; ok = true; break; }
          s -= d / dl;
        }
        if (!ok) return false;
      }
      hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
      return true;
    }
  
    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  
    function render(t) {
      F = t; S.f = t;
      prims = []; lines = []; post = []; sprites = []; M = null; T = null; gid = 0; nextId = 0;
      build(t, S);
      col.fill(0); dep.fill(-1e9); oid.fill(0);
      for (const p of prims) {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
        const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
        const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
        const m = p.M;
        for (let y = ya; y <= yb; y++) {
          for (let x = xa; x <= xb; x++) {
            const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
            const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
            if (!hit(p, X0, Y0)) continue;
            const i = y * size + x, dv = X0 + Y0 + 3 * hs;
            if (dv <= dep[i]) continue;
            let r = p.mat;
            if (p.pat) {
              r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
              if (!r) continue;
              r = ramp(r);
            }
            let nx = hnx, ny = hny, nz = hnz;
            if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
            const l = (nx * LX + ny * LY + nz * LZ) / LL;
            dep[i] = dv; oid[i] = p.id;
            col[i] = r[l > 0.92 ? 4 : l > 0.66 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0];
            lin[i] = r[0];
          }
        }
      }
      for (const q of lines) {
        if (!q[3]) continue;
        trace(q, (i, dv) => { if (dv > dep[i] - 1) { col[i] = q[2]; lin[i] = q[2]; dep[i] = dv; oid[i] = -1; } });
      }
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!col[i]) { out[i] = 0; continue; }
          const d = dep[i] + 6, o = oid[i];
          out[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
        }
      }
      const K0 = rgb.K;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x;
          if (col[i]) continue;
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? K0 : 0;
        }
      }
      for (const q of lines) {
        if (q[3]) continue;
        trace(q, (i, dv) => { if (dv + q[4] > dep[i]) out[i] = q[2]; });
      }
      for (const sp of sprites) {
        const cells = [];
        sp[2].forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([sp[0] + i, sp[1] + j]); });
        for (const c of cells) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) plot(c[0] + d[0], c[1] + d[1], K0);
        for (const c of cells) plot(c[0], c[1], sp[3]);
      }
      for (let i = 0; i < post.length; i += 3) plot(post[i], post[i + 1], post[i + 2]);
      ctx.putImageData(img, 0, 0);
    }
    function plot(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c;
    }
    function trace(q, fn) {
      const a = q[0], b = q[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
      for (let k = 0; k <= n; k++) {
        const u = k / n, x = Math.floor(ax + (bx - ax) * u), y = Math.floor(ay + (by - ay) * u);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u;
        fn(y * size + x, dv);
      }
    }
  
    return function(frame = 0) {
      render(((frame % N) + N) % N);
      return canvas;
    };
  }

  function build(f, S) {
  const sw = Math.round(S.sn(2) * 2), sw2 = S.sn(2, -1) * 1.4;
  // 袖
  for (const s of [-1, 1]) {
    const lift = -s * sw * 1.3;
    const pts = [[s * 9, 50], [s * 17, 48], [s * 26, 30 + lift], [s * 24, 23 + lift], [s * 14, 24 + lift], [s * 8, 34]];
    S.prism("y", -3, 2, pts, "fghii", (x, y, z) => {
      const u = x * s, edge = 30 + lift - (u - 14) * 0.1;
      if (z < edge) {
        if (z > edge - 1.2) return "mnopp";
        const c = ["mnopp", "nopWW", "HIJJJ", "XYWWW"][(Math.floor(f / 4) + Math.floor(u / 4)) % 4];
        return Math.abs((u % 4) - 2) + Math.abs(z - (edge - 3.5)) < 2 ? c : "FGGHH";
      }
      return "fghii";
    });
  }
  // 身ごろ（裾がわずかに揺れる）
  S.prism("y", -4, 4, [[-12, 52], [12, 52], [15, 36], [16 + sw2, 0], [-16 + sw2, 0], [-15, 36]], "fghii", (x, y, z, nx, ny) => {
    const u = x - sw2 * (52 - z) / 52, au = Math.abs(u), v = 52 - z;
    if (ny < 0.5) return "fghii";
    // 裾の帯
    if (z < 12 && z > 2) {
      if (z > 10.6 || z < 3.4) return "mnopp";
      const m = ((u + 4) % 8 + 8) % 8, d = Math.abs(m - 4) + Math.abs(z - 7);
      if (d < 2) return ["nnoop", "nopWW", "HIJJJ"][(Math.floor(f / 6) + Math.floor((u + 20) / 8)) % 3];
      return d < 4 ? "XYWWW" : "FGGHH";
    }
    // 襟の刺繍
    const half = v < 12 ? 11 : v < 20 ? 11 - (v - 12) * 0.6 : 6.2 - (v - 20) * 0.5;
    if (v < 32 && au <= half) {
      const cyc = Math.floor(f / 4) % 4, cols = ["o", "W", "J", "R"];
      if (au > half - 1.3) return cols[cyc];
      if (au > half - 4.6 && au < half - 3.2 && v > 4) return cols[(cyc + 1) % 4];
      if (Math.abs(u) + Math.abs(v - 18) < 2) return cols[(cyc + 2) % 4];
      if (Math.abs(u) + Math.abs(v - 25) < 2) return cols[(cyc + 3) % 4];
      return "FGGHH";
    }
    if (au > 11 && au < 12.6 && z < 34) return "ffghh";
    return "ghhii";
  });
  // えり首
  S.ell(0, 0, 52, 8, 4.6, 1.4, "FFGGH", (x, y, z) => Math.hypot(x / 6, y / 3.2) < 1 ? "qqqrr" : "FGHHI");
  if (f % 16 < 8) S.spark([22, 0, 50], f % 8 < 4 ? 2 : 1, "o");
  else S.spark([-20, 8, 8], f % 8 < 4 ? 2 : 1, "j");
}

  return engine(build, { size: 80, K: 0.958, OX: 40, OY: 63 });
})();
return dashiki_iso;
},
function(){
const paper_chromatography_iso = (() => {
  // 色が分かれるろ紙実験　12fps・48コマ（アイソメトリック立体）
  function engine(build, cfg) {
    const size = cfg.size, K = cfg.K, OX = cfg.OX, OY = cfg.OY, N = 48;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(size, size);
    const out = new Uint32Array(img.data.buffer);
    const len = size * size;
    const col = new Uint32Array(len), lin = new Uint32Array(len);
    const dep = new Float32Array(len), oid = new Int32Array(len);
    const PAL = {
      K: "#251728", W: "#fffdf8", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
      f: "#9a3a16", g: "#d45a1c", h: "#f58426", i: "#ffab3e", j: "#ffd27a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
      q: "#3f2118", r: "#673522", s: "#925030", t: "#bd7444", u: "#e2a265", A: "#123f32", B: "#1d6b3a", C: "#34994a", D: "#66c64c", E: "#b0ea72",
      F: "#1b2a63", G: "#27489c", H: "#3472d0", I: "#52a8ee", J: "#a9e2fa", L: "#2c1646", M: "#4d2672", N: "#7a3fa6", O: "#b06cd0",
      P: "#b03a6a", Q: "#e4648c", R: "#ff9ab0", S: "#ffcbd4", T: "#3a3f58", U: "#5d6580", V: "#8a93ad", X: "#bcc5d8", Y: "#e6ecf5",
      l: "#b56a4a", k: "#e39a6c", v: "#ffc595", w: "#ffe0bc", y: "#c9a98f", z: "#ecd6b4", x: "#fff2dc"
    };
    const rgb = {};
    for (const key in PAL) {
      const n = parseInt(PAL[key].slice(1), 16);
      rgb[key] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    const cache = {};
    // 5文字＝[縁・右面・左面・上面・光]
    function ramp(s) {
      if (typeof s !== "string") return s;
      let r = cache[s];
      if (!r) {
        r = cache[s] = s.length === 1 ? [rgb[s], rgb[s], rgb[s], rgb[s], rgb[s]] : [0, 1, 2, 3, 4].map(i => rgb[s[i]]);
      }
      return r;
    }
    const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    function mul(A, B) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
      return o;
    }
    const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  
    let prims, lines, post, sprites, M, T, gid, nextId, F = 0;
    const world = p => { if (!M) return p; const q = ap(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; };
    function add(k, o, c, r, mat, pat) {
      o.k = k; o.c = c; o.r = r; o.mat = ramp(mat); o.pat = pat; o.M = M; o.t = T;
      o.bc = world(c);
      o.id = gid || ++nextId;
      prims.push(o);
    }
    function planesBox(pts) {
      let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
      for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
      return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
    }
    function withM(m2, t2, fn) {
      const sm = M, st = T;
      M = m2; T = t2; fn(); M = sm; T = st;
    }
    const S = {
      f: 0,
      sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); },
      Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; },
      Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; },
      Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; },
      rot(m, pivot, fn) {
        const base = M || I3, bt = M ? T : [0, 0, 0];
        const q = ap(m, pivot), d = ap(base, [pivot[0] - q[0], pivot[1] - q[1], pivot[2] - q[2]]);
        withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], fn);
      },
      move(x, y, z, fn) {
        const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, [x, y, z]);
        withM(base, [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], fn);
      },
      group(fn) { const old = gid; gid = old || ++nextId; fn(); gid = old; },
      box(x0, x1, y0, y1, z0, z1, mat, pat) {
        const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
        add(0, { pl }, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
      },
      // 凸多角形の柱。axis="z"ならptsは[x,y]、"y"なら[x,z]、"x"なら[y,z]
      prism(axis, a0, a1, pts, mat, pat) {
        const ax = axis === "x" ? 0 : axis === "y" ? 1 : 2;
        const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
        let area = 0;
        for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
        const list = area < 0 ? pts.slice().reverse() : pts;
        const pl = [], corners = [];
        for (let i = 0; i < list.length; i++) {
          const p = list[i], q = list[(i + 1) % list.length];
          const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
          const n = [0, 0, 0];
          n[u] = ey / l; n[v] = -ex / l;
          pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
          for (const a of [a0, a1]) { const c = [0, 0, 0]; c[ax] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
        }
        const n1 = [0, 0, 0], n2 = [0, 0, 0];
        n1[ax] = 1; n2[ax] = -1;
        pl.push(n1[0], n1[1], n1[2], a1, n2[0], n2[1], n2[2], -a0);
        const bb = planesBox(corners);
        add(0, { pl }, bb[0], bb[1], mat, pat);
      },
      cyl(x, y, z0, z1, r0, r1, mat, pat) {
        add(1, { q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)] }, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat);
      },
      ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { e: [rx, ry, rz] }, [x, y, z], Math.max(rx, ry, rz), mat, pat); },
      ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
      // 2点を結ぶ丸棒
      rod(a, b, r0, r1, mat, pat) {
        const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
        S.group(() => {
          S.ball(a, r0, mat, pat);
          S.ball(b, r1, mat, pat);
          if (l < 0.01) return;
          const yaw = Math.atan2(dy, dx), pit = Math.acos(dz / l);
          const m = mul(S.Rz(yaw), S.Ry(pit));
          const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, a);
          withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
        });
      },
      chain(pts, r, mat, pat) { S.group(() => { for (let i = 0; i + 1 < pts.length; i++) S.rod(pts[i], pts[i + 1], r, r, mat, pat); }); },
      // 輪。axisは穴の向き。a0..a1で弧にできる
      tor(c, R, r, axis, mat, pat, a0, a1) {
        const m = axis === "x" ? S.Ry(Math.PI / 2) : axis === "y" ? S.Rx(-Math.PI / 2) : I3;
        const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, c);
        withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], () => add(3, { R, tr: r, a0: a0 || 0, span: a1 === undefined ? 7 : a1 - (a0 || 0) }, [0, 0, 0], R + r, mat, pat));
      },
      proj(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
      // 輪郭がつく細い線
      line(a, b, c) { lines.push([world(a), world(b), rgb[c], true]); },
      // 輪郭なしの細い線（奥行き判定あり）
      thin(a, b, c, bias) { lines.push([world(a), world(b), rgb[c], false, bias || 0]); },
      dot(p, c, bias) { const w = world(p); lines.push([w, w, rgb[c], false, bias === undefined ? 4 : bias]); },
      px(x, y, c) { post.push(x, y, rgb[c]); },
      at(p, dx, dy, c) { const q = S.proj(p); S.px(q[0] + (dx || 0), q[1] + (dy || 0), c); },
      spark(p, r, c, c2) {
        const q = S.proj(p);
        S.px(q[0], q[1], c2 || "W");
        for (let k = 1; k <= r; k++) {
          const cc = k === r ? c : c2 || "W";
          S.px(q[0] - k, q[1], cc); S.px(q[0] + k, q[1], cc); S.px(q[0], q[1] - k, cc); S.px(q[0], q[1] + k, cc);
        }
      },
      glyph(p, rows, c) { const q = S.proj(p); sprites.push([q[0], q[1], rows, rgb[c]]); }
    };
  
    let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
    function hit(p, X0, Y0) {
      let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
      const m = p.M;
      if (m) {
        const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
        ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
        dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
      }
      let s;
      if (p.k === 0) {
        let lo = -1e9, hi = 1e9, bi = -1;
        const P = p.pl;
        for (let i = 0; i < P.length; i += 4) {
          const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
          if (hi < lo) return false;
        }
        if (bi < 0) return false;
        s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
      } else if (p.k === 1) {
        const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
        const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
        let lo = -1e9, hi = 1e9, cap = 0;
        if (Math.abs(dz) > 1e-6) {
          const za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
          lo = Math.min(za, zb); hi = Math.max(za, zb); cap = 1;
        } else if (oz < q[2] || oz > q[3]) return false;
        if (Math.abs(A) < 1e-6) {
          if (C > 0 || !cap) return false;
          s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          const D = B * B - A * C;
          if (D < 0) return false;
          const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
          const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
          if (A > 0 && sb >= hi && cap) {
            if (hi < Math.max(sa, lo)) return false;
            s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
          } else {
            if (sb < lo || sb > hi) return false;
            s = sb;
            const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
            const l = Math.hypot(x, y, kk * r) || 1;
            hnx = x / l; hny = y / l; hnz = -kk * r / l;
          }
        }
      } else if (p.k === 2) {
        const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
        const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
        const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
        if (D < 0) return false;
        s = (-B + Math.sqrt(D)) / A;
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      } else {
        const R = p.R, r = p.tr, br = R + r;
        const A = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, C = ox * ox + oy * oy + oz * oz - br * br, D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D), lo = (-B - sq) / A, dl = Math.sqrt(A);
        s = (-B + sq) / A;
        let ok = false;
        for (let i = 0; i < 40 && s >= lo; i++) {
          const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
          let a = Math.atan2(y, x) - p.a0;
          while (a < 0) a += Math.PI * 2;
          if (p.span < 6.28 && a > p.span) a = a - p.span < Math.PI * 2 - a ? p.span : 0;
          const cx = R * Math.cos(a + p.a0), cy = R * Math.sin(a + p.a0);
          const ex = x - cx, ey = y - cy, d = Math.hypot(ex, ey, z) - r;
          if (d < 0.08) { const l = Math.hypot(ex, ey, z) || 1; hnx = ex / l; hny = ey / l; hnz = z / l; ok = true; break; }
          s -= d / dl;
        }
        if (!ok) return false;
      }
      hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
      return true;
    }
  
    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  
    function render(t) {
      F = t; S.f = t;
      prims = []; lines = []; post = []; sprites = []; M = null; T = null; gid = 0; nextId = 0;
      build(t, S);
      col.fill(0); dep.fill(-1e9); oid.fill(0);
      for (const p of prims) {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
        const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
        const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
        const m = p.M;
        for (let y = ya; y <= yb; y++) {
          for (let x = xa; x <= xb; x++) {
            const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
            const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
            if (!hit(p, X0, Y0)) continue;
            const i = y * size + x, dv = X0 + Y0 + 3 * hs;
            if (dv <= dep[i]) continue;
            let r = p.mat;
            if (p.pat) {
              r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
              if (!r) continue;
              r = ramp(r);
            }
            let nx = hnx, ny = hny, nz = hnz;
            if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
            const l = (nx * LX + ny * LY + nz * LZ) / LL;
            dep[i] = dv; oid[i] = p.id;
            col[i] = r[l > 0.92 ? 4 : l > 0.66 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0];
            lin[i] = r[0];
          }
        }
      }
      for (const q of lines) {
        if (!q[3]) continue;
        trace(q, (i, dv) => { if (dv > dep[i] - 1) { col[i] = q[2]; lin[i] = q[2]; dep[i] = dv; oid[i] = -1; } });
      }
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!col[i]) { out[i] = 0; continue; }
          const d = dep[i] + 6, o = oid[i];
          out[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
        }
      }
      const K0 = rgb.K;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x;
          if (col[i]) continue;
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? K0 : 0;
        }
      }
      for (const q of lines) {
        if (q[3]) continue;
        trace(q, (i, dv) => { if (dv + q[4] > dep[i]) out[i] = q[2]; });
      }
      for (const sp of sprites) {
        const cells = [];
        sp[2].forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([sp[0] + i, sp[1] + j]); });
        for (const c of cells) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) plot(c[0] + d[0], c[1] + d[1], K0);
        for (const c of cells) plot(c[0], c[1], sp[3]);
      }
      for (let i = 0; i < post.length; i += 3) plot(post[i], post[i + 1], post[i + 2]);
      ctx.putImageData(img, 0, 0);
    }
    function plot(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c;
    }
    function trace(q, fn) {
      const a = q[0], b = q[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
      for (let k = 0; k <= n; k++) {
        const u = k / n, x = Math.floor(ax + (bx - ax) * u), y = Math.floor(ay + (by - ay) * u);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u;
        fn(y * size + x, dv);
      }
    }
  
    return function(frame = 0) {
      render(((frame % N) + N) % N);
      return canvas;
    };
  }

  function build(f, S) {
  const run = Math.min(1, ((f + 32) % 48) / 48 * 1.25);
  const R = 19;
  // 器の底と水
  S.cyl(0, 0, -2, 1, R + 0.8, R + 0.8, "UVXYW");
  S.cyl(0, 0, 1, 16, R, R, "GHIJJ", (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return Math.hypot(x, y) > R - 2 ? "XYWWW" : "HIJJJ";
    const u = (x - y) * 0.707;
    if (u < -R + 4 && u > -R + 2) return "W";
    if (u > R - 3) return "XYYWW";
    return z < 4 ? "GGHHI" : z > 14.5 ? "IJJJW" : "HHIIJ";
  });
  // 水の中のろ紙（透けて見える）
  S.thin([-9, 9, 16], [-9, 9, 6], "J", 60);
  S.thin([9, -9, 16], [9, -9, 6], "J", 60);
  S.thin([-9, 9, 6], [9, -9, 6], "J", 60);
  // ガラスの壁と口
  S.tor([0, 0, 29], R, 1, "z", "VXYWW");
  S.line([-R * 0.707, R * 0.707, 16], [-R * 0.707, R * 0.707, 29], "X");
  S.line([R * 0.707, -R * 0.707, 16], [R * 0.707, -R * 0.707, 29], "V");
  // 支え棒
  S.rod([-23, 0, 58], [23, 0, 58], 2, 2, "qrstu");
  // ろ紙
  S.box(-10, 10, -0.8, 0.8, 16, 57, "VXYWW", (x, y, z, nx, ny) => {
    if (ny < 0.5) return "UVXYY";
    const front = 20 + run * 30;
    const band = (speed, ry, wd) => {
      const cz = 22 + run * speed;
      return Math.hypot(x / wd, (z - cz) / ry) < 1;
    };
    const h = 1.6 + run * 2.2;
    if (run > 0.22) {
      if (band(24, h, 7)) return "nopWW";
      if (band(16, h, 6.5)) return "PQRSS";
      if (band(7, h, 6)) return "GHHII";
    }
    if (run < 0.6 && Math.hypot(x, z - 22 - run * 16) < 3.8 - run * 3) return "K";
    if (Math.abs(z - 21) < 0.7) return "X";
    if (z < front) return z > front - 1.5 ? "X" : "VXYYY";
    return "XYWWW";
  });
  // 留め具
  S.box(-5, 5, -3, 3, 54, 61, "KTUVX");
  for (let k = 0; k < 3; k++) {
    const u = ((f + k * 16) % 48) / 48;
    S.dot([-6 + k * 9, 14 - k * 5, 3 + u * 11], "W", 60);
  }
  if (run > 0.7) S.spark([21, -6, 44], f % 8 < 4 ? 2 : 1, "o");
}

  return engine(build, { size: 80, K: 0.773, OX: 39, OY: 62 });
})();
return paper_chromatography_iso;
},
function(){
const titanium_joint_iso = (() => {
  // 人工股関節　12fps・48コマ（アイソメトリック立体）
  function engine(build, cfg) {
    const size = cfg.size, K = cfg.K, OX = cfg.OX, OY = cfg.OY, N = 48;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(size, size);
    const out = new Uint32Array(img.data.buffer);
    const len = size * size;
    const col = new Uint32Array(len), lin = new Uint32Array(len);
    const dep = new Float32Array(len), oid = new Int32Array(len);
    const PAL = {
      K: "#251728", W: "#fffdf8", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
      f: "#9a3a16", g: "#d45a1c", h: "#f58426", i: "#ffab3e", j: "#ffd27a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
      q: "#3f2118", r: "#673522", s: "#925030", t: "#bd7444", u: "#e2a265", A: "#123f32", B: "#1d6b3a", C: "#34994a", D: "#66c64c", E: "#b0ea72",
      F: "#1b2a63", G: "#27489c", H: "#3472d0", I: "#52a8ee", J: "#a9e2fa", L: "#2c1646", M: "#4d2672", N: "#7a3fa6", O: "#b06cd0",
      P: "#b03a6a", Q: "#e4648c", R: "#ff9ab0", S: "#ffcbd4", T: "#3a3f58", U: "#5d6580", V: "#8a93ad", X: "#bcc5d8", Y: "#e6ecf5",
      l: "#b56a4a", k: "#e39a6c", v: "#ffc595", w: "#ffe0bc", y: "#c9a98f", z: "#ecd6b4", x: "#fff2dc"
    };
    const rgb = {};
    for (const key in PAL) {
      const n = parseInt(PAL[key].slice(1), 16);
      rgb[key] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    const cache = {};
    // 5文字＝[縁・右面・左面・上面・光]
    function ramp(s) {
      if (typeof s !== "string") return s;
      let r = cache[s];
      if (!r) {
        r = cache[s] = s.length === 1 ? [rgb[s], rgb[s], rgb[s], rgb[s], rgb[s]] : [0, 1, 2, 3, 4].map(i => rgb[s[i]]);
      }
      return r;
    }
    const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    function mul(A, B) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
      return o;
    }
    const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  
    let prims, lines, post, sprites, M, T, gid, nextId, F = 0;
    const world = p => { if (!M) return p; const q = ap(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; };
    function add(k, o, c, r, mat, pat) {
      o.k = k; o.c = c; o.r = r; o.mat = ramp(mat); o.pat = pat; o.M = M; o.t = T;
      o.bc = world(c);
      o.id = gid || ++nextId;
      prims.push(o);
    }
    function planesBox(pts) {
      let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
      for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
      return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
    }
    function withM(m2, t2, fn) {
      const sm = M, st = T;
      M = m2; T = t2; fn(); M = sm; T = st;
    }
    const S = {
      f: 0,
      sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); },
      Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; },
      Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; },
      Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; },
      rot(m, pivot, fn) {
        const base = M || I3, bt = M ? T : [0, 0, 0];
        const q = ap(m, pivot), d = ap(base, [pivot[0] - q[0], pivot[1] - q[1], pivot[2] - q[2]]);
        withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], fn);
      },
      move(x, y, z, fn) {
        const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, [x, y, z]);
        withM(base, [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], fn);
      },
      group(fn) { const old = gid; gid = old || ++nextId; fn(); gid = old; },
      box(x0, x1, y0, y1, z0, z1, mat, pat) {
        const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
        add(0, { pl }, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
      },
      // 凸多角形の柱。axis="z"ならptsは[x,y]、"y"なら[x,z]、"x"なら[y,z]
      prism(axis, a0, a1, pts, mat, pat) {
        const ax = axis === "x" ? 0 : axis === "y" ? 1 : 2;
        const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
        let area = 0;
        for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
        const list = area < 0 ? pts.slice().reverse() : pts;
        const pl = [], corners = [];
        for (let i = 0; i < list.length; i++) {
          const p = list[i], q = list[(i + 1) % list.length];
          const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
          const n = [0, 0, 0];
          n[u] = ey / l; n[v] = -ex / l;
          pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
          for (const a of [a0, a1]) { const c = [0, 0, 0]; c[ax] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
        }
        const n1 = [0, 0, 0], n2 = [0, 0, 0];
        n1[ax] = 1; n2[ax] = -1;
        pl.push(n1[0], n1[1], n1[2], a1, n2[0], n2[1], n2[2], -a0);
        const bb = planesBox(corners);
        add(0, { pl }, bb[0], bb[1], mat, pat);
      },
      cyl(x, y, z0, z1, r0, r1, mat, pat) {
        add(1, { q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)] }, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat);
      },
      ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { e: [rx, ry, rz] }, [x, y, z], Math.max(rx, ry, rz), mat, pat); },
      ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
      // 2点を結ぶ丸棒
      rod(a, b, r0, r1, mat, pat) {
        const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
        S.group(() => {
          S.ball(a, r0, mat, pat);
          S.ball(b, r1, mat, pat);
          if (l < 0.01) return;
          const yaw = Math.atan2(dy, dx), pit = Math.acos(dz / l);
          const m = mul(S.Rz(yaw), S.Ry(pit));
          const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, a);
          withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
        });
      },
      chain(pts, r, mat, pat) { S.group(() => { for (let i = 0; i + 1 < pts.length; i++) S.rod(pts[i], pts[i + 1], r, r, mat, pat); }); },
      // 輪。axisは穴の向き。a0..a1で弧にできる
      tor(c, R, r, axis, mat, pat, a0, a1) {
        const m = axis === "x" ? S.Ry(Math.PI / 2) : axis === "y" ? S.Rx(-Math.PI / 2) : I3;
        const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, c);
        withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], () => add(3, { R, tr: r, a0: a0 || 0, span: a1 === undefined ? 7 : a1 - (a0 || 0) }, [0, 0, 0], R + r, mat, pat));
      },
      proj(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
      // 輪郭がつく細い線
      line(a, b, c) { lines.push([world(a), world(b), rgb[c], true]); },
      // 輪郭なしの細い線（奥行き判定あり）
      thin(a, b, c, bias) { lines.push([world(a), world(b), rgb[c], false, bias || 0]); },
      dot(p, c, bias) { const w = world(p); lines.push([w, w, rgb[c], false, bias === undefined ? 4 : bias]); },
      px(x, y, c) { post.push(x, y, rgb[c]); },
      at(p, dx, dy, c) { const q = S.proj(p); S.px(q[0] + (dx || 0), q[1] + (dy || 0), c); },
      spark(p, r, c, c2) {
        const q = S.proj(p);
        S.px(q[0], q[1], c2 || "W");
        for (let k = 1; k <= r; k++) {
          const cc = k === r ? c : c2 || "W";
          S.px(q[0] - k, q[1], cc); S.px(q[0] + k, q[1], cc); S.px(q[0], q[1] - k, cc); S.px(q[0], q[1] + k, cc);
        }
      },
      glyph(p, rows, c) { const q = S.proj(p); sprites.push([q[0], q[1], rows, rgb[c]]); }
    };
  
    let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
    function hit(p, X0, Y0) {
      let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
      const m = p.M;
      if (m) {
        const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
        ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
        dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
      }
      let s;
      if (p.k === 0) {
        let lo = -1e9, hi = 1e9, bi = -1;
        const P = p.pl;
        for (let i = 0; i < P.length; i += 4) {
          const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
          if (hi < lo) return false;
        }
        if (bi < 0) return false;
        s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
      } else if (p.k === 1) {
        const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
        const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
        let lo = -1e9, hi = 1e9, cap = 0;
        if (Math.abs(dz) > 1e-6) {
          const za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
          lo = Math.min(za, zb); hi = Math.max(za, zb); cap = 1;
        } else if (oz < q[2] || oz > q[3]) return false;
        if (Math.abs(A) < 1e-6) {
          if (C > 0 || !cap) return false;
          s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          const D = B * B - A * C;
          if (D < 0) return false;
          const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
          const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
          if (A > 0 && sb >= hi && cap) {
            if (hi < Math.max(sa, lo)) return false;
            s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
          } else {
            if (sb < lo || sb > hi) return false;
            s = sb;
            const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
            const l = Math.hypot(x, y, kk * r) || 1;
            hnx = x / l; hny = y / l; hnz = -kk * r / l;
          }
        }
      } else if (p.k === 2) {
        const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
        const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
        const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
        if (D < 0) return false;
        s = (-B + Math.sqrt(D)) / A;
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      } else {
        const R = p.R, r = p.tr, br = R + r;
        const A = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, C = ox * ox + oy * oy + oz * oz - br * br, D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D), lo = (-B - sq) / A, dl = Math.sqrt(A);
        s = (-B + sq) / A;
        let ok = false;
        for (let i = 0; i < 40 && s >= lo; i++) {
          const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
          let a = Math.atan2(y, x) - p.a0;
          while (a < 0) a += Math.PI * 2;
          if (p.span < 6.28 && a > p.span) a = a - p.span < Math.PI * 2 - a ? p.span : 0;
          const cx = R * Math.cos(a + p.a0), cy = R * Math.sin(a + p.a0);
          const ex = x - cx, ey = y - cy, d = Math.hypot(ex, ey, z) - r;
          if (d < 0.08) { const l = Math.hypot(ex, ey, z) || 1; hnx = ex / l; hny = ey / l; hnz = z / l; ok = true; break; }
          s -= d / dl;
        }
        if (!ok) return false;
      }
      hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
      return true;
    }
  
    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  
    function render(t) {
      F = t; S.f = t;
      prims = []; lines = []; post = []; sprites = []; M = null; T = null; gid = 0; nextId = 0;
      build(t, S);
      col.fill(0); dep.fill(-1e9); oid.fill(0);
      for (const p of prims) {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
        const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
        const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
        const m = p.M;
        for (let y = ya; y <= yb; y++) {
          for (let x = xa; x <= xb; x++) {
            const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
            const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
            if (!hit(p, X0, Y0)) continue;
            const i = y * size + x, dv = X0 + Y0 + 3 * hs;
            if (dv <= dep[i]) continue;
            let r = p.mat;
            if (p.pat) {
              r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
              if (!r) continue;
              r = ramp(r);
            }
            let nx = hnx, ny = hny, nz = hnz;
            if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
            const l = (nx * LX + ny * LY + nz * LZ) / LL;
            dep[i] = dv; oid[i] = p.id;
            col[i] = r[l > 0.92 ? 4 : l > 0.66 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0];
            lin[i] = r[0];
          }
        }
      }
      for (const q of lines) {
        if (!q[3]) continue;
        trace(q, (i, dv) => { if (dv > dep[i] - 1) { col[i] = q[2]; lin[i] = q[2]; dep[i] = dv; oid[i] = -1; } });
      }
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!col[i]) { out[i] = 0; continue; }
          const d = dep[i] + 6, o = oid[i];
          out[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
        }
      }
      const K0 = rgb.K;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x;
          if (col[i]) continue;
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? K0 : 0;
        }
      }
      for (const q of lines) {
        if (q[3]) continue;
        trace(q, (i, dv) => { if (dv + q[4] > dep[i]) out[i] = q[2]; });
      }
      for (const sp of sprites) {
        const cells = [];
        sp[2].forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([sp[0] + i, sp[1] + j]); });
        for (const c of cells) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) plot(c[0] + d[0], c[1] + d[1], K0);
        for (const c of cells) plot(c[0], c[1], sp[3]);
      }
      for (let i = 0; i < post.length; i += 3) plot(post[i], post[i + 1], post[i + 2]);
      ctx.putImageData(img, 0, 0);
    }
    function plot(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c;
    }
    function trace(q, fn) {
      const a = q[0], b = q[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
      for (let k = 0; k <= n; k++) {
        const u = k / n, x = Math.floor(ax + (bx - ax) * u), y = Math.floor(ay + (by - ay) * u);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u;
        fn(y * size + x, dv);
      }
    }
  
    return function(frame = 0) {
      render(((frame % N) + N) % N);
      return canvas;
    };
  }

  function build(f, S) {
  const a = S.sn(1) * 0.2;
  const c = [0, -6, 36];
  // 開口の向き（手前下）
  const n = Math.hypot(0.5, 0.7, -0.3), o = [0.5 / n, 0.7 / n, -0.3 / n];
  const cut = mat => (x, y, z) => (x - c[0]) * o[0] + (y - c[1]) * o[1] + (z - c[2]) * o[2] < -0.5 ? mat : null;
  // 金属の外殻
  S.ell(c[0], c[1], c[2], 16.5, 16.5, 16.5, "TUVXY", cut("TUVXY"));
  for (const [x, y, z] of [[-9, -11, 49], [1, -12, 52], [8, -16, 45], [-13, -5, 45]]) S.ball([x, y, z], 1.5, "KTUVX");
  // 白い受け皿（開口面）
  S.rot(S.Rz(Math.atan2(o[1], o[0])), c, () => S.rot(S.Ry(Math.acos(o[2])), c, () => {
    S.cyl(c[0], c[1], c[2] - 1.2, c[2] + 0.6, 15.6, 15.6, "yzxWW", (x, y) => {
      const d = Math.hypot(x - c[0], y - c[1]);
      if (d > 14.4) return "UVXYW";
      if (d > 12) return "yzxWW";
      return d > 10.8 ? "yyzxx" : "zzzxW";
    });
  }));
  // 球とステム（球を中心に振れる）
  S.ball(c, 9.4, "UVXYW");
  S.rot(S.Rx(a), c, () => {
    S.rod([0, -1, 30], [0, 5, 22], 4, 3.6, "TUVXY");
    S.rod([0, 2.5, 26], [0, 4.5, 23.4], 5.8, 5.8, "UVXYW");
    S.rod([0, 7, 20], [1, 10, 8], 6, 4.6, "TUVXY", (x, y, z) => ((Math.floor(z * 1.7) % 7) === 0 && x > -20) ? "UVXYY" : "TUVXY");
    S.rod([1, 10, 8], [3, 8, -5], 4.6, 2, "TUVXY");
    for (const [x, y, z] of [[3, 14.5, 17], [5, 12.5, 13], [2, 15, 11], [5.5, 13, 7], [4.5, 11.5, 2]]) S.dot([x, y, z], "T", 14);
  });
  const u = S.sn(1) * 3;
  S.spark([c[0] - 1 + u, c[1] + 6, c[2] + 8], 1, "W");
  if (f % 24 < 10) S.spark([-17, 8, 40], f % 24 < 5 ? 3 : 2, "J");
  else S.spark([14, -4, 12], f % 24 < 17 ? 3 : 2, "J");
}

  return engine(build, { size: 80, K: 0.919, OX: 39, OY: 62 });
})();
return titanium_joint_iso;
},
function(){
const vocal_cords_iso = (() => {
  // 声帯　12fps・48コマ（アイソメトリック立体）
  function engine(build, cfg) {
    const size = cfg.size, K = cfg.K, OX = cfg.OX, OY = cfg.OY, N = 48;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(size, size);
    const out = new Uint32Array(img.data.buffer);
    const len = size * size;
    const col = new Uint32Array(len), lin = new Uint32Array(len);
    const dep = new Float32Array(len), oid = new Int32Array(len);
    const PAL = {
      K: "#251728", W: "#fffdf8", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
      f: "#9a3a16", g: "#d45a1c", h: "#f58426", i: "#ffab3e", j: "#ffd27a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
      q: "#3f2118", r: "#673522", s: "#925030", t: "#bd7444", u: "#e2a265", A: "#123f32", B: "#1d6b3a", C: "#34994a", D: "#66c64c", E: "#b0ea72",
      F: "#1b2a63", G: "#27489c", H: "#3472d0", I: "#52a8ee", J: "#a9e2fa", L: "#2c1646", M: "#4d2672", N: "#7a3fa6", O: "#b06cd0",
      P: "#b03a6a", Q: "#e4648c", R: "#ff9ab0", S: "#ffcbd4", T: "#3a3f58", U: "#5d6580", V: "#8a93ad", X: "#bcc5d8", Y: "#e6ecf5",
      l: "#b56a4a", k: "#e39a6c", v: "#ffc595", w: "#ffe0bc", y: "#c9a98f", z: "#ecd6b4", x: "#fff2dc"
    };
    const rgb = {};
    for (const key in PAL) {
      const n = parseInt(PAL[key].slice(1), 16);
      rgb[key] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    const cache = {};
    // 5文字＝[縁・右面・左面・上面・光]
    function ramp(s) {
      if (typeof s !== "string") return s;
      let r = cache[s];
      if (!r) {
        r = cache[s] = s.length === 1 ? [rgb[s], rgb[s], rgb[s], rgb[s], rgb[s]] : [0, 1, 2, 3, 4].map(i => rgb[s[i]]);
      }
      return r;
    }
    const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    function mul(A, B) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
      return o;
    }
    const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  
    let prims, lines, post, sprites, M, T, gid, nextId, F = 0;
    const world = p => { if (!M) return p; const q = ap(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; };
    function add(k, o, c, r, mat, pat) {
      o.k = k; o.c = c; o.r = r; o.mat = ramp(mat); o.pat = pat; o.M = M; o.t = T;
      o.bc = world(c);
      o.id = gid || ++nextId;
      prims.push(o);
    }
    function planesBox(pts) {
      let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
      for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
      return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
    }
    function withM(m2, t2, fn) {
      const sm = M, st = T;
      M = m2; T = t2; fn(); M = sm; T = st;
    }
    const S = {
      f: 0,
      sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); },
      Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; },
      Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; },
      Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; },
      rot(m, pivot, fn) {
        const base = M || I3, bt = M ? T : [0, 0, 0];
        const q = ap(m, pivot), d = ap(base, [pivot[0] - q[0], pivot[1] - q[1], pivot[2] - q[2]]);
        withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], fn);
      },
      move(x, y, z, fn) {
        const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, [x, y, z]);
        withM(base, [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], fn);
      },
      group(fn) { const old = gid; gid = old || ++nextId; fn(); gid = old; },
      box(x0, x1, y0, y1, z0, z1, mat, pat) {
        const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
        add(0, { pl }, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
      },
      // 凸多角形の柱。axis="z"ならptsは[x,y]、"y"なら[x,z]、"x"なら[y,z]
      prism(axis, a0, a1, pts, mat, pat) {
        const ax = axis === "x" ? 0 : axis === "y" ? 1 : 2;
        const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
        let area = 0;
        for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
        const list = area < 0 ? pts.slice().reverse() : pts;
        const pl = [], corners = [];
        for (let i = 0; i < list.length; i++) {
          const p = list[i], q = list[(i + 1) % list.length];
          const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
          const n = [0, 0, 0];
          n[u] = ey / l; n[v] = -ex / l;
          pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
          for (const a of [a0, a1]) { const c = [0, 0, 0]; c[ax] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
        }
        const n1 = [0, 0, 0], n2 = [0, 0, 0];
        n1[ax] = 1; n2[ax] = -1;
        pl.push(n1[0], n1[1], n1[2], a1, n2[0], n2[1], n2[2], -a0);
        const bb = planesBox(corners);
        add(0, { pl }, bb[0], bb[1], mat, pat);
      },
      cyl(x, y, z0, z1, r0, r1, mat, pat) {
        add(1, { q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)] }, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat);
      },
      ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { e: [rx, ry, rz] }, [x, y, z], Math.max(rx, ry, rz), mat, pat); },
      ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
      // 2点を結ぶ丸棒
      rod(a, b, r0, r1, mat, pat) {
        const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
        S.group(() => {
          S.ball(a, r0, mat, pat);
          S.ball(b, r1, mat, pat);
          if (l < 0.01) return;
          const yaw = Math.atan2(dy, dx), pit = Math.acos(dz / l);
          const m = mul(S.Rz(yaw), S.Ry(pit));
          const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, a);
          withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
        });
      },
      chain(pts, r, mat, pat) { S.group(() => { for (let i = 0; i + 1 < pts.length; i++) S.rod(pts[i], pts[i + 1], r, r, mat, pat); }); },
      // 輪。axisは穴の向き。a0..a1で弧にできる
      tor(c, R, r, axis, mat, pat, a0, a1) {
        const m = axis === "x" ? S.Ry(Math.PI / 2) : axis === "y" ? S.Rx(-Math.PI / 2) : I3;
        const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, c);
        withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], () => add(3, { R, tr: r, a0: a0 || 0, span: a1 === undefined ? 7 : a1 - (a0 || 0) }, [0, 0, 0], R + r, mat, pat));
      },
      proj(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
      // 輪郭がつく細い線
      line(a, b, c) { lines.push([world(a), world(b), rgb[c], true]); },
      // 輪郭なしの細い線（奥行き判定あり）
      thin(a, b, c, bias) { lines.push([world(a), world(b), rgb[c], false, bias || 0]); },
      dot(p, c, bias) { const w = world(p); lines.push([w, w, rgb[c], false, bias === undefined ? 4 : bias]); },
      px(x, y, c) { post.push(x, y, rgb[c]); },
      at(p, dx, dy, c) { const q = S.proj(p); S.px(q[0] + (dx || 0), q[1] + (dy || 0), c); },
      spark(p, r, c, c2) {
        const q = S.proj(p);
        S.px(q[0], q[1], c2 || "W");
        for (let k = 1; k <= r; k++) {
          const cc = k === r ? c : c2 || "W";
          S.px(q[0] - k, q[1], cc); S.px(q[0] + k, q[1], cc); S.px(q[0], q[1] - k, cc); S.px(q[0], q[1] + k, cc);
        }
      },
      glyph(p, rows, c) { const q = S.proj(p); sprites.push([q[0], q[1], rows, rgb[c]]); }
    };
  
    let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
    function hit(p, X0, Y0) {
      let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
      const m = p.M;
      if (m) {
        const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
        ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
        dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
      }
      let s;
      if (p.k === 0) {
        let lo = -1e9, hi = 1e9, bi = -1;
        const P = p.pl;
        for (let i = 0; i < P.length; i += 4) {
          const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
          if (hi < lo) return false;
        }
        if (bi < 0) return false;
        s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
      } else if (p.k === 1) {
        const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
        const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
        let lo = -1e9, hi = 1e9, cap = 0;
        if (Math.abs(dz) > 1e-6) {
          const za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
          lo = Math.min(za, zb); hi = Math.max(za, zb); cap = 1;
        } else if (oz < q[2] || oz > q[3]) return false;
        if (Math.abs(A) < 1e-6) {
          if (C > 0 || !cap) return false;
          s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          const D = B * B - A * C;
          if (D < 0) return false;
          const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
          const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
          if (A > 0 && sb >= hi && cap) {
            if (hi < Math.max(sa, lo)) return false;
            s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
          } else {
            if (sb < lo || sb > hi) return false;
            s = sb;
            const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
            const l = Math.hypot(x, y, kk * r) || 1;
            hnx = x / l; hny = y / l; hnz = -kk * r / l;
          }
        }
      } else if (p.k === 2) {
        const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
        const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
        const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
        if (D < 0) return false;
        s = (-B + Math.sqrt(D)) / A;
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      } else {
        const R = p.R, r = p.tr, br = R + r;
        const A = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, C = ox * ox + oy * oy + oz * oz - br * br, D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D), lo = (-B - sq) / A, dl = Math.sqrt(A);
        s = (-B + sq) / A;
        let ok = false;
        for (let i = 0; i < 40 && s >= lo; i++) {
          const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
          let a = Math.atan2(y, x) - p.a0;
          while (a < 0) a += Math.PI * 2;
          if (p.span < 6.28 && a > p.span) a = a - p.span < Math.PI * 2 - a ? p.span : 0;
          const cx = R * Math.cos(a + p.a0), cy = R * Math.sin(a + p.a0);
          const ex = x - cx, ey = y - cy, d = Math.hypot(ex, ey, z) - r;
          if (d < 0.08) { const l = Math.hypot(ex, ey, z) || 1; hnx = ex / l; hny = ey / l; hnz = z / l; ok = true; break; }
          s -= d / dl;
        }
        if (!ok) return false;
      }
      hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
      return true;
    }
  
    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  
    function render(t) {
      F = t; S.f = t;
      prims = []; lines = []; post = []; sprites = []; M = null; T = null; gid = 0; nextId = 0;
      build(t, S);
      col.fill(0); dep.fill(-1e9); oid.fill(0);
      for (const p of prims) {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
        const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
        const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
        const m = p.M;
        for (let y = ya; y <= yb; y++) {
          for (let x = xa; x <= xb; x++) {
            const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
            const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
            if (!hit(p, X0, Y0)) continue;
            const i = y * size + x, dv = X0 + Y0 + 3 * hs;
            if (dv <= dep[i]) continue;
            let r = p.mat;
            if (p.pat) {
              r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
              if (!r) continue;
              r = ramp(r);
            }
            let nx = hnx, ny = hny, nz = hnz;
            if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
            const l = (nx * LX + ny * LY + nz * LZ) / LL;
            dep[i] = dv; oid[i] = p.id;
            col[i] = r[l > 0.92 ? 4 : l > 0.66 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0];
            lin[i] = r[0];
          }
        }
      }
      for (const q of lines) {
        if (!q[3]) continue;
        trace(q, (i, dv) => { if (dv > dep[i] - 1) { col[i] = q[2]; lin[i] = q[2]; dep[i] = dv; oid[i] = -1; } });
      }
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!col[i]) { out[i] = 0; continue; }
          const d = dep[i] + 6, o = oid[i];
          out[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
        }
      }
      const K0 = rgb.K;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x;
          if (col[i]) continue;
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? K0 : 0;
        }
      }
      for (const q of lines) {
        if (q[3]) continue;
        trace(q, (i, dv) => { if (dv + q[4] > dep[i]) out[i] = q[2]; });
      }
      for (const sp of sprites) {
        const cells = [];
        sp[2].forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([sp[0] + i, sp[1] + j]); });
        for (const c of cells) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) plot(c[0] + d[0], c[1] + d[1], K0);
        for (const c of cells) plot(c[0], c[1], sp[3]);
      }
      for (let i = 0; i < post.length; i += 3) plot(post[i], post[i + 1], post[i + 2]);
      ctx.putImageData(img, 0, 0);
    }
    function plot(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c;
    }
    function trace(q, fn) {
      const a = q[0], b = q[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
      for (let k = 0; k <= n; k++) {
        const u = k / n, x = Math.floor(ax + (bx - ax) * u), y = Math.floor(ay + (by - ay) * u);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u;
        fn(y * size + x, dv);
      }
    }
  
    return function(frame = 0) {
      render(((frame % N) + N) % N);
      return canvas;
    };
  }

  function build(f, S) {
  const open = (S.sn(6) + 1) / 2, gap = 1.2 + open * 9;
  // u=画面の右方向、v=画面の手前方向
  const P = (u, v) => [(v + u) * 0.707, (v - u) * 0.707];
  const Q = (u, v, z) => [(v + u) * 0.707, (v - u) * 0.707, z];
  // 喉の筒と輪
  S.cyl(0, 0, -12, 2, 20, 23, "PPQRR", (x, y, z, nx, ny, nz) => nz > 0.5 ? "LLaaa" : "PPQRR");
  S.tor([0, 0, 4], 21, 4.6, "z", "PQQRS");
  S.tor([0, 0, 2.6], 16.5, 2.4, "z", "aPPQQ");
  // 二枚の白いひだ
  for (const s of [-1, 1]) {
    const pts = [P(s * 0.6, -15), P(s * 9, -11), P(s * 15, 0), P(s * 13, 10), P(s * gap, 13)];
    S.prism("z", 2, 5.4, pts, "XYWWW", (x, y, z) => {
      const u = (x - y) * 0.707 * s, v = (x + y) * 0.707;
      const inner = 0.6 + (gap - 0.6) * (v + 15) / 28;
      if (u - inner < 1.5) return "VXYYY";
      if (Math.abs(u - inner - 6) < 0.7) return "yzSSS";
      return "XYWWW";
    });
    S.ball(Q(s * (gap + 3), 13.5, 5), 3.8, "PQRSW");
  }
  S.ell(Q(0, -17, 5)[0], Q(0, -17, 5)[1], 5, 8, 8, 3.4, "PQRRS");
  // 声の輪
  for (let k = 0; k < 2; k++) {
    const u = ((f + k * 8) % 16) / 16, r = 29 + u * 7;
    for (let a = -0.5; a <= 0.5; a += 0.03) {
      for (const s of [-1, 1]) S.at(Q(s * Math.cos(a) * r, Math.sin(a) * r, 8), 0, 0, u < 0.5 ? "I" : "J");
    }
  }
}

  return engine(build, { size: 80, K: 0.687, OX: 39, OY: 39 });
})();
return vocal_cords_iso;
},
function(){
const musical_chairs_iso = (() => {
  // 椅子取りゲーム　12fps・48コマ（アイソメトリック立体）
  function engine(build, cfg) {
    const size = cfg.size, K = cfg.K, OX = cfg.OX, OY = cfg.OY, N = 48;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(size, size);
    const out = new Uint32Array(img.data.buffer);
    const len = size * size;
    const col = new Uint32Array(len), lin = new Uint32Array(len);
    const dep = new Float32Array(len), oid = new Int32Array(len);
    const PAL = {
      K: "#251728", W: "#fffdf8", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
      f: "#9a3a16", g: "#d45a1c", h: "#f58426", i: "#ffab3e", j: "#ffd27a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
      q: "#3f2118", r: "#673522", s: "#925030", t: "#bd7444", u: "#e2a265", A: "#123f32", B: "#1d6b3a", C: "#34994a", D: "#66c64c", E: "#b0ea72",
      F: "#1b2a63", G: "#27489c", H: "#3472d0", I: "#52a8ee", J: "#a9e2fa", L: "#2c1646", M: "#4d2672", N: "#7a3fa6", O: "#b06cd0",
      P: "#b03a6a", Q: "#e4648c", R: "#ff9ab0", S: "#ffcbd4", T: "#3a3f58", U: "#5d6580", V: "#8a93ad", X: "#bcc5d8", Y: "#e6ecf5",
      l: "#b56a4a", k: "#e39a6c", v: "#ffc595", w: "#ffe0bc", y: "#c9a98f", z: "#ecd6b4", x: "#fff2dc"
    };
    const rgb = {};
    for (const key in PAL) {
      const n = parseInt(PAL[key].slice(1), 16);
      rgb[key] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    const cache = {};
    // 5文字＝[縁・右面・左面・上面・光]
    function ramp(s) {
      if (typeof s !== "string") return s;
      let r = cache[s];
      if (!r) {
        r = cache[s] = s.length === 1 ? [rgb[s], rgb[s], rgb[s], rgb[s], rgb[s]] : [0, 1, 2, 3, 4].map(i => rgb[s[i]]);
      }
      return r;
    }
    const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    function mul(A, B) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
      return o;
    }
    const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  
    let prims, lines, post, sprites, M, T, gid, nextId, F = 0;
    const world = p => { if (!M) return p; const q = ap(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; };
    function add(k, o, c, r, mat, pat) {
      o.k = k; o.c = c; o.r = r; o.mat = ramp(mat); o.pat = pat; o.M = M; o.t = T;
      o.bc = world(c);
      o.id = gid || ++nextId;
      prims.push(o);
    }
    function planesBox(pts) {
      let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
      for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
      return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
    }
    function withM(m2, t2, fn) {
      const sm = M, st = T;
      M = m2; T = t2; fn(); M = sm; T = st;
    }
    const S = {
      f: 0,
      sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); },
      Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; },
      Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; },
      Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; },
      rot(m, pivot, fn) {
        const base = M || I3, bt = M ? T : [0, 0, 0];
        const q = ap(m, pivot), d = ap(base, [pivot[0] - q[0], pivot[1] - q[1], pivot[2] - q[2]]);
        withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], fn);
      },
      move(x, y, z, fn) {
        const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, [x, y, z]);
        withM(base, [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], fn);
      },
      group(fn) { const old = gid; gid = old || ++nextId; fn(); gid = old; },
      box(x0, x1, y0, y1, z0, z1, mat, pat) {
        const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
        add(0, { pl }, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
      },
      // 凸多角形の柱。axis="z"ならptsは[x,y]、"y"なら[x,z]、"x"なら[y,z]
      prism(axis, a0, a1, pts, mat, pat) {
        const ax = axis === "x" ? 0 : axis === "y" ? 1 : 2;
        const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
        let area = 0;
        for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
        const list = area < 0 ? pts.slice().reverse() : pts;
        const pl = [], corners = [];
        for (let i = 0; i < list.length; i++) {
          const p = list[i], q = list[(i + 1) % list.length];
          const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
          const n = [0, 0, 0];
          n[u] = ey / l; n[v] = -ex / l;
          pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
          for (const a of [a0, a1]) { const c = [0, 0, 0]; c[ax] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
        }
        const n1 = [0, 0, 0], n2 = [0, 0, 0];
        n1[ax] = 1; n2[ax] = -1;
        pl.push(n1[0], n1[1], n1[2], a1, n2[0], n2[1], n2[2], -a0);
        const bb = planesBox(corners);
        add(0, { pl }, bb[0], bb[1], mat, pat);
      },
      cyl(x, y, z0, z1, r0, r1, mat, pat) {
        add(1, { q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)] }, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat);
      },
      ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { e: [rx, ry, rz] }, [x, y, z], Math.max(rx, ry, rz), mat, pat); },
      ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
      // 2点を結ぶ丸棒
      rod(a, b, r0, r1, mat, pat) {
        const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
        S.group(() => {
          S.ball(a, r0, mat, pat);
          S.ball(b, r1, mat, pat);
          if (l < 0.01) return;
          const yaw = Math.atan2(dy, dx), pit = Math.acos(dz / l);
          const m = mul(S.Rz(yaw), S.Ry(pit));
          const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, a);
          withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
        });
      },
      chain(pts, r, mat, pat) { S.group(() => { for (let i = 0; i + 1 < pts.length; i++) S.rod(pts[i], pts[i + 1], r, r, mat, pat); }); },
      // 輪。axisは穴の向き。a0..a1で弧にできる
      tor(c, R, r, axis, mat, pat, a0, a1) {
        const m = axis === "x" ? S.Ry(Math.PI / 2) : axis === "y" ? S.Rx(-Math.PI / 2) : I3;
        const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, c);
        withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], () => add(3, { R, tr: r, a0: a0 || 0, span: a1 === undefined ? 7 : a1 - (a0 || 0) }, [0, 0, 0], R + r, mat, pat));
      },
      proj(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
      // 輪郭がつく細い線
      line(a, b, c) { lines.push([world(a), world(b), rgb[c], true]); },
      // 輪郭なしの細い線（奥行き判定あり）
      thin(a, b, c, bias) { lines.push([world(a), world(b), rgb[c], false, bias || 0]); },
      dot(p, c, bias) { const w = world(p); lines.push([w, w, rgb[c], false, bias === undefined ? 4 : bias]); },
      px(x, y, c) { post.push(x, y, rgb[c]); },
      at(p, dx, dy, c) { const q = S.proj(p); S.px(q[0] + (dx || 0), q[1] + (dy || 0), c); },
      spark(p, r, c, c2) {
        const q = S.proj(p);
        S.px(q[0], q[1], c2 || "W");
        for (let k = 1; k <= r; k++) {
          const cc = k === r ? c : c2 || "W";
          S.px(q[0] - k, q[1], cc); S.px(q[0] + k, q[1], cc); S.px(q[0], q[1] - k, cc); S.px(q[0], q[1] + k, cc);
        }
      },
      glyph(p, rows, c) { const q = S.proj(p); sprites.push([q[0], q[1], rows, rgb[c]]); }
    };
  
    let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
    function hit(p, X0, Y0) {
      let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
      const m = p.M;
      if (m) {
        const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
        ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
        dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
      }
      let s;
      if (p.k === 0) {
        let lo = -1e9, hi = 1e9, bi = -1;
        const P = p.pl;
        for (let i = 0; i < P.length; i += 4) {
          const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
          if (hi < lo) return false;
        }
        if (bi < 0) return false;
        s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
      } else if (p.k === 1) {
        const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
        const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
        let lo = -1e9, hi = 1e9, cap = 0;
        if (Math.abs(dz) > 1e-6) {
          const za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
          lo = Math.min(za, zb); hi = Math.max(za, zb); cap = 1;
        } else if (oz < q[2] || oz > q[3]) return false;
        if (Math.abs(A) < 1e-6) {
          if (C > 0 || !cap) return false;
          s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          const D = B * B - A * C;
          if (D < 0) return false;
          const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
          const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
          if (A > 0 && sb >= hi && cap) {
            if (hi < Math.max(sa, lo)) return false;
            s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
          } else {
            if (sb < lo || sb > hi) return false;
            s = sb;
            const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
            const l = Math.hypot(x, y, kk * r) || 1;
            hnx = x / l; hny = y / l; hnz = -kk * r / l;
          }
        }
      } else if (p.k === 2) {
        const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
        const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
        const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
        if (D < 0) return false;
        s = (-B + Math.sqrt(D)) / A;
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      } else {
        const R = p.R, r = p.tr, br = R + r;
        const A = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, C = ox * ox + oy * oy + oz * oz - br * br, D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D), lo = (-B - sq) / A, dl = Math.sqrt(A);
        s = (-B + sq) / A;
        let ok = false;
        for (let i = 0; i < 40 && s >= lo; i++) {
          const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
          let a = Math.atan2(y, x) - p.a0;
          while (a < 0) a += Math.PI * 2;
          if (p.span < 6.28 && a > p.span) a = a - p.span < Math.PI * 2 - a ? p.span : 0;
          const cx = R * Math.cos(a + p.a0), cy = R * Math.sin(a + p.a0);
          const ex = x - cx, ey = y - cy, d = Math.hypot(ex, ey, z) - r;
          if (d < 0.08) { const l = Math.hypot(ex, ey, z) || 1; hnx = ex / l; hny = ey / l; hnz = z / l; ok = true; break; }
          s -= d / dl;
        }
        if (!ok) return false;
      }
      hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
      return true;
    }
  
    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  
    function render(t) {
      F = t; S.f = t;
      prims = []; lines = []; post = []; sprites = []; M = null; T = null; gid = 0; nextId = 0;
      build(t, S);
      col.fill(0); dep.fill(-1e9); oid.fill(0);
      for (const p of prims) {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
        const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
        const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
        const m = p.M;
        for (let y = ya; y <= yb; y++) {
          for (let x = xa; x <= xb; x++) {
            const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
            const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
            if (!hit(p, X0, Y0)) continue;
            const i = y * size + x, dv = X0 + Y0 + 3 * hs;
            if (dv <= dep[i]) continue;
            let r = p.mat;
            if (p.pat) {
              r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
              if (!r) continue;
              r = ramp(r);
            }
            let nx = hnx, ny = hny, nz = hnz;
            if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
            const l = (nx * LX + ny * LY + nz * LZ) / LL;
            dep[i] = dv; oid[i] = p.id;
            col[i] = r[l > 0.92 ? 4 : l > 0.66 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0];
            lin[i] = r[0];
          }
        }
      }
      for (const q of lines) {
        if (!q[3]) continue;
        trace(q, (i, dv) => { if (dv > dep[i] - 1) { col[i] = q[2]; lin[i] = q[2]; dep[i] = dv; oid[i] = -1; } });
      }
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!col[i]) { out[i] = 0; continue; }
          const d = dep[i] + 6, o = oid[i];
          out[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
        }
      }
      const K0 = rgb.K;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x;
          if (col[i]) continue;
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? K0 : 0;
        }
      }
      for (const q of lines) {
        if (q[3]) continue;
        trace(q, (i, dv) => { if (dv + q[4] > dep[i]) out[i] = q[2]; });
      }
      for (const sp of sprites) {
        const cells = [];
        sp[2].forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([sp[0] + i, sp[1] + j]); });
        for (const c of cells) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) plot(c[0] + d[0], c[1] + d[1], K0);
        for (const c of cells) plot(c[0], c[1], sp[3]);
      }
      for (let i = 0; i < post.length; i += 3) plot(post[i], post[i + 1], post[i + 2]);
      ctx.putImageData(img, 0, 0);
    }
    function plot(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c;
    }
    function trace(q, fn) {
      const a = q[0], b = q[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
      for (let k = 0; k <= n; k++) {
        const u = k / n, x = Math.floor(ax + (bx - ax) * u), y = Math.floor(ay + (by - ay) * u);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u;
        fn(y * size + x, dv);
      }
    }
  
    return function(frame = 0) {
      render(((frame % N) + N) % N);
      return canvas;
    };
  }

  function build(f, S) {
  const cols = ["abcde", "FGHII", "mnoop", "ABCDE", "LMNOS", "fghij"];
  const gone = f >= 22 && f < 42;
  const where = k => {
    const a = k * Math.PI / 3 - Math.PI * 0.75;
    return [a, Math.cos(a) * 23, Math.sin(a) * 23];
  };
  for (let k = 0; k < 6; k++) {
    if (gone && k === 1) continue;
    const [a, x, y] = where(k);
    S.move(x, y, 0, () => S.rot(S.Rz(a), [0, 0, 0], () => {
      for (const lx of [-4.6, 4.6]) for (const ly of [-4.6, 4.6]) S.box(lx - 1.1, lx + 1.1, ly - 1.1, ly + 1.1, 0, 8, cols[k]);
      S.box(-6, 6, -6, 6, 8, 11, cols[k]);
      // 背もたれは内側
      S.box(-6, -3.6, -6, 6, 11, 22, cols[k], (lx, ly, lz) => Math.abs(ly) < 3.4 && lz > 14 && lz < 19 ? cols[k][0] : cols[k]);
    }));
  }
  // 中央の音の箱
  S.box(-8, 8, -8, 8, 0, 14, "qrstu", (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return Math.max(Math.abs(x), Math.abs(y)) < 6 ? "mnoop" : "qrstu";
    const u = ny > 0.5 ? x : y, d = Math.hypot(u, z - 7);
    if (d < (S.sn(8) > 0 ? 2.4 : 1.7)) return "V";
    return d < 5 ? "KKTTU" : "qrstu";
  });
  if (f >= 22 && f < 30) {
    const [, x, y] = where(1), u = f - 22;
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 + 0.4;
      S.ball([x + Math.cos(a) * u, y + Math.sin(a) * u, 9 + Math.sin(a * 2) * 3], 4.5 - u * 0.45, "XXYWW");
    }
    S.spark([x, y, 12], 3, "o", "p");
  }
  if (f >= 38 && f < 42) { const [, x, y] = where(1); S.spark([x, y, 12], 42 - f, "J"); }
  const note = ["..##.", "..#.#", "..#..", "..#..", "###..", "###.."];
  for (let k = 0; k < 3; k++) {
    const a = f * Math.PI * 2 / 48 + k * Math.PI * 2 / 3;
    S.glyph([Math.cos(a) * 9, Math.sin(a) * 9, 34], note, ["O", "d", "I"][k]);
  }
}

  return engine(build, { size: 80, K: 0.85, OX: 40, OY: 48 });
})();
return musical_chairs_iso;
},
function(){
const fish_roaster_iso = (() => {
  // 無煙魚焼きロースター　12fps・48コマ（アイソメトリック立体）
  function engine(build, cfg) {
    const size = cfg.size, K = cfg.K, OX = cfg.OX, OY = cfg.OY, N = 48;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(size, size);
    const out = new Uint32Array(img.data.buffer);
    const len = size * size;
    const col = new Uint32Array(len), lin = new Uint32Array(len);
    const dep = new Float32Array(len), oid = new Int32Array(len);
    const PAL = {
      K: "#251728", W: "#fffdf8", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
      f: "#9a3a16", g: "#d45a1c", h: "#f58426", i: "#ffab3e", j: "#ffd27a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
      q: "#3f2118", r: "#673522", s: "#925030", t: "#bd7444", u: "#e2a265", A: "#123f32", B: "#1d6b3a", C: "#34994a", D: "#66c64c", E: "#b0ea72",
      F: "#1b2a63", G: "#27489c", H: "#3472d0", I: "#52a8ee", J: "#a9e2fa", L: "#2c1646", M: "#4d2672", N: "#7a3fa6", O: "#b06cd0",
      P: "#b03a6a", Q: "#e4648c", R: "#ff9ab0", S: "#ffcbd4", T: "#3a3f58", U: "#5d6580", V: "#8a93ad", X: "#bcc5d8", Y: "#e6ecf5",
      l: "#b56a4a", k: "#e39a6c", v: "#ffc595", w: "#ffe0bc", y: "#c9a98f", z: "#ecd6b4", x: "#fff2dc"
    };
    const rgb = {};
    for (const key in PAL) {
      const n = parseInt(PAL[key].slice(1), 16);
      rgb[key] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    const cache = {};
    // 5文字＝[縁・右面・左面・上面・光]
    function ramp(s) {
      if (typeof s !== "string") return s;
      let r = cache[s];
      if (!r) {
        r = cache[s] = s.length === 1 ? [rgb[s], rgb[s], rgb[s], rgb[s], rgb[s]] : [0, 1, 2, 3, 4].map(i => rgb[s[i]]);
      }
      return r;
    }
    const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    function mul(A, B) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
      return o;
    }
    const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  
    let prims, lines, post, sprites, M, T, gid, nextId, F = 0;
    const world = p => { if (!M) return p; const q = ap(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; };
    function add(k, o, c, r, mat, pat) {
      o.k = k; o.c = c; o.r = r; o.mat = ramp(mat); o.pat = pat; o.M = M; o.t = T;
      o.bc = world(c);
      o.id = gid || ++nextId;
      prims.push(o);
    }
    function planesBox(pts) {
      let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
      for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
      return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
    }
    function withM(m2, t2, fn) {
      const sm = M, st = T;
      M = m2; T = t2; fn(); M = sm; T = st;
    }
    const S = {
      f: 0,
      sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); },
      Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; },
      Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; },
      Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; },
      rot(m, pivot, fn) {
        const base = M || I3, bt = M ? T : [0, 0, 0];
        const q = ap(m, pivot), d = ap(base, [pivot[0] - q[0], pivot[1] - q[1], pivot[2] - q[2]]);
        withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], fn);
      },
      move(x, y, z, fn) {
        const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, [x, y, z]);
        withM(base, [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], fn);
      },
      group(fn) { const old = gid; gid = old || ++nextId; fn(); gid = old; },
      box(x0, x1, y0, y1, z0, z1, mat, pat) {
        const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
        add(0, { pl }, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
      },
      // 凸多角形の柱。axis="z"ならptsは[x,y]、"y"なら[x,z]、"x"なら[y,z]
      prism(axis, a0, a1, pts, mat, pat) {
        const ax = axis === "x" ? 0 : axis === "y" ? 1 : 2;
        const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
        let area = 0;
        for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
        const list = area < 0 ? pts.slice().reverse() : pts;
        const pl = [], corners = [];
        for (let i = 0; i < list.length; i++) {
          const p = list[i], q = list[(i + 1) % list.length];
          const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
          const n = [0, 0, 0];
          n[u] = ey / l; n[v] = -ex / l;
          pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
          for (const a of [a0, a1]) { const c = [0, 0, 0]; c[ax] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
        }
        const n1 = [0, 0, 0], n2 = [0, 0, 0];
        n1[ax] = 1; n2[ax] = -1;
        pl.push(n1[0], n1[1], n1[2], a1, n2[0], n2[1], n2[2], -a0);
        const bb = planesBox(corners);
        add(0, { pl }, bb[0], bb[1], mat, pat);
      },
      cyl(x, y, z0, z1, r0, r1, mat, pat) {
        add(1, { q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)] }, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat);
      },
      ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { e: [rx, ry, rz] }, [x, y, z], Math.max(rx, ry, rz), mat, pat); },
      ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
      // 2点を結ぶ丸棒
      rod(a, b, r0, r1, mat, pat) {
        const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
        S.group(() => {
          S.ball(a, r0, mat, pat);
          S.ball(b, r1, mat, pat);
          if (l < 0.01) return;
          const yaw = Math.atan2(dy, dx), pit = Math.acos(dz / l);
          const m = mul(S.Rz(yaw), S.Ry(pit));
          const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, a);
          withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
        });
      },
      chain(pts, r, mat, pat) { S.group(() => { for (let i = 0; i + 1 < pts.length; i++) S.rod(pts[i], pts[i + 1], r, r, mat, pat); }); },
      // 輪。axisは穴の向き。a0..a1で弧にできる
      tor(c, R, r, axis, mat, pat, a0, a1) {
        const m = axis === "x" ? S.Ry(Math.PI / 2) : axis === "y" ? S.Rx(-Math.PI / 2) : I3;
        const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, c);
        withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], () => add(3, { R, tr: r, a0: a0 || 0, span: a1 === undefined ? 7 : a1 - (a0 || 0) }, [0, 0, 0], R + r, mat, pat));
      },
      proj(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
      // 輪郭がつく細い線
      line(a, b, c) { lines.push([world(a), world(b), rgb[c], true]); },
      // 輪郭なしの細い線（奥行き判定あり）
      thin(a, b, c, bias) { lines.push([world(a), world(b), rgb[c], false, bias || 0]); },
      dot(p, c, bias) { const w = world(p); lines.push([w, w, rgb[c], false, bias === undefined ? 4 : bias]); },
      px(x, y, c) { post.push(x, y, rgb[c]); },
      at(p, dx, dy, c) { const q = S.proj(p); S.px(q[0] + (dx || 0), q[1] + (dy || 0), c); },
      spark(p, r, c, c2) {
        const q = S.proj(p);
        S.px(q[0], q[1], c2 || "W");
        for (let k = 1; k <= r; k++) {
          const cc = k === r ? c : c2 || "W";
          S.px(q[0] - k, q[1], cc); S.px(q[0] + k, q[1], cc); S.px(q[0], q[1] - k, cc); S.px(q[0], q[1] + k, cc);
        }
      },
      glyph(p, rows, c) { const q = S.proj(p); sprites.push([q[0], q[1], rows, rgb[c]]); }
    };
  
    let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
    function hit(p, X0, Y0) {
      let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
      const m = p.M;
      if (m) {
        const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
        ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
        dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
      }
      let s;
      if (p.k === 0) {
        let lo = -1e9, hi = 1e9, bi = -1;
        const P = p.pl;
        for (let i = 0; i < P.length; i += 4) {
          const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
          if (hi < lo) return false;
        }
        if (bi < 0) return false;
        s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
      } else if (p.k === 1) {
        const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
        const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
        let lo = -1e9, hi = 1e9, cap = 0;
        if (Math.abs(dz) > 1e-6) {
          const za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
          lo = Math.min(za, zb); hi = Math.max(za, zb); cap = 1;
        } else if (oz < q[2] || oz > q[3]) return false;
        if (Math.abs(A) < 1e-6) {
          if (C > 0 || !cap) return false;
          s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          const D = B * B - A * C;
          if (D < 0) return false;
          const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
          const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
          if (A > 0 && sb >= hi && cap) {
            if (hi < Math.max(sa, lo)) return false;
            s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
          } else {
            if (sb < lo || sb > hi) return false;
            s = sb;
            const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
            const l = Math.hypot(x, y, kk * r) || 1;
            hnx = x / l; hny = y / l; hnz = -kk * r / l;
          }
        }
      } else if (p.k === 2) {
        const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
        const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
        const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
        if (D < 0) return false;
        s = (-B + Math.sqrt(D)) / A;
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      } else {
        const R = p.R, r = p.tr, br = R + r;
        const A = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, C = ox * ox + oy * oy + oz * oz - br * br, D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D), lo = (-B - sq) / A, dl = Math.sqrt(A);
        s = (-B + sq) / A;
        let ok = false;
        for (let i = 0; i < 40 && s >= lo; i++) {
          const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
          let a = Math.atan2(y, x) - p.a0;
          while (a < 0) a += Math.PI * 2;
          if (p.span < 6.28 && a > p.span) a = a - p.span < Math.PI * 2 - a ? p.span : 0;
          const cx = R * Math.cos(a + p.a0), cy = R * Math.sin(a + p.a0);
          const ex = x - cx, ey = y - cy, d = Math.hypot(ex, ey, z) - r;
          if (d < 0.08) { const l = Math.hypot(ex, ey, z) || 1; hnx = ex / l; hny = ey / l; hnz = z / l; ok = true; break; }
          s -= d / dl;
        }
        if (!ok) return false;
      }
      hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
      return true;
    }
  
    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  
    function render(t) {
      F = t; S.f = t;
      prims = []; lines = []; post = []; sprites = []; M = null; T = null; gid = 0; nextId = 0;
      build(t, S);
      col.fill(0); dep.fill(-1e9); oid.fill(0);
      for (const p of prims) {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
        const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
        const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
        const m = p.M;
        for (let y = ya; y <= yb; y++) {
          for (let x = xa; x <= xb; x++) {
            const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
            const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
            if (!hit(p, X0, Y0)) continue;
            const i = y * size + x, dv = X0 + Y0 + 3 * hs;
            if (dv <= dep[i]) continue;
            let r = p.mat;
            if (p.pat) {
              r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
              if (!r) continue;
              r = ramp(r);
            }
            let nx = hnx, ny = hny, nz = hnz;
            if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
            const l = (nx * LX + ny * LY + nz * LZ) / LL;
            dep[i] = dv; oid[i] = p.id;
            col[i] = r[l > 0.92 ? 4 : l > 0.66 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0];
            lin[i] = r[0];
          }
        }
      }
      for (const q of lines) {
        if (!q[3]) continue;
        trace(q, (i, dv) => { if (dv > dep[i] - 1) { col[i] = q[2]; lin[i] = q[2]; dep[i] = dv; oid[i] = -1; } });
      }
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!col[i]) { out[i] = 0; continue; }
          const d = dep[i] + 6, o = oid[i];
          out[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
        }
      }
      const K0 = rgb.K;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x;
          if (col[i]) continue;
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? K0 : 0;
        }
      }
      for (const q of lines) {
        if (q[3]) continue;
        trace(q, (i, dv) => { if (dv + q[4] > dep[i]) out[i] = q[2]; });
      }
      for (const sp of sprites) {
        const cells = [];
        sp[2].forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([sp[0] + i, sp[1] + j]); });
        for (const c of cells) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) plot(c[0] + d[0], c[1] + d[1], K0);
        for (const c of cells) plot(c[0], c[1], sp[3]);
      }
      for (let i = 0; i < post.length; i += 3) plot(post[i], post[i + 1], post[i + 2]);
      ctx.putImageData(img, 0, 0);
    }
    function plot(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c;
    }
    function trace(q, fn) {
      const a = q[0], b = q[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
      for (let k = 0; k <= n; k++) {
        const u = k / n, x = Math.floor(ax + (bx - ax) * u), y = Math.floor(ay + (by - ay) * u);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u;
        fn(y * size + x, dv);
      }
    }
  
    return function(frame = 0) {
      render(((frame % N) + N) % N);
      return canvas;
    };
  }

  function build(f, S) {
  const glow = (S.sn(4) + 1) / 2;
  const metal = "TUVXY";
  // 脚
  for (const x of [-21, 17]) for (const y of [-9, 6]) S.box(x, x + 4, y, y + 3, 0, 4, "KKTUV");
  // 箱（手前を開けて中を見せる）
  S.box(-24, 24, -11, 11, 4, 10, metal);
  S.box(-24, 24, -11, -8, 10, 32, "KKTUV", (x, y, z) => {
    if (z > 26) return glow > 0.55 ? "f" : "a";
    if (z > 22 && z < 25) return (Math.floor(x / 4) % 2) ? (glow > 0.55 ? "i" : "g") : (glow > 0.3 ? "d" : "c");
    return "q";
  });
  S.box(-24, -20, -8, 11, 10, 32, metal);
  S.box(20, 24, -8, 11, 10, 32, metal);
  S.box(-24, 24, -11, 11, 32, 39, metal, (x, y, z, nx, ny, nz) => {
    if (ny > 0.5 && x > -20 && x < -3 && z > 34 && z < 37) return "KKTUV";
    if (nz > 0.5 && y > -6 && y < -2 && Math.abs(x) < 16) return "KTTUU";
    return metal;
  });
  S.ball([15, 11, 35.5], 2.4, "UVXYW");
  S.dot([3, 11.5, 35.5], glow > 0.5 ? "d" : "b", 8);
  S.dot([6, 11.5, 35.5], "D", 8);
  // 熱線
  for (const y of [-5, 3]) S.rod([-20, y, 30], [20, y, 30], 0.8, 0.8, glow > 0.55 ? "hiiop" : "bcdde");
  // 網と魚
  for (let x = -18; x <= 18; x += 6) S.line([x, -7, 14], [x, 10, 14], "X");
  S.line([-20, 9, 14], [20, 9, 14], "Y");
  S.move(-1, 4, -1.5, () => {
  S.ell(-3, 2, 19, 12.5, 5, 5.8, "TUVXY", (x, y, z) => {
    if (z > 21.5) return "FGGHH";
    for (const k of [-4, 1, 6]) if (Math.abs((x - k) + (z - 19) * 0.6) < 0.8) return "rsstt";
    if (Math.abs(x + 9) < 0.6) return "U";
    return "UVXYW";
  });
  S.prism("y", 1, 3, [[7, 19], [15, 25], [13, 19], [15, 13]], "UVXYY");
  S.dot([-10.5, 7, 20], "K", 12); S.dot([-9.5, 7, 20], "K", 12); S.dot([-10.5, 7, 21], "W", 12);
  S.dot([-13.5, 5, 17], "K", 12); S.dot([-12.5, 5, 17], "K", 12);
  });
  for (let k = 0; k < 7; k++) {
    const u = ((f + k * 5) % 12) / 12;
    const p = [-14 + k * 5, 8, 13 + u * 6 + (k % 2)];
    if (u < 0.7) { S.dot(p, u < 0.3 ? "W" : "p", 20); if (u < 0.3) { S.at(p, -1, 1, "i"); S.at(p, 1, 1, "i"); } }
  }
  // 引き出しの取っ手
  S.box(-13, 13, 11, 14.5, 6, 9, "TUXWW");
}

  return engine(build, { size: 80, K: 0.958, OX: 40, OY: 60 });
})();
return fish_roaster_iso;
},
function(){
const garden_swing_bench_iso = (() => {
  // 屋根付きブランコベンチ　12fps・48コマ（アイソメトリック立体）
  function engine(build, cfg) {
    const size = cfg.size, K = cfg.K, OX = cfg.OX, OY = cfg.OY, N = 48;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(size, size);
    const out = new Uint32Array(img.data.buffer);
    const len = size * size;
    const col = new Uint32Array(len), lin = new Uint32Array(len);
    const dep = new Float32Array(len), oid = new Int32Array(len);
    const PAL = {
      K: "#251728", W: "#fffdf8", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
      f: "#9a3a16", g: "#d45a1c", h: "#f58426", i: "#ffab3e", j: "#ffd27a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
      q: "#3f2118", r: "#673522", s: "#925030", t: "#bd7444", u: "#e2a265", A: "#123f32", B: "#1d6b3a", C: "#34994a", D: "#66c64c", E: "#b0ea72",
      F: "#1b2a63", G: "#27489c", H: "#3472d0", I: "#52a8ee", J: "#a9e2fa", L: "#2c1646", M: "#4d2672", N: "#7a3fa6", O: "#b06cd0",
      P: "#b03a6a", Q: "#e4648c", R: "#ff9ab0", S: "#ffcbd4", T: "#3a3f58", U: "#5d6580", V: "#8a93ad", X: "#bcc5d8", Y: "#e6ecf5",
      l: "#b56a4a", k: "#e39a6c", v: "#ffc595", w: "#ffe0bc", y: "#c9a98f", z: "#ecd6b4", x: "#fff2dc"
    };
    const rgb = {};
    for (const key in PAL) {
      const n = parseInt(PAL[key].slice(1), 16);
      rgb[key] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    const cache = {};
    // 5文字＝[縁・右面・左面・上面・光]
    function ramp(s) {
      if (typeof s !== "string") return s;
      let r = cache[s];
      if (!r) {
        r = cache[s] = s.length === 1 ? [rgb[s], rgb[s], rgb[s], rgb[s], rgb[s]] : [0, 1, 2, 3, 4].map(i => rgb[s[i]]);
      }
      return r;
    }
    const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    function mul(A, B) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
      return o;
    }
    const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  
    let prims, lines, post, sprites, M, T, gid, nextId, F = 0;
    const world = p => { if (!M) return p; const q = ap(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; };
    function add(k, o, c, r, mat, pat) {
      o.k = k; o.c = c; o.r = r; o.mat = ramp(mat); o.pat = pat; o.M = M; o.t = T;
      o.bc = world(c);
      o.id = gid || ++nextId;
      prims.push(o);
    }
    function planesBox(pts) {
      let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
      for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
      return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
    }
    function withM(m2, t2, fn) {
      const sm = M, st = T;
      M = m2; T = t2; fn(); M = sm; T = st;
    }
    const S = {
      f: 0,
      sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); },
      Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; },
      Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; },
      Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; },
      rot(m, pivot, fn) {
        const base = M || I3, bt = M ? T : [0, 0, 0];
        const q = ap(m, pivot), d = ap(base, [pivot[0] - q[0], pivot[1] - q[1], pivot[2] - q[2]]);
        withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], fn);
      },
      move(x, y, z, fn) {
        const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, [x, y, z]);
        withM(base, [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], fn);
      },
      group(fn) { const old = gid; gid = old || ++nextId; fn(); gid = old; },
      box(x0, x1, y0, y1, z0, z1, mat, pat) {
        const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
        add(0, { pl }, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
      },
      // 凸多角形の柱。axis="z"ならptsは[x,y]、"y"なら[x,z]、"x"なら[y,z]
      prism(axis, a0, a1, pts, mat, pat) {
        const ax = axis === "x" ? 0 : axis === "y" ? 1 : 2;
        const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
        let area = 0;
        for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
        const list = area < 0 ? pts.slice().reverse() : pts;
        const pl = [], corners = [];
        for (let i = 0; i < list.length; i++) {
          const p = list[i], q = list[(i + 1) % list.length];
          const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
          const n = [0, 0, 0];
          n[u] = ey / l; n[v] = -ex / l;
          pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
          for (const a of [a0, a1]) { const c = [0, 0, 0]; c[ax] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
        }
        const n1 = [0, 0, 0], n2 = [0, 0, 0];
        n1[ax] = 1; n2[ax] = -1;
        pl.push(n1[0], n1[1], n1[2], a1, n2[0], n2[1], n2[2], -a0);
        const bb = planesBox(corners);
        add(0, { pl }, bb[0], bb[1], mat, pat);
      },
      cyl(x, y, z0, z1, r0, r1, mat, pat) {
        add(1, { q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)] }, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat);
      },
      ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { e: [rx, ry, rz] }, [x, y, z], Math.max(rx, ry, rz), mat, pat); },
      ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
      // 2点を結ぶ丸棒
      rod(a, b, r0, r1, mat, pat) {
        const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
        S.group(() => {
          S.ball(a, r0, mat, pat);
          S.ball(b, r1, mat, pat);
          if (l < 0.01) return;
          const yaw = Math.atan2(dy, dx), pit = Math.acos(dz / l);
          const m = mul(S.Rz(yaw), S.Ry(pit));
          const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, a);
          withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
        });
      },
      chain(pts, r, mat, pat) { S.group(() => { for (let i = 0; i + 1 < pts.length; i++) S.rod(pts[i], pts[i + 1], r, r, mat, pat); }); },
      // 輪。axisは穴の向き。a0..a1で弧にできる
      tor(c, R, r, axis, mat, pat, a0, a1) {
        const m = axis === "x" ? S.Ry(Math.PI / 2) : axis === "y" ? S.Rx(-Math.PI / 2) : I3;
        const base = M || I3, bt = M ? T : [0, 0, 0], d = ap(base, c);
        withM(mul(base, m), [bt[0] + d[0], bt[1] + d[1], bt[2] + d[2]], () => add(3, { R, tr: r, a0: a0 || 0, span: a1 === undefined ? 7 : a1 - (a0 || 0) }, [0, 0, 0], R + r, mat, pat));
      },
      proj(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
      // 輪郭がつく細い線
      line(a, b, c) { lines.push([world(a), world(b), rgb[c], true]); },
      // 輪郭なしの細い線（奥行き判定あり）
      thin(a, b, c, bias) { lines.push([world(a), world(b), rgb[c], false, bias || 0]); },
      dot(p, c, bias) { const w = world(p); lines.push([w, w, rgb[c], false, bias === undefined ? 4 : bias]); },
      px(x, y, c) { post.push(x, y, rgb[c]); },
      at(p, dx, dy, c) { const q = S.proj(p); S.px(q[0] + (dx || 0), q[1] + (dy || 0), c); },
      spark(p, r, c, c2) {
        const q = S.proj(p);
        S.px(q[0], q[1], c2 || "W");
        for (let k = 1; k <= r; k++) {
          const cc = k === r ? c : c2 || "W";
          S.px(q[0] - k, q[1], cc); S.px(q[0] + k, q[1], cc); S.px(q[0], q[1] - k, cc); S.px(q[0], q[1] + k, cc);
        }
      },
      glyph(p, rows, c) { const q = S.proj(p); sprites.push([q[0], q[1], rows, rgb[c]]); }
    };
  
    let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
    function hit(p, X0, Y0) {
      let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
      const m = p.M;
      if (m) {
        const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
        ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
        dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
      }
      let s;
      if (p.k === 0) {
        let lo = -1e9, hi = 1e9, bi = -1;
        const P = p.pl;
        for (let i = 0; i < P.length; i += 4) {
          const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
          if (hi < lo) return false;
        }
        if (bi < 0) return false;
        s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
      } else if (p.k === 1) {
        const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
        const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
        let lo = -1e9, hi = 1e9, cap = 0;
        if (Math.abs(dz) > 1e-6) {
          const za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
          lo = Math.min(za, zb); hi = Math.max(za, zb); cap = 1;
        } else if (oz < q[2] || oz > q[3]) return false;
        if (Math.abs(A) < 1e-6) {
          if (C > 0 || !cap) return false;
          s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          const D = B * B - A * C;
          if (D < 0) return false;
          const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
          const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
          if (A > 0 && sb >= hi && cap) {
            if (hi < Math.max(sa, lo)) return false;
            s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
          } else {
            if (sb < lo || sb > hi) return false;
            s = sb;
            const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
            const l = Math.hypot(x, y, kk * r) || 1;
            hnx = x / l; hny = y / l; hnz = -kk * r / l;
          }
        }
      } else if (p.k === 2) {
        const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
        const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
        const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
        if (D < 0) return false;
        s = (-B + Math.sqrt(D)) / A;
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      } else {
        const R = p.R, r = p.tr, br = R + r;
        const A = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, C = ox * ox + oy * oy + oz * oz - br * br, D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D), lo = (-B - sq) / A, dl = Math.sqrt(A);
        s = (-B + sq) / A;
        let ok = false;
        for (let i = 0; i < 40 && s >= lo; i++) {
          const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
          let a = Math.atan2(y, x) - p.a0;
          while (a < 0) a += Math.PI * 2;
          if (p.span < 6.28 && a > p.span) a = a - p.span < Math.PI * 2 - a ? p.span : 0;
          const cx = R * Math.cos(a + p.a0), cy = R * Math.sin(a + p.a0);
          const ex = x - cx, ey = y - cy, d = Math.hypot(ex, ey, z) - r;
          if (d < 0.08) { const l = Math.hypot(ex, ey, z) || 1; hnx = ex / l; hny = ey / l; hnz = z / l; ok = true; break; }
          s -= d / dl;
        }
        if (!ok) return false;
      }
      hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
      return true;
    }
  
    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  
    function render(t) {
      F = t; S.f = t;
      prims = []; lines = []; post = []; sprites = []; M = null; T = null; gid = 0; nextId = 0;
      build(t, S);
      col.fill(0); dep.fill(-1e9); oid.fill(0);
      for (const p of prims) {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
        const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
        const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
        const m = p.M;
        for (let y = ya; y <= yb; y++) {
          for (let x = xa; x <= xb; x++) {
            const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
            const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
            if (!hit(p, X0, Y0)) continue;
            const i = y * size + x, dv = X0 + Y0 + 3 * hs;
            if (dv <= dep[i]) continue;
            let r = p.mat;
            if (p.pat) {
              r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
              if (!r) continue;
              r = ramp(r);
            }
            let nx = hnx, ny = hny, nz = hnz;
            if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
            const l = (nx * LX + ny * LY + nz * LZ) / LL;
            dep[i] = dv; oid[i] = p.id;
            col[i] = r[l > 0.92 ? 4 : l > 0.66 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0];
            lin[i] = r[0];
          }
        }
      }
      for (const q of lines) {
        if (!q[3]) continue;
        trace(q, (i, dv) => { if (dv > dep[i] - 1) { col[i] = q[2]; lin[i] = q[2]; dep[i] = dv; oid[i] = -1; } });
      }
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!col[i]) { out[i] = 0; continue; }
          const d = dep[i] + 6, o = oid[i];
          out[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
        }
      }
      const K0 = rgb.K;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x;
          if (col[i]) continue;
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? K0 : 0;
        }
      }
      for (const q of lines) {
        if (q[3]) continue;
        trace(q, (i, dv) => { if (dv + q[4] > dep[i]) out[i] = q[2]; });
      }
      for (const sp of sprites) {
        const cells = [];
        sp[2].forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([sp[0] + i, sp[1] + j]); });
        for (const c of cells) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) plot(c[0] + d[0], c[1] + d[1], K0);
        for (const c of cells) plot(c[0], c[1], sp[3]);
      }
      for (let i = 0; i < post.length; i += 3) plot(post[i], post[i + 1], post[i + 2]);
      ctx.putImageData(img, 0, 0);
    }
    function plot(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c;
    }
    function trace(q, fn) {
      const a = q[0], b = q[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
      for (let k = 0; k <= n; k++) {
        const u = k / n, x = Math.floor(ax + (bx - ax) * u), y = Math.floor(ay + (by - ay) * u);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u;
        fn(y * size + x, dv);
      }
    }
  
    return function(frame = 0) {
      render(((frame % N) + N) % N);
      return canvas;
    };
  }

  function build(f, S) {
  const a = S.sn(2), dx = a * 3.5, dz = Math.abs(a) * 1.2;
  // 支柱（両側のA字）
  for (const x of [-22, 22]) {
    S.rod([x, -10, 0], [x, 0, 54], 1.7, 1.7, "qrstu");
    S.rod([x, 11, 0], [x, 0, 54], 1.7, 1.7, "qrstu");
  }
  S.rod([-23, 0, 53], [23, 0, 53], 1.6, 1.6, "qrstu");
  // 鎖
  for (const x of [-15, 15]) {
    for (let k = 0; k < 14; k++) {
      const p = u => [x + dx * u, 1, 53 - (53 - 18 - dz) * u];
      S.line(p(k / 14), p((k + 0.55) / 14), k % 2 ? "X" : "U");
    }
  }
  S.move(dx, 0, dz, () => {
    const white = "VXYWW";
    // 背もたれ
    S.box(-17, 17, -8, -5, 24, 27, white);
    for (let k = 0; k < 8; k++) S.box(-16 + k * 4.2, -13.4 + k * 4.2, -7.5, -5.5, 15, 24, white);
    S.box(-17, 17, -7, 8, 11, 15, white);
    S.box(-16, -1, -5, 7, 15, 18.5, "FGHIJ");
    S.box(1, 16, -5, 7, 15, 18.5, "PPQRS");
    for (const x of [-19, 16]) {
      S.box(x, x + 3, -7, 8, 20, 22.5, white);
      S.box(x, x + 3, 5, 8, 11, 20, white);
    }
  });
  // 日よけ屋根（縞）と房飾り
  const stripe = x => Math.floor((x + 28) / 7) % 2;
  S.prism("x", -28, 28, [[-11, 55], [11, 55], [11, 56.5], [0, 65], [-11, 56.5]], "bcdde", x => stripe(x) ? "yzxWW" : "bcdde");
  for (let x = -28; x < 28; x++) {
    const k = ((x + 28) % 7 + 7) % 7, h = [1, 2.4, 3.4, 4, 3.4, 2.4, 1][k];
    S.box(x, x + 1.05, 10, 11, 55 - h, 55.2, stripe(x) ? "yzxWW" : "bcdde");
  }
  for (let k = 0; k < 8; k++) {
    const x = -25 + k * 7, s = S.sn(2, k * 0.5 - 1) * 1.2;
    S.line([x, 11, 51], [x + s, 11, 48], "o");
  }
  // 草
  for (let x = -24; x <= 24; x += 8) {
    S.line([x, 13, 0], [x - 1, 13, 2], "C");
    S.line([x, 13, 0], [x + 1.5, 13, 2.5], "D");
  }
  if (f % 24 < 8) S.spark([28, -6, 38], 2, "o");
}

  return engine(build, { size: 80, K: 0.694, OX: 40, OY: 61 });
})();
return garden_swing_bench_iso;
}
]);
