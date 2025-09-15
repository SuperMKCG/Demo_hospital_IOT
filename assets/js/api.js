const API_BASE = "https://68c734e7442c663bd028faa8.mockapi.io/hospital/sala_paciente/dispositivo_iot";
const IMG_BASE  = new URL("../img/", import.meta.url).href; // base de imágenes locales

// fetch con JSON + reintentos simples
async function apiFetch(url, options = {}, retries = 2) {
  try {
    const res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...options });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    if (retries > 0) return apiFetch(url, options, retries - 1);
    console.error("[API]", err);
    throw err;
  }
}

// CRUD y helpers
export const IoTApi = {
  list:   ()       => apiFetch(API_BASE),
  get:    (id)     => apiFetch(`${API_BASE}/${id}`),
  create: (data)   => apiFetch(API_BASE, { method: "POST", body: JSON.stringify(data) }),
  update: (id,d)   => apiFetch(`${API_BASE}/${id}`, { method: "PUT", body: JSON.stringify(d) }),
  remove: (id)     => apiFetch(`${API_BASE}/${id}`, { method: "DELETE" }),

  // filtra por sala (client-side)
  bySala: async (idSala) => {
    const all = await apiFetch(API_BASE);
    return all.filter(d => String(d.id_sala) === String(idSala));
  },

  // cambia estado y agrega historial (máx 10)
  toggleEstadoWithHistory: async (device, nextEstado) => {
    const historial = Array.isArray(device.historial) ? device.historial.slice(-9) : [];
    historial.push({ estado: nextEstado, ts: new Date().toISOString() });
    return await IoTApi.update(device.id, { ...device, estado: nextEstado, historial });
  }
};

// iconos por tipo/estado (normaliza nombres antiguos)
export function iconForTipo(tipo, estado = "apagado") {
  const key = String(tipo || "").toLowerCase();
  const normalized =
    key === "television" ? "entretenimiento" :
    key === "ventilador"  ? "ventilación"     :
    key === "iluminacion" ? "iluminación"     :
    key;

  const map = {
    entretenimiento: { on: "tv_on.webp",        off: "tv_off.png",         label: "Entretenimiento" },
    ventilación:     { on: "ventilador_on.gif", off: "ventilador_off.png", label: "Ventilación" },
    iluminación:     { on: "foco_on.gif",       off: "foco_off.png",       label: "Iluminación" }
  };

  const conf = map[normalized] || { on: "tv_on.webp", off: "tv_off.png", label: tipo ?? "Dispositivo" };
  return { gifOn: IMG_BASE + conf.on, imgOff: IMG_BASE + conf.off, label: conf.label };
}

// fecha/hora legible local
export function humanDatetime(iso) {
  try { return new Date(iso).toLocaleString(); } catch { return iso; }
}
