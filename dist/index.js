import { geoProjection as fe, geoDistance as ie, geoPath as ae, geoGraticule as le } from "d3-geo";
import { geoAiryRaw as ce } from "d3-geo-projection";
const O = "'Lucida Sans Unicode', 'DejaVu Sans', Helvetica, Arial, sans-serif", B = {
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
      font: [`14px ${O}`, `12px ${O}`, `11px ${O}`]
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
      lon: { pos: [], fill: "#eee", font: `10px ${O}`, align: "center", baseline: "middle" },
      // :112
      lat: { pos: [], fill: "#eee", font: `10px ${O}`, align: "center", baseline: "middle" }
      // :114
    }
  },
  adaptable: !0
  // :21
}, v = (e) => typeof e == "object" && e !== null && !Array.isArray(e);
function P(e) {
  return JSON.parse(JSON.stringify(e));
}
function z(e) {
  return Array.isArray(e) ? e.length >= 3 ? e : e.length === 1 ? [e[0], e[0], e[0]] : e.length === 2 ? [e[0], e[1], e[1]] : e : [e, e, e];
}
function ee(e, t) {
  if (!v(e))
    return t == null ? P(e) : (Array.isArray(e) && Array.isArray(t), P(t));
  const n = {}, s = v(t) ? t : {};
  for (const o of Object.keys(e)) {
    const f = e[o], r = s[o];
    r == null ? n[o] = P(f) : v(f) ? n[o] = ee(f, r) : n[o] = P(r);
  }
  return n;
}
function W(e, t) {
  const n = Array.isArray(e) ? e : [];
  return t.map((s, o) => typeof n[o] == "number" ? n[o] : s);
}
function ue(e) {
  e.stars.size = e.stars.size || B.stars.size, e.stars.exponent = e.stars.exponent || B.stars.exponent, e.center = W(e.center, B.center), Array.isArray(e.geopos) && (e.geopos = W(e.geopos, [0, 0])), e.transform = "equatorial", e.constellations.namesType || (e.constellations.namesType = "desig"), e.constellations.namesType === "latin" && (e.constellations.namesType = "la"), e.constellations.namesType === "iau" && (e.constellations.namesType = "name");
  const t = e.constellations.nameStyle;
  t.font = z(t.font), t.opacity = z(t.opacity), t.fill = z(t.fill);
  const n = e.constellations.lineStyle;
  return n.width = z(n.width), n.opacity = z(n.opacity), n.stroke = z(n.stroke), e;
}
function de(e, ...t) {
  let n = P(e);
  for (const s of t) n = ee(n, s);
  return ue(n);
}
const me = ["opacity", "geopos", "zoomextend", "timezoneid", "limit", "designationLimit", "exponent", "which"], pe = ["font"], H = (e) => Math.round(e * 100) / 100;
function J(e, t) {
  return e.replace(/(\d*)(px\s)/, (n, s, o) => `${Math.round(Number(s) * t)}${o}`);
}
function te(e, t) {
  const n = { ...e };
  for (const s of Object.keys(n)) {
    const o = n[s];
    me.includes(s) || !o || (pe.includes(s) ? n[s] = Array.isArray(o) ? o.map((f) => J(f, t)) : J(o, t) : typeof o == "number" ? n[s] = H(t * o) : Array.isArray(o) ? s !== "center" && (n[s] = o.map((f) => typeof f == "number" ? H(t * f) : f)) : typeof o == "object" && (n[s] = te(o, t)));
  }
  return n;
}
function ye(e, t) {
  const n = t / 1e3;
  return { ...te(P(e), n), width: t };
}
const C = Math.PI / 180;
function he(e, t) {
  let n = e.getUTCFullYear(), s = e.getUTCMonth() + 1;
  const o = e.getUTCDate(), f = e.getUTCHours(), r = e.getUTCMinutes(), i = e.getUTCSeconds();
  (s === 1 || s === 2) && (n = n - 1, s = s + 12);
  const a = Math.floor(n / 100), c = 2 - a + Math.floor(a / 4), d = Math.floor(365.25 * n), S = Math.floor(30.6001 * (s + 1)), w = c + d + S - 730550.5 + o + (f + r / 60 + i / 3600) / 24, b = w / 36525;
  let y = 280.46061837 + 360.98564736629 * w + 387933e-9 * b * b - b * b * b / 3871e4 + t;
  if (y > 0) for (; y > 360; ) y = y - 360;
  else for (; y < 0; ) y = y + 360;
  return y;
}
function be(e, t, n) {
  const s = t[0] * C, o = t[1] * C, f = n[0] * C, r = Math.asin(Math.sin(s) * Math.sin(f) + Math.cos(s) * Math.cos(f) * Math.cos(o)), i = Number(((Math.sin(s) - Math.sin(r) * Math.sin(f)) / (Math.cos(r) * Math.cos(f))).toFixed(6)), a = Math.acos(i) / C;
  return [he(e, n[1]) - a, r / C];
}
function ge(e, t, n) {
  const s = Date.UTC(
    e.getFullYear(),
    e.getMonth(),
    e.getDate(),
    e.getHours(),
    e.getMinutes(),
    e.getSeconds(),
    e.getMilliseconds()
  ), o = new Date(s - t * 6e4);
  return be(o, [90, 0], n);
}
const $ = { arg: Math.PI / 2, scale: 360, ratio: 1 };
function ne(e, t) {
  const n = ce($.arg), s = (b, y) => n(-b, y);
  s.invert = (b, y) => {
    const A = n.invert(b, y);
    return [-A[0], A[1]];
  };
  const o = e.background.width, f = typeof o == "number" && !Number.isNaN(o) ? t + o : t, r = Math.round(f / $.ratio), a = (e.lines.graticule.lat.pos[0] === "outline" ? $.scale - 2 : $.scale) * t / 1024, [c, d, S] = e.center;
  return { projection: fe(s).rotate([-c, -d, S]).translate([f / 2, r / 2]).scale(a).clipAngle(90), canvasSize: [f, r] };
}
function q(e, t) {
  const [n, s] = e.rotate();
  return ie([-n, -s], t) <= Math.PI / 2;
}
function we(e) {
  const t = e.rotate();
  e.rotate([0, 0, 0]);
  const [n, s] = e.translate(), o = e([90, 0]);
  e.rotate(t);
  const f = o ? Math.hypot(o[0] - n, o[1] - s) : 0, r = [];
  for (let i = 0; i < 60; i++) {
    const a = i * 6 * Math.PI / 180;
    r.push([n + f * Math.cos(a), s + f * Math.sin(a)]);
  }
  return r;
}
const V = /* @__PURE__ */ new Map(), oe = () => ({ type: "FeatureCollection", features: [] });
function Ae(e) {
  const t = V.get(e);
  if (t) return t;
  const n = (async () => {
    const s = await fetch(e);
    if (!s.ok) throw new Error(`star map data: ${e} returned ${s.status}`);
    return await s.json();
  })();
  return V.set(e, n), n.catch(() => V.delete(e)), n;
}
function Se(e) {
  const t = e.features[0]?.geometry;
  if (!t) return oe();
  const n = (t.coordinates[0] ?? []).map((s) => s.slice().reverse());
  return {
    type: "FeatureCollection",
    features: [{ type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates: [n] } }]
  };
}
async function Me(e, t) {
  const n = ["mw.json", "constellations.json", "constellations.lines.json", t].map((c) => e + c), s = await Promise.allSettled(n.map(Ae)), o = [], [f, r, i, a] = s.map((c, d) => c.status === "fulfilled" ? c.value : (o.push(n[d]), oe()));
  return {
    stars: a.features,
    constellations: r.features,
    lines: i.features,
    mw: f,
    mwBackground: Se(f),
    failed: o
  };
}
const N = (e) => typeof e == "string" && e !== "";
function _(e, t) {
  t === null ? e.globalAlpha = 1 : typeof t == "number" && Number.isFinite(t) && t >= 0 && t <= 1 ? e.globalAlpha = t : typeof t == "string" && t !== "" && Number(t) >= 0 && Number(t) <= 1 && (e.globalAlpha = Number(t));
}
function se(e, t) {
  const n = Number(t);
  t != null && Number.isFinite(n) && n > 0 && (e.lineWidth = n);
}
function D(e, t) {
  N(t.fill) && (e.fillStyle = t.fill), N(t.stroke) && (e.strokeStyle = t.stroke), se(e, t.width), _(e, t.opacity), N(t.font) && (e.font = t.font), e.setLineDash(Array.isArray(t.dash) ? t.dash : []), e.beginPath();
}
function Ne(e, t) {
  N(t.fill) && (e.fillStyle = t.fill), e.textAlign = t.align || "left", e.textBaseline = t.baseline || "bottom", _(e, t.opacity), N(t.font) && (e.font = t.font);
}
function Y(e, t, n) {
  const s = (Number(t) || 1) - 1, o = (a) => Array.isArray(a) ? a[s] : void 0, f = o(n.fill);
  N(f) && (e.fillStyle = f);
  const r = o(n.stroke);
  N(r) && (e.strokeStyle = r), se(e, o(n.width)), Array.isArray(n.opacity) ? _(e, n.opacity[s]) : e.globalAlpha = 1;
  const i = o(n.font);
  N(i) && (e.font = i), e.setLineDash(Array.isArray(n.dash) ? n.dash : []), e.textAlign = n.align || "left", e.textBaseline = n.baseline || "bottom", e.beginPath();
}
function ke(e, t, n) {
  let s = "center", o = "middle";
  for (let f = n.length - 1; f >= 0; f--)
    switch (n[f]) {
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
const K = ["#ff4700", "#ff4b00", "#ff4f00", "#ff5300", "#ff5600", "#ff5900", "#ff5b00", "#ff5d00", "#ff6000", "#ff6300", "#ff6500", "#ff6700", "#ff6900", "#ff6b00", "#ff6d00", "#ff7000", "#ff7300", "#ff7500", "#ff7800", "#ff7a00", "#ff7c00", "#ff7e00", "#ff8100", "#ff8300", "#ff8506", "#ff870a", "#ff8912", "#ff8b1a", "#ff8e21", "#ff9127", "#ff932c", "#ff9631", "#ff9836", "#ff9a3c", "#ff9d3f", "#ffa148", "#ffa34b", "#ffa54f", "#ffa753", "#ffa957", "#ffab5a", "#ffad5e", "#ffb165", "#ffb269", "#ffb46b", "#ffb872", "#ffb975", "#ffbb78", "#ffbe7e", "#ffc184", "#ffc489", "#ffc78f", "#ffc892", "#ffc994", "#ffcc99", "#ffce9f", "#ffd1a3", "#ffd3a8", "#ffd5ad", "#ffd7b1", "#ffd9b6", "#ffdbba", "#ffddbe", "#ffdfc2", "#ffe1c6", "#ffe3ca", "#ffe4ce", "#ffe8d5", "#ffe9d9", "#ffebdc", "#ffece0", "#ffefe6", "#fff0e9", "#fff2ec", "#fff4f2", "#fff5f5", "#fff6f8", "#fff9fd", "#fef9ff", "#f9f6ff", "#f6f4ff", "#f3f2ff", "#eff0ff", "#ebeeff", "#e9edff", "#e6ebff", "#e3e9ff", "#e0e7ff", "#dee6ff", "#dce5ff", "#d9e3ff", "#d7e2ff", "#d3e0ff", "#c9d9ff", "#bfd3ff", "#b7ceff", "#afc9ff", "#a9c5ff", "#a4c2ff", "#9fbfff", "#9bbcff"], X = 3.347, Te = -0.335;
function Fe(e) {
  const t = K.length, n = Math.max(0, Math.min(t - 1, Math.floor(t / (Te - X) * (e - X))));
  return K[n];
}
const Q = [16, 16], Pe = le().stepMinor([15, 10]), je = Pe(), ze = (e) => e != null && typeof e != "boolean" && e !== "" && !Number.isNaN(parseFloat(String(e))) && Number.isFinite(Number(e));
function F(e, t, n, s) {
  const o = s === "equatorial" && e === "lon" ? "ra" : e, [f, r, i] = o === "ra" ? [0, 23, 1] : o === "lon" ? [0, 350, 10] : [-80, 80, 10], a = [];
  for (let c = f; c <= r; c += i) {
    let d = n;
    o === "lat" ? (d += c < 0 ? "S" : "N", a.push({ coordinates: [t, c], value: `${c}°`, orientation: d })) : o === "ra" ? a.push({ coordinates: [c * 15, t], value: `${c}ʰ`, orientation: d }) : a.push({ coordinates: [c, t], value: `${c}°`, orientation: d });
  }
  return a;
}
function Oe(e, t, n, s) {
  let o = [];
  for (const f of t)
    f === "center" ? o = o.concat(e === "lat" ? F(e, n[0], "N", s) : F(e, n[1], "S", s)) : f === "outline" ? e === "lon" ? (o = o.concat(F(e, n[1] - 89.99, "S", s)), o = o.concat(F(e, n[1] + 89.99, "N", s))) : (o = o.concat(F(e, n[0] - 179.99, "E", s)), o = o.concat(F(e, n[0] + 179.99, "W", s))) : ze(f) && (o = o.concat(F(e, Number(f), e === "lat" ? "N" : "S", s)));
  return o;
}
function Ce(e, t, n, s) {
  if (e === null) return 0.1;
  const o = t * s * Math.exp(n * (e + 2));
  return Math.max(o, 0.1);
}
function De(e, t) {
  return !t.stars.colors || Number.isNaN(Number(e)) ? t.stars.style.fill : Fe(Number(e));
}
const Z = (e) => {
  const t = e.geometry;
  return t && t.type === "Point" ? t.coordinates : null;
};
function Re(e, t) {
  const { data: n, center: s, width: o, pixelRatio: f } = t, r = { ...t.cfg, center: s }, { projection: i, canvasSize: a } = ne(r, o), c = ae(i, e), d = (u) => {
    c(u);
  };
  e.setTransform(f, 0, 0, f, 0, 0);
  const S = 1, w = r.stars.size, b = r.stars.exponent;
  e.clearRect(0, 0, a[0] + Q[0], a[1] + Q[1]);
  const y = we(i), A = (u) => {
    D(e, r.background), y.forEach(([m, g], p) => p === 0 ? e.moveTo(m, g) : e.lineTo(m, g)), e.closePath(), u ? (e.globalAlpha = 1, e.stroke()) : e.fill();
  };
  if (A(!1), r.mw.show) {
    for (const u of n.mw.features)
      D(e, r.mw.style), d(u), e.fill();
    if (r.background.opacity > 0.95)
      for (const u of n.mwBackground.features)
        D(e, r.background), d(u), e.fill();
  }
  const k = r.lines.graticule;
  k.show === !0 && (D(e, k), d(je), e.stroke());
  for (const u of ["lon", "lat"]) {
    const m = k[u];
    if (!m) continue;
    Ne(e, m);
    const g = Array.isArray(m.pos) ? m.pos : [m.pos];
    for (const p of Oe(u, g, s, r.transform)) {
      if (!q(i, p.coordinates)) continue;
      const M = i(p.coordinates);
      M && (ke(e, M, p.orientation), e.fillText(p.value, M[0], M[1]));
    }
  }
  if (r.constellations.lines)
    for (const u of n.lines)
      Y(e, u.properties?.rank, r.constellations.lineStyle), d(u), e.stroke();
  if (A(!0), r.constellations.names)
    for (const u of n.constellations) {
      const m = Z(u);
      if (!m || !q(i, m)) continue;
      Y(e, u.properties?.rank, r.constellations.nameStyle);
      const g = i(m), p = u.properties?.[r.constellations.namesType];
      !g || p === void 0 || p === null || e.fillText(String(p), g[0], g[1]);
    }
  if (r.stars.show) {
    D(e, r.stars.style);
    for (const u of n.stars) {
      const m = Z(u), g = u.properties?.mag;
      if (!m || !q(i, m) || !(g <= r.stars.limit)) continue;
      const p = i(m);
      if (!p) continue;
      const M = Ce(g, w, b, S);
      e.fillStyle = De(u.properties?.bv, r), e.beginPath(), e.arc(p[0], p[1], M, 0, 2 * Math.PI), e.closePath(), e.fill();
    }
  }
}
async function Ue(e, t, n, s, o = 5e3) {
  const f = Math.round(t / 15) * 60;
  if (!s) return f;
  const r = new AbortController(), i = setTimeout(() => r.abort(), o);
  try {
    const a = new URLSearchParams({
      key: s,
      format: "json",
      by: "position",
      lat: String(e),
      lng: String(t),
      time: String(Math.floor(n.getTime() / 1e3))
    }), c = await Promise.race([
      fetch(`https://api.timezonedb.com/v2.1/get-time-zone?${a}`, { signal: r.signal }),
      new Promise((S, w) => {
        r.signal.addEventListener("abort", () => w(new Error("timeout")));
      })
    ]);
    if (!c.ok) return f;
    const d = await c.json();
    return d.status === "FAILED" || typeof d.gmtOffset != "number" || !Number.isFinite(d.gmtOffset) ? f : d.gmtOffset / 60;
  } catch {
    return f;
  } finally {
    clearTimeout(i);
  }
}
const x = (e) => typeof e == "object" && e !== null && !Array.isArray(e);
function re(e, t) {
  const n = { ...e };
  for (const s of Object.keys(t)) {
    const o = n[s], f = t[s];
    n[s] = x(o) && x(f) ? re(o, f) : f;
  }
  return n;
}
function Le(e, t) {
  const n = t.pixelRatio ?? (typeof window < "u" ? window.devicePixelRatio : 1), s = typeof n == "number" && Number.isFinite(n) && n > 0 ? n : 1, o = document.createElement("canvas");
  let f = { ...e }, r = M(f), i = null, a = "", c = !1, d = Array.isArray(e.geopos) ? [...e.geopos] : null, S = /* @__PURE__ */ new Date(), w = !1, b = 0, y = !1, A = !1, k = 0, u = 0;
  const m = /* @__PURE__ */ new Set(), g = [], p = () => w ? b : -S.getTimezoneOffset();
  function M(l) {
    const h = de(B, l);
    return ye(h, h.width);
  }
  function E() {
    if (A || !i) return;
    const l = r.follow === "zenith" && d ? [...ge(S, p(), d), r.center[2]] : r.center, { canvasSize: h } = ne({ ...r, center: l }, r.width);
    o.width = Math.round(h[0] * s), o.height = Math.round(h[1] * s);
    const T = o.getContext("2d");
    if (!T) return;
    Re(T, { cfg: r, data: i, center: l, width: r.width, pixelRatio: s });
    const I = {
      canvas: o,
      toDataURL: () => o.toDataURL("image/png"),
      toBlob: () => new Promise((j, U) => {
        o.toBlob((G) => G ? j(G) : U(new Error("toBlob returned null")), "image/png");
      })
    };
    for (const j of [...m]) j(I);
  }
  async function L() {
    const l = r.stars.data;
    a = l;
    try {
      const h = await Me(t.dataUrl, l);
      a === l && (i = h, c = h.failed.length === 0);
    } catch {
      a === l && (c = !1), i ??= { stars: [], constellations: [], lines: [], mw: { type: "FeatureCollection", features: [] }, mwBackground: { type: "FeatureCollection", features: [] }, failed: [t.dataUrl + l] };
    }
  }
  function R(l) {
    if (!A) {
      if (!y) {
        g.push(l);
        return;
      }
      l(), E();
    }
  }
  return {
    ready: (async () => {
      if (await L(), !A) {
        for (const l of g.splice(0)) l();
        r.stars.data !== a && await L(), !A && (y = !0, E());
      }
    })(),
    get timezone() {
      return p();
    },
    setConfig(l) {
      "geopos" in l && k++, R(() => {
        f = re(f, l), r = M(f), "geopos" in l && (d = Array.isArray(l.geopos) ? [...l.geopos] : null), y && (r.stars.data !== a || !c) && L().then(E);
      });
    },
    async setLocation(l, h, T) {
      const I = ++k;
      if (typeof T == "number" && Number.isFinite(T))
        return u++, R(() => {
          b = T, w = !0, d = [l, h];
        }), T;
      const j = u, U = await Ue(l, h, S, t.timezoneKey);
      return I !== k || A ? p() : (R(() => {
        d = [l, h], u === j && (b = U, w = !0);
      }), u === j ? U : p());
    },
    setDate(l, h) {
      typeof h == "number" && Number.isFinite(h) && u++, R(() => {
        S = new Date(l.getTime()), typeof h == "number" && Number.isFinite(h) && (b = h, w = !0);
      });
    },
    onDraw(l) {
      return m.add(l), () => {
        m.delete(l);
      };
    },
    destroy() {
      A = !0, m.clear(), g.length = 0;
    }
  };
}
export {
  Le as createStarMap,
  Ue as lookupTimezone
};
