/**
 * Tipos TypeScript para la API del backend POS One.
 * Mapean 1:1 con los schemas Pydantic del backend.
 */

// ─── Enums ──────────────────────────────────────────────────────

export type TipoComprobante =
  | "FACTURA_A" | "FACTURA_B" | "FACTURA_C"
  | "COTIZACION" | "PRESUPUESTO" | "NOTA_CREDITO";

export type InventarioEstado = "ALTO" | "MEDIO" | "BAJO" | "BLOQUEADO";

export type CondicionIVA =
  | "RESPONSABLE_INSCRIPTO" | "CONSUMIDOR_FINAL"
  | "MONOTRIBUTO" | "EXENTO";

export type EstadoCaja = "ABIERTA" | "CERRADA";

export type EstadoSincronizacion = "PENDIENTE" | "SINCRONIZADO";

export type EstadoPedido = "PENDIENTE" | "ENVIADO" | "RECIBIDO";

// ─── Rubro ──────────────────────────────────────────────────────

export interface RubroResponse {
  id: number;
  nombre: string;
  activo: boolean;
}

// ─── Artículo ───────────────────────────────────────────────────

export interface ArticuloResponse {
  codigo: string;
  descripcion: string;
  rubro_id: number;
  rubro_nombre: string | null;
  precio_publico: number;
  precio_mayorista: number;
  stock_actual: number;
  stock_minimo: number;
  inventario_estado: InventarioEstado;
  codigo_barra: string;
  codigo_rapido: string;
  activo: boolean;
}

// ─── Cliente ────────────────────────────────────────────────────

export interface ClienteResponse {
  id: number;
  razon_social: string;
  cuit: string;
  condicion_iva: CondicionIVA;
  direccion: string;
  telefono: string;
  email: string;
  activo: boolean;
}

// ─── Vendedor ───────────────────────────────────────────────────

export interface VendedorResponse {
  id: number;
  nombre: string;
  activo: boolean;
}

// ─── Forma de Pago ──────────────────────────────────────────────

export interface FormaPagoResponse {
  id: number;
  nombre: string;
  tiene_recargo: boolean;
  recargo_financiero: number;
}

// ─── Caja ───────────────────────────────────────────────────────

export interface CajaResponse {
  id: number;
  vendedor_id: number;
  vendedor_nombre: string | null;
  fecha_apertura: string | null;
  fecha_cierre: string | null;
  saldo_inicial: number;
  diferencia: number;
  estado: EstadoCaja;
}

export interface CajaOpenRequest {
  vendedor_id?: number;
  saldo_inicial?: number;
}

export interface CajaCloseRequest {
  diferencia?: number;
}

// ─── Comprobante ─────────────────────────────────────────────────

export interface DetalleComprobanteResponse {
  id: number | null;
  articulo_codigo: string;
  articulo_descripcion: string | null;
  cantidad: number;
  precio_unitario: number;
  imp_int: number;
  porc_dto: number;
  descuento: number;
  porc_alicuota: number;
  subtotal: number;
}

export interface ComprobanteFormaPagoResponse {
  id: number | null;
  forma_pago_id: number;
  forma_pago_nombre: string | null;
  monto: number;
  cuotas: number;
  lote: string;
  nro_cupon: string;
  recargo_financiero: number;
}

export interface ComprobanteResponse {
  id: number;
  tipo: TipoComprobante;
  punto_venta: number;
  numero: number;
  cliente_id: number;
  cliente_razon_social: string | null;
  vendedor_id: number;
  vendedor_nombre: string | null;
  caja_id: number;
  consumidor_final: boolean;
  lista_mayorista: boolean;
  fecha: string | null;
  subtotal: number;
  descuento_pie: number;
  total: number;
  estado_sincronizacion: EstadoSincronizacion;
  cotizacion_origen_id: number | null;
  canal: string; // "WEB" or "WHATSAPP"
  detalles: DetalleComprobanteResponse[];
  formas_pago: ComprobanteFormaPagoResponse[];
}

export interface DetalleComprobanteRequest {
  articulo_codigo: string;
  cantidad: number;
  porc_dto?: number;
  imp_int?: number;
}

export interface ComprobanteFormaPagoRequest {
  forma_pago_id: number;
  monto: number;
  cuotas?: number;
  lote?: string;
  nro_cupon?: string;
}

export interface ComprobanteRequest {
  tipo?: TipoComprobante;
  cliente_id?: number;
  vendedor_id?: number;
  lista_mayorista?: boolean;
  descuento_pie?: number;
  canal?: string; // "WEB" (default) or "WHATSAPP"
  detalles: DetalleComprobanteRequest[];
  formas_pago: ComprobanteFormaPagoRequest[];
}

export interface CotizacionConvertRequest {
  tipo?: TipoComprobante;
}

// ─── Pedido de Stock ─────────────────────────────────────────────

export interface DetallePedidoStockResponse {
  id: number | null;
  articulo_codigo: string;
  articulo_descripcion: string | null;
  rubro_id: number;
  rubro_nombre: string | null;
  cantidad: number;
  precio_unitario: number;
  total: number;
  stock_actual_al_pedido: number;
  stock_minimo: number;
  stock_pedido: number;
  multiplo: number;
  inventario_estado: InventarioEstado;
}

export interface PedidoStockResponse {
  id: number;
  vendedor_id: number;
  vendedor_nombre: string | null;
  fecha: string | null;
  estado: EstadoPedido;
  estado_sincronizacion: EstadoSincronizacion;
  detalles: DetallePedidoStockResponse[];
}

export interface DetallePedidoStockRequest {
  articulo_codigo: string;
  cantidad: number;
}

export interface PedidoStockRequest {
  vendedor_id?: number;
  detalles: DetallePedidoStockRequest[];
}

// ─── API Error ────────────────────────────────────────────────

export interface ApiError {
  error_code: string;
  message: string;
  status: number;
}