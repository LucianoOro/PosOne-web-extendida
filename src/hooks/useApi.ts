/**
 * Custom Hooks — PosONE Web Extendida
 * Wraps the namespaced API client with React state management.
 * Uses ApiClientError for structured error handling.
 */

import { useState, useCallback, useRef, useEffect } from "react";
import { ApiClientError } from "@/api/api";
import { articulosApi } from "@/api/api";
import { clientesApi } from "@/api/api";
import { cajaApi } from "@/api/api";
import { comprobantesApi } from "@/api/api";
import { catalogoApi } from "@/api/api";
import { pedidosStockApi } from "@/api/api";
import type {
  ArticuloResponse,
  ClienteResponse,
  CajaResponse,
  ComprobanteResponse,
  RubroResponse,
  FormaPagoResponse,
  VendedorResponse,
  PedidoStockResponse,
  ApiError,
  CajaOpenRequest,
  CajaCloseRequest,
  ComprobanteRequest,
  CotizacionConvertRequest,
  PedidoStockRequest,
  TipoComprobante,
  EstadoPedido,
} from "@/api/types";

// ─── Generic async hook ────────────────────────────────────────────

interface UseAsyncResult<T> {
  data: T | null;
  loading: boolean;
  error: ApiError | null;
  execute: (...args: unknown[]) => Promise<T | null>;
  reset: () => void;
}

function useAsync<T>(
  asyncFn: (...args: unknown[]) => Promise<T>,
  immediate = false,
): UseAsyncResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState<ApiError | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const execute = useCallback(
    async (...args: unknown[]): Promise<T | null> => {
      setLoading(true);
      setError(null);
      try {
        const result = await asyncFn(...args);
        if (mountedRef.current) {
          setData(result);
        }
        return result;
      } catch (err) {
        if (mountedRef.current) {
          if (err instanceof ApiClientError) {
            setError(err.apiError);
          } else if (err instanceof Error) {
            setError({
              error_code: "NETWORK_ERROR",
              message: err.message,
              status: 0,
            });
          }
        }
        return null;
      } finally {
        if (mountedRef.current) {
          setLoading(false);
        }
      }
    },
    [asyncFn],
  );

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  // Execute immediately if requested
  useEffect(() => {
    if (immediate) {
      execute();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { data, loading, error, execute, reset };
}

// ─── Artículos Hooks ───────────────────────────────────────────────

export function useArticulos() {
  return useAsync<ArticuloResponse[]>(() => articulosApi.list());
}

export function useArticulosSearch() {
  return useAsync<ArticuloResponse[]>((...args: unknown[]) => {
    const query = args[0] as string;
    return articulosApi.search(query);
  });
}

export function useArticulo() {
  return useAsync<ArticuloResponse>((...args: unknown[]) => {
    const codigo = args[0] as string;
    return articulosApi.get(codigo);
  });
}

export function useArticulosBajoStock() {
  return useAsync<ArticuloResponse[]>(() => articulosApi.bajoStock());
}

export function useArticulosByRubro() {
  return useAsync<ArticuloResponse[]>((...args: unknown[]) => {
    const rubroId = args[0] as number;
    return articulosApi.porRubro(rubroId);
  });
}

// ─── Clientes Hooks ────────────────────────────────────────────────

export function useClientes() {
  return useAsync<ClienteResponse[]>(() => clientesApi.list());
}

export function useClientesSearch() {
  return useAsync<ClienteResponse[]>((...args: unknown[]) => {
    const query = args[0] as string;
    return clientesApi.search(query);
  });
}

export function useCliente() {
  return useAsync<ClienteResponse>((...args: unknown[]) => {
    const id = args[0] as number;
    return clientesApi.get(id);
  });
}

// ─── Caja Hooks ────────────────────────────────────────────────────

export function useCajaAbierta() {
  return useAsync<CajaResponse>(() => cajaApi.abierta());
}

export function useAbrirCaja() {
  return useAsync<CajaResponse>((...args: unknown[]) => {
    const data = args[0] as CajaOpenRequest;
    return cajaApi.abrir(data);
  });
}

export function useCerrarCaja() {
  return useAsync<CajaResponse>((...args: unknown[]) => {
    const cajaId = args[0] as number;
    const data = args[1] as CajaCloseRequest;
    return cajaApi.cerrar(cajaId, data);
  });
}

// ─── Comprobantes Hooks ────────────────────────────────────────────

export function useCreateComprobante() {
  return useAsync<ComprobanteResponse>((...args: unknown[]) => {
    const data = args[0] as ComprobanteRequest;
    return comprobantesApi.crear(data);
  });
}

export function useComprobante() {
  return useAsync<ComprobanteResponse>((...args: unknown[]) => {
    const id = args[0] as number;
    return comprobantesApi.get(id);
  });
}

export function useCotizacionesPendientes() {
  return useAsync<ComprobanteResponse[]>(() => comprobantesApi.cotizacionesPendientes());
}

export function useComprobantesByTipo() {
  return useAsync<ComprobanteResponse[]>((...args: unknown[]) => {
    const tipo = args[0] as TipoComprobante;
    return comprobantesApi.porTipo(tipo);
  });
}

export function useComprobantesByCaja() {
  return useAsync<ComprobanteResponse[]>((...args: unknown[]) => {
    const cajaId = args[0] as number;
    return comprobantesApi.porCaja(cajaId);
  });
}

export function useConvertirCotizacion() {
  return useAsync<ComprobanteResponse>((...args: unknown[]) => {
    const cotizacionId = args[0] as number;
    const data = args[1] as CotizacionConvertRequest;
    return comprobantesApi.convertirCotizacion(cotizacionId, data);
  });
}

// ─── Catálogo Hooks ────────────────────────────────────────────────

export function useRubros() {
  return useAsync<RubroResponse[]>(() => catalogoApi.rubros());
}

export function useFormasPago() {
  return useAsync<FormaPagoResponse[]>(() => catalogoApi.formasPago());
}

export function useVendedores() {
  return useAsync<VendedorResponse[]>(() => catalogoApi.vendedores());
}

// ─── Pedido Stock Hooks ────────────────────────────────────────────

export function useCreatePedidoStock() {
  return useAsync<PedidoStockResponse>((...args: unknown[]) => {
    const data = args[0] as PedidoStockRequest;
    return pedidosStockApi.crear(data);
  });
}

export function usePedidoStock() {
  return useAsync<PedidoStockResponse>((...args: unknown[]) => {
    const id = args[0] as number;
    return pedidosStockApi.get(id);
  });
}

export function usePedidosStock() {
  return useAsync<PedidoStockResponse[]>((...args: unknown[]) => {
    const estado = args[0] as EstadoPedido | undefined;
    return pedidosStockApi.listar(estado);
  });
}