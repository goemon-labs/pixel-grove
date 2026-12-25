window.pixelBatch("4911-iso",[
function(){
const ginger_honey_yu_iso = (() => {
  // しょうが湯　12fps・48コマ（アイソメトリック立体）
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
  // 湯のみ（厚い口、青の地に点紋）
  S.cyl(0, 0, -3, 2, 11, 12, "qrstu");
  S.cyl(0, 0, 2, 28, 15, 20, "FGHII", (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return "n";
    const u = Math.atan2(y, x) * 18;
    if (z < 11) return "rsttu";
    if (z < 13) return "yzxxW";
    const m = ((u % 9) + 9) % 9;
    if (Math.abs(m - 4.5) + Math.abs(z - 19) < 2.2) return Math.abs(m - 4.5) + Math.abs(z - 19) < 0.9 ? "o" : "x";
    return "FGHII";
  });
  S.tor([0, 0, 28], 18.4, 2.2, "z", "FGHIJ");
  // 琥珀色の湯と生姜の薄切り
  S.cyl(0, 0, 26, 28.4, 17, 17, "mnoop", (x, y) => Math.abs(Math.hypot(x + 2, y - 2) - 12) < 0.8 ? "i" : "mnnop");
  const bob = S.sn(2) > 0 ? 0.8 : 0;
  const slice = (x, y, z) => {
    S.cyl(x, y, z, z + 1.8, 5.6, 5.6, "nijpx", (lx, ly) => Math.hypot(lx - x, ly - y) < 1.8 ? "nnjpp" : "nijpx");
  };
  slice(-4, 8, 28 + bob);
  slice(7, 2, 29 - bob);
  // 蜜の匙
  S.rod([1, -8, 45], [13, -23, 59], 1.7, 1.7, "qrstu");
  S.ell(0, -6, 44, 6, 6, 5.6, "mnopp", (x, y, z) => (Math.floor(z - 36 + 0.3) % 3 === 0) ? "mmnno" : "mnopp");
  const u = (f % 24) / 24, d = 2 + u * 7;
  S.rod([0, -6, 39], [0, -6, 39 - d * 0.8], 1.5, 1, "mnoop");
  S.ball([0, -6, 39 - d], 2, "mnopW");
  if (u > 0.6) { S.at([0, -6, 29], -4, 0, "p"); S.at([0, -6, 29], 4, 0, "p"); }
  // 湯気
  for (let k = 0; k < 3; k++) {
    const t = ((f + k * 16) % 48) / 48;
    const bx = -15 + k * 6, by = 1 - k * 7, z = 34 + t * 14, l = 3 + Math.sin(t * Math.PI) * 7;
    if (t < 0.9) S.group(() => {
      for (let j = 0; j <= l; j++) {
        const w = Math.sin((j + t * 12) * 0.8 + k) * 1.6;
        S.ball([bx + w * 0.7, by - w * 0.7, z + j], 0.9, j > l - 3 ? "XXYYY" : "XYWWW");
      }
    });
  }
}

  return engine(build, { size: 80, K: 0.883, OX: 36, OY: 64 });
})();
return ginger_honey_yu_iso;
},
function(){
const whirling_pole_iso = (() => {
  // 回旋塔の遊具　12fps・48コマ（アイソメトリック立体）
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
  const th = f * Math.PI * 2 / 48;
  const spread = 18 + S.sn(1) * 2.6;
  const cols = ["abcde", "mnoop", "FGHII", "ABCDE", "LMNOS", "fghij"];
  // 土台
  S.cyl(0, 0, 0, 3, 24, 23, "stuuj", (x, y, z, nx, ny, nz) => nz > 0.5 && Math.abs(Math.hypot(x, y) - 17) < 0.8 ? "rsttu" : "stuuj");
  // 支柱（赤帯が回りながら上がる）
  S.cyl(0, 0, 3, 46, 2.8, 2.8, "TUVXY", (x, y, z) => (Math.floor(z + (f >> 1) % 8) % 8) < 2.4 ? "abcde" : "TUVXY");
  S.cyl(0, 0, 3, 9, 6, 5, "KTUVX");
  for (let k = 0; k < 6; k++) {
    const a = th + k * Math.PI / 3;
    const c = [Math.cos(a) * spread, Math.sin(a) * spread, 18 + (spread - 18) * 0.8];
    S.line([0, 0, 46], [c[0] - Math.cos(a) * 3, c[1] - Math.sin(a) * 3, c[2] + 1], "X");
    S.tor(c, 4.6, 2, "z", cols[k]);
  }
  S.cyl(0, 0, 45, 49, 9, 7, "abcde");
  S.ball([0, 0, 52], 3.8, "mnopW");
  if (f % 16 < 8) { S.at([-18, 18, 34], 0, 0, "o"); S.at([-18, 18, 34], 1, 0, "o"); S.at([18, -18, 34], 0, 0, "o"); S.at([18, -18, 34], 1, 0, "o"); }
  else { S.at([-20, 20, 24], 0, 0, "J"); S.at([-20, 20, 24], 1, 0, "J"); S.at([17, -17, 45], 0, 0, "J"); S.at([17, -17, 45], 1, 0, "J"); }
}

  return engine(build, { size: 80, K: 0.883, OX: 40, OY: 57 });
})();
return whirling_pole_iso;
},
function(){
const macrame_hanger_iso = (() => {
  // マクラメの鉢吊り　12fps・48コマ（アイソメトリック立体）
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
  const sw = S.sn(1) * 3;
  // 画面の左右へ揺れる。下ほど大きい
  const P = (x, y, z) => { const d = sw * (58 - z) / 58 * 0.707; return [x + d, y - d, z]; };
  const cord = (a, b) => S.rod(a, b, 1, 1, "yzxxW");
  const knot = p => S.ball(p, 2.1, "yzxWW");
  S.tor([0, 0, 57], 3.8, 1.3, "y", "rstuu");
  cord(P(0, 0, 53), P(0, 0, 47));
  S.cyl(P(0, 0, 49)[0], P(0, 0, 49)[1], 46, 50, 2.8, 2.8, "yzxWW");
  const R = 14;
  const rim = [[R, 0], [0, R], [-R, 0], [0, -R]];
  for (const [x, y] of rim) {
    cord(P(0, 0, 46), P(x, y, 27));
    knot(P(x * 0.62, y * 0.62, 34));
  }
  // 葉の茂み
  const leaf = (x, y, z, r, ph) => {
    const d = S.sn(2, ph) * 1.1, p = P(x + d * 0.7, y - d * 0.7, z);
    S.ell(p[0], p[1], p[2], r, r, r * 0.7, "ABCDE");
  };
  leaf(-6, -4, 30, 5, 0); leaf(5, -7, 29, 4.6, 1); leaf(-1, 1, 33, 5.2, 2); leaf(-9, 4, 28, 4.4, 3); leaf(7, 3, 28.5, 4.6, 4); leaf(-1, 9, 27.5, 4, 5);
  // 素焼きの鉢
  const c = P(0, 0, 18);
  S.cyl(c[0], c[1], 12, 24, 8.5, 13, "rstuu");
  S.cyl(c[0], c[1], 23, 26.5, 14, 14, "rstuj", (x, y, z, nx, ny, nz) => nz > 0.5 && Math.hypot(x - c[0], y - c[1]) < 11.5 ? "qqrrr" : "stujj");
  for (const [bx, by] of [[-6, -4], [5, -6], [-1, 3], [-8, 5], [7, 3]]) leaf(bx, by, 28, 4, bx);
  // 鉢の下の結び
  for (const [x, y] of rim) {
    cord(P(x, y, 26), P(x * 0.95, y * 0.95, 19));
    cord(P(x * 0.95, y * 0.95, 19), P(0, 0, 6));
    knot(P(x * 0.95, y * 0.95, 19));
  }
  knot(P(0, 0, 7));
  S.cyl(P(0, 0, 3)[0], P(0, 0, 3)[1], 2.5, 5, 3.2, 3.2, "yzxWW");
  // 房
  const t = S.sn(1, -0.8) * 2.4;
  for (let k = -3; k <= 3; k++) S.line(P(k * 0.45, -k * 0.45, 2.5), P(k * 1.5 + t * 0.7, -k * 1.5 - t * 0.7, -7 + Math.abs(k) * 0.4), k % 2 ? "z" : "x");
  // 垂れる蔓
  for (const [x, y, len, ph, out] of [[-7, 13, 24, 0, [-1, 1]], [13, -6, 22, 2, [1, -1]], [11, 9, 11, 4, [0.4, 0.4]]]) {
    let prev = null;
    for (let k = 0; k <= len; k += 3) {
      const u = k / len, w = Math.sin(u * 2.4) * 4 + S.sn(2, ph + u * 3) * 1.8 * u;
      const p = P(x + out[0] * w * 0.8, y + out[1] * w * 0.8, 25 - k);
      if (prev) S.line(prev, p, "B");
      if (k % 6 === 3) { const s = (k / 6 | 0) % 2 ? 1.8 : -1.8; S.ell(p[0] + s, p[1] - s, p[2], 2.6, 2.6, 1.9, "ABCDE"); }
      prev = p;
    }
  }
}

  return engine(build, { size: 80, K: 0.907, OX: 39, OY: 65 });
})();
return macrame_hanger_iso;
},
function(){
const finger_sack_iso = (() => {
  // 事務用指サック　12fps・48コマ（アイソメトリック立体）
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
  const u = (f % 24) / 24;
  const push = u < 0.25 ? u * 4 : u < 0.75 ? 1 : (1 - u) * 4;
  // 紙束
  S.box(-16, 16, -12, 14, 0, 9, "VXYWW", (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return x > -11 && x < 9 && (((y + 40) % 5) < 1) ? "X" : "XYYWW";
    return (z % 2.4) < 1 ? "UVXYY" : "VXYWW";
  });
  // めくれる紙
  const lift = u < 0.2 ? 0 : u < 0.75 ? (u - 0.2) / 0.55 : 0;
  if (lift > 0) {
    S.rot(S.Ry(-Math.sin(lift * Math.PI) * 0.9), [-16, 0, 9.6], () => S.box(-16, 16, -12, 14, 9.2, 10.2, "VXYWW"));
  }
  // 指と指サック
  S.move(-push * 4, push * 1, -push * 3, () => {
    S.rod([17, -9, 34], [30, -14, 47], 5, 5.6, "lkvvw");
    S.rod([6, -3, 18], [17, -9, 34], 4.8, 5.4, "fghij");
    S.tor([17, -9, 34], 4.4, 1.6, "x", "fghij");
    for (const [x, y, z] of [[9, -1, 24], [12, -2, 28], [9, -4, 27], [14, -4, 32], [8, 0, 21]]) { S.dot([x + 2, y + 2, z + 1], "j", 16); S.dot([x + 3, y + 2, z], "f", 16); }
  });
  // 置いてある指サック
  const cap = (x, y, z, p) => {
    S.tor([x, y, z + 1.2], 5, 1.6, "z", p);
    S.cyl(x, y, z + 1, z + 10, 5.6, 4.6, p);
    S.ell(x, y, z + 10, 4.6, 4.6, 4, p);
    for (const [a, h] of [[0.2, 4], [1.0, 6], [1.8, 4], [0.6, 9], [1.4, 9], [0.2, 11], [1.8, 11]]) {
      S.dot([x + Math.cos(a) * 5.6, y + Math.sin(a) * 5.6, z + h], p[4], 8);
    }
  };
  cap(-22, 2, 0, "ABCDE");
  cap(-23, -15, 0, "fghij");
  cap(16, 21, 0, "ABCDE");
  if (u > 0.2 && u < 0.6) { S.at([-4, -6, 25], 0, 0, "I"); S.at([-4, -6, 25], -2, -2, "I"); S.at([-4, -6, 25], 4, -2, "I"); S.at([-4, -6, 25], 4, 0, "I"); }
}

  return engine(build, { size: 80, K: 0.8, OX: 32, OY: 49 });
})();
return finger_sack_iso;
},
function(){
const sky_temple_clouds_iso = (() => {
  // 雲上の神殿　12fps・48コマ（アイソメトリック立体）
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
  // 空のかたまり（台座の側面に空の色）
  S.box(-22, 22, -22, 22, -7, 0, "GHIJJ", (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return "IJYWW";
    return z < -4.5 ? "GGHHH" : z < -2 ? "HHIII" : "IIJJJ";
  });
  // 雲海（流れる）
  const drift = f / 48 * 16;
  const puff = (x, y, z, r) => S.ell(x, y, z, r + 1.5, r, r * 0.7, "XYWWW");
  for (let k = 0; k < 4; k++) {
    const x = ((k * 16 + drift + 4) % 64) - 32;
    const s = Math.max(0, 1 - Math.pow(Math.abs(x) / 30, 4));
    if (s > 0.2) {
      puff(x * 0.85, 19, 1, 6.5 * s);
      puff(-x * 0.85, -20, 1, 5 * s);
    }
    const y = ((k * 16 + 8 - drift + 64) % 64) - 32, s2 = Math.max(0, 1 - Math.pow(Math.abs(y) / 30, 4));
    if (s2 > 0.2) {
      puff(21, y * 0.85, 0, 5.5 * s2);
      puff(-20, -y * 0.85, 2, 5 * s2);
    }
  }
  // 神殿の台
  S.box(-18, 15, -19, 15, 0, 5, "UVXYW");
  S.box(-16, 13, -17, 13, 5, 8, "VXYWW");
  // 奥の壁と入口
  S.box(-11, 4, -12, 4, 8, 30, "TUVXY", (x, y, z, nx, ny) => {
    const u = x + 3;
    if (ny > 0.5 && Math.abs(u) < 3.5 && z < 22) return Math.abs(u) < 2 ? "p" : "o";
    return "TUVXY";
  });
  // 白い列柱
  const col = (x, y) => {
    S.cyl(x, y, 8, 30, 2, 2, "VXYWW");
    S.cyl(x, y, 28.5, 30, 3, 3, "XYWWW");
  };
  for (const x of [-12, -5, 3, 10]) col(x, 10);
  for (const y of [-13, -5, 2]) col(10, y);
  // 梁と金の屋根
  S.box(-16, 14, -17, 14, 30, 34, "VXYWW");
  S.prism("y", -18, 15, [[-17, 34], [15, 34], [-1, 49]], "mnopp", (x, y, z, nx, ny, nz) => {
    if (ny > 0.5) return Math.abs(x + 1) < (44 - z) * 0.9 && z > 36 ? "mmnnn" : "nnopp";
    return (Math.floor(x + 40) % 4 === 0) ? "mmnoo" : "mnopp";
  });
  S.ball([-1, 15, 50], 2.6, "mnopW");
  // 細い階段
  for (let k = 0; k < 5; k++) S.box(-7, 2, 15 + k * 2.8, 17.8 + k * 2.8, -2, 6.6 - k * 1.6, "UVXWW");
  // 光の筋
  for (let k = 0; k < 3; k++) {
    const on = S.sn(1, k * 2.1);
    if (on < -0.4) continue;
    const q = S.proj([-1, 0, 40]);
    for (let j = 0; j < 15; j++) {
      const x = q[0] - 24 + k * 6 + (j >> 1), y = q[1] - 14 + j - k * 3;
      if (j % 2 === 0 || on > 0.5) { S.px(x, y, "p"); if (on > 0.5) S.px(x + 1, y, "o"); }
    }
  }
  S.spark([-1, 15, 53], f % 16 < 8 ? 3 : 2, "p");
}

  return engine(build, { size: 80, K: 0.716, OX: 39, OY: 53 });
})();
return sky_temple_clouds_iso;
},
function(){
const handball_throw_iso = (() => {
  // ハンドボールのシュート　12fps・48コマ（アイソメトリック立体）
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
  const shake = f >= 22 && f < 38 ? Math.sin((f - 22) * 1.3) * (1 - (f - 22) / 16) : 0;
  const bulge = f >= 22 && f < 38 ? (1 - (f - 22) / 16) * 5 + shake * 2 : 0;
  // ゴール（奥。手前側が入口）
  const GY = -10, BY = -24, W = 17, H = 30;
  const back = (x, z) => [x, BY - bulge * Math.cos(x / W * 1.57) * Math.sin(z / H * 3.14), z];
  for (let k = 0; k <= 6; k++) {
    const x = -W + k * W / 3;
    for (let j = 0; j < 4; j++) S.line(back(x, j * H / 4), back(x, (j + 1) * H / 4), "X");
    S.thin(back(x, H), [x, GY, H], "V");
  }
  for (let j = 0; j <= 4; j++) {
    const z = j * H / 4;
    for (let k = 0; k < 6; k++) S.line(back(-W + k * W / 3, z), back(-W + (k + 1) * W / 3, z), "V");
    S.thin([-W, GY, z], back(-W, z), "V");
    S.thin([W, GY, z], back(W, z), "V");
  }
  const post = (a, b) => S.rod(a, b, 1.8, 1.8, "bcdde", (x, y, z) => (Math.floor(z / 5) % 2) ? "XYWWW" : "bcdde");
  post([-W, GY, 0], [-W, GY, H]);
  post([W, GY, 0], [W, GY, H]);
  S.chain([[-W, GY, H], [-W + 7, GY, H]], 1.8, "bcdde");
  for (let k = 0; k < 5; k++) S.rod([-W + k * 6.8, GY, H], [-W + (k + 1) * 6.8, GY, H], 1.8, 1.8, k % 2 ? "XYWWW" : "bcdde");
  // 投げる人の腕と肩（手前左）
  let h, held = true;
  if (f < 12) h = [-2 - f * 0.1, 22 + f * 0.35, 33 + S.sn(4)];
  else if (f < 17) { const u = (f - 12) / 5; h = [-3 + u * 4, 26 - u * 16, 33 + Math.sin(u * 3.14) * 6 - u * 4]; }
  else if (f < 40) { h = [1, 10, 25]; held = false; }
  else { const u = (f - 40) / 8; h = [1 - u * 3, 10 + u * 12, 25 + u * 8]; held = f >= 44; }
  S.cyl(-14, 27, -2, 13, 6, 8, "FGHII", (x, y, z) => Math.abs(z - 8) < 1.3 ? "mnoop" : "FGHII");
  S.ell(-14, 27, 13, 8, 8, 4, "GHIJJ");
  const elbow = [-19 + h[0] * 0.3, 19 + (h[1] - 20) * 0.4, 24 + (h[2] - 30) * 0.3];
  S.rod([-14, 26, 15], [-17, 22, 21], 4.6, 3.8, "GHIJJ");
  S.rod([-17, 22, 21], elbow, 3.4, 3, "lkvvw");
  S.rod(elbow, [h[0] - 1, h[1] + 1, h[2] - 5], 3, 2.6, "lkvvw");
  S.ball([h[0], h[1] + 1, h[2] - 4], 3.8, "lkvvw");
  const ball = p => {
    const spin = held ? 0 : f * 0.5;
    S.ball(p, 6.4, "GHHIJ", (x, y, z) => {
      const rx = x - p[0], rz = z - p[2];
      return Math.abs(rx * Math.cos(spin) + rz * Math.sin(spin) + 1) < 1.1 ? "mnoop" : "GHHIJ";
    });
    S.dot([p[0] - 1, p[1] + 3, p[2] + 5.5], "W", 8);
  };
  if (held) {
    ball([h[0], h[1] - 1, h[2] + 4]);
    S.rod([h[0] - 3, h[1] + 2, h[2] - 3], [h[0] - 6, h[1], h[2] + 3], 1.7, 1.3, "lkvvw");
    S.rod([h[0] + 3, h[1], h[2] - 3], [h[0] + 6, h[1] - 4, h[2] + 2], 1.7, 1.3, "lkvvw");
  } else {
    for (let k = 0; k < 3; k++) S.rod([h[0] - 2 + k * 3, h[1], h[2] - 3], [h[0] - 3 + k * 4, h[1] - 7, h[2] - 2], 1.6, 1.2, "lkvvw");
    let p;
    if (f < 22) { const u = (f - 16) / 6; p = [1 + u * 2, 4 - u * 26, 30 - u * 12]; }
    else if (f < 34) p = [3, -22 - bulge * 0.5, 18 - (f > 26 ? (f - 26) * 1.6 : 0)];
    else p = [3, -18, 6.4 + (f < 38 ? (38 - f) * 0.5 : 0)];
    ball(p);
    if (f < 24) for (let k = -1; k <= 1; k++) S.thin([p[0] + k * 4, p[1] + 8, p[2] + 2 - k], [p[0] + k * 4, p[1] + 15, p[2] + 4 - k], "o", 90);
    if (f >= 22 && f < 27) S.spark([3, -20, 24], 27 - f, "o", "p");
  }
}

  return engine(build, { size: 80, K: 0.723, OX: 44, OY: 54 });
})();
return handball_throw_iso;
},
function(){
const wall_arrow_trap_iso = (() => {
  // 矢が飛び出す罠の壁　12fps・48コマ（アイソメトリック立体）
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
  const t = (f + 5) % 24, down = t < 12;
  // 床石
  S.box(-27, 25, -13, 13, -6, 0, "TUVXY", (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return ((x + 60) % 13 < 1 || Math.abs(y) < 0.6) ? "KTUUV" : "TUVXY";
    return ((x + y + 80) % 13 < 1) ? "KKTTU" : "TUVXY";
  });
  // 石壁
  S.box(-27, -15, -13, 13, 0, 47, "TUVXY", (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return "ABCDE";
    if (z > 44 - ((Math.floor(y * 0.7 + x * 0.5 + 60) * 7) % 5)) return "ABCDD";
    const u = nx > 0.5 ? y : x, row = Math.floor(z / 7);
    if (z % 7 < 1 || (u + 40 + row * 5) % 11 < 1) return "KTTUU";
    if ((Math.floor(u / 2) * 5 + Math.floor(z / 2) * 3 + 60) % 29 === 0) return "ABCDD";
    return "TUVXY";
  });
  // 獣の口の形の穴
  const mouths = [37, 23, 9];
  for (const z of mouths) {
    S.ell(-15, 0, z, 2.2, 7.5, 6, "UVXYW", (x, y, lz) => Math.hypot(y / 5.2, (lz - z) / 4) < 1 ? "K" : "UVXYW");
    for (const y of [-3, 0, 3]) { S.dot([-12.6, y, z + 3], "W", 10); S.dot([-12.6, y, z + 2], "x", 10); S.dot([-12.6, y - 1, z - 3], "x", 10); }
    for (const y of [-4, 4]) { S.ball([-14, y, z + 6], 1.5, down ? "bcdde" : "mnoop"); }
  }
  // 踏み板
  const top = down ? 1.4 : 4.5;
  S.box(3, 18, -8, 8, 0, top, "qrstu", (x, y, z, nx, ny, nz) => nz > 0.5 && Math.max(Math.abs(x - 10.5) / 6, Math.abs(y) / 6.5) > 0.9 ? "mnoop" : "rstuu");
  // 飛び出す矢
  for (let k = 0; k < 3; k++) {
    const u = (t - k * 3 + 24) % 24;
    if (u > 11) continue;
    const z = mouths[k], head = Math.min(28, -9 + u * 4), tail = Math.max(-14, head - 17);
    if (head - tail < 3) continue;
    S.rod([tail, 0, z], [head - 4, 0, z], 1, 1, "rstuu");
    S.rod([head - 4, 0, z], [head + 2, 0, z], 3, 0.4, "UVXYW");
    if (head - 17 >= -14) {
      S.prism("y", -0.7, 0.7, [[tail, z], [tail + 5, z], [tail + 2, z + 4.5], [tail - 2, z + 4.5]], "bcdde");
      S.prism("y", -0.7, 0.7, [[tail, z], [tail + 5, z], [tail + 2, z - 4.5], [tail - 2, z - 4.5]], "abcdd");
    }
    for (let i = 2; i < 8; i += 2) S.dot([tail - i, 0, z + (i % 4 ? 1 : -2)], "V", 2);
  }
  if (t < 4) for (const [x, y] of [[3, 10], [20, 3]]) S.ball([x, y, 1 + t * 1.6], 2.6 - t * 0.4, "XXYWW");
}

  return engine(build, { size: 80, K: 0.739, OX: 41, OY: 55 });
})();
return wall_arrow_trap_iso;
},
function(){
const glass_harp_iso = (() => {
  // グラスハープ　12fps・48コマ（アイソメトリック立体）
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
  // 台
  S.box(-30, 30, -9, 9, 0, 5, "qrstu", (x, y, z, nx, ny, nz) => nz > 0.5 && Math.abs(y) > 7 ? "rtuuj" : "qrstu");
  for (const x of [-29, 25]) for (const y of [-8, 5]) S.box(x, x + 4, y, y + 3, -4, 0, "qqrst");
  const glasses = [[-22.5, 14, "FGHII"], [-7.5, 22, "PPQRS"], [7.5, 18, "ABCDE"], [22.5, 27, "mnoop"]];
  glasses.forEach(([x, level, w], k) => {
    S.cyl(x, 0, 5, 6.6, 5.8, 5.2, "VXYWW");
    S.cyl(x, 0, 6, 13, 1.2, 1.2, "VXYWW");
    // 水の入った器の下半分と、空いた上半分の縁
    S.ell(x, 0, 18, 5.2, 5.2, 6, w, (lx, ly, lz) => lz > 17 ? null : w);
    S.cyl(x, 0, 17, level, 5.2, 6.4, w, (lx, ly, lz, nx, ny, nz) => nz > 0.5 ? w[3] + w[3] + w[3] + w[4] + w[4] : w);
    S.tor([x, 0, 32], 6.4, 0.7, "z", "VXYWW");
    S.line([x - 4.5, 4.5, level], [x - 4.5, 4.5, 32], "Y");
    S.line([x + 4.5, -4.5, level], [x + 4.5, -4.5, 32], "X");
    S.thin([x - 2, 6, 20], [x - 2, 6, 29], "W", 30);
    for (let z = 13; z < level - 1; z += 5) S.dot([x + 2 + ((z + f + k) % 3) - 1, 5, z + ((f >> 2) % 3)], "W", 14);
  });
  // 水面の波紋
  const gx = -7.5, u = (f % 12) / 12;
  S.tor([gx, 0, 22.3], 1.5 + u * 3.4, 0.45, "z", "JJJWW");
  // 縁をなぞる濡れた指
  const tip = [gx + Math.cos(a) * 4.5, Math.sin(a) * 4.5, 34];
  S.rod([tip[0] + 10, tip[1] - 4, 46], [tip[0] + 16, tip[1] - 7, 52], 4.4, 4.8, "LMNOO");
  S.rod(tip, [tip[0] + 9, tip[1] - 4, 45], 2.2, 3.6, "lkvvw");
  S.dot([tip[0], tip[1] + 1, tip[2] + 1], "W", 20);
  // 澄んだ響き
  for (let k = 0; k < 2; k++) {
    const v = ((f + k * 12) % 24) / 24, r = 8 + v * 9;
    const q = S.proj([gx, 0, 32]);
    for (let an = -2.9; an <= -1.8; an += 0.06) S.px(q[0] + Math.cos(an) * r, q[1] + Math.sin(an) * r, v < 0.5 ? "H" : "I");
  }
  S.spark([-24, 6, 44 + S.sn(2) * 2], f % 16 < 8 ? 3 : 2, "I");
  S.spark([24, -4, 41 + S.sn(2, 2)], f % 12 < 6 ? 2 : 1, "o", "p");
  S.spark([gx - 6, 6, 33], f % 12 < 6 ? 2 : 1, "J");
}

  return engine(build, { size: 80, K: 0.829, OX: 40, OY: 55 });
})();
return glass_harp_iso;
},
function(){
const whoopee_cushion_iso = (() => {
  // ブーブークッション　12fps・48コマ（アイソメトリック立体）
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
  const t = (f + 30) % 48;
  let k;
  if (t < 24) k = 0.35 + 0.65 * Math.sin(t / 24 * Math.PI / 2);
  else if (t < 29) k = 1 + (t % 2) * 0.03;
  else if (t < 34) k = 1 - (t - 29) / 5;
  else k = Math.max(0, (t - 44) / 4) * 0.35;
  const rz = 3.5 + k * 10, R = 21 - k * 2;
  const air = t >= 29 && t < 42, wob = air ? (t % 2) * 1.4 - 0.7 : 0;
  // 縁の耳
  S.cyl(-4, 0, 0, 2.6, R + 3, R + 2, "abccd");
  // 袋
  S.ell(-4, 0, 2.4 + rz * 0.75, R, R, rz, "abcde", (x, y, z) => {
    const u = x + 4, d = Math.hypot(u, y);
    if (k < 0.45 && z > 2.4 + rz && (Math.abs(y - u * 0.35) < 0.8 || Math.abs(y + 6 + u * 0.2) < 0.7 || Math.abs(y - 9 + u * 0.3) < 0.7)) return "a";
    if (Math.abs(d - R * 0.8) < 0.8 && u > 0) return "abbcc";
    return "abcde";
  });
  S.ell(-11, -2, 2.4 + rz * 1.63, 4.6, 3, 1.2, "cdeeS");
  // 吹き口
  const nz = 3.6 + wob;
  S.box(R - 7, R + 8, -4.5, 4.5, nz - 2.2, nz + 2.2, "abcde");
  S.box(R + 7, R + 10, -5.8, 5.8, nz - 3, nz + 3, "bcdee", (x, y, z, nx) => nx > 0.5 && Math.abs(y) < 4 && Math.abs(z - nz) < 1.6 ? "a" : "bcdee");
  // 空気の渦
  if (air) {
    const u = (t - 29) / 13;
    for (let j = -1; j <= 1; j++) {
      const cx = R + 13 + u * 5 + (j === 0 ? 3 : 0), cy = j * (6 + u * 7), r = 4.6 - u * 2 - (j ? 0.8 : 0);
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const a = i * 0.39 + u * 9 + j, rr = r * (1 - i / 22);
        pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 5]);
      }
      S.group(() => { for (let i = 0; i < 14; i++) S.rod(pts[i], pts[i + 1], 0.8, 0.8, i < 7 ? "XYWWW" : "IJJJW"); });
    }
    for (let j = -2; j <= 2; j++) S.thin([R + 10 + u * 4, j * 3, 4], [R + 13 + u * 6, j * (4 + u * 2), 4], "I", 40);
  } else if (t < 24) {
    for (let j = 0; j < 3; j++) { const x = R + 20 - ((t + j * 4) % 12); S.thin([x, (j - 1) * 6, 4], [x + 4, (j - 1) * 6, 4], "V"); }
  }
  if (t >= 24 && t < 29) { S.spark([-22, 2, 26], 2, "o"); S.spark([6, -18, 26], 3, "o", "p"); }
}

  return engine(build, { size: 80, K: 0.747, OX: 34, OY: 45 });
})();
return whoopee_cushion_iso;
},
function(){
const portable_power_station_iso = (() => {
  // ポータブル電源　12fps・48コマ（アイソメトリック立体）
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
  const level = Math.min(5, Math.floor(((f + 24) % 48) / 8) + 1);
  const orange = "fghij";
  // 持ち手
  S.chain([[-13, 0, 33], [-12, 0, 42], [12, 0, 42], [13, 0, 33]], 2.6, "TTUVX");
  // 足
  for (const x of [-20, 14]) for (const y of [-10, 6]) S.box(x, x + 6, y, y + 4, -3, 0, "KKTUV");
  // 本体
  S.box(-21, 21, -11, 11, 0, 34, orange, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return Math.abs(x) < 16 && Math.abs(y) < 7 ? "TTUVX" : orange;
    if (nx > 0.5) {
      if (Math.abs(y) < 7 && z > 8 && z < 26) return Math.floor(z / 3) % 2 ? "K" : "rffgg";
      return orange;
    }
    if (ny < 0.5) return orange;
    if (Math.abs(x) > 18.5 || z > 31.5 || z < 2.5) return orange;
    // 表示画面
    if (z > 18 && z < 30 && x > -16 && x < 16) {
      if (z > 28.8 || z < 19.2 || x < -14.8 || x > 14.8) return "K";
      // 稲妻
      const lx = x - 10, lz = z - 24;
      const bolt = (lz >= 0 && lz < 4.5 && Math.abs(lx - lz * 0.5 - 0.3) < 1.6) || (lz > -4.5 && lz <= 0.8 && Math.abs(lx - lz * 0.5 + 0.3) < 1.4) || (Math.abs(lz) < 1 && Math.abs(lx) < 3);
      if (bolt) return f % 8 < 4 ? "p" : "o";
      const k = Math.floor((x + 13.5) / 3.6);
      if (k >= 0 && k < 5 && (x + 13.5) % 3.6 < 2.7 && z > 21 && z < 27) {
        if (k >= level) return "G";
        if (level === 1) return "d";
        return z > 25 ? "E" : z < 23 ? "C" : "D";
      }
      return "F";
    }
    // 差込口
    for (const c of [-12, -2]) {
      if (Math.abs(x - c) < 4.3 && z > 4 && z < 15) {
        if (z > 8.5 && z < 12.5 && Math.abs(Math.abs(x - c) - 2) < 0.7) return "K";
        if (Math.abs(x - c) < 0.8 && z > 5.5 && z < 7.5) return "K";
        return "Y";
      }
    }
    if (x > 6 && x < 15 && ((z > 11 && z < 14) || (z > 5 && z < 8))) return z > 9 ? "o" : "I";
    return "KTTUU";
  });
  // 角の保護材
  for (const x of [-23, 19]) for (const y of [-13, 9]) S.box(x, x + 4, y, y + 4, -1, 35, "KTTUV");
  S.dot([-18, 11, 30], level === 5 ? "D" : f % 12 < 6 ? "E" : "C", 10);
  if (level >= 4) {
    S.spark([18, -10, 50], f % 8 < 4 ? 3 : 2, "o", "p");
    S.spark([-22, 6, 44], f % 8 < 4 ? 1 : 2, "o", "p");
  } else {
    S.at([18, -10, 49], 0, 0, "o"); S.at([18, -10, 49], -1, 1, "o"); S.at([18, -10, 49], 1, -1, "p"); S.at([-22, 6, 43], 0, 0, "o"); S.at([-22, 6, 43], 1, 1, "o");
  }
}

  return engine(build, { size: 80, K: 0.944, OX: 40, OY: 56 });
})();
return portable_power_station_iso;
}
]);
