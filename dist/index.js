import { geoProjection as we, geoDistance as Me, geoPath as Ae, geoGraticule as Ne } from "d3-geo";
import { geoAiryRaw as Se } from "d3-geo-projection";
const E = "'Lucida Sans Unicode', 'DejaVu Sans', Helvetica, Arial, sans-serif", W = {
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
}, H = (e) => typeof e == "object" && e !== null && !Array.isArray(e);
function P(e) {
  return JSON.parse(JSON.stringify(e));
}
function O(e) {
  return Array.isArray(e) ? e.length >= 3 ? e : e.length === 1 ? [e[0], e[0], e[0]] : e.length === 2 ? [e[0], e[1], e[1]] : e : [e, e, e];
}
function ue(e, t) {
  if (!H(e))
    return t == null ? P(e) : (Array.isArray(e) && Array.isArray(t), P(t));
  const n = {}, s = H(t) ? t : {};
  for (const o of Object.keys(e)) {
    const f = e[o], r = s[o];
    r == null ? n[o] = P(f) : H(f) ? n[o] = ue(f, r) : n[o] = P(r);
  }
  return n;
}
function x(e, t) {
  const n = Array.isArray(e) ? e : [];
  return t.map((s, o) => typeof n[o] == "number" ? n[o] : s);
}
function Te(e) {
  e.stars.size = e.stars.size || W.stars.size, e.stars.exponent = e.stars.exponent || W.stars.exponent, e.center = x(e.center, W.center), Array.isArray(e.geopos) && (e.geopos = x(e.geopos, [0, 0])), e.transform = "equatorial", e.constellations.namesType || (e.constellations.namesType = "desig"), e.constellations.namesType === "latin" && (e.constellations.namesType = "la"), e.constellations.namesType === "iau" && (e.constellations.namesType = "name");
  const t = e.constellations.nameStyle;
  t.font = O(t.font), t.opacity = O(t.opacity), t.fill = O(t.fill);
  const n = e.constellations.lineStyle;
  return n.width = O(n.width), n.opacity = O(n.opacity), n.stroke = O(n.stroke), e;
}
function ke(e, ...t) {
  let n = P(e);
  for (const s of t) n = ue(n, s);
  return Te(n);
}
const ze = ["opacity", "geopos", "zoomextend", "timezoneid", "limit", "designationLimit", "exponent", "which"], Fe = ["font"], ee = (e) => Math.round(e * 100) / 100;
function te(e, t) {
  return e.replace(/(\d*)(px\s)/, (n, s, o) => `${Math.round(Number(s) * t)}${o}`);
}
function me(e, t) {
  const n = { ...e };
  for (const s of Object.keys(n)) {
    const o = n[s];
    ze.includes(s) || !o || (Fe.includes(s) ? n[s] = Array.isArray(o) ? o.map((f) => te(f, t)) : te(o, t) : typeof o == "number" ? n[s] = ee(t * o) : Array.isArray(o) ? s !== "center" && (n[s] = o.map((f) => typeof f == "number" ? ee(t * f) : f)) : typeof o == "object" && (n[s] = me(o, t)));
  }
  return n;
}
function De(e, t) {
  const n = t / 1e3;
  return { ...me(P(e), n), width: t };
}
const L = Math.PI / 180;
function Pe(e, t) {
  let n = e.getUTCFullYear(), s = e.getUTCMonth() + 1;
  const o = e.getUTCDate(), f = e.getUTCHours(), r = e.getUTCMinutes(), l = e.getUTCSeconds();
  (s === 1 || s === 2) && (n = n - 1, s = s + 12);
  const c = Math.floor(n / 100), u = 2 - c + Math.floor(c / 4), i = Math.floor(365.25 * n), w = Math.floor(30.6001 * (s + 1)), k = u + i + w - 730550.5 + o + (f + r / 60 + l / 3600) / 24, p = k / 36525;
  let g = 280.46061837 + 360.98564736629 * k + 387933e-9 * p * p - p * p * p / 3871e4 + t;
  if (g > 0) for (; g > 360; ) g = g - 360;
  else for (; g < 0; ) g = g + 360;
  return g;
}
function Re(e, t, n) {
  const s = t[0] * L, o = t[1] * L, f = n[0] * L, r = Math.asin(Math.sin(s) * Math.sin(f) + Math.cos(s) * Math.cos(f) * Math.cos(o)), l = Number(((Math.sin(s) - Math.sin(r) * Math.sin(f)) / (Math.cos(r) * Math.cos(f))).toFixed(6)), c = Math.max(-1, Math.min(1, l)), u = Math.acos(c) / L;
  return [Pe(e, n[1]) - u, r / L];
}
const ne = 89.9999;
function I(e, t) {
  return typeof e != "number" || typeof t != "number" || !Number.isFinite(e) || !Number.isFinite(t) ? null : [Math.max(-ne, Math.min(ne, e)), t];
}
function je(e, t, n) {
  const s = I(n[0], n[1]) ?? n, o = Date.UTC(
    e.getFullYear(),
    e.getMonth(),
    e.getDate(),
    e.getHours(),
    e.getMinutes(),
    e.getSeconds(),
    e.getMilliseconds()
  ), f = new Date(o - t * 6e4);
  return Re(f, [90, 0], s);
}
const q = { arg: Math.PI / 2, scale: 360, ratio: 1 };
function de(e, t) {
  const n = Se(q.arg), s = (p, g) => n(-p, g);
  s.invert = (p, g) => {
    const N = n.invert(p, g);
    return [-N[0], N[1]];
  };
  const o = e.background.width, f = typeof o == "number" && !Number.isNaN(o) ? t + o : t, r = Math.round(f / q.ratio), c = (e.lines.graticule.lat.pos[0] === "outline" ? q.scale - 2 : q.scale) * t / 1024, [u, i, w] = e.center;
  return { projection: we(s).rotate([-u, -i, w]).translate([f / 2, r / 2]).scale(c).clipAngle(90), canvasSize: [f, r] };
}
function X(e, t) {
  const [n, s] = e.rotate();
  return Me([-n, -s], t) <= Math.PI / 2;
}
function Oe(e) {
  const t = e.rotate();
  e.rotate([0, 0, 0]);
  const [n, s] = e.translate(), o = e([90, 0]);
  e.rotate(t);
  const f = o ? Math.hypot(o[0] - n, o[1] - s) : 0, r = [];
  for (let l = 0; l < 60; l++) {
    const c = l * 6 * Math.PI / 180;
    r.push([n + f * Math.cos(c), s + f * Math.sin(c)]);
  }
  return r;
}
const Y = /* @__PURE__ */ new Map(), he = () => ({ type: "FeatureCollection", features: [] });
function Ue(e) {
  const t = Y.get(e);
  if (t) return t;
  const n = (async () => {
    const s = await fetch(e);
    if (!s.ok) throw new Error(`star map data: ${e} returned ${s.status}`);
    return await s.json();
  })();
  return Y.set(e, n), n.catch(() => Y.delete(e)), n;
}
function Ce(e) {
  const t = e.features[0]?.geometry;
  if (!t) return he();
  const n = (t.coordinates[0] ?? []).map((s) => s.slice().reverse());
  return {
    type: "FeatureCollection",
    features: [{ type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates: [n] } }]
  };
}
async function Ee(e, t) {
  const n = e.endsWith("/") ? e : e + "/", s = ["mw.json", "constellations.json", "constellations.lines.json", t].map((i) => n + i), o = await Promise.allSettled(s.map(Ue)), f = [], [r, l, c, u] = o.map((i, w) => i.status === "fulfilled" ? i.value : (f.push(s[w]), he()));
  return {
    stars: u.features,
    constellations: l.features,
    lines: c.features,
    mw: r,
    mwBackground: Ce(r),
    failed: f
  };
}
const z = (e) => typeof e == "string" && e !== "";
function K(e, t) {
  t === null ? e.globalAlpha = 1 : typeof t == "number" && Number.isFinite(t) && t >= 0 && t <= 1 ? e.globalAlpha = t : typeof t == "string" && t !== "" && Number(t) >= 0 && Number(t) <= 1 && (e.globalAlpha = Number(t));
}
function pe(e, t) {
  const n = Number(t);
  t != null && Number.isFinite(n) && n > 0 && (e.lineWidth = n);
}
function B(e, t) {
  z(t.fill) && (e.fillStyle = t.fill), z(t.stroke) && (e.strokeStyle = t.stroke), pe(e, t.width), K(e, t.opacity), z(t.font) && (e.font = t.font), e.setLineDash(Array.isArray(t.dash) ? t.dash : []), e.beginPath();
}
function Le(e, t) {
  z(t.fill) && (e.fillStyle = t.fill), e.textAlign = t.align || "left", e.textBaseline = t.baseline || "bottom", K(e, t.opacity), z(t.font) && (e.font = t.font);
}
function oe(e, t, n) {
  const s = (Number(t) || 1) - 1, o = (c) => Array.isArray(c) ? c[s] : void 0, f = o(n.fill);
  z(f) && (e.fillStyle = f);
  const r = o(n.stroke);
  z(r) && (e.strokeStyle = r), pe(e, o(n.width)), Array.isArray(n.opacity) ? K(e, n.opacity[s]) : e.globalAlpha = 1;
  const l = o(n.font);
  z(l) && (e.font = l), e.setLineDash(Array.isArray(n.dash) ? n.dash : []), e.textAlign = n.align || "left", e.textBaseline = n.baseline || "bottom", e.beginPath();
}
function Be(e, t, n) {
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
const se = ["#ff4700", "#ff4b00", "#ff4f00", "#ff5300", "#ff5600", "#ff5900", "#ff5b00", "#ff5d00", "#ff6000", "#ff6300", "#ff6500", "#ff6700", "#ff6900", "#ff6b00", "#ff6d00", "#ff7000", "#ff7300", "#ff7500", "#ff7800", "#ff7a00", "#ff7c00", "#ff7e00", "#ff8100", "#ff8300", "#ff8506", "#ff870a", "#ff8912", "#ff8b1a", "#ff8e21", "#ff9127", "#ff932c", "#ff9631", "#ff9836", "#ff9a3c", "#ff9d3f", "#ffa148", "#ffa34b", "#ffa54f", "#ffa753", "#ffa957", "#ffab5a", "#ffad5e", "#ffb165", "#ffb269", "#ffb46b", "#ffb872", "#ffb975", "#ffbb78", "#ffbe7e", "#ffc184", "#ffc489", "#ffc78f", "#ffc892", "#ffc994", "#ffcc99", "#ffce9f", "#ffd1a3", "#ffd3a8", "#ffd5ad", "#ffd7b1", "#ffd9b6", "#ffdbba", "#ffddbe", "#ffdfc2", "#ffe1c6", "#ffe3ca", "#ffe4ce", "#ffe8d5", "#ffe9d9", "#ffebdc", "#ffece0", "#ffefe6", "#fff0e9", "#fff2ec", "#fff4f2", "#fff5f5", "#fff6f8", "#fff9fd", "#fef9ff", "#f9f6ff", "#f6f4ff", "#f3f2ff", "#eff0ff", "#ebeeff", "#e9edff", "#e6ebff", "#e3e9ff", "#e0e7ff", "#dee6ff", "#dce5ff", "#d9e3ff", "#d7e2ff", "#d3e0ff", "#c9d9ff", "#bfd3ff", "#b7ceff", "#afc9ff", "#a9c5ff", "#a4c2ff", "#9fbfff", "#9bbcff"], re = 3.347, Ie = -0.335;
function $e(e) {
  const t = se.length, n = Math.max(0, Math.min(t - 1, Math.floor(t / (Ie - re) * (e - re))));
  return se[n];
}
const fe = [16, 16], ve = Ne().stepMinor([15, 10]), _e = ve(), qe = (e) => e != null && typeof e != "boolean" && e !== "" && !Number.isNaN(parseFloat(String(e))) && Number.isFinite(Number(e));
function D(e, t, n, s) {
  const o = s === "equatorial" && e === "lon" ? "ra" : e, [f, r, l] = o === "ra" ? [0, 23, 1] : o === "lon" ? [0, 350, 10] : [-80, 80, 10], c = [];
  for (let u = f; u <= r; u += l) {
    let i = n;
    o === "lat" ? (i += u < 0 ? "S" : "N", c.push({ coordinates: [t, u], value: `${u}°`, orientation: i })) : o === "ra" ? c.push({ coordinates: [u * 15, t], value: `${u}ʰ`, orientation: i }) : c.push({ coordinates: [u, t], value: `${u}°`, orientation: i });
  }
  return c;
}
function We(e, t, n, s) {
  let o = [];
  for (const f of t)
    f === "center" ? o = o.concat(e === "lat" ? D(e, n[0], "N", s) : D(e, n[1], "S", s)) : f === "outline" ? e === "lon" ? (o = o.concat(D(e, n[1] - 89.99, "S", s)), o = o.concat(D(e, n[1] + 89.99, "N", s))) : (o = o.concat(D(e, n[0] - 179.99, "E", s)), o = o.concat(D(e, n[0] + 179.99, "W", s))) : qe(f) && (o = o.concat(D(e, Number(f), e === "lat" ? "N" : "S", s)));
  return o;
}
function Ge(e, t, n, s) {
  if (e === null) return 0.1;
  const o = t * s * Math.exp(n * (e + 2));
  return Math.max(o, 0.1);
}
function Ve(e, t) {
  return !t.stars.colors || Number.isNaN(Number(e)) ? t.stars.style.fill : $e(Number(e));
}
const ie = (e) => {
  const t = e.geometry;
  return t && t.type === "Point" ? t.coordinates : null;
};
function He(e, t) {
  const { data: n, center: s, width: o, pixelRatio: f } = t, r = { ...t.cfg, center: s }, { projection: l, canvasSize: c } = de(r, o), u = Ae(l, e), i = (m) => {
    u(m);
  };
  e.setTransform(f, 0, 0, f, 0, 0);
  const w = 1, k = r.stars.size, p = r.stars.exponent;
  e.clearRect(0, 0, c[0] + fe[0], c[1] + fe[1]);
  const g = Oe(l), N = (m) => {
    B(e, r.background), g.forEach(([d, b], y) => y === 0 ? e.moveTo(d, b) : e.lineTo(d, b)), e.closePath(), m ? (e.globalAlpha = 1, e.stroke()) : e.fill();
  };
  if (N(!1), r.mw.show) {
    for (const m of n.mw.features)
      B(e, r.mw.style), i(m), e.fill();
    if (r.background.opacity > 0.95)
      for (const m of n.mwBackground.features)
        B(e, r.background), i(m), e.fill();
  }
  const T = r.lines.graticule;
  T.show === !0 && (B(e, T), i(_e), e.stroke());
  for (const m of ["lon", "lat"]) {
    const d = T[m];
    if (!d) continue;
    Le(e, d);
    const b = Array.isArray(d.pos) ? d.pos : [d.pos];
    for (const y of We(m, b, s, r.transform)) {
      if (!X(l, y.coordinates)) continue;
      const S = l(y.coordinates);
      S && (Be(e, S, y.orientation), e.fillText(y.value, S[0], S[1]));
    }
  }
  if (r.constellations.lines)
    for (const m of n.lines)
      oe(e, m.properties?.rank, r.constellations.lineStyle), i(m), e.stroke();
  if (N(!0), r.constellations.names)
    for (const m of n.constellations) {
      const d = ie(m);
      if (!d || !X(l, d)) continue;
      oe(e, m.properties?.rank, r.constellations.nameStyle);
      const b = l(d), y = m.properties?.[r.constellations.namesType];
      !b || y === void 0 || y === null || e.fillText(String(y), b[0], b[1]);
    }
  if (r.stars.show) {
    B(e, r.stars.style);
    for (const m of n.stars) {
      const d = ie(m), b = m.properties?.mag;
      if (!d || !X(l, d) || !(b <= r.stars.limit)) continue;
      const y = l(d);
      if (!y) continue;
      const S = Ge(b, k, p, w);
      e.fillStyle = Ve(m.properties?.bv, r), e.beginPath(), e.arc(y[0], y[1], S, 0, 2 * Math.PI), e.closePath(), e.fill();
    }
  }
}
async function xe(e, t, n, s, o = 5e3) {
  return (await ye(e, t, n, s, o)).offset;
}
async function ye(e, t, n, s, o = 5e3) {
  const f = { offset: Math.round(t / 15) * 60, zoneName: null };
  if (!s) return f;
  const r = new AbortController(), l = setTimeout(() => r.abort(), o);
  try {
    const c = new URLSearchParams({
      key: s,
      format: "json",
      by: "position",
      lat: String(e),
      lng: String(t),
      time: String(Math.floor(n.getTime() / 1e3))
    }), u = await Promise.race([
      fetch(`https://api.timezonedb.com/v2.1/get-time-zone?${c}`, { signal: r.signal }),
      new Promise((k, p) => {
        r.signal.addEventListener("abort", () => p(new Error("timeout")));
      })
    ]);
    if (!u.ok) return f;
    const i = await u.json();
    if (i.status === "FAILED" || typeof i.gmtOffset != "number" || !Number.isFinite(i.gmtOffset)) return f;
    const w = typeof i.zoneName == "string" && i.zoneName ? i.zoneName : null;
    return { offset: i.gmtOffset / 60, zoneName: w };
  } catch {
    return f;
  } finally {
    clearTimeout(l);
  }
}
const J = /* @__PURE__ */ new Map();
function Xe(e) {
  if (J.has(e)) return J.get(e);
  let t = null;
  try {
    t = new Intl.DateTimeFormat("en-US", {
      timeZone: e,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric"
    });
  } catch {
    t = null;
  }
  return J.set(e, t), t;
}
function ae(e, t) {
  const n = {};
  for (const o of e.formatToParts(new Date(t))) o.type !== "literal" && (n[o.type] = Number(o.value));
  return (Date.UTC(n.year, n.month - 1, n.day, n.hour % 24, n.minute, n.second) - Math.floor(t / 1e3) * 1e3) / 6e4;
}
function le(e, t) {
  const n = Xe(e);
  if (!n) return null;
  const s = Date.UTC(t.getFullYear(), t.getMonth(), t.getDate(), t.getHours(), t.getMinutes(), t.getSeconds());
  if (!Number.isFinite(s)) return null;
  try {
    const o = ae(n, s);
    return ae(n, s - o * 6e4);
  } catch {
    return null;
  }
}
const ce = (e) => typeof e == "object" && e !== null && !Array.isArray(e);
function ge(e, t) {
  const n = { ...e };
  for (const s of Object.keys(t)) {
    const o = n[s], f = t[s];
    n[s] = ce(o) && ce(f) ? ge(o, f) : f;
  }
  return n;
}
const Ye = 16e6, Je = 3e4;
function et(e, t) {
  const n = t.pixelRatio ?? (typeof window < "u" ? window.devicePixelRatio : 1), s = typeof n == "number" && Number.isFinite(n) && n > 0 ? n : 1, o = document.createElement("canvas");
  let f = { ...e }, r = Z(f), l = null, c = "", u = !1, i = Array.isArray(e.geopos) ? I(e.geopos[0], e.geopos[1]) : null, w = [], k = 0, p = /* @__PURE__ */ new Date(), g = !1, N = 0, T = null, m = !1, d = !1, b = 0, y = 0;
  const S = /* @__PURE__ */ new Set(), G = [], U = () => g ? N : -p.getTimezoneOffset();
  function Z(a) {
    const h = ke(W, a);
    return De(h, h.width);
  }
  function $() {
    if (d || !l) return;
    const a = r.follow === "zenith" && i ? [...je(p, U(), i), r.center[2]] : r.center, { canvasSize: h } = de({ ...r, center: a }, r.width), A = h[0] * h[1], M = A > 0 ? Math.min(s, Math.sqrt(Ye / A)) : s, R = M < s, F = (j) => R ? Math.floor(j * M) : Math.round(j * M);
    o.width = F(h[0]), o.height = F(h[1]);
    const C = o.getContext("2d");
    if (!C) return;
    He(C, { cfg: r, data: l, center: a, width: r.width, pixelRatio: M });
    const be = {
      canvas: o,
      toDataURL: () => o.toDataURL("image/png"),
      toBlob: () => new Promise((j, V) => {
        o.toBlob((Q) => Q ? j(Q) : V(new Error("toBlob returned null")), "image/png");
      })
    };
    for (const j of [...S])
      try {
        j(be);
      } catch (V) {
        queueMicrotask(() => {
          throw V;
        });
      }
  }
  async function v() {
    const a = r.stars.data, h = a !== c, A = w;
    c = a, k = Date.now();
    try {
      const M = await Ee(t.dataUrl, a);
      return c !== a ? !1 : (l = M, u = M.failed.length === 0, w = [...M.failed], h || A.some((R) => !M.failed.includes(R)));
    } catch {
      c === a && (u = !1);
      const M = t.dataUrl.endsWith("/") ? t.dataUrl : t.dataUrl + "/";
      return l ??= { stars: [], constellations: [], lines: [], mw: { type: "FeatureCollection", features: [] }, mwBackground: { type: "FeatureCollection", features: [] }, failed: [M + a] }, w = [...l.failed], !1;
    }
  }
  function _(a) {
    if (!d) {
      if (!m) {
        G.push(a);
        return;
      }
      a(), $();
    }
  }
  return {
    ready: (async () => {
      if (await v(), !d) {
        for (const a of G.splice(0)) a();
        r.stars.data !== c && await v(), !d && (m = !0, $());
      }
    })(),
    get timezone() {
      return U();
    },
    get zoneName() {
      return T;
    },
    get failed() {
      return w;
    },
    setConfig(a) {
      "geopos" in a && b++, _(() => {
        f = ge(f, a), r = Z(f), "geopos" in a && (a.geopos === null || a.geopos === void 0 ? i = null : Array.isArray(a.geopos) && (i = I(a.geopos[0], a.geopos[1]) ?? i)), m && r.stars.data !== c ? v().then((h) => {
          h && $();
        }) : m && !u && Date.now() - k >= Je && v().then((h) => {
          h && $();
        });
      });
    },
    async setLocation(a, h, A) {
      if (d) return U();
      const M = ++b;
      if (typeof A == "number" && Number.isFinite(A))
        return y++, _(() => {
          N = A, g = !0, T = null, i = I(a, h) ?? i;
        }), A;
      const R = y, F = await ye(a, h, p, t.timezoneKey);
      if (M !== b || d) return U();
      const C = () => (F.zoneName ? le(F.zoneName, p) : null) ?? F.offset;
      return _(() => {
        i = I(a, h) ?? i, y === R && (T = F.zoneName, N = C(), g = !0);
      }), y === R ? C() : U();
    },
    setDate(a, h) {
      typeof h == "number" && Number.isFinite(h) && y++, _(() => {
        if (p = new Date(a.getTime()), typeof h == "number" && Number.isFinite(h))
          N = h, g = !0, T = null;
        else if (T) {
          const A = le(T, p);
          A !== null && (N = A);
        }
      });
    },
    onDraw(a) {
      return S.add(a), () => {
        S.delete(a);
      };
    },
    destroy() {
      d = !0, o.width = 0, o.height = 0, S.clear(), G.length = 0;
    }
  };
}
export {
  et as createStarMap,
  xe as lookupTimezone,
  ye as lookupZone,
  le as zoneOffset
};
