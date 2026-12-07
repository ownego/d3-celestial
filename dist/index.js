import { geoProjection as Se, geoDistance as ke, geoPath as Te, geoGraticule as Fe } from "d3-geo";
import { geoAiryRaw as ze } from "d3-geo-projection";
const U = "'Lucida Sans Unicode', 'DejaVu Sans', Helvetica, Arial, sans-serif", W = {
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
}, J = (e) => typeof e == "object" && e !== null && !Array.isArray(e);
function D(e) {
  return JSON.parse(JSON.stringify(e));
}
function j(e) {
  return Array.isArray(e) ? e.length >= 3 ? e : e.length === 1 ? [e[0], e[0], e[0]] : e.length === 2 ? [e[0], e[1], e[1]] : e : [e, e, e];
}
function pe(e, t) {
  if (!J(e))
    return t == null ? D(e) : (Array.isArray(e) && Array.isArray(t), D(t));
  const n = {}, s = J(t) ? t : {};
  for (const o of Object.keys(e)) {
    const r = e[o], i = s[o];
    i == null ? n[o] = D(r) : J(r) ? n[o] = pe(r, i) : n[o] = D(i);
  }
  return n;
}
function se(e, t) {
  const n = Array.isArray(e) ? e : [];
  return t.map((s, o) => typeof n[o] == "number" ? n[o] : s);
}
function Pe(e) {
  e.stars.size = e.stars.size || W.stars.size, e.stars.exponent = e.stars.exponent || W.stars.exponent, e.center = se(e.center, W.center), Array.isArray(e.geopos) && (e.geopos = se(e.geopos, [0, 0])), e.transform = "equatorial", e.constellations.namesType || (e.constellations.namesType = "desig"), e.constellations.namesType === "latin" && (e.constellations.namesType = "la"), e.constellations.namesType === "iau" && (e.constellations.namesType = "name");
  const t = e.constellations.nameStyle;
  t.font = j(t.font), t.opacity = j(t.opacity), t.fill = j(t.fill);
  const n = e.constellations.lineStyle;
  return n.width = j(n.width), n.opacity = j(n.opacity), n.stroke = j(n.stroke), e;
}
function Ce(e, ...t) {
  let n = D(e);
  for (const s of t) n = pe(n, s);
  return Pe(n);
}
const De = ["opacity", "geopos", "zoomextend", "timezoneid", "limit", "designationLimit", "exponent", "which"], Re = ["font"], re = (e) => Math.round(e * 100) / 100;
function ie(e, t) {
  return e.replace(/(\d*)(px\s)/, (n, s, o) => `${Math.round(Number(s) * t)}${o}`);
}
function ye(e, t) {
  const n = { ...e };
  for (const s of Object.keys(n)) {
    const o = n[s];
    De.includes(s) || !o || (Re.includes(s) ? n[s] = Array.isArray(o) ? o.map((r) => ie(r, t)) : ie(o, t) : typeof o == "number" ? n[s] = re(t * o) : Array.isArray(o) ? s !== "center" && (n[s] = o.map((r) => typeof r == "number" ? re(t * r) : r)) : typeof o == "object" && (n[s] = ye(o, t)));
  }
  return n;
}
function je(e, t) {
  const n = t / 1e3;
  return { ...ye(D(e), n), width: t };
}
const B = Math.PI / 180;
function Oe(e, t) {
  let n = e.getUTCFullYear(), s = e.getUTCMonth() + 1;
  const o = e.getUTCDate(), r = e.getUTCHours(), i = e.getUTCMinutes(), a = e.getUTCSeconds();
  (s === 1 || s === 2) && (n = n - 1, s = s + 12);
  const f = Math.floor(n / 100), c = 2 - f + Math.floor(f / 4), m = Math.floor(365.25 * n), h = Math.floor(30.6001 * (s + 1)), M = c + m + h - 730550.5 + o + (r + i / 60 + a / 3600) / 24, w = M / 36525;
  let y = 280.46061837 + 360.98564736629 * M + 387933e-9 * w * w - w * w * w / 3871e4 + t;
  if (y > 0) for (; y > 360; ) y = y - 360;
  else for (; y < 0; ) y = y + 360;
  return y;
}
function Ue(e, t, n) {
  const s = t[0] * B, o = t[1] * B, r = n[0] * B, i = Math.asin(Math.sin(s) * Math.sin(r) + Math.cos(s) * Math.cos(r) * Math.cos(o)), a = Number(((Math.sin(s) - Math.sin(i) * Math.sin(r)) / (Math.cos(i) * Math.cos(r))).toFixed(6)), f = Math.max(-1, Math.min(1, a)), c = Math.acos(f) / B;
  return [Oe(e, n[1]) - c, i / B];
}
const ae = 89.9999;
function L(e, t) {
  return typeof e != "number" || typeof t != "number" || !Number.isFinite(e) || !Number.isFinite(t) ? null : [Math.max(-ae, Math.min(ae, e)), t];
}
function be(e) {
  const t = /* @__PURE__ */ new Date(0);
  return t.setUTCFullYear(e.getFullYear(), e.getMonth(), e.getDate()), t.setUTCHours(e.getHours(), e.getMinutes(), e.getSeconds(), e.getMilliseconds()), t.getTime();
}
function Be(e, t, n) {
  const s = L(n[0], n[1]) ?? n, o = new Date(be(e) - t * 6e4);
  return Ue(o, [90, 0], s);
}
const H = { arg: Math.PI / 2, scale: 360, ratio: 1 };
function ge(e, t) {
  const n = ze(H.arg), s = (w, y) => n(-w, y);
  s.invert = (w, y) => {
    const S = n.invert(w, y);
    return [-S[0], S[1]];
  };
  const o = e.background.width, r = typeof o == "number" && !Number.isNaN(o) ? t + o : t, i = Math.round(r / H.ratio), f = (e.lines.graticule.lat.pos[0] === "outline" ? H.scale - 2 : H.scale) * t / 1024, [c, m, h] = e.center;
  return { projection: Se(s).rotate([-c, -m, h]).translate([r / 2, i / 2]).scale(f).clipAngle(90), canvasSize: [r, i] };
}
function K(e, t) {
  const [n, s] = e.rotate();
  return ke([-n, -s], t) <= Math.PI / 2;
}
function Ee(e) {
  const t = e.rotate();
  e.rotate([0, 0, 0]);
  const [n, s] = e.translate(), o = e([90, 0]);
  e.rotate(t);
  const r = o ? Math.hypot(o[0] - n, o[1] - s) : 0, i = [];
  for (let a = 0; a < 60; a++) {
    const f = a * 6 * Math.PI / 180;
    i.push([n + r * Math.cos(f), s + r * Math.sin(f)]);
  }
  return i;
}
const Z = /* @__PURE__ */ new Map(), x = () => ({ type: "FeatureCollection", features: [] });
function Le(e) {
  const t = Z.get(e);
  if (t) return t;
  const n = (async () => {
    const s = await fetch(e);
    if (!s.ok) throw new Error(`star map data: ${e} returned ${s.status}`);
    return await s.json();
  })();
  return Z.set(e, n), n.catch(() => Z.delete(e)), n;
}
function ve(e) {
  const t = e.features[0]?.geometry;
  if (!t) return x();
  const n = (t.coordinates[0] ?? []).map((s) => s.slice().reverse());
  return {
    type: "FeatureCollection",
    features: [{ type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates: [n] } }]
  };
}
async function Ie(e, t, { mw: n = !0 } = {}) {
  const s = e.endsWith("/") ? e : e + "/", o = [n ? "mw.json" : null, "constellations.json", "constellations.lines.json", t].map((h) => h === null ? null : s + h), r = await Promise.allSettled(o.map((h) => h === null ? Promise.resolve(x()) : Le(h))), i = [], [a, f, c, m] = r.map((h, M) => h.status === "fulfilled" ? h.value : (i.push(o[M]), x()));
  return {
    stars: m.features,
    constellations: f.features,
    lines: c.features,
    mw: a,
    mwBackground: ve(a),
    failed: i
  };
}
const P = (e) => typeof e == "string" && e !== "";
function ee(e, t) {
  t === null ? e.globalAlpha = 1 : typeof t == "number" && Number.isFinite(t) && t >= 0 && t <= 1 ? e.globalAlpha = t : typeof t == "string" && t !== "" && Number(t) >= 0 && Number(t) <= 1 && (e.globalAlpha = Number(t));
}
function we(e, t) {
  const n = Number(t);
  t != null && Number.isFinite(n) && n > 0 && (e.lineWidth = n);
}
function E(e, t) {
  P(t.fill) && (e.fillStyle = t.fill), P(t.stroke) && (e.strokeStyle = t.stroke), we(e, t.width), ee(e, t.opacity), P(t.font) && (e.font = t.font), e.setLineDash(Array.isArray(t.dash) ? t.dash : []), e.beginPath();
}
function $e(e, t) {
  P(t.fill) && (e.fillStyle = t.fill), e.textAlign = t.align || "left", e.textBaseline = t.baseline || "bottom", ee(e, t.opacity), P(t.font) && (e.font = t.font);
}
function fe(e, t, n) {
  const s = (Number(t) || 1) - 1, o = (f) => Array.isArray(f) ? f[s] : void 0, r = o(n.fill);
  P(r) && (e.fillStyle = r);
  const i = o(n.stroke);
  P(i) && (e.strokeStyle = i), we(e, o(n.width)), Array.isArray(n.opacity) ? ee(e, n.opacity[s]) : e.globalAlpha = 1;
  const a = o(n.font);
  P(a) && (e.font = a), e.setLineDash(Array.isArray(n.dash) ? n.dash : []), e.textAlign = n.align || "left", e.textBaseline = n.baseline || "bottom", e.beginPath();
}
function _e(e, t, n) {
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
const le = ["#ff4700", "#ff4b00", "#ff4f00", "#ff5300", "#ff5600", "#ff5900", "#ff5b00", "#ff5d00", "#ff6000", "#ff6300", "#ff6500", "#ff6700", "#ff6900", "#ff6b00", "#ff6d00", "#ff7000", "#ff7300", "#ff7500", "#ff7800", "#ff7a00", "#ff7c00", "#ff7e00", "#ff8100", "#ff8300", "#ff8506", "#ff870a", "#ff8912", "#ff8b1a", "#ff8e21", "#ff9127", "#ff932c", "#ff9631", "#ff9836", "#ff9a3c", "#ff9d3f", "#ffa148", "#ffa34b", "#ffa54f", "#ffa753", "#ffa957", "#ffab5a", "#ffad5e", "#ffb165", "#ffb269", "#ffb46b", "#ffb872", "#ffb975", "#ffbb78", "#ffbe7e", "#ffc184", "#ffc489", "#ffc78f", "#ffc892", "#ffc994", "#ffcc99", "#ffce9f", "#ffd1a3", "#ffd3a8", "#ffd5ad", "#ffd7b1", "#ffd9b6", "#ffdbba", "#ffddbe", "#ffdfc2", "#ffe1c6", "#ffe3ca", "#ffe4ce", "#ffe8d5", "#ffe9d9", "#ffebdc", "#ffece0", "#ffefe6", "#fff0e9", "#fff2ec", "#fff4f2", "#fff5f5", "#fff6f8", "#fff9fd", "#fef9ff", "#f9f6ff", "#f6f4ff", "#f3f2ff", "#eff0ff", "#ebeeff", "#e9edff", "#e6ebff", "#e3e9ff", "#e0e7ff", "#dee6ff", "#dce5ff", "#d9e3ff", "#d7e2ff", "#d3e0ff", "#c9d9ff", "#bfd3ff", "#b7ceff", "#afc9ff", "#a9c5ff", "#a4c2ff", "#9fbfff", "#9bbcff"], ce = 3.347, qe = -0.335;
function Ge(e) {
  const t = le.length, n = Math.max(0, Math.min(t - 1, Math.floor(t / (qe - ce) * (e - ce))));
  return le[n];
}
const ue = [16, 16], He = Fe().stepMinor([15, 10]), Ve = He(), We = (e) => e != null && typeof e != "boolean" && e !== "" && !Number.isNaN(parseFloat(String(e))) && Number.isFinite(Number(e));
function C(e, t, n, s) {
  const o = s === "equatorial" && e === "lon" ? "ra" : e, [r, i, a] = o === "ra" ? [0, 23, 1] : o === "lon" ? [0, 350, 10] : [-80, 80, 10], f = [];
  for (let c = r; c <= i; c += a) {
    let m = n;
    o === "lat" ? (m += c < 0 ? "S" : "N", f.push({ coordinates: [t, c], value: `${c}°`, orientation: m })) : o === "ra" ? f.push({ coordinates: [c * 15, t], value: `${c}ʰ`, orientation: m }) : f.push({ coordinates: [c, t], value: `${c}°`, orientation: m });
  }
  return f;
}
function Ye(e, t, n, s) {
  let o = [];
  for (const r of t)
    r === "center" ? o = o.concat(e === "lat" ? C(e, n[0], "N", s) : C(e, n[1], "S", s)) : r === "outline" ? e === "lon" ? (o = o.concat(C(e, n[1] - 89.99, "S", s)), o = o.concat(C(e, n[1] + 89.99, "N", s))) : (o = o.concat(C(e, n[0] - 179.99, "E", s)), o = o.concat(C(e, n[0] + 179.99, "W", s))) : We(r) && (o = o.concat(C(e, Number(r), e === "lat" ? "N" : "S", s)));
  return o;
}
function Xe(e, t, n, s) {
  if (e === null) return 0.1;
  const o = t * s * Math.exp(n * (e + 2));
  return Math.max(o, 0.1);
}
function Je(e, t) {
  return !t.stars.colors || Number.isNaN(Number(e)) ? t.stars.style.fill : Ge(Number(e));
}
const me = (e) => {
  const t = e.geometry;
  return t && t.type === "Point" ? t.coordinates : null;
};
function Ke(e, t) {
  const { data: n, center: s, width: o, pixelRatio: r } = t, i = { ...t.cfg, center: s }, { projection: a, canvasSize: f } = ge(i, o), c = Te(a, e), m = (u) => {
    c(u);
  };
  e.setTransform(r, 0, 0, r, 0, 0);
  const h = 1, M = i.stars.size, w = i.stars.exponent;
  e.clearRect(0, 0, f[0] + ue[0], f[1] + ue[1]);
  const y = Ee(a), S = (u) => {
    E(e, i.background), y.forEach(([p, b], g) => g === 0 ? e.moveTo(p, b) : e.lineTo(p, b)), e.closePath(), u ? (e.globalAlpha = 1, e.stroke()) : e.fill();
  };
  if (S(!1), i.mw.show) {
    for (const u of n.mw.features)
      E(e, i.mw.style), m(u), e.fill();
    if (i.background.opacity > 0.95)
      for (const u of n.mwBackground.features)
        E(e, i.background), m(u), e.fill();
  }
  const T = i.lines.graticule;
  T.show === !0 && (E(e, T), m(Ve), e.stroke());
  for (const u of ["lon", "lat"]) {
    const p = T[u];
    if (!p) continue;
    $e(e, p);
    const b = Array.isArray(p.pos) ? p.pos : [p.pos];
    for (const g of Ye(u, b, s, i.transform)) {
      if (!K(a, g.coordinates)) continue;
      const N = a(g.coordinates);
      N && (_e(e, N, g.orientation), e.fillText(g.value, N[0], N[1]));
    }
  }
  if (i.constellations.lines)
    for (const u of n.lines)
      fe(e, u.properties?.rank, i.constellations.lineStyle), m(u), e.stroke();
  if (S(!0), i.constellations.names)
    for (const u of n.constellations) {
      const p = me(u);
      if (!p || !K(a, p)) continue;
      fe(e, u.properties?.rank, i.constellations.nameStyle);
      const b = a(p), g = u.properties?.[i.constellations.namesType];
      !b || g === void 0 || g === null || e.fillText(String(g), b[0], b[1]);
    }
  if (i.stars.show) {
    E(e, i.stars.style);
    for (const u of n.stars) {
      const p = me(u), b = u.properties?.mag;
      if (!p || !K(a, p) || !(b <= i.stars.limit)) continue;
      const g = a(p);
      if (!g) continue;
      const N = Xe(b, M, w, h);
      e.fillStyle = Je(u.properties?.bv, i), e.beginPath(), e.arc(g[0], g[1], N, 0, 2 * Math.PI), e.closePath(), e.fill();
    }
  }
}
async function nt(e, t, n, s, o = 5e3) {
  return (await Me(e, t, n, s, o)).offset;
}
async function Me(e, t, n, s, o = 5e3) {
  const r = { offset: Math.round(t / 15) * 60, zoneName: null };
  if (!s) return r;
  const i = new AbortController(), a = setTimeout(() => i.abort(), o);
  try {
    const f = new URLSearchParams({
      key: s,
      format: "json",
      by: "position",
      lat: String(e),
      lng: String(t),
      time: String(Math.floor(n.getTime() / 1e3))
    }), c = await Promise.race([
      fetch(`https://api.timezonedb.com/v2.1/get-time-zone?${f}`, { signal: i.signal }),
      new Promise((M, w) => {
        i.signal.addEventListener("abort", () => w(new Error("timeout")));
      })
    ]);
    if (!c.ok) return r;
    const m = await c.json();
    if (m.status === "FAILED" || typeof m.gmtOffset != "number" || !Number.isFinite(m.gmtOffset)) return r;
    const h = typeof m.zoneName == "string" && m.zoneName ? m.zoneName : null;
    return { offset: m.gmtOffset / 60, zoneName: h };
  } catch {
    return r;
  } finally {
    clearTimeout(a);
  }
}
const Q = /* @__PURE__ */ new Map();
function Ze(e) {
  if (Q.has(e)) return Q.get(e);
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
  return Q.set(e, t), t;
}
function V(e, t) {
  const n = {};
  let s = !1;
  for (const r of e.formatToParts(new Date(t)))
    r.type === "era" ? s = /^B/i.test(r.value) : r.type !== "literal" && (n[r.type] = Number(r.value));
  const o = /* @__PURE__ */ new Date(0);
  return o.setUTCFullYear(s ? 1 - n.year : n.year, n.month - 1, n.day), o.setUTCHours(n.hour % 24, n.minute, n.second, 0), (o.getTime() - Math.floor(t / 1e3) * 1e3) / 6e4;
}
function de(e, t) {
  const n = Ze(e);
  if (!n) return null;
  const s = be(t);
  if (!Number.isFinite(s)) return null;
  try {
    const o = V(n, s - 864e5), r = V(n, s + 864e5), i = V(n, s - o * 6e4) === o, a = V(n, s - r * 6e4) === r, f = Math.round(i ? o : a ? r : o);
    return Number.isFinite(f) && Math.abs(f) <= 1440 ? f : null;
  } catch {
    return null;
  }
}
const he = (e) => typeof e == "object" && e !== null && !Array.isArray(e);
function Ae(e, t) {
  const n = { ...e };
  for (const s of Object.keys(t)) {
    const o = n[s], r = t[s];
    n[s] = he(o) && he(r) ? Ae(o, r) : r;
  }
  return n;
}
const Qe = 16e6, xe = 3e4;
function ot(e, t) {
  const n = t.pixelRatio ?? (typeof window < "u" ? window.devicePixelRatio : 1), s = typeof n == "number" && Number.isFinite(n) && n > 0 ? n : 1, o = document.createElement("canvas");
  let r = { ...e }, i = te(r), a = null, f = "", c = !1, m = !1, h = Array.isArray(e.geopos) ? L(e.geopos[0], e.geopos[1]) : null, M = [], w = 0, y = /* @__PURE__ */ new Date(), S = !1, T = 0, u = null, p = !1, b = !1, g = 0, N = 0;
  const v = /* @__PURE__ */ new Set(), I = [], O = () => S ? T : -y.getTimezoneOffset();
  function te(l) {
    const d = Ce(W, l);
    return je(d, d.width);
  }
  function $() {
    if (b || !a) return;
    const l = i.follow === "zenith" && h ? [...Be(y, O(), h), i.center[2]] : i.center, { canvasSize: d } = ge({ ...i, center: l }, i.width), A = d[0] * d[1], z = A > 0 ? Math.min(s, Math.sqrt(Qe / A)) : s, k = z < s, F = (R) => k ? Math.floor(R * z) : Math.round(R * z);
    o.width = F(d[0]), o.height = F(d[1]);
    const G = o.getContext("2d");
    if (!G) return;
    Ke(G, { cfg: i, data: a, center: l, width: i.width, pixelRatio: z });
    const Ne = {
      canvas: o,
      toDataURL: () => o.toDataURL("image/png"),
      toBlob: () => new Promise((R, X) => {
        o.toBlob((oe) => oe ? R(oe) : X(new Error("toBlob returned null")), "image/png");
      })
    };
    for (const R of [...v])
      try {
        R(Ne);
      } catch (X) {
        queueMicrotask(() => {
          throw X;
        });
      }
  }
  const Y = () => i.stars.data !== f || i.mw.show && !c;
  async function _() {
    const l = i.stars.data, d = i.mw.show || c, A = l !== f || d !== c, z = M;
    f = l, c = d, w = Date.now();
    try {
      const k = await Ie(t.dataUrl, l, { mw: d });
      return f !== l || c !== d ? !1 : (a = k, m = k.failed.length === 0, M = [...k.failed], A || z.some((F) => !k.failed.includes(F)));
    } catch {
      f === l && c === d && (m = !1);
      const k = t.dataUrl.endsWith("/") ? t.dataUrl : t.dataUrl + "/";
      return a ??= { stars: [], constellations: [], lines: [], mw: { type: "FeatureCollection", features: [] }, mwBackground: { type: "FeatureCollection", features: [] }, failed: [k + l] }, M = [...a.failed], !1;
    }
  }
  function q(l) {
    if (!b) {
      if (!p) {
        I.push(l);
        return;
      }
      l(), $();
    }
  }
  const ne = (async () => {
    if (await _(), !b) {
      for (; ; ) {
        for (const l of I.splice(0)) l();
        if (Y() && await _(), b) return;
        if (I.length === 0 && !Y()) break;
      }
      p = !0, $();
    }
  })();
  return {
    ready: ne,
    get timezone() {
      return O();
    },
    get zoneName() {
      return u;
    },
    get failed() {
      return M;
    },
    setConfig(l) {
      "geopos" in l && g++, q(() => {
        r = Ae(r, l), i = te(r), "geopos" in l && (l.geopos === null || l.geopos === void 0 ? h = null : Array.isArray(l.geopos) && (h = L(l.geopos[0], l.geopos[1]) ?? h)), p && Y() ? _().then((d) => {
          d && $();
        }) : p && !m && Date.now() - w >= xe && _().then((d) => {
          d && $();
        });
      });
    },
    async setLocation(l, d, A) {
      if (b) return O();
      const z = ++g;
      if (typeof A == "number" && Number.isFinite(A))
        return N++, q(() => {
          T = A, S = !0, u = null, h = L(l, d) ?? h;
        }), A;
      const k = N, F = await Me(l, d, y, t.timezoneKey);
      if (z !== g || b) return O();
      const G = () => (F.zoneName ? de(F.zoneName, y) : null) ?? F.offset;
      return q(() => {
        h = L(l, d) ?? h, N === k && (u = F.zoneName, T = G(), S = !0);
      }), p || await ne, O();
    },
    setDate(l, d) {
      typeof d == "number" && Number.isFinite(d) && N++, q(() => {
        if (y = new Date(l.getTime()), typeof d == "number" && Number.isFinite(d))
          T = d, S = !0, u = null;
        else if (u) {
          const A = de(u, y);
          A !== null && (T = A);
        }
      });
    },
    onDraw(l) {
      return v.add(l), () => {
        v.delete(l);
      };
    },
    destroy() {
      b = !0, o.width = 0, o.height = 0, v.clear(), I.length = 0;
    }
  };
}
export {
  ot as createStarMap,
  nt as lookupTimezone,
  Me as lookupZone,
  de as zoneOffset
};
