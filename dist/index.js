import { geoProjection as Ae, geoDistance as Ne, geoPath as Se, geoGraticule as ke } from "d3-geo";
import { geoAiryRaw as Te } from "d3-geo-projection";
const U = "'Lucida Sans Unicode', 'DejaVu Sans', Helvetica, Arial, sans-serif", V = {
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
      font: [`14px ${U}`, `12px ${U}`, `11px ${U}`]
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
      lon: { pos: [], fill: "#eee", font: `10px ${U}`, align: "center", baseline: "middle" },
      // :112
      lat: { pos: [], fill: "#eee", font: `10px ${U}`, align: "center", baseline: "middle" }
      // :114
    }
  },
  adaptable: !0
  // :21
}, Y = (e) => typeof e == "object" && e !== null && !Array.isArray(e);
function C(e) {
  return JSON.parse(JSON.stringify(e));
}
function R(e) {
  return Array.isArray(e) ? e.length >= 3 ? e : e.length === 1 ? [e[0], e[0], e[0]] : e.length === 2 ? [e[0], e[1], e[1]] : e : [e, e, e];
}
function me(e, t) {
  if (!Y(e))
    return t == null ? C(e) : (Array.isArray(e) && Array.isArray(t), C(t));
  const n = {}, s = Y(t) ? t : {};
  for (const o of Object.keys(e)) {
    const r = e[o], i = s[o];
    i == null ? n[o] = C(r) : Y(r) ? n[o] = me(r, i) : n[o] = C(i);
  }
  return n;
}
function te(e, t) {
  const n = Array.isArray(e) ? e : [];
  return t.map((s, o) => typeof n[o] == "number" ? n[o] : s);
}
function Fe(e) {
  e.stars.size = e.stars.size || V.stars.size, e.stars.exponent = e.stars.exponent || V.stars.exponent, e.center = te(e.center, V.center), Array.isArray(e.geopos) && (e.geopos = te(e.geopos, [0, 0])), e.transform = "equatorial", e.constellations.namesType || (e.constellations.namesType = "desig"), e.constellations.namesType === "latin" && (e.constellations.namesType = "la"), e.constellations.namesType === "iau" && (e.constellations.namesType = "name");
  const t = e.constellations.nameStyle;
  t.font = R(t.font), t.opacity = R(t.opacity), t.fill = R(t.fill);
  const n = e.constellations.lineStyle;
  return n.width = R(n.width), n.opacity = R(n.opacity), n.stroke = R(n.stroke), e;
}
function ze(e, ...t) {
  let n = C(e);
  for (const s of t) n = me(n, s);
  return Fe(n);
}
const Pe = ["opacity", "geopos", "zoomextend", "timezoneid", "limit", "designationLimit", "exponent", "which"], Ce = ["font"], ne = (e) => Math.round(e * 100) / 100;
function oe(e, t) {
  return e.replace(/(\d*)(px\s)/, (n, s, o) => `${Math.round(Number(s) * t)}${o}`);
}
function de(e, t) {
  const n = { ...e };
  for (const s of Object.keys(n)) {
    const o = n[s];
    Pe.includes(s) || !o || (Ce.includes(s) ? n[s] = Array.isArray(o) ? o.map((r) => oe(r, t)) : oe(o, t) : typeof o == "number" ? n[s] = ne(t * o) : Array.isArray(o) ? s !== "center" && (n[s] = o.map((r) => typeof r == "number" ? ne(t * r) : r)) : typeof o == "object" && (n[s] = de(o, t)));
  }
  return n;
}
function De(e, t) {
  const n = t / 1e3;
  return { ...de(C(e), n), width: t };
}
const B = Math.PI / 180;
function Re(e, t) {
  let n = e.getUTCFullYear(), s = e.getUTCMonth() + 1;
  const o = e.getUTCDate(), r = e.getUTCHours(), i = e.getUTCMinutes(), l = e.getUTCSeconds();
  (s === 1 || s === 2) && (n = n - 1, s = s + 12);
  const a = Math.floor(n / 100), m = 2 - a + Math.floor(a / 4), f = Math.floor(365.25 * n), w = Math.floor(30.6001 * (s + 1)), T = m + f + w - 730550.5 + o + (r + i / 60 + l / 3600) / 24, p = T / 36525;
  let y = 280.46061837 + 360.98564736629 * T + 387933e-9 * p * p - p * p * p / 3871e4 + t;
  if (y > 0) for (; y > 360; ) y = y - 360;
  else for (; y < 0; ) y = y + 360;
  return y;
}
function je(e, t, n) {
  const s = t[0] * B, o = t[1] * B, r = n[0] * B, i = Math.asin(Math.sin(s) * Math.sin(r) + Math.cos(s) * Math.cos(r) * Math.cos(o)), l = Number(((Math.sin(s) - Math.sin(i) * Math.sin(r)) / (Math.cos(i) * Math.cos(r))).toFixed(6)), a = Math.max(-1, Math.min(1, l)), m = Math.acos(a) / B;
  return [Re(e, n[1]) - m, i / B];
}
const se = 89.9999;
function L(e, t) {
  return typeof e != "number" || typeof t != "number" || !Number.isFinite(e) || !Number.isFinite(t) ? null : [Math.max(-se, Math.min(se, e)), t];
}
function he(e) {
  const t = /* @__PURE__ */ new Date(0);
  return t.setUTCFullYear(e.getFullYear(), e.getMonth(), e.getDate()), t.setUTCHours(e.getHours(), e.getMinutes(), e.getSeconds(), e.getMilliseconds()), t.getTime();
}
function Oe(e, t, n) {
  const s = L(n[0], n[1]) ?? n, o = new Date(he(e) - t * 6e4);
  return je(o, [90, 0], s);
}
const G = { arg: Math.PI / 2, scale: 360, ratio: 1 };
function pe(e, t) {
  const n = Te(G.arg), s = (p, y) => n(-p, y);
  s.invert = (p, y) => {
    const N = n.invert(p, y);
    return [-N[0], N[1]];
  };
  const o = e.background.width, r = typeof o == "number" && !Number.isNaN(o) ? t + o : t, i = Math.round(r / G.ratio), a = (e.lines.graticule.lat.pos[0] === "outline" ? G.scale - 2 : G.scale) * t / 1024, [m, f, w] = e.center;
  return { projection: Ae(s).rotate([-m, -f, w]).translate([r / 2, i / 2]).scale(a).clipAngle(90), canvasSize: [r, i] };
}
function X(e, t) {
  const [n, s] = e.rotate();
  return Ne([-n, -s], t) <= Math.PI / 2;
}
function Ue(e) {
  const t = e.rotate();
  e.rotate([0, 0, 0]);
  const [n, s] = e.translate(), o = e([90, 0]);
  e.rotate(t);
  const r = o ? Math.hypot(o[0] - n, o[1] - s) : 0, i = [];
  for (let l = 0; l < 60; l++) {
    const a = l * 6 * Math.PI / 180;
    i.push([n + r * Math.cos(a), s + r * Math.sin(a)]);
  }
  return i;
}
const J = /* @__PURE__ */ new Map(), ye = () => ({ type: "FeatureCollection", features: [] });
function Be(e) {
  const t = J.get(e);
  if (t) return t;
  const n = (async () => {
    const s = await fetch(e);
    if (!s.ok) throw new Error(`star map data: ${e} returned ${s.status}`);
    return await s.json();
  })();
  return J.set(e, n), n.catch(() => J.delete(e)), n;
}
function Ee(e) {
  const t = e.features[0]?.geometry;
  if (!t) return ye();
  const n = (t.coordinates[0] ?? []).map((s) => s.slice().reverse());
  return {
    type: "FeatureCollection",
    features: [{ type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates: [n] } }]
  };
}
async function Le(e, t) {
  const n = e.endsWith("/") ? e : e + "/", s = ["mw.json", "constellations.json", "constellations.lines.json", t].map((f) => n + f), o = await Promise.allSettled(s.map(Be)), r = [], [i, l, a, m] = o.map((f, w) => f.status === "fulfilled" ? f.value : (r.push(s[w]), ye()));
  return {
    stars: m.features,
    constellations: l.features,
    lines: a.features,
    mw: i,
    mwBackground: Ee(i),
    failed: r
  };
}
const F = (e) => typeof e == "string" && e !== "";
function Z(e, t) {
  t === null ? e.globalAlpha = 1 : typeof t == "number" && Number.isFinite(t) && t >= 0 && t <= 1 ? e.globalAlpha = t : typeof t == "string" && t !== "" && Number(t) >= 0 && Number(t) <= 1 && (e.globalAlpha = Number(t));
}
function be(e, t) {
  const n = Number(t);
  t != null && Number.isFinite(n) && n > 0 && (e.lineWidth = n);
}
function E(e, t) {
  F(t.fill) && (e.fillStyle = t.fill), F(t.stroke) && (e.strokeStyle = t.stroke), be(e, t.width), Z(e, t.opacity), F(t.font) && (e.font = t.font), e.setLineDash(Array.isArray(t.dash) ? t.dash : []), e.beginPath();
}
function Ie(e, t) {
  F(t.fill) && (e.fillStyle = t.fill), e.textAlign = t.align || "left", e.textBaseline = t.baseline || "bottom", Z(e, t.opacity), F(t.font) && (e.font = t.font);
}
function re(e, t, n) {
  const s = (Number(t) || 1) - 1, o = (a) => Array.isArray(a) ? a[s] : void 0, r = o(n.fill);
  F(r) && (e.fillStyle = r);
  const i = o(n.stroke);
  F(i) && (e.strokeStyle = i), be(e, o(n.width)), Array.isArray(n.opacity) ? Z(e, n.opacity[s]) : e.globalAlpha = 1;
  const l = o(n.font);
  F(l) && (e.font = l), e.setLineDash(Array.isArray(n.dash) ? n.dash : []), e.textAlign = n.align || "left", e.textBaseline = n.baseline || "bottom", e.beginPath();
}
function $e(e, t, n) {
  let s = "center", o = "middle";
  for (let r = n.length - 1; r >= 0; r--)
    switch (n[r]) {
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
const ie = ["#ff4700", "#ff4b00", "#ff4f00", "#ff5300", "#ff5600", "#ff5900", "#ff5b00", "#ff5d00", "#ff6000", "#ff6300", "#ff6500", "#ff6700", "#ff6900", "#ff6b00", "#ff6d00", "#ff7000", "#ff7300", "#ff7500", "#ff7800", "#ff7a00", "#ff7c00", "#ff7e00", "#ff8100", "#ff8300", "#ff8506", "#ff870a", "#ff8912", "#ff8b1a", "#ff8e21", "#ff9127", "#ff932c", "#ff9631", "#ff9836", "#ff9a3c", "#ff9d3f", "#ffa148", "#ffa34b", "#ffa54f", "#ffa753", "#ffa957", "#ffab5a", "#ffad5e", "#ffb165", "#ffb269", "#ffb46b", "#ffb872", "#ffb975", "#ffbb78", "#ffbe7e", "#ffc184", "#ffc489", "#ffc78f", "#ffc892", "#ffc994", "#ffcc99", "#ffce9f", "#ffd1a3", "#ffd3a8", "#ffd5ad", "#ffd7b1", "#ffd9b6", "#ffdbba", "#ffddbe", "#ffdfc2", "#ffe1c6", "#ffe3ca", "#ffe4ce", "#ffe8d5", "#ffe9d9", "#ffebdc", "#ffece0", "#ffefe6", "#fff0e9", "#fff2ec", "#fff4f2", "#fff5f5", "#fff6f8", "#fff9fd", "#fef9ff", "#f9f6ff", "#f6f4ff", "#f3f2ff", "#eff0ff", "#ebeeff", "#e9edff", "#e6ebff", "#e3e9ff", "#e0e7ff", "#dee6ff", "#dce5ff", "#d9e3ff", "#d7e2ff", "#d3e0ff", "#c9d9ff", "#bfd3ff", "#b7ceff", "#afc9ff", "#a9c5ff", "#a4c2ff", "#9fbfff", "#9bbcff"], ae = 3.347, ve = -0.335;
function _e(e) {
  const t = ie.length, n = Math.max(0, Math.min(t - 1, Math.floor(t / (ve - ae) * (e - ae))));
  return ie[n];
}
const fe = [16, 16], qe = ke().stepMinor([15, 10]), Ge = qe(), He = (e) => e != null && typeof e != "boolean" && e !== "" && !Number.isNaN(parseFloat(String(e))) && Number.isFinite(Number(e));
function P(e, t, n, s) {
  const o = s === "equatorial" && e === "lon" ? "ra" : e, [r, i, l] = o === "ra" ? [0, 23, 1] : o === "lon" ? [0, 350, 10] : [-80, 80, 10], a = [];
  for (let m = r; m <= i; m += l) {
    let f = n;
    o === "lat" ? (f += m < 0 ? "S" : "N", a.push({ coordinates: [t, m], value: `${m}°`, orientation: f })) : o === "ra" ? a.push({ coordinates: [m * 15, t], value: `${m}ʰ`, orientation: f }) : a.push({ coordinates: [m, t], value: `${m}°`, orientation: f });
  }
  return a;
}
function Ve(e, t, n, s) {
  let o = [];
  for (const r of t)
    r === "center" ? o = o.concat(e === "lat" ? P(e, n[0], "N", s) : P(e, n[1], "S", s)) : r === "outline" ? e === "lon" ? (o = o.concat(P(e, n[1] - 89.99, "S", s)), o = o.concat(P(e, n[1] + 89.99, "N", s))) : (o = o.concat(P(e, n[0] - 179.99, "E", s)), o = o.concat(P(e, n[0] + 179.99, "W", s))) : He(r) && (o = o.concat(P(e, Number(r), e === "lat" ? "N" : "S", s)));
  return o;
}
function We(e, t, n, s) {
  if (e === null) return 0.1;
  const o = t * s * Math.exp(n * (e + 2));
  return Math.max(o, 0.1);
}
function Ye(e, t) {
  return !t.stars.colors || Number.isNaN(Number(e)) ? t.stars.style.fill : _e(Number(e));
}
const le = (e) => {
  const t = e.geometry;
  return t && t.type === "Point" ? t.coordinates : null;
};
function Xe(e, t) {
  const { data: n, center: s, width: o, pixelRatio: r } = t, i = { ...t.cfg, center: s }, { projection: l, canvasSize: a } = pe(i, o), m = Se(l, e), f = (u) => {
    m(u);
  };
  e.setTransform(r, 0, 0, r, 0, 0);
  const w = 1, T = i.stars.size, p = i.stars.exponent;
  e.clearRect(0, 0, a[0] + fe[0], a[1] + fe[1]);
  const y = Ue(l), N = (u) => {
    E(e, i.background), y.forEach(([d, g], b) => b === 0 ? e.moveTo(d, g) : e.lineTo(d, g)), e.closePath(), u ? (e.globalAlpha = 1, e.stroke()) : e.fill();
  };
  if (N(!1), i.mw.show) {
    for (const u of n.mw.features)
      E(e, i.mw.style), f(u), e.fill();
    if (i.background.opacity > 0.95)
      for (const u of n.mwBackground.features)
        E(e, i.background), f(u), e.fill();
  }
  const k = i.lines.graticule;
  k.show === !0 && (E(e, k), f(Ge), e.stroke());
  for (const u of ["lon", "lat"]) {
    const d = k[u];
    if (!d) continue;
    Ie(e, d);
    const g = Array.isArray(d.pos) ? d.pos : [d.pos];
    for (const b of Ve(u, g, s, i.transform)) {
      if (!X(l, b.coordinates)) continue;
      const S = l(b.coordinates);
      S && ($e(e, S, b.orientation), e.fillText(b.value, S[0], S[1]));
    }
  }
  if (i.constellations.lines)
    for (const u of n.lines)
      re(e, u.properties?.rank, i.constellations.lineStyle), f(u), e.stroke();
  if (N(!0), i.constellations.names)
    for (const u of n.constellations) {
      const d = le(u);
      if (!d || !X(l, d)) continue;
      re(e, u.properties?.rank, i.constellations.nameStyle);
      const g = l(d), b = u.properties?.[i.constellations.namesType];
      !g || b === void 0 || b === null || e.fillText(String(b), g[0], g[1]);
    }
  if (i.stars.show) {
    E(e, i.stars.style);
    for (const u of n.stars) {
      const d = le(u), g = u.properties?.mag;
      if (!d || !X(l, d) || !(g <= i.stars.limit)) continue;
      const b = l(d);
      if (!b) continue;
      const S = We(g, T, p, w);
      e.fillStyle = Ye(u.properties?.bv, i), e.beginPath(), e.arc(b[0], b[1], S, 0, 2 * Math.PI), e.closePath(), e.fill();
    }
  }
}
async function et(e, t, n, s, o = 5e3) {
  return (await ge(e, t, n, s, o)).offset;
}
async function ge(e, t, n, s, o = 5e3) {
  const r = { offset: Math.round(t / 15) * 60, zoneName: null };
  if (!s) return r;
  const i = new AbortController(), l = setTimeout(() => i.abort(), o);
  try {
    const a = new URLSearchParams({
      key: s,
      format: "json",
      by: "position",
      lat: String(e),
      lng: String(t),
      time: String(Math.floor(n.getTime() / 1e3))
    }), m = await Promise.race([
      fetch(`https://api.timezonedb.com/v2.1/get-time-zone?${a}`, { signal: i.signal }),
      new Promise((T, p) => {
        i.signal.addEventListener("abort", () => p(new Error("timeout")));
      })
    ]);
    if (!m.ok) return r;
    const f = await m.json();
    if (f.status === "FAILED" || typeof f.gmtOffset != "number" || !Number.isFinite(f.gmtOffset)) return r;
    const w = typeof f.zoneName == "string" && f.zoneName ? f.zoneName : null;
    return { offset: f.gmtOffset / 60, zoneName: w };
  } catch {
    return r;
  } finally {
    clearTimeout(l);
  }
}
const K = /* @__PURE__ */ new Map();
function Je(e) {
  if (K.has(e)) return K.get(e);
  let t = null;
  try {
    t = new Intl.DateTimeFormat("en-US", {
      timeZone: e,
      hourCycle: "h23",
      era: "short",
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
  return K.set(e, t), t;
}
function H(e, t) {
  const n = {};
  let s = !1;
  for (const r of e.formatToParts(new Date(t)))
    r.type === "era" ? s = /^B/i.test(r.value) : r.type !== "literal" && (n[r.type] = Number(r.value));
  const o = /* @__PURE__ */ new Date(0);
  return o.setUTCFullYear(s ? 1 - n.year : n.year, n.month - 1, n.day), o.setUTCHours(n.hour % 24, n.minute, n.second, 0), (o.getTime() - Math.floor(t / 1e3) * 1e3) / 6e4;
}
function ce(e, t) {
  const n = Je(e);
  if (!n) return null;
  const s = he(t);
  if (!Number.isFinite(s)) return null;
  try {
    const o = H(n, s - 864e5), r = H(n, s + 864e5), i = H(n, s - o * 6e4) === o, l = H(n, s - r * 6e4) === r, a = Math.round(i ? o : l ? r : o);
    return Number.isFinite(a) && Math.abs(a) <= 1440 ? a : null;
  } catch {
    return null;
  }
}
const ue = (e) => typeof e == "object" && e !== null && !Array.isArray(e);
function we(e, t) {
  const n = { ...e };
  for (const s of Object.keys(t)) {
    const o = n[s], r = t[s];
    n[s] = ue(o) && ue(r) ? we(o, r) : r;
  }
  return n;
}
const Ke = 16e6, Ze = 3e4;
function tt(e, t) {
  const n = t.pixelRatio ?? (typeof window < "u" ? window.devicePixelRatio : 1), s = typeof n == "number" && Number.isFinite(n) && n > 0 ? n : 1, o = document.createElement("canvas");
  let r = { ...e }, i = Q(r), l = null, a = "", m = !1, f = Array.isArray(e.geopos) ? L(e.geopos[0], e.geopos[1]) : null, w = [], T = 0, p = /* @__PURE__ */ new Date(), y = !1, N = 0, k = null, u = !1, d = !1, g = 0, b = 0;
  const S = /* @__PURE__ */ new Set(), I = [], j = () => y ? N : -p.getTimezoneOffset();
  function Q(c) {
    const h = ze(V, c);
    return De(h, h.width);
  }
  function $() {
    if (d || !l) return;
    const c = i.follow === "zenith" && f ? [...Oe(p, j(), f), i.center[2]] : i.center, { canvasSize: h } = pe({ ...i, center: c }, i.width), A = h[0] * h[1], M = A > 0 ? Math.min(s, Math.sqrt(Ke / A)) : s, O = M < s, z = (D) => O ? Math.floor(D * M) : Math.round(D * M);
    o.width = z(h[0]), o.height = z(h[1]);
    const q = o.getContext("2d");
    if (!q) return;
    Xe(q, { cfg: i, data: l, center: c, width: i.width, pixelRatio: M });
    const Me = {
      canvas: o,
      toDataURL: () => o.toDataURL("image/png"),
      toBlob: () => new Promise((D, W) => {
        o.toBlob((ee) => ee ? D(ee) : W(new Error("toBlob returned null")), "image/png");
      })
    };
    for (const D of [...S])
      try {
        D(Me);
      } catch (W) {
        queueMicrotask(() => {
          throw W;
        });
      }
  }
  async function v() {
    const c = i.stars.data, h = c !== a, A = w;
    a = c, T = Date.now();
    try {
      const M = await Le(t.dataUrl, c);
      return a !== c ? !1 : (l = M, m = M.failed.length === 0, w = [...M.failed], h || A.some((O) => !M.failed.includes(O)));
    } catch {
      a === c && (m = !1);
      const M = t.dataUrl.endsWith("/") ? t.dataUrl : t.dataUrl + "/";
      return l ??= { stars: [], constellations: [], lines: [], mw: { type: "FeatureCollection", features: [] }, mwBackground: { type: "FeatureCollection", features: [] }, failed: [M + c] }, w = [...l.failed], !1;
    }
  }
  function _(c) {
    if (!d) {
      if (!u) {
        I.push(c);
        return;
      }
      c(), $();
    }
  }
  const x = (async () => {
    if (await v(), !d) {
      for (; ; ) {
        for (const c of I.splice(0)) c();
        if (i.stars.data !== a && await v(), d) return;
        if (I.length === 0 && i.stars.data === a) break;
      }
      u = !0, $();
    }
  })();
  return {
    ready: x,
    get timezone() {
      return j();
    },
    get zoneName() {
      return k;
    },
    get failed() {
      return w;
    },
    setConfig(c) {
      "geopos" in c && g++, _(() => {
        r = we(r, c), i = Q(r), "geopos" in c && (c.geopos === null || c.geopos === void 0 ? f = null : Array.isArray(c.geopos) && (f = L(c.geopos[0], c.geopos[1]) ?? f)), u && i.stars.data !== a ? v().then((h) => {
          h && $();
        }) : u && !m && Date.now() - T >= Ze && v().then((h) => {
          h && $();
        });
      });
    },
    async setLocation(c, h, A) {
      if (d) return j();
      const M = ++g;
      if (typeof A == "number" && Number.isFinite(A))
        return b++, _(() => {
          N = A, y = !0, k = null, f = L(c, h) ?? f;
        }), A;
      const O = b, z = await ge(c, h, p, t.timezoneKey);
      if (M !== g || d) return j();
      const q = () => (z.zoneName ? ce(z.zoneName, p) : null) ?? z.offset;
      return _(() => {
        f = L(c, h) ?? f, b === O && (k = z.zoneName, N = q(), y = !0);
      }), u || await x, j();
    },
    setDate(c, h) {
      typeof h == "number" && Number.isFinite(h) && b++, _(() => {
        if (p = new Date(c.getTime()), typeof h == "number" && Number.isFinite(h))
          N = h, y = !0, k = null;
        else if (k) {
          const A = ce(k, p);
          A !== null && (N = A);
        }
      });
    },
    onDraw(c) {
      return S.add(c), () => {
        S.delete(c);
      };
    },
    destroy() {
      d = !0, o.width = 0, o.height = 0, S.clear(), I.length = 0;
    }
  };
}
export {
  tt as createStarMap,
  et as lookupTimezone,
  ge as lookupZone,
  ce as zoneOffset
};
