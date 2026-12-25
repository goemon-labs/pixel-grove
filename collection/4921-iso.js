window.pixelBatch("4921-iso",[
function(){
const rubber_latex_iso = (() => {
  // 天然ゴムの樹液　12fps・48コマ（アイソメトリック立体）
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
  const TR = 12.5;
  // 幹と根元
  S.cyl(-9, -4, 0, 9, TR + 5, TR, "qrstu");
  S.cyl(-9, -4, 8, 54, TR, TR, "qrstu", (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) { const d = Math.hypot(x + 9, y + 4); return d > 11 ? "rsttu" : Math.floor(d / 2.6) % 2 ? "stuuj" : "tujjj"; }
    const a = Math.atan2(y + 4, x + 9);
    // 斜めの切り込みから乳液
    if (a > -0.1 && a < 1.75) {
      for (const h of [48, 39, 30]) {
        const d = z - (h - (1.75 - a) * -0 - a * 4.5);
        if (d > -1.2 && d < 1.2) return "XYWWW";
        if (d >= 1.2 && d < 2.4) return "qqzzz";
        if (d > -2.4 && d <= -1.2) return "qqrrr";
      }
    }
    return ((Math.floor(a * 9 + 40) * 7 + Math.floor(z / 6) * 5) % 11 === 0 && z % 6 > 1.5) ? "qqrst" : "qrstu";
  });
  // 合流して伝う溝
  const gx = -9 + Math.cos(1.6) * TR, gy = -4 + Math.sin(1.6) * TR;
  S.rod([gx, gy, 41], [gx, gy, 18], 1.2, 1.4, "XYWWW");
  for (let k = 0; k < 3; k++) S.dot([gx, gy + 1.5, 40 - ((f + k * 8) % 24)], "X", 10);
  // 受け口
  S.rod([gx, gy, 18], [gx + 2, gy + 6, 16], 1.3, 1, "TUVXY");
  const u = (f % 24) / 24;
  const dz = u < 0.3 ? 14.5 - u * 4 : 13 - (u - 0.3) * 8;
  S.ell(gx + 2, gy + 6.5, dz, 1.6, 1.6, u < 0.3 ? 1 + u * 5 : 2.4, "XYWWW");
  // 吊った器
  const cx = gx + 2, cy = gy + 6.5;
  S.line([gx - 6, gy - 0.5, 20], [cx - 8, cy + 2, 7], "V");
  S.line([gx + 5, gy - 3, 20], [cx + 8, cy - 2, 7], "X");
  S.cyl(cx, cy, -2, 7, 7, 10.5, "rstuu");
  S.tor([cx, cy, 7], 9.8, 1.1, "z", "stujj");
  const v = u > 0.75 ? u - 0.75 : u + 0.25;
  S.cyl(cx, cy, 5, 7.3, 9, 9, "XYWWW", (x, y) => (u > 0.75 || u < 0.2) && Math.abs(Math.hypot(x - cx, y - cy) - 2 - v * 13) < 0.8 ? "X" : "XYWWW");
  if ((u > 0.75 || u < 0.2) && v < 0.12) { S.at([cx - 5, cy + 3, 11], 0, 0, "W"); S.at([cx + 5, cy - 3, 11], 0, 0, "W"); }
  // 葉
  const s = S.sn(1) * 1.4;
  const leaf = (z, len, dy, mat, ph) => {
    S.prism("z", z, z + 1.6, [[2, -6], [8, -11 + dy], [len + s * ph, -8 + dy], [11, -2 + dy]], mat, (x, y) => Math.abs(y + 6 - (x - 2) * (dy - 1) / (len - 2)) < 0.7 ? mat[1] : mat);
  };
  S.rod([2, -7, 44], [5, -7, 45], 0.8, 0.8, "qrstu");
  leaf(45, 25, -5, "ABCDE", 1);
  leaf(36, 23, 4, "ABCCD", -1);
}

  return engine(build, { size: 80, K: 0.85, OX: 39, OY: 65 });
})();
return rubber_latex_iso;
},
function(){
const hand_warmer_kairo_iso = (() => {
  // 使い捨てカイロ　12fps・48コマ（アイソメトリック立体）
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
  const dx = Math.sin(f * Math.PI / 4) * 1.8, dz = Math.sin(f * Math.PI / 2);
  // 熱の波
  const c = S.proj([0, 0, 24]);
  for (let k = 0; k < 3; k++) {
    const u = ((f + k * 8) % 24) / 24, r = 22 + u * 11;
    const col = u < 0.35 ? "d" : u < 0.7 ? "h" : "i";
    for (let a = -2.6; a <= -0.54; a += 0.022) {
      const w = Math.sin(a * 14 + k) * 1.2;
      const x = c[0] + Math.cos(a) * (r + w), y = c[1] + Math.sin(a) * (r + w) * 0.95;
      S.px(x, y, col); if (u < 0.6) S.px(x, y + 1, col);
    }
  }
  S.move(dx, 0, dz, () => {
    // 後ろから回る指
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) S.rod([s * 23, -2, 17 + k * 6], [s * 14, -6, 20 + k * 6], 3, 2.6, "lkkvv");
    // 不織布の袋（ふくらみと厚み）
    S.prism("y", -4, 4, [[-14, 4], [14, 4], [17, 7], [17, 40], [14, 43], [-14, 43], [-17, 40], [-17, 7]], "VXYWW", (x, y, z, nx, ny) => {
      if (ny < 0.5) return "UVXYY";
      if (z > 40 || z < 7) return (Math.floor(x + 40) % 2) ? "V" : "XYYWW";
      const d = Math.hypot(x, z - 23);
      // 熱の印
      if (d < 11) {
        for (let k = -1; k <= 1; k++) {
          const lx = x - k * 4.6 - Math.sin((z - 23 + f * 0.8) * 0.9) * 1.3;
          if (Math.abs(lx) < 1.1 && Math.abs(z - 23) < 6) return "d";
        }
        return d < 6 + S.sn(4) ? "nijpp" : "ijppx";
      }
      return ((Math.floor(x + 40) % 3) === 0 && Math.floor(z) % 3 === 0) ? "X" : "XYWWW";
    });
  });
  // 両手と袖
  for (const s of [-1, 1]) {
    S.rod([s * 24, 3, -2], [s * 20 + dx, 4, 10 + dz], 4.5, 5.6, "lkvvw");
    S.ball([s * 18 + dx, 4, 11 + dz], 6, "lkvvw");
    S.rod([s * 17 + dx, 5.5, 13 + dz], [s * 8 + dx, 6.5, 8 + dz], 3.2, 2.7, "lkvvw");
    S.rod([s * 27, 2, -8], [s * 24.5, 3, -3], 5.4, 5.2, "FGHII");
  }
}

  return engine(build, { size: 80, K: 0.713, OX: 40, OY: 53 });
})();
return hand_warmer_kairo_iso;
},
function(){
const ink_splash_iso = (() => {
  // インクの大飛沫　12fps・48コマ（アイソメトリック立体）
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
  const t = (f + 12) % 48;
  const grow = t < 16 ? Math.sin(t / 16 * Math.PI / 2) : 1;
  const fade = t < 28 ? 1 : Math.max(0, 1 - (t - 28) / 18);
  const k = (0.2 + 0.8 * grow) * (0.15 + 0.85 * fade);
  const ink = "LMMNO";
  if (fade > 0.05) {
    S.group(() => {
      // 広がる液だまり
      S.ell(0, 0, 0, 6 + 17 * k, 6 + 17 * k, 2.5 + 3 * k, ink);
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05 + 0.5;
        S.ell(Math.cos(a) * (6 + 17 * k), Math.sin(a) * (6 + 17 * k), 0, 6 * k + 1, 6 * k + 1, 2 + k, ink);
      }
      // 王冠形の飛沫
      for (let i = 0; i < 9; i++) {
        const a = i * Math.PI * 2 / 9 + 0.3;
        const h = [24, 19, 27, 21, 25, 18, 28, 20, 23][i] * k;
        const r0 = 7 + 5 * k, r1 = 8 + 15 * k;
        const tip = [Math.cos(a) * r1, Math.sin(a) * r1, h];
        S.rod([Math.cos(a) * r0, Math.sin(a) * r0, 1], tip, 4 * fade + 0.6, 1.2, ink);
        S.ball(tip, 3.3 * fade + 0.4, "LMNOS");
      }
    });
    S.ell(-2 * k, 2 * k, 4 + 3 * k, 6 * k, 5 * k, 1.2, "MNOOS");
    S.dot([-4 * k, 4 * k, 6 + 3 * k], "W", 20);
  }
  // 飛び散る丸い滴
  const drops = [[0.1, 30, 2.8], [0.9, 31, 2.2], [1.7, 33, 3], [2.5, 34, 2], [3.3, 32, 3], [4.1, 30, 2.4], [4.9, 29, 2], [5.6, 31, 2.6]];
  drops.forEach(([a, len, r], i) => {
    const u = Math.min(1, t / 26);
    const d = 8 + (len - 10) * Math.sin(u * Math.PI / 2);
    const z = Math.sin(u * Math.PI) * (16 + (i % 3) * 6) + 1;
    const s = r * (t < 30 ? 1 : Math.max(0, 1 - (t - 30) / 14));
    if (s > 0.6) {
      S.ball([Math.cos(a) * d, Math.sin(a) * d, Math.max(z, s)], s, "LMNOS");
      if (s > 1.8) S.dot([Math.cos(a) * d, Math.sin(a) * d + 1, Math.max(z, s) + s], "S", 8);
    }
  });
  if (fade <= 0.05) {
    S.ell(0, 0, 0, 12, 12, 3, ink);
    S.dot([-3, 2, 4], "O", 20);
  }
  if (t >= 3 && t < 12) { S.spark([-24, 8, 30], 2, "O"); S.spark([8, -24, 32], 3, "O"); }
}

  return engine(build, { size: 80, K: 0.739, OX: 41, OY: 49 });
})();
return ink_splash_iso;
},
function(){
const recumbent_bike_iso = (() => {
  // 寝そべり型自転車　12fps・48コマ（アイソメトリック立体）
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
  const a = f * Math.PI * 2 / 12;
  const wheel = (x, z, r, rot) => {
    S.tor([x, 0, z], r - 1.4, 1.7, "y", "KTTUV");
    S.tor([x, 0, z], r - 3.4, 0.8, "y", "VXYWW");
    for (let k = 0; k < 4; k++) {
      const b = rot + k * Math.PI / 4, c = Math.cos(b) * (r - 3.5), s = Math.sin(b) * (r - 3.5);
      S.line([x - c, 0, z - s], [x + c, 0, z + s], "V");
    }
    S.ball([x, 0, z], 2.3, "TUXYW");
  };
  // 旗
  S.rod([-24, -3, 12], [-27, -3, 52], 0.8, 0.8, "UVXYY");
  for (let i = 0; i < 16; i++) {
    const w = S.sn(4, -i * 0.45) * 2 * i / 16, h = 12 - i * 0.6, x = -26.5 + i;
    S.group(() => S.box(x, x + 1.1, -3.6 + w, -2.4 + w, 50 - h - i * 0.15, 50 - i * 0.15, "bcdde", (lx, ly, lz) => lz > 48 - i * 0.15 ? "cdeee" : "bcdde"));
  }
  const pz = 15, px = 25;
  const pedal = (ph, y) => [px + Math.cos(a + ph) * 4.5, y, pz - Math.sin(a + ph) * 4.5];
  const leg = (ph, y) => {
    const p = pedal(ph, y), hip = [-1, y * 0.6, 18];
    const knee = [(hip[0] + p[0]) / 2 - 1 + Math.cos(a + ph) * 1.5, y, Math.max(hip[2], p[2]) + 9 - Math.sin(a + ph) * 2.5];
    S.rod(hip, knee, 3.4, 2.8, "FGHHI");
    S.rod(knee, p, 2.5, 2, "lkvvw");
    S.rod(p, [p[0] + 2, p[1], p[2] + 2], 2.2, 2.2, "bcdde");
    S.line([px, 0, pz], p, "X");
  };
  leg(Math.PI, -5);
  wheel(-16, 13, 13, f * Math.PI / 12);
  wheel(22, 9, 9, f * Math.PI / 8);
  // フレーム
  const yellow = "mnopp";
  S.rod([-16, 0, 13], [-6, 0, 12], 1.8, 1.8, yellow);
  S.rod([-6, 0, 12], [15, 0, 13], 2, 2, yellow);
  S.rod([15, 0, 13], [px, 0, pz], 2, 1.8, yellow);
  S.rod([15, 0, 13], [22, 0, 9], 1.6, 1.6, yellow);
  S.rod([-16, 0, 13], [-16, 0, 26], 1.5, 1.5, yellow);
  // 座椅子
  S.rod([-13, 0, 31], [-7, 0, 16], 3, 3.2, "KTTUV");
  S.rod([-7, 0, 15], [2, 0, 15], 2.8, 2.8, "KTTUV");
  // 乗り手
  S.rod([-8, 0, 33], [-2, 0, 21], 5, 4.6, "BCCDE");
  S.ball([-8, 0, 43], 6.6, "lkvvw");
  S.ell(-8.6, -0.5, 46.5, 7.6, 7.4, 5.6, "GHHIJ", (x, y, z) => z < 45.5 - (x < -9 ? 2 : 0) ? null : "GHHIJ");
  S.box(-4, 1.5, -4, 4, 45.6, 46.8, "FGGHH");
  S.dot([-3, 4.5, 43], "K", 12); S.dot([-3, 4.5, 44], "K", 12);
  S.dot([-3.5, 5, 40.5], "R", 12); S.dot([-2, 3.5, 40], "b", 12);
  // ハンドル
  S.rod([7, 0, 13], [9, 0, 25], 1.3, 1.3, "TUVXY");
  S.rod([9, -6, 25], [9, 6, 25], 1.3, 1.3, "KTTUV");
  for (const y of [-5, 5]) {
    S.rod([-7, y, 31], [0, y * 1.2, 25], 2.4, 2, "BCCDE");
    S.rod([0, y * 1.2, 25], [8, y, 26], 1.8, 1.6, "lkvvw");
  }
  S.ball([px, 0, pz], 2.4, "TUXYW");
  leg(0, 5);
  for (let k = 0; k < 3; k++) { const x = 4 - ((f * 2 + k * 9) % 24); S.thin([x, 9 + k * 2, 0], [x + 5, 9 + k * 2, 0], "V"); }
}

  return engine(build, { size: 80, K: 0.84, OX: 36, OY: 63 });
})();
return recumbent_bike_iso;
},
function(){
const button_mash_gauge_iso = (() => {
  // 連打ゲージ　12fps・48コマ（アイソメトリック立体）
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
  const hit = f % 6 < 3;
  const t = (f + 30) % 48;
  const fill = Math.min(1, t / 36), full = fill >= 1;
  const a0 = Math.PI * 0.5, span = Math.PI * 1.5;
  const angle = (x, y) => { let a = Math.atan2(y, x) - a0; while (a < 0) a += Math.PI * 2; return a; };
  const ramp = [["mnoop", "nnoop"], ["mnijj", "nnijj"], ["fghii", "gghii"], ["abcde", "bbcde"]];
  // 土台
  S.cyl(0, 0, -5, 0, 27, 27, "KTTUV");
  // 計器の弧（太さのある帯）
  S.cyl(0, 0, 0, 5, 26, 26, "TTUUV", (x, y, z, nx, ny, nz) => {
    const d = Math.hypot(x, y), a = angle(x, y);
    if (a > span + 0.03 || (nz > 0.5 && d < 17)) return null;
    const u = a / span, seg = Math.abs((u * 8) % 1) < 0.08 && u > 0.05 && u < 0.95;
    if (seg) return "K";
    if (u <= fill) {
      const c = ramp[Math.min(3, Math.floor(u * 4))];
      if (full && f % 4 < 2) return d > 23 ? "W" : c[0];
      return nz > 0.5 && (d > 24.5 || d < 19) ? c[1] : c[0];
    }
    return nz > 0.5 && (d > 24.5 || d < 19) ? "UUVVX" : "KTTUU";
  });
  // ボタンの台とボタン
  S.cyl(0, 0, 0, 5, 14.5, 13.5, "TUVXY");
  const top = hit ? 8 : 13;
  S.cyl(0, 0, 4, top, 11, 11, "abcde");
  S.ell(0, 0, top, 11, 11, hit ? 2.6 : 4, "abcde", (x, y, z) => z < top ? null : "abcde");
  S.ell(-4, 0, top + (hit ? 2.4 : 3.6), 3.4, 2.6, 0.8, "deeSS");
  // 衝撃と火花
  if (hit) {
    for (const [x, y] of [[-12, 12], [12, -12], [-16, 4], [4, -16]]) S.thin([x, y, 11], [x * 1.25, y * 1.25, 13], "W", 40);
  }
  const a = a0 + span * fill, p = [Math.cos(a) * 22, Math.sin(a) * 22, 8];
  S.spark(p, hit ? 4 : 2, "o", "p");
  const q = S.proj(p);
  for (let k = 0; k < 4; k++) {
    const u = ((f + k * 3) % 8) / 8, an = -2.8 + k * 0.85;
    const x = q[0] + Math.cos(an) * (3 + u * 7), y = q[1] + Math.sin(an) * (3 + u * 7);
    S.px(x, y, u < 0.5 ? "p" : "h"); S.px(x - Math.cos(an), y - Math.sin(an), "i");
  }
  if (full) { S.spark([-28, 6, 24], f % 8 < 4 ? 3 : 1, "o", "p"); S.spark([6, -28, 24], f % 8 < 4 ? 1 : 3, "o", "p"); }
}

  return engine(build, { size: 80, K: 0.847, OX: 40, OY: 46 });
})();
return button_mash_gauge_iso;
},
function(){
const parliament_hall_iso = (() => {
  // 議事堂　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 55.5, K = 0.85;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function C(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < a[i]) a[i] = p[i]; if (p[i] > b[i]) b[i] = p[i]; }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 反時計回りの凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function circle(cx, cy, rx, ry, n) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    // 位置合わせ：pivot を中心に M で回し、T だけ平行移動
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M;
      curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    pr(ax, a0, a1, pts, mat, pat) { // 角柱。ax=0:真上(pts=xy) 1:y方向(pts=xz) 2:x方向(pts=yz)
      const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
      const pl = polyPlanes(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
      const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
      const b = bounds(pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1))));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    gem(cx, cy, cz, rx, ry, rz, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) {
        const n = [a / rx, b / ry, c / rz], l = Math.hypot(n[0], n[1], n[2]);
        pl.push(n[0] / l, n[1] / l, n[2] / l, (1 + n[0] * cx + n[1] * cy + n[2] * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    dome(cx, cy, z0, rx, ry, rz, mat, pat) { // 底が平らな半球
      S.ell(cx, cy, z0, rx, ry, rz, mat, (x, y, z, a, b, c) => z < z0 ? null : pat ? pat(x, y, z, a, b, c) : mat);
    },
    tube(a, b, r0, r1, mat, pat) { // 任意の向きの丸棒（模様のzは a からの長さ）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      curT = world(a); curM = sm ? mul(sm, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    cap(a, b, r0, r1, mat, pat) { // 両端を丸めた棒
      S.tube(a, b, r0, r1, mat, pat);
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat); S.ell(b[0], b[1], b[2], r1, r1, r1, mat);
    },
    path(pts, r0, r1, mat) { // 折れ線に沿う丸ひも
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat);
    },
    // ここから下は立体の後に重ねる点と線。free を指定すると奥行きを無視する
    dot(p, c, free) { const w = world(p); over.push([scr(w), w[0] + w[1] + w[2], c, free]); },
    line(p, q, c, free) {
      const a = world(p), b = world(q), sa = scr(a), sb = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([[sa[0] + (sb[0] - sa[0]) * k, sa[1] + (sb[1] - sa[1]) * k], a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k, c, free]);
      }
    },
    spark(p, r, c, core) { // 十字のきらめき
      if (r < 0) return;
      const q = scr(world(p));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? core || WHITE : c;
        over.push([[q[0] + k, q[1]], 0, cc, true]);
        if (k) over.push([[q[0], q[1] + k], 0, cc, true]);
      }
    },
    pix(p, dx, dy, c) { const q = scr(world(p)); over.push([[q[0] + dx, q[1] + dy], 0, c, true]); }
  };
  function scr(w) { return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      if (A < 1e-6 && A > -1e-6) A = 1e-6;
      const D = B * B - A * Cq;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const c = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(c[0] - rx)), xb = Math.min(size - 2, Math.ceil(c[0] + rx));
      const ya = Math.max(1, Math.floor(c[1] - ry)), yb = Math.min(size - 2, Math.ceil(c[1] + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 6, id = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (const o of over) {
      const x = Math.floor(o[0][0]), y = Math.floor(o[0][1]);
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (!o[3] && col[i] && dep[i] > o[1] + 1.5) continue;
      px[i] = o[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const stone = ramp("#dcdff0", 0.5), stoneD = ramp("#aeb1cc"), inner = ramp("#8f8db0"), wood = ramp("#8a4a26");
  const gold = ramp("#eaae2a"), lit = flat("#fff39c"), glass = flat("#4aa6ee"), teal = ramp("#25998f"), red = ramp("#d5282f"), redD = ramp("#a5182c");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    // 基壇の階段
    S.box(0, 0, 1.5, 25, 15, 1.5, stoneD);
    S.box(0, 0, 4, 23, 13, 1, stone);
    // 左右の翼棟と列柱
    for (const sg of [-1, 1]) {
      const cx = sg * 14.5;
      S.box(cx, -2, 12, 7, 8, 7, stone, (x, y, z, nx, ny, nz) => {
        if (ny > 0.5 && z > 6 && z < 17) return inner;
        if (nx > 0.5 && z > 8 && z < 15 && Math.abs(((y + 8) % 5) - 2.5) < 1.2) {
          return (Math.floor(t / 4) + Math.floor((y + 8) / 5) + (sg > 0 ? 0 : 2)) % 4 === 0 ? lit : glass;
        }
        return stone;
      });
      for (let i = 0; i < 4; i++) S.cyl(cx - 5.4 + i * 3.6, 7.6, 5, 17, 1.25, 1.1, stone);
      S.box(cx, 0, 18.4, 7.6, 10, 1.5, stone);
      S.box(cx, -1, 20.6, 6.4, 8.4, 0.8, stoneD);
    }
    // 中央の段状の塔
    S.box(0, -3, 24, 8, 8, 4.5, stone, (x, y, z, nx, ny, nz) => {
      const u = ny > 0.5 ? x : nx > 0.5 ? y + 3 : null;
      if (u !== null && z > 23 && z < 27 && Math.abs(((u + 10) % 5) - 2.5) < 1.1) return (Math.floor(t / 6) + Math.floor((u + 10) / 5)) % 3 === 0 ? lit : glass;
      return stone;
    });
    S.box(0, -3, 29, 9, 9, 0.8, stoneD);
    S.box(0, -3, 32.5, 5.6, 5.6, 3, stone, (x, y, z, nx, ny, nz) => {
      const u = ny > 0.5 ? x : nx > 0.5 ? y + 3 : null;
      if (u !== null && z > 31 && z < 34.5 && Math.abs(u) < 2) return t % 16 < 8 ? lit : gold;
      return stone;
    });
    S.box(0, -3, 36, 6.4, 6.4, 0.8, stoneD);
    S.dome(0, -3, 36.6, 5, 5, 6.5, teal);
    // 旗
    S.cyl(0, -3, 42, 53, 0.6, 0.6, gold);
    S.ell(0, -3, 53.4, 1.1, 1.1, 1.1, gold);
    for (let i = 0; i < 11; i++) {
      const dz = Math.sin(ph * 4 - i * 0.6) * Math.min(1.2, i * 0.3);
      S.box(1.4 + i, -3, 49.4 + dz, 0.6, 0.45, 2.8, i % 6 < 3 ? red : redD);
    }
    // 正面の列柱と破風
    S.box(0, 3, 13, 8, 6, 8, stone, (x, y, z, nx, ny, nz) => {
      if (ny > 0.5) return Math.abs(x) < 2.6 && z < 14 + Math.sqrt(Math.max(0, 6.8 - x * x)) ? (Math.abs(x) < 0.5 ? flat("#3a1c18") : wood) : inner;
      return stone;
    });
    for (const x of [-7, -3.4, 3.4, 7]) S.cyl(x, 11, 5, 19.5, 1.3, 1.15, stone);
    S.box(0, 6, 20.5, 9.6, 7.4, 1.3, stone);
    S.pr(1, 3, 13.4, [[-10, 21.8], [10, 21.8], [0, 29]], stone, (x, y, z, nx, ny, nz) => {
      if (ny > 0.5) {
        if (Math.hypot(x, z - 24.4) < 1.9) return gold;
        return Math.abs(x) < 7 - (z - 22.8) * 1.4 && z > 22.8 ? stoneD : stone;
      }
      return stoneD;
    });
    const s = t % 24;
    if (s < 6) S.spark([t < 24 ? -15 : 15, 9, 19], 2, gold[4]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return parliament_hall_iso;
},
function(){
const frost_flower_iso = (() => {
  // フロストフラワー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 56, K = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function C(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < a[i]) a[i] = p[i]; if (p[i] > b[i]) b[i] = p[i]; }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 反時計回りの凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function circle(cx, cy, rx, ry, n) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    // 位置合わせ：pivot を中心に M で回し、T だけ平行移動
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M;
      curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    pr(ax, a0, a1, pts, mat, pat) { // 角柱。ax=0:真上(pts=xy) 1:y方向(pts=xz) 2:x方向(pts=yz)
      const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
      const pl = polyPlanes(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
      const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
      const b = bounds(pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1))));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    gem(cx, cy, cz, rx, ry, rz, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) {
        const n = [a / rx, b / ry, c / rz], l = Math.hypot(n[0], n[1], n[2]);
        pl.push(n[0] / l, n[1] / l, n[2] / l, (1 + n[0] * cx + n[1] * cy + n[2] * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    dome(cx, cy, z0, rx, ry, rz, mat, pat) { // 底が平らな半球
      S.ell(cx, cy, z0, rx, ry, rz, mat, (x, y, z, a, b, c) => z < z0 ? null : pat ? pat(x, y, z, a, b, c) : mat);
    },
    tube(a, b, r0, r1, mat, pat) { // 任意の向きの丸棒（模様のzは a からの長さ）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      curT = world(a); curM = sm ? mul(sm, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    cap(a, b, r0, r1, mat, pat) { // 両端を丸めた棒
      S.tube(a, b, r0, r1, mat, pat);
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat); S.ell(b[0], b[1], b[2], r1, r1, r1, mat);
    },
    path(pts, r0, r1, mat) { // 折れ線に沿う丸ひも
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat);
    },
    // ここから下は立体の後に重ねる点と線。free を指定すると奥行きを無視する
    dot(p, c, free) { const w = world(p); over.push([scr(w), w[0] + w[1] + w[2], c, free]); },
    line(p, q, c, free) {
      const a = world(p), b = world(q), sa = scr(a), sb = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([[sa[0] + (sb[0] - sa[0]) * k, sa[1] + (sb[1] - sa[1]) * k], a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k, c, free]);
      }
    },
    spark(p, r, c, core) { // 十字のきらめき
      if (r < 0) return;
      const q = scr(world(p));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? core || WHITE : c;
        over.push([[q[0] + k, q[1]], 0, cc, true]);
        if (k) over.push([[q[0], q[1] + k], 0, cc, true]);
      }
    },
    pix(p, dx, dy, c) { const q = scr(world(p)); over.push([[q[0] + dx, q[1] + dy], 0, c, true]); }
  };
  function scr(w) { return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      if (A < 1e-6 && A > -1e-6) A = 1e-6;
      const D = B * B - A * Cq;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const c = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(c[0] - rx)), xb = Math.min(size - 2, Math.ceil(c[0] + rx));
      const ya = Math.max(1, Math.floor(c[1] - ry)), yb = Math.min(size - 2, Math.ceil(c[1] + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 6, id = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (const o of over) {
      const x = Math.floor(o[0][0]), y = Math.floor(o[0][1]);
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (!o[3] && col[i] && dep[i] > o[1] + 1.5) continue;
      px[i] = o[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const iceTop = ramp("#8cc4ee", 0.45), iceSide = ramp("#3f79c4"), frost = ramp("#d4ecfc", 0.4), frostD = ramp("#a4cbee", 0.4), core = ramp("#ff9ab8");
  const hue = [C("#ff8fb0"), C("#ffd545"), C("#8ef0c0"), C("#7fd0ff"), C("#d3a8f5")];
  OUT = C("#27336b");
  // [画面の左右, 高さ, 奥行き(+手前)]
  const tips = [[-22, 16, -6], [22, 16, -4], [-17, 31, -10], [17, 31, -9], [0, 40, -6], [-10, 12, 13], [11, 14, 12]];

  function build(t, S) {
    const ph = t * Math.PI / 24;
    // 薄い氷の板
    const oct = [[24, -10], [24, 10], [10, 24], [-10, 24], [-24, 10], [-24, -10], [-10, -24], [10, -24]];
    S.pr(0, 0, 3.5, oct, iceSide, (x, y, z, nx, ny, nz) => (nz > 0.5 ? iceTop : iceSide));
    S.line([-19, 2, 3.6], [-9, 8, 3.6], WHITE);
    S.line([7, 17, 3.6], [15, 12, 3.6], WHITE);
    S.line([10, -16, 3.6], [19, -9, 3.6], WHITE);
    S.line([-2, 18, 3.6], [-7, 21, 3.6], WHITE);
    const grow = 0.92 + 0.08 * Math.sin(ph);
    const ends = [];
    tips.forEach((tp, n) => {
      const h = tp[0] * 0.707, d = tp[2] * 0.707;
      const e = [(h + d) * grow, (-h + d) * grow, 4 + tp[1] * grow];
      ends.push(e);
      const c = [e[0] * 0.42, e[1] * 0.42, 4 + tp[1] * grow * 0.72];
      const pt = u => [0, 1, 2].map(i => (1 - u) * (1 - u) * [0, 0, 4][i] + 2 * u * (1 - u) * c[i] + u * u * e[i]);
      const mat = n < 5 ? frost : frostD;
      for (let k = 0; k < 7; k++) S.cap(pt(k / 7), pt((k + 1) / 7), 1.6 - k * 0.14, 1.5 - k * 0.14, mat);
      // 羽のような小枝
      for (let k = 2; k <= 6; k += 1) {
        const u = k / 7.4, a = pt(u), b = pt(u + 0.06);
        const dir = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
        const dl = Math.hypot(dir[0], dir[1], dir[2]) || 1;
        const sh = (dir[0] - dir[1]) * 0.707 / dl, sv = dir[2] / dl;
        const L = (1 - u) * 7 + 2.2;
        for (const s of [-1, 1]) {
          const ang = Math.atan2(sv, sh) + s * 0.95, qh = Math.cos(ang) * L * 0.707;
          S.tube(a, [a[0] + qh, a[1] - qh, a[2] + Math.sin(ang) * L], 0.75, 0.35, mat);
        }
      }
    });
    S.ell(0, 0, 5.5, 6, 6, 4, frost);
    S.ell(1.5, 1.5, 8.6, 3, 3, 2.6, core);
    ends.slice(0, 5).forEach((e, n) => {
      const s = (t + n * 9) % 24;
      if (s < 12) S.spark(e, s > 3 && s < 9 ? 2 : 1, hue[(n + Math.floor(t / 12)) % 5]);
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return frost_flower_iso;
},
function(){
const bola_weapon_iso = (() => {
  // 三つ球の投げ縄　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 51.5, K = 0.81;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function C(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < a[i]) a[i] = p[i]; if (p[i] > b[i]) b[i] = p[i]; }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 反時計回りの凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function circle(cx, cy, rx, ry, n) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    // 位置合わせ：pivot を中心に M で回し、T だけ平行移動
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M;
      curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    pr(ax, a0, a1, pts, mat, pat) { // 角柱。ax=0:真上(pts=xy) 1:y方向(pts=xz) 2:x方向(pts=yz)
      const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
      const pl = polyPlanes(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
      const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
      const b = bounds(pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1))));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    gem(cx, cy, cz, rx, ry, rz, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) {
        const n = [a / rx, b / ry, c / rz], l = Math.hypot(n[0], n[1], n[2]);
        pl.push(n[0] / l, n[1] / l, n[2] / l, (1 + n[0] * cx + n[1] * cy + n[2] * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    dome(cx, cy, z0, rx, ry, rz, mat, pat) { // 底が平らな半球
      S.ell(cx, cy, z0, rx, ry, rz, mat, (x, y, z, a, b, c) => z < z0 ? null : pat ? pat(x, y, z, a, b, c) : mat);
    },
    tube(a, b, r0, r1, mat, pat) { // 任意の向きの丸棒（模様のzは a からの長さ）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      curT = world(a); curM = sm ? mul(sm, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    cap(a, b, r0, r1, mat, pat) { // 両端を丸めた棒
      S.tube(a, b, r0, r1, mat, pat);
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat); S.ell(b[0], b[1], b[2], r1, r1, r1, mat);
    },
    path(pts, r0, r1, mat) { // 折れ線に沿う丸ひも
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat);
    },
    // ここから下は立体の後に重ねる点と線。free を指定すると奥行きを無視する
    dot(p, c, free) { const w = world(p); over.push([scr(w), w[0] + w[1] + w[2], c, free]); },
    line(p, q, c, free) {
      const a = world(p), b = world(q), sa = scr(a), sb = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([[sa[0] + (sb[0] - sa[0]) * k, sa[1] + (sb[1] - sa[1]) * k], a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k, c, free]);
      }
    },
    spark(p, r, c, core) { // 十字のきらめき
      if (r < 0) return;
      const q = scr(world(p));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? core || WHITE : c;
        over.push([[q[0] + k, q[1]], 0, cc, true]);
        if (k) over.push([[q[0], q[1] + k], 0, cc, true]);
      }
    },
    pix(p, dx, dy, c) { const q = scr(world(p)); over.push([[q[0] + dx, q[1] + dy], 0, c, true]); }
  };
  function scr(w) { return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      if (A < 1e-6 && A > -1e-6) A = 1e-6;
      const D = B * B - A * Cq;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const c = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(c[0] - rx)), xb = Math.min(size - 2, Math.ceil(c[0] + rx));
      const ya = Math.max(1, Math.floor(c[1] - ry)), yb = Math.min(size - 2, Math.ceil(c[1] + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 6, id = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (const o of over) {
      const x = Math.floor(o[0][0]), y = Math.floor(o[0][1]);
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (!o[3] && col[i] && dep[i] > o[1] + 1.5) continue;
      px[i] = o[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const leather = ramp("#8a4a26"), leatherD = ramp("#5e2e1d"), cord = ramp("#dcab68"), cordD = ramp("#b7824a");
  const tan = ramp("#f2cd8e"), wind = C("#8cb4e0"), windL = C("#bcdcf6");

  function build(t, S) {
    const spin = t * Math.PI / 8;
    const R = 22;
    const pos = (a, r) => [Math.cos(a) * r, Math.sin(a) * r, 0];
    for (let k = 0; k < 3; k++) {
      const a = spin + k * Math.PI * 2 / 3;
      const bz = 14 + 3 * Math.sin(a - 0.8);
      const at = u => { const q = pos(a - Math.sin(u * Math.PI) * 0.45, R * u); q[2] = 22 + (bz - 22) * u * u; return q; };
      for (let i = 0; i < 9; i++) S.cap(at(i / 9), at((i + 1) / 9), 1.15, 1.15, i % 2 ? cordD : cord);
      const b = pos(a, R); b[2] = bz;
      const ca = Math.cos(a), sa = Math.sin(a);
      // 革包みの重り球（縫い目つき）
      S.ell(b[0], b[1], b[2], 8, 8, 7.6, leather, (x, y, z) => {
        const dx = x - b[0], dy = y - b[1], dz = z - b[2];
        const along = dx * -sa + dy * ca, radial = dx * ca + dy * sa;
        if (Math.abs(along + dz * 0.25) < 0.9) return Math.floor((dz + 20) / 2) % 2 ? tan : leatherD;
        if (radial < -5.2) return tan;
        if (dz < -3.5) return leatherD;
        return leather;
      });
      // 風切りの線
      for (let i = 0; i < 12; i++) {
        const q = pos(a - 0.5 - i * 0.06, R + 7); q[2] = bz;
        S.dot(q, i < 6 ? wind : windL);
        if (i < 7) { const w = pos(a - 0.5 - i * 0.06, R + 3); w[2] = bz - 4; S.dot(w, windL); }
      }
    }
    // 結び目
    S.ell(0, 0, 22, 5, 5, 4.6, leather, (x, y, z) => (Math.abs(x - y) < 0.9 || Math.abs(x + y) < 0.9 ? tan : leather));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bola_weapon_iso;
},
function(){
const shoe_shine_kit_iso = (() => {
  // 靴磨きセット　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 51, K = 1.063;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function C(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < a[i]) a[i] = p[i]; if (p[i] > b[i]) b[i] = p[i]; }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 反時計回りの凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function circle(cx, cy, rx, ry, n) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    // 位置合わせ：pivot を中心に M で回し、T だけ平行移動
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M;
      curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    pr(ax, a0, a1, pts, mat, pat) { // 角柱。ax=0:真上(pts=xy) 1:y方向(pts=xz) 2:x方向(pts=yz)
      const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
      const pl = polyPlanes(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
      const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
      const b = bounds(pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1))));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    gem(cx, cy, cz, rx, ry, rz, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) {
        const n = [a / rx, b / ry, c / rz], l = Math.hypot(n[0], n[1], n[2]);
        pl.push(n[0] / l, n[1] / l, n[2] / l, (1 + n[0] * cx + n[1] * cy + n[2] * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    dome(cx, cy, z0, rx, ry, rz, mat, pat) { // 底が平らな半球
      S.ell(cx, cy, z0, rx, ry, rz, mat, (x, y, z, a, b, c) => z < z0 ? null : pat ? pat(x, y, z, a, b, c) : mat);
    },
    tube(a, b, r0, r1, mat, pat) { // 任意の向きの丸棒（模様のzは a からの長さ）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      curT = world(a); curM = sm ? mul(sm, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    cap(a, b, r0, r1, mat, pat) { // 両端を丸めた棒
      S.tube(a, b, r0, r1, mat, pat);
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat); S.ell(b[0], b[1], b[2], r1, r1, r1, mat);
    },
    path(pts, r0, r1, mat) { // 折れ線に沿う丸ひも
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat);
    },
    // ここから下は立体の後に重ねる点と線。free を指定すると奥行きを無視する
    dot(p, c, free) { const w = world(p); over.push([scr(w), w[0] + w[1] + w[2], c, free]); },
    line(p, q, c, free) {
      const a = world(p), b = world(q), sa = scr(a), sb = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([[sa[0] + (sb[0] - sa[0]) * k, sa[1] + (sb[1] - sa[1]) * k], a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k, c, free]);
      }
    },
    spark(p, r, c, core) { // 十字のきらめき
      if (r < 0) return;
      const q = scr(world(p));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? core || WHITE : c;
        over.push([[q[0] + k, q[1]], 0, cc, true]);
        if (k) over.push([[q[0], q[1] + k], 0, cc, true]);
      }
    },
    pix(p, dx, dy, c) { const q = scr(world(p)); over.push([[q[0] + dx, q[1] + dy], 0, c, true]); }
  };
  function scr(w) { return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      if (A < 1e-6 && A > -1e-6) A = 1e-6;
      const D = B * B - A * Cq;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const c = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(c[0] - rx)), xb = Math.min(size - 2, Math.ceil(c[0] + rx));
      const ya = Math.max(1, Math.floor(c[1] - ry)), yb = Math.min(size - 2, Math.ceil(c[1] + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 6, id = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (const o of over) {
      const x = Math.floor(o[0][0]), y = Math.floor(o[0][1]);
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (!o[3] && col[i] && dep[i] > o[1] + 1.5) continue;
      px[i] = o[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#8a4a26"), woodL = ramp("#dcab68"), woodD = ramp("#5e2e1d"), gold = ramp("#eaae2a");
  const leather = ramp("#7a2a22"), leatherL = ramp("#a84430"), sole = ramp("#3a2f4a"), lace = ramp("#f2cd8e");
  const red = ramp("#d5282f"), steel = ramp("#b4b7c8"), polish = ramp("#2d2538"), bristle = ramp("#423a52"), bristleL = ramp("#6a5a58");
  const cloth = ramp("#e6f2fc", 0.45), stripe = ramp("#2f74d4");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    // 足置き台
    S.box(-4, -5, 6.5, 17, 10, 6.5, wood, (x, y, z, nx, ny, nz) => {
      if (ny > 0.5) {
        if (Math.hypot(x + 4, z - 6) < 2.4) return gold;
        return Math.abs(x + 4) < 13 && Math.abs(z - 6) < 4.2 ? woodD : wood;
      }
      if (nx > 0.5) return Math.abs(y + 5) < 7 && Math.abs(z - 6) < 4.2 ? woodD : wood;
      return wood;
    });
    S.box(-4, -5, 14, 19, 12, 1.2, woodL);
    S.box(-3, -5, 17, 11, 6, 2, wood);
    // 革靴（爪先が右下向き）
    S.box(-1, -5, 20.3, 14, 5.6, 1.3, sole);
    S.cyl(13, -5, 19, 21.6, 5.6, 5.6, sole);
    S.dome(11, -5, 21.6, 7.6, 5.4, 5.6, leatherL);
    S.dome(3, -5, 21.6, 9, 5.6, 7.6, leather);
    S.cyl(-8, -5, 21.6, 28, 6, 5.2, leather, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(x + 8, y + 5) < 4.2 ? polish : leatherL) : leather));
    S.ell(-2, -5, 24.5, 7, 5.4, 6, leather);
    for (let k = 0; k < 3; k++) S.line([-1.4 + k * 3.2, -8, 29.6 - k * 1.2], [-0.2 + k * 3.2, -1.6, 29.2 - k * 1.2], lace[3], true);
    // 靴墨の丸缶
    S.cyl(15, 11, 0, 6.5, 7, 7, red, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) { const d = Math.hypot(x - 15, y - 11); return d > 5.6 ? steel : d > 4.6 ? steel : polish; }
      if (z > 5.2) return steel;
      return Math.hypot(x - 19.2, (z - 3) * 1.3) < 2.6 && y > 11 ? gold : red;
    });
    S.ell(13.4, 9.6, 6.6, 1.6, 1.6, 0.5, ramp("#8a82a0"));
    // 毛ブラシ
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 2; j++) S.box(-12 + i * 2.8, 11.5 + j * 4, 2.6, 1.05, 1.6, 2.6, (i + j) % 2 ? bristle : bristleL);
    }
    S.box(-5, 13.5, 6.8, 9.2, 4.6, 1.8, woodL);
    S.ell(-5, 13.5, 8.4, 6, 2.8, 1.6, woodL);
    // 往復する磨き布
    const m = Math.sin(ph * 4) * 3.5;
    const cx = 9.5 + m;
    S.box(cx, -5, 28.6, 2.3, 6.8, 0.8, cloth, (x, y) => (Math.abs(y + 1) < 0.9 || Math.abs(y + 9) < 0.9 ? stripe : cloth));
    S.box(cx, 2.4, 25, 2.3, 0.9, 4.2, cloth, (x, y, z) => (Math.abs(z - 23.6) < 0.8 ? stripe : cloth));
    S.box(cx, -12.4, 25, 2.3, 0.9, 4.2, cloth);
    S.cap([cx - 2, 2.6, 22], [cx - 5, 3.6, 18.5], 1.6, 0.9, cloth);
    // 爪先の光
    const s = t % 24;
    S.dot([16, -3, 26], WHITE, true); S.dot([17, -3, 25.4], WHITE, true);
    if (s >= 12 && s < 22) S.spark([17, -4, 27], s < 15 || s > 19 ? 2 : 4, gold[4]);
    if (s < 8) S.spark([-9, -1, 30], 1, gold[4]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return shoe_shine_kit_iso;
},
function(){
const pomodoro_timer_ui_iso = (() => {
  // 集中タイマー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 62.5, K = 0.958;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function C(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < a[i]) a[i] = p[i]; if (p[i] > b[i]) b[i] = p[i]; }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 反時計回りの凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function circle(cx, cy, rx, ry, n) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    // 位置合わせ：pivot を中心に M で回し、T だけ平行移動
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M;
      curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    pr(ax, a0, a1, pts, mat, pat) { // 角柱。ax=0:真上(pts=xy) 1:y方向(pts=xz) 2:x方向(pts=yz)
      const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
      const pl = polyPlanes(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
      const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
      const b = bounds(pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1))));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    gem(cx, cy, cz, rx, ry, rz, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) {
        const n = [a / rx, b / ry, c / rz], l = Math.hypot(n[0], n[1], n[2]);
        pl.push(n[0] / l, n[1] / l, n[2] / l, (1 + n[0] * cx + n[1] * cy + n[2] * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    dome(cx, cy, z0, rx, ry, rz, mat, pat) { // 底が平らな半球
      S.ell(cx, cy, z0, rx, ry, rz, mat, (x, y, z, a, b, c) => z < z0 ? null : pat ? pat(x, y, z, a, b, c) : mat);
    },
    tube(a, b, r0, r1, mat, pat) { // 任意の向きの丸棒（模様のzは a からの長さ）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      curT = world(a); curM = sm ? mul(sm, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    cap(a, b, r0, r1, mat, pat) { // 両端を丸めた棒
      S.tube(a, b, r0, r1, mat, pat);
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat); S.ell(b[0], b[1], b[2], r1, r1, r1, mat);
    },
    path(pts, r0, r1, mat) { // 折れ線に沿う丸ひも
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat);
    },
    // ここから下は立体の後に重ねる点と線。free を指定すると奥行きを無視する
    dot(p, c, free) { const w = world(p); over.push([scr(w), w[0] + w[1] + w[2], c, free]); },
    line(p, q, c, free) {
      const a = world(p), b = world(q), sa = scr(a), sb = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([[sa[0] + (sb[0] - sa[0]) * k, sa[1] + (sb[1] - sa[1]) * k], a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k, c, free]);
      }
    },
    spark(p, r, c, core) { // 十字のきらめき
      if (r < 0) return;
      const q = scr(world(p));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? core || WHITE : c;
        over.push([[q[0] + k, q[1]], 0, cc, true]);
        if (k) over.push([[q[0], q[1] + k], 0, cc, true]);
      }
    },
    pix(p, dx, dy, c) { const q = scr(world(p)); over.push([[q[0] + dx, q[1] + dy], 0, c, true]); }
  };
  function scr(w) { return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      if (A < 1e-6 && A > -1e-6) A = 1e-6;
      const D = B * B - A * Cq;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const c = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(c[0] - rx)), xb = Math.min(size - 2, Math.ceil(c[0] + rx));
      const ya = Math.max(1, Math.floor(c[1] - ry)), yb = Math.min(size - 2, Math.ceil(c[1] + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 6, id = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (const o of over) {
      const x = Math.floor(o[0][0]), y = Math.floor(o[0][1]);
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (!o[3] && col[i] && dep[i] > o[1] + 1.5) continue;
      px[i] = o[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const red = ramp("#d5282f"), green = ramp("#62c24a"), leaf = ramp("#337f58"), white = ramp("#f2f3fb", 0.45), gray = ramp("#b9bbd6");
  const orange = ramp("#ff9330"), tick = C("#66687f"), gold = ramp("#ffd545"), lime = ramp("#c4e244"), base = ramp("#8b8ea3");

  function build(t, S) {
    const done = t >= 36;
    const hop = done ? Math.abs(Math.sin((t - 36) * Math.PI / 6)) * 5 : 0;
    const body = done ? green : red;
    const left = done ? 1 : 1 - t / 36;
    const col = done ? green : orange;
    // 台
    S.cyl(0, 0, 0, 3, 17, 15, base);
    const cz = 24 + hop;
    // 実の形の厚い本体（正面は左手前向き）
    S.ell(0, -2, cz, 23, 10, 20.5, body);
    S.ell(-6, -2, cz + 2, 17, 9.4, 19, body);
    S.ell(6, -2, cz + 2, 17, 9.4, 19, body);
    const round = (r, n) => circle(0, cz - 1, r, r, n);
    S.pr(1, 3, 10, round(17.6, 28), gray, (x, y, z, nx, ny, nz) => {
      if (ny < 0.5) return gray;
      const dx = x, dz = z - (cz - 1), d = Math.hypot(dx, dz);
      if (d > 15.6) return gray;
      if (d > 9.6) {
        const a = (Math.atan2(dx, dz) + TAU) % TAU;
        if (a < TAU * (1 - left)) return flat("#c6c8de");
        return flat(d > 13.8 ? (done ? "#36983f" : "#ea6c1f") : (done ? "#62c24a" : "#ff9330"));
      }
      return flat("#f2f3fb");
    });
    // 目盛り
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6;
      S.dot([Math.sin(a) * 16.6, 10.1, cz - 1 + Math.cos(a) * 16.6], tick, true);
    }
    // 再生の三角
    S.pr(1, 9, 12, [[-3.4, cz - 6.6], [6.4, cz - 1], [-3.4, cz + 4.6]], col);
    // へたと茎
    const top = cz + 20;
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 + 0.35;
      const tip = [Math.cos(a) * 13, -2 + Math.sin(a) * 9, top - 4 + (k % 2)];
      S.tube([0, -2, top + 0.6], tip, 3, 0.5, leaf);
    }
    S.cap([0, -2, top], [2.6, -3, top + 8], 2.3, 1.7, leaf);
    S.line([-18, 4, cz + 8], [-13, 7, cz + 14], body[4], true);
    if (done) {
      const r = t % 6 < 3 ? 3 : 1;
      S.spark([-24, 8, cz + 18], r, gold[3]);
      S.spark([24, -8, cz + 14], 4 - r, gold[3]);
      S.spark([16, -14, cz + 26], r - 1, lime[3]);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pomodoro_timer_ui_iso;
}
]);
