/**
 * Funciones helper de dominio — PosONE Web Extendida
 * Utilidades de negocio para mapeos de tipos y formatos.
 */

import type { CondicionIVA, InventarioEstado, TipoComprobante } from "@/api/types";

// ─── Constantes ────────────────────────────────────────────────────

/** ID del cliente consumidor final genérico */
export const CLIENTE_CONSUMIDOR_FINAL_ID = 1;

// ─── Códigos de Error ───────────────────────────────────────────────

export const ERROR_CODES = {
  CAJA_NO_ABIERTA: "CAJA_NO_ABIERTA",
  ARTICULO_BLOQUEADO: "ARTICULO_BLOQUEADO",
  ARTICULO_NO_ENCONTRADO: "ARTICULO_NO_ENCONTRADO",
  COTIZACION_YA_CONVERTIDA: "COTIZACION_YA_CONVERTIDA",
  CLIENTE_NO_ENCONTRADO: "CLIENTE_NO_ENCONTRADO",
} as const;

export const ERROR_MESSAGES: Record<string, string> = {
  [ERROR_CODES.CAJA_NO_ABIERTA]: "Debe abrir caja antes de facturar",
  [ERROR_CODES.ARTICULO_BLOQUEADO]: "Artículo bloqueado",
  [ERROR_CODES.ARTICULO_NO_ENCONTRADO]: "Artículo no encontrado",
  [ERROR_CODES.COTIZACION_YA_CONVERTIDA]: "La cotización ya fue convertida",
  [ERROR_CODES.CLIENTE_NO_ENCONTRADO]: "Cliente no encontrado",
};

// ─── Mapeos de Dominio ────────────────────────────────────────────

/** Determina el tipo de comprobante según condición IVA del cliente */
export function tipoComprobanteParaCliente(condicionIva: CondicionIVA): TipoComprobante {
  switch (condicionIva) {
    case "RESPONSABLE_INSCRIPTO":
      return "FACTURA_A";
    case "CONSUMIDOR_FINAL":
      return "FACTURA_B";
    case "MONOTRIBUTO":
    case "EXENTO":
      return "FACTURA_C";
  }
}

/** Mapea inventario_estado a clases Tailwind CSS (tema Crimson) */
export function inventarioEstadoColor(estado: InventarioEstado): string {
  switch (estado) {
    case "ALTO":
      return "text-green-700 bg-green-50";
    case "MEDIO":
      return "text-amber-700 bg-amber-50";
    case "BAJO":
      return "text-red-700 bg-red-50";
    case "BLOQUEADO":
      return "text-gray-500 bg-gray-100";
    default:
      return "text-gray-500 bg-gray-50";
  }
}

/** Etiqueta legible para tipo de comprobante */
export function tipoComprobanteLabel(tipo: TipoComprobante): string {
  const labels: Record<TipoComprobante, string> = {
    FACTURA_A: "Factura A",
    FACTURA_B: "Factura B",
    FACTURA_C: "Factura C",
    COTIZACION: "Cotización",
    PRESUPUESTO: "Presupuesto",
    NOTA_CREDITO: "Nota de Crédito",
  };
  return labels[tipo] ?? tipo;
}

// ─── Formato ───────────────────────────────────────────────────────

/** Formatea un número como peso argentino */
export function formatMoney(value: number): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: 2,
  }).format(value);
}