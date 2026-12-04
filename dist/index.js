import { geoProjection as pe, geoDistance as he, geoPath as ye, geoGraticule as be } from "d3-geo";
import { geoAiryRaw as ge } from "d3-geo-projection";
const E = "'Lucida Sans Unicode', 'DejaVu Sans', Helvetica, Arial, sans-serif", q = {
  width: 0,
  // :9
  projection: "airy",
  transform: "equatorial",
  // :11
  center: [0, 0, 0],
  // :12 null -> [0,0,0] by applyDefaults :203
  orientationfixed: !0,
  // :16
  follow: "zenith",
  // :15
  geopos: null,
  // :14
  background: { fill: "#000000", opacity: 1, stroke: "#000000", width: 1.5 },
  // :134-139
  stars: {
    show: !0,
    limit: 6,
    colors: !0,
    style: { fill: "#ffffff", opacity: 1 },
    size: 7,
    exponent: -0.28,
    data: "stars.6.json"
    // :29-52
  },
  constellations: {
    names: !0,
    namesType: "desig",
    // :92-93
    nameStyle: {
      fill: ["#cccc99", "#cccc99", "#cccc99"],
      align: "center",
      baseline: "middle",
      opacity: [0.8, 0.8, 0.8],
      // :94
      font: [`14px ${E}`, `12px ${E}`, `11px ${E}`]
      // :95-97
    },
    lines: !0,
    // :98
    lineStyle: { stroke: ["#cccccc", "#cccccc", "#cccccc"], width: [1.5, 1.5, 1.5], opacity: [0.6, 0.6, 0.6] }
    // :99
  },
  mw: { show: !0, style: { fill: "#ffffff", opacity: 0.15 } },
  // :104-107 (opacity was the string "0.15")
  lines: {
    graticule: {
      show: !0,
      stroke: "#cccccc",
      width: 0.6,
      opacity: 0.8,
      // :110
      lon: { pos: [], fill: "#eee", font: `10px ${E}`, align: "center", baseline: "middle" },
      // :112
      lat: { pos: [], fill: "#eee", font: `10px ${E}`, align: "center", baseline: "middle" }
      // :114
    }
  },
  adaptable: !0
  // :21
}, V = (e) => typeof e == "object" && e !== null && !Array.isArray(e);
function R(e) {
  return JSON.parse(JSON.stringify(e));
}
function C(e) {
  return Array.isArray(e) ? e.length >= 3 ? e : e.length === 1 ? [e[0], e[0], e[0]] : e.length === 2 ? [e[0], e[1], e[1]] : e : [e, e, e];
}
function fe(e, t) {
  if (!V(e))
    return t == null ? R(e) : (Array.isArray(e) && Array.isArray(t), R(t));
  const n = {}, s = V(t) ? t : {};
  for (const o of Object.keys(e)) {
    const i = e[o], r = s[o];
    r == null ? n[o] = R(i) : V(i) ? n[o] = fe(i, r) : n[o] = R(r);
  }
  return n;
}
function Q(e, t) {
  const n = Array.isArray(e) ? e : [];
  return t.map((s, o) => typeof n[o] == "number" ? n[o] : s);
}
function we(e) {
  e.stars.size = e.stars.size || q.stars.size, e.stars.exponent = e.stars.exponent || q.stars.exponent, e.center = Q(e.center, q.center), Array.isArray(e.geopos) && (e.geopos = Q(e.geopos, [0, 0])), e.transform = "equatorial", e.constellations.namesType || (e.constellations.namesType = "desig"), e.constellations.namesType === "latin" && (e.constellations.namesType = "la"), e.constellations.namesType === "iau" && (e.constellations.namesType = "name");
  const t = e.constellations.nameStyle;
  t.font = C(t.font), t.opacity = C(t.opacity), t.fill = C(t.fill);
  const n = e.constellations.lineStyle;
  return n.width = C(n.width), n.opacity = C(n.opacity), n.stroke = C(n.stroke), e;
}
function Ae(e, ...t) {
  let n = R(e);
  for (const s of t) n = fe(n, s);
  return we(n);
}
const Me = ["opacity", "geopos", "zoomextend", "timezoneid", "limit", "designationLimit", "exponent", "which"], Se = ["font"], Z = (e) => Math.round(e * 100) / 100;
function x(e, t) {
  return e.replace(/(\d*)(px\s)/, (n, s, o) => `${Math.round(Number(s) * t)}${o}`);
}
function ae(e, t) {
  const n = { ...e };
  for (const s of Object.keys(n)) {
    const o = n[s];
    Me.includes(s) || !o || (Se.includes(s) ? n[s] = Array.isArray(o) ? o.map((i) => x(i, t)) : x(o, t) : typeof o == "number" ? n[s] = Z(t * o) : Array.isArray(o) ? s !== "center" && (n[s] = o.map((i) => typeof i == "number" ? Z(t * i) : i)) : typeof o == "object" && (n[s] = ae(o, t)));
  }
  return n;
}
function Ne(e, t) {
  const n = t / 1e3;
  return { ...ae(R(e), n), width: t };
}
const L = Math.PI / 180;
function ke(e, t) {
  let n = e.getUTCFullYear(), s = e.getUTCMonth() + 1;
  const o = e.getUTCDate(), i = e.getUTCHours(), r = e.getUTCMinutes(), l = e.getUTCSeconds();
  (s === 1 || s === 2) && (n = n - 1, s = s + 12);
  const c = Math.floor(n / 100), d = 2 - c + Math.floor(c / 4), a = Math.floor(365.25 * n), w = Math.floor(30.6001 * (s + 1)), M = d + a + w - 730550.5 + o + (i + r / 60 + l / 3600) / 24, g = M / 36525;
  let h = 280.46061837 + 360.98564736629 * M + 387933e-9 * g * g - g * g * g / 3871e4 + t;
  if (h > 0) for (; h > 360; ) h = h - 360;
  else for (; h < 0; ) h = h + 360;
  return h;
}
function Te(e, t, n) {
  const s = t[0] * L, o = t[1] * L, i = n[0] * L, r = Math.asin(Math.sin(s) * Math.sin(i) + Math.cos(s) * Math.cos(i) * Math.cos(o)), l = Number(((Math.sin(s) - Math.sin(r) * Math.sin(i)) / (Math.cos(r) * Math.cos(i))).toFixed(6)), c = Math.max(-1, Math.min(1, l)), d = Math.acos(c) / L;
  return [ke(e, n[1]) - d, r / L];
}
const ee = 89.9999;
function B(e, t) {
  return typeof e != "number" || typeof t != "number" || !Number.isFinite(e) || !Number.isFinite(t) ? null : [Math.max(-ee, Math.min(ee, e)), t];
}
function Fe(e, t, n) {
  const s = B(n[0], n[1]) ?? n, o = Date.UTC(
    e.getFullYear(),
    e.getMonth(),
    e.getDate(),
    e.getHours(),
    e.getMinutes(),
    e.getSeconds(),
    e.getMilliseconds()
  ), i = new Date(o - t * 6e4);
  return Te(i, [90, 0], s);
}
const _ = { arg: Math.PI / 2, scale: 360, ratio: 1 };
function le(e, t) {
  const n = ge(_.arg), s = (g, h) => n(-g, h);
  s.invert = (g, h) => {
    const S = n.invert(g, h);
    return [-S[0], S[1]];
  };
  const o = e.background.width, i = typeof o == "number" && !Number.isNaN(o) ? t + o : t, r = Math.round(i / _.ratio), c = (e.lines.graticule.lat.pos[0] === "outline" ? _.scale - 2 : _.scale) * t / 1024, [d, a, w] = e.center;
  return { projection: pe(s).rotate([-d, -a, w]).translate([i / 2, r / 2]).scale(c).clipAngle(90), canvasSize: [i, r] };
}
function W(e, t) {
  const [n, s] = e.rotate();
  return he([-n, -s], t) <= Math.PI / 2;
}
function Pe(e) {
  const t = e.rotate();
  e.rotate([0, 0, 0]);
  const [n, s] = e.translate(), o = e([90, 0]);
  e.rotate(t);
  const i = o ? Math.hypot(o[0] - n, o[1] - s) : 0, r = [];
  for (let l = 0; l < 60; l++) {
    const c = l * 6 * Math.PI / 180;
    r.push([n + i * Math.cos(c), s + i * Math.sin(c)]);
  }
  return r;
}
const H = /* @__PURE__ */ new Map(), ce = () => ({ type: "FeatureCollection", features: [] });
function Re(e) {
  const t = H.get(e);
  if (t) return t;
  const n = (async () => {
    const s = await fetch(e);
    if (!s.ok) throw new Error(`star map data: ${e} returned ${s.status}`);
    return await s.json();
  })();
  return H.set(e, n), n.catch(() => H.delete(e)), n;
}
function je(e) {
  const t = e.features[0]?.geometry;
  if (!t) return ce();
  const n = (t.coordinates[0] ?? []).map((s) => s.slice().reverse());
  return {
    type: "FeatureCollection",
    features: [{ type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates: [n] } }]
  };
}
async function ze(e, t) {
  const n = e.endsWith("/") ? e : e + "/", s = ["mw.json", "constellations.json", "constellations.lines.json", t].map((a) => n + a), o = await Promise.allSettled(s.map(Re)), i = [], [r, l, c, d] = o.map((a, w) => a.status === "fulfilled" ? a.value : (i.push(s[w]), ce()));
  return {
    stars: d.features,
    constellations: l.features,
    lines: c.features,
    mw: r,
    mwBackground: je(r),
    failed: i
  };
}
const F = (e) => typeof e == "string" && e !== "";
function X(e, t) {
  t === null ? e.globalAlpha = 1 : typeof t == "number" && Number.isFinite(t) && t >= 0 && t <= 1 ? e.globalAlpha = t : typeof t == "string" && t !== "" && Number(t) >= 0 && Number(t) <= 1 && (e.globalAlpha = Number(t));
}
function ue(e, t) {
  const n = Number(t);
  t != null && Number.isFinite(n) && n > 0 && (e.lineWidth = n);
}
function U(e, t) {
  F(t.fill) && (e.fillStyle = t.fill), F(t.stroke) && (e.strokeStyle = t.stroke), ue(e, t.width), X(e, t.opacity), F(t.font) && (e.font = t.font), e.setLineDash(Array.isArray(t.dash) ? t.dash : []), e.beginPath();
}
function Ce(e, t) {
  F(t.fill) && (e.fillStyle = t.fill), e.textAlign = t.align || "left", e.textBaseline = t.baseline || "bottom", X(e, t.opacity), F(t.font) && (e.font = t.font);
}
function te(e, t, n) {
  const s = (Number(t) || 1) - 1, o = (c) => Array.isArray(c) ? c[s] : void 0, i = o(n.fill);
  F(i) && (e.fillStyle = i);
  const r = o(n.stroke);
  F(r) && (e.strokeStyle = r), ue(e, o(n.width)), Array.isArray(n.opacity) ? X(e, n.opacity[s]) : e.globalAlpha = 1;
  const l = o(n.font);
  F(l) && (e.font = l), e.setLineDash(Array.isArray(n.dash) ? n.dash : []), e.textAlign = n.align || "left", e.textBaseline = n.baseline || "bottom", e.beginPath();
}
function De(e, t, n) {
  let s = "center", o = "middle";
  for (let i = n.length - 1; i >= 0; i--)
    switch (n[i]) {
      case "N":
        o = "bottom";
        break;
      case "S":
        o = "top";
        break;
      case "E":
        s = "left", t[0] += 2;
        break;
      case "W":
        s = "right", t[0] -= 2;
        break;
    }
  return e.textAlign = s, e.textBaseline = o, t;
}
const ne = ["#ff4700", "#ff4b00", "#ff4f00", "#ff5300", "#ff5600", "#ff5900", "#ff5b00", "#ff5d00", "#ff6000", "#ff6300", "#ff6500", "#ff6700", "#ff6900", "#ff6b00", "#ff6d00", "#ff7000", "#ff7300", "#ff7500", "#ff7800", "#ff7a00", "#ff7c00", "#ff7e00", "#ff8100", "#ff8300", "#ff8506", "#ff870a", "#ff8912", "#ff8b1a", "#ff8e21", "#ff9127", "#ff932c", "#ff9631", "#ff9836", "#ff9a3c", "#ff9d3f", "#ffa148", "#ffa34b", "#ffa54f", "#ffa753", "#ffa957", "#ffab5a", "#ffad5e", "#ffb165", "#ffb269", "#ffb46b", "#ffb872", "#ffb975", "#ffbb78", "#ffbe7e", "#ffc184", "#ffc489", "#ffc78f", "#ffc892", "#ffc994", "#ffcc99", "#ffce9f", "#ffd1a3", "#ffd3a8", "#ffd5ad", "#ffd7b1", "#ffd9b6", "#ffdbba", "#ffddbe", "#ffdfc2", "#ffe1c6", "#ffe3ca", "#ffe4ce", "#ffe8d5", "#ffe9d9", "#ffebdc", "#ffece0", "#ffefe6", "#fff0e9", "#fff2ec", "#fff4f2", "#fff5f5", "#fff6f8", "#fff9fd", "#fef9ff", "#f9f6ff", "#f6f4ff", "#f3f2ff", "#eff0ff", "#ebeeff", "#e9edff", "#e6ebff", "#e3e9ff", "#e0e7ff", "#dee6ff", "#dce5ff", "#d9e3ff", "#d7e2ff", "#d3e0ff", "#c9d9ff", "#bfd3ff", "#b7ceff", "#afc9ff", "#a9c5ff", "#a4c2ff", "#9fbfff", "#9bbcff"], oe = 3.347, Oe = -0.335;
function Ee(e) {
  const t = ne.length, n = Math.max(0, Math.min(t - 1, Math.floor(t / (Oe - oe) * (e - oe))));
  return ne[n];
}
const se = [16, 16], Le = be().stepMinor([15, 10]), Ue = Le(), Be = (e) => e != null && typeof e != "boolean" && e !== "" && !Number.isNaN(parseFloat(String(e))) && Number.isFinite(Number(e));
function P(e, t, n, s) {
  const o = s === "equatorial" && e === "lon" ? "ra" : e, [i, r, l] = o === "ra" ? [0, 23, 1] : o === "lon" ? [0, 350, 10] : [-80, 80, 10], c = [];
  for (let d = i; d <= r; d += l) {
    let a = n;
    o === "lat" ? (a += d < 0 ? "S" : "N", c.push({ coordinates: [t, d], value: `${d}°`, orientation: a })) : o === "ra" ? c.push({ coordinates: [d * 15, t], value: `${d}ʰ`, orientation: a }) : c.push({ coordinates: [d, t], value: `${d}°`, orientation: a });
  }
  return c;
}
function $e(e, t, n, s) {
  let o = [];
  for (const i of t)
    i === "center" ? o = o.concat(e === "lat" ? P(e, n[0], "N", s) : P(e, n[1], "S", s)) : i === "outline" ? e === "lon" ? (o = o.concat(P(e, n[1] - 89.99, "S", s)), o = o.concat(P(e, n[1] + 89.99, "N", s))) : (o = o.concat(P(e, n[0] - 179.99, "E", s)), o = o.concat(P(e, n[0] + 179.99, "W", s))) : Be(i) && (o = o.concat(P(e, Number(i), e === "lat" ? "N" : "S", s)));
  return o;
}
function Ie(e, t, n, s) {
  if (e === null) return 0.1;
  const o = t * s * Math.exp(n * (e + 2));
  return Math.max(o, 0.1);
}
function ve(e, t) {
  return !t.stars.colors || Number.isNaN(Number(e)) ? t.stars.style.fill : Ee(Number(e));
}
const re = (e) => {
  const t = e.geometry;
  return t && t.type === "Point" ? t.coordinates : null;
};
function _e(e, t) {
  const { data: n, center: s, width: o, pixelRatio: i } = t, r = { ...t.cfg, center: s }, { projection: l, canvasSize: c } = le(r, o), d = ye(l, e), a = (u) => {
    d(u);
  };
  e.setTransform(i, 0, 0, i, 0, 0);
  const w = 1, M = r.stars.size, g = r.stars.exponent;
  e.clearRect(0, 0, c[0] + se[0], c[1] + se[1]);
  const h = Pe(l), S = (u) => {
    U(e, r.background), h.forEach(([p, b], y) => y === 0 ? e.moveTo(p, b) : e.lineTo(p, b)), e.closePath(), u ? (e.globalAlpha = 1, e.stroke()) : e.fill();
  };
  if (S(!1), r.mw.show) {
    for (const u of n.mw.features)
      U(e, r.mw.style), a(u), e.fill();
    if (r.background.opacity > 0.95)
      for (const u of n.mwBackground.features)
        U(e, r.background), a(u), e.fill();
  }
  const T = r.lines.graticule;
  T.show === !0 && (U(e, T), a(Ue), e.stroke());
  for (const u of ["lon", "lat"]) {
    const p = T[u];
    if (!p) continue;
    Ce(e, p);
    const b = Array.isArray(p.pos) ? p.pos : [p.pos];
    for (const y of $e(u, b, s, r.transform)) {
      if (!W(l, y.coordinates)) continue;
      const N = l(y.coordinates);
      N && (De(e, N, y.orientation), e.fillText(y.value, N[0], N[1]));
    }
  }
  if (r.constellations.lines)
    for (const u of n.lines)
      te(e, u.properties?.rank, r.constellations.lineStyle), a(u), e.stroke();
  if (S(!0), r.constellations.names)
    for (const u of n.constellations) {
      const p = re(u);
      if (!p || !W(l, p)) continue;
      te(e, u.properties?.rank, r.constellations.nameStyle);
      const b = l(p), y = u.properties?.[r.constellations.namesType];
      !b || y === void 0 || y === null || e.fillText(String(y), b[0], b[1]);
    }
  if (r.stars.show) {
    U(e, r.stars.style);
    for (const u of n.stars) {
      const p = re(u), b = u.properties?.mag;
      if (!p || !W(l, p) || !(b <= r.stars.limit)) continue;
      const y = l(p);
      if (!y) continue;
      const N = Ie(b, M, g, w);
      e.fillStyle = ve(u.properties?.bv, r), e.beginPath(), e.arc(y[0], y[1], N, 0, 2 * Math.PI), e.closePath(), e.fill();
    }
  }
}
async function qe(e, t, n, s, o = 5e3) {
  const i = Math.round(t / 15) * 60;
  if (!s) return i;
  const r = new AbortController(), l = setTimeout(() => r.abort(), o);
  try {
    const c = new URLSearchParams({
      key: s,
      format: "json",
      by: "position",
      lat: String(e),
      lng: String(t),
      time: String(Math.floor(n.getTime() / 1e3))
    }), d = await Promise.race([
      fetch(`https://api.timezonedb.com/v2.1/get-time-zone?${c}`, { signal: r.signal }),
      new Promise((w, M) => {
        r.signal.addEventListener("abort", () => M(new Error("timeout")));
      })
    ]);
    if (!d.ok) return i;
    const a = await d.json();
    return a.status === "FAILED" || typeof a.gmtOffset != "number" || !Number.isFinite(a.gmtOffset) ? i : a.gmtOffset / 60;
  } catch {
    return i;
  } finally {
    clearTimeout(l);
  }
}
const ie = (e) => typeof e == "object" && e !== null && !Array.isArray(e);
function de(e, t) {
  const n = { ...e };
  for (const s of Object.keys(t)) {
    const o = n[s], i = t[s];
    n[s] = ie(o) && ie(i) ? de(o, i) : i;
  }
  return n;
}
const Ge = 16e6, Ve = 3e4;
function Ye(e, t) {
  const n = t.pixelRatio ?? (typeof window < "u" ? window.devicePixelRatio : 1), s = typeof n == "number" && Number.isFinite(n) && n > 0 ? n : 1, o = document.createElement("canvas");
  let i = { ...e }, r = Y(i), l = null, c = "", d = !1, a = Array.isArray(e.geopos) ? B(e.geopos[0], e.geopos[1]) : null, w = [], M = 0, g = /* @__PURE__ */ new Date(), h = !1, S = 0, T = !1, u = !1, p = 0, b = 0;
  const y = /* @__PURE__ */ new Set(), N = [], D = () => h ? S : -g.getTimezoneOffset();
  function Y(f) {
    const m = Ae(q, f);
    return Ne(m, m.width);
  }
  function $() {
    if (u || !l) return;
    const f = r.follow === "zenith" && a ? [...Fe(g, D(), a), r.center[2]] : r.center, { canvasSize: m } = le({ ...r, center: f }, r.width), k = m[0] * m[1], A = k > 0 ? Math.min(s, Math.sqrt(Ge / k)) : s, j = A < s, O = (z) => j ? Math.floor(z * A) : Math.round(z * A);
    o.width = O(m[0]), o.height = O(m[1]);
    const J = o.getContext("2d");
    if (!J) return;
    _e(J, { cfg: r, data: l, center: f, width: r.width, pixelRatio: A });
    const me = {
      canvas: o,
      toDataURL: () => o.toDataURL("image/png"),
      toBlob: () => new Promise((z, G) => {
        o.toBlob((K) => K ? z(K) : G(new Error("toBlob returned null")), "image/png");
      })
    };
    for (const z of [...y])
      try {
        z(me);
      } catch (G) {
        queueMicrotask(() => {
          throw G;
        });
      }
  }
  async function I() {
    const f = r.stars.data, m = f !== c, k = w;
    c = f, M = Date.now();
    try {
      const A = await ze(t.dataUrl, f);
      return c !== f ? !1 : (l = A, d = A.failed.length === 0, w = [...A.failed], m || k.some((j) => !A.failed.includes(j)));
    } catch {
      c === f && (d = !1);
      const A = t.dataUrl.endsWith("/") ? t.dataUrl : t.dataUrl + "/";
      return l ??= { stars: [], constellations: [], lines: [], mw: { type: "FeatureCollection", features: [] }, mwBackground: { type: "FeatureCollection", features: [] }, failed: [A + f] }, w = [...l.failed], !1;
    }
  }
  function v(f) {
    if (!u) {
      if (!T) {
        N.push(f);
        return;
      }
      f(), $();
    }
  }
  return {
    ready: (async () => {
      if (await I(), !u) {
        for (const f of N.splice(0)) f();
        r.stars.data !== c && await I(), !u && (T = !0, $());
      }
    })(),
    get timezone() {
      return D();
    },
    get failed() {
      return w;
    },
    setConfig(f) {
      "geopos" in f && p++, v(() => {
        i = de(i, f), r = Y(i), "geopos" in f && (f.geopos === null || f.geopos === void 0 ? a = null : Array.isArray(f.geopos) && (a = B(f.geopos[0], f.geopos[1]) ?? a)), T && r.stars.data !== c ? I().then((m) => {
          m && $();
        }) : T && !d && Date.now() - M >= Ve && I().then((m) => {
          m && $();
        });
      });
    },
    async setLocation(f, m, k) {
      if (u) return D();
      const A = ++p;
      if (typeof k == "number" && Number.isFinite(k))
        return b++, v(() => {
          S = k, h = !0, a = B(f, m) ?? a;
        }), k;
      const j = b, O = await qe(f, m, g, t.timezoneKey);
      return A !== p || u ? D() : (v(() => {
        a = B(f, m) ?? a, b === j && (S = O, h = !0);
      }), b === j ? O : D());
    },
    setDate(f, m) {
      typeof m == "number" && Number.isFinite(m) && b++, v(() => {
        g = new Date(f.getTime()), typeof m == "number" && Number.isFinite(m) && (S = m, h = !0);
      });
    },
    onDraw(f) {
      return y.add(f), () => {
        y.delete(f);
      };
    },
    destroy() {
      u = !0, o.width = 0, o.height = 0, y.clear(), N.length = 0;
    }
  };
}
export {
  Ye as createStarMap,
  qe as lookupTimezone
};
