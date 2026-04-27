/**
 * Capa de comunicación con el backend POS One.
 * Usa el proxy de Vite para evitar CORS en desarrollo.
 */

import type {
  ArticuloResponse,
  ClienteResponse,
  RubroResponse,
  VendedorResponse,
  FormaPagoResponse,
  CajaResponse,
  CajaOpenRequest,
  CajaCloseRequest,
  ComprobanteResponse,
  ComprobanteRequest,
  CotizacionConvertRequest,
  PedidoStockResponse,
  PedidoStockRequest,
  TipoComprobante,
  EstadoPedido,
  ApiError,
} from "./types";

const BASE = ""; // Vite proxy se encarga del routing

export class ApiClientError extends Error {
  public readonly apiError: ApiError;

  constructor(apiError: ApiError) {
    super(apiError.message);
    this.name = "ApiClientError";
    this.apiError = apiError;
  }
}

async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    let apiError: ApiError;
    try {
      const body = await res.json();
      apiError = {
        error_code: body.error_code ?? "UNKNOWN",
        message: body.message ?? body.detail ?? res.statusText,
        status: res.status,
      };
    } catch {
      apiError = {
        error_code: "UNKNOWN",
        message: res.statusText,
        status: res.status,
      };
    }
    throw new ApiClientError(apiError);
  }
  // 204 No Content
  if (res.status === 204) {
    return undefined as T;
  }
  return res.json();
}

// ─── Catálogo ───────────────────────────────────────────────────

export const catalogoApi = {
  rubros: () => apiFetch<RubroResponse[]>("/catalogo/rubros"),
  rubro: (id: number) => apiFetch<RubroResponse>(`/catalogo/rubros/${id}`),
  formasPago: () => apiFetch<FormaPagoResponse[]>("/catalogo/formas-pago"),
  formaPago: (id: number) => apiFetch<FormaPagoResponse>(`/catalogo/formas-pago/${id}`),
  vendedores: () => apiFetch<VendedorResponse[]>("/catalogo/vendedores"),
  vendedor: (id: number) => apiFetch<VendedorResponse>(`/catalogo/vendedores/${id}`),
};

// ─── Artículos ──────────────────────────────────────────────────

export const articulosApi = {
  list: (soloActivos = true) =>
    apiFetch<ArticuloResponse[]>(`/articulos/?solo_activos=${soloActivos}`),
  get: (codigo: string) => apiFetch<ArticuloResponse>(`/articulos/${codigo}`),
  search: (q: string) => apiFetch<ArticuloResponse[]>(`/articulos/buscar?q=${encodeURIComponent(q)}`),
  bajoStock: () => apiFetch<ArticuloResponse[]>("/articulos/bajo-stock"),
  porRubro: (rubroId: number) => apiFetch<ArticuloResponse[]>(`/articulos/rubro/${rubroId}`),
  bloquear: (codigo: string) =>
    apiFetch<ArticuloResponse>(`/articulos/${codigo}/bloquear`, { method: "POST" }),
  desbloquear: (codigo: string) =>
    apiFetch<ArticuloResponse>(`/articulos/${codigo}/desbloquear`, { method: "POST" }),
};

// ─── Clientes ───────────────────────────────────────────────────

export const clientesApi = {
  list: (soloActivos = true) =>
    apiFetch<ClienteResponse[]>(`/clientes/?solo_activos=${soloActivos}`),
  get: (id: number) => apiFetch<ClienteResponse>(`/clientes/${id}`),
  search: (q: string) => apiFetch<ClienteResponse[]>(`/clientes/buscar?q=${encodeURIComponent(q)}`),
};

// ─── Caja ────────────────────────────────────────────────────────

export const cajaApi = {
  abierta: () => apiFetch<CajaResponse>("/cajas/abierta"),
  abrir: (data: CajaOpenRequest) =>
    apiFetch<CajaResponse>("/cajas/abrir", { method: "POST", body: JSON.stringify(data) }),
  cerrar: (cajaId: number, data: CajaCloseRequest) =>
    apiFetch<CajaResponse>(`/cajas/${cajaId}/cerrar`, { method: "POST", body: JSON.stringify(data) }),
};

// ─── Comprobantes ────────────────────────────────────────────────

export const comprobantesApi = {
  crear: (data: ComprobanteRequest) =>
    apiFetch<ComprobanteResponse>("/comprobantes/", { method: "POST", body: JSON.stringify(data) }),
  get: (id: number) => apiFetch<ComprobanteResponse>(`/comprobantes/${id}`),
  pdf: async (id: number) => {
    const res = await fetch(`${BASE}/comprobantes/${id}/pdf`);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.detail || body.message || `Error ${res.status}: ${res.statusText}`);
    }
    return res.blob();
  },
  cotizacionesPendientes: () => apiFetch<ComprobanteResponse[]>("/comprobantes/cotizaciones/pendientes"),
  porTipo: (tipo: TipoComprobante) => apiFetch<ComprobanteResponse[]>(`/comprobantes/tipo/${tipo}`),
  porCaja: (cajaId: number) => apiFetch<ComprobanteResponse[]>(`/comprobantes/caja/${cajaId}`),
  convertirCotizacion: (cotizacionId: number, data: CotizacionConvertRequest) =>
    apiFetch<ComprobanteResponse>(`/comprobantes/cotizacion/${cotizacionId}/convertir`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

// ─── Pedidos de Stock ────────────────────────────────────────────

export const pedidosStockApi = {
  crear: (data: PedidoStockRequest) =>
    apiFetch<PedidoStockResponse>("/pedidos-stock/", { method: "POST", body: JSON.stringify(data) }),
  get: (id: number) => apiFetch<PedidoStockResponse>(`/pedidos-stock/${id}`),
  listar: (estado?: EstadoPedido) =>
    apiFetch<PedidoStockResponse[]>(estado ? `/pedidos-stock/?estado=${estado}` : "/pedidos-stock/"),
};