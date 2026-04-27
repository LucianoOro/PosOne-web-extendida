import { useState, useEffect, useRef, useCallback } from "react";
import { Search, FileText, RefreshCw, X, Download, Eye, ChevronDown, ChevronUp } from "lucide-react";
import { comprobantesApi } from "@/api/api";
import { tipoComprobanteLabel, formatMoney } from "@/lib/helpers";
import type { ComprobanteResponse, TipoComprobante } from "@/api/types";
import { usePolling } from "@/hooks/usePolling";

type ViewFilter = "TODAS" | TipoComprobante;

const FILTER_OPTIONS: ViewFilter[] = ["TODAS", "FACTURA_A", "FACTURA_B", "FACTURA_C", "COTIZACION", "NOTA_CREDITO"];

const FILTER_LABELS: Record<string, string> = {
  TODAS: "Todas",
  FACTURA_A: "Factura A",
  FACTURA_B: "Factura B",
  FACTURA_C: "Factura C",
  COTIZACION: "Cotización",
  NOTA_CREDITO: "Nota Crédito",
};

export function ConsultasPage() {
  const [comprobantes, setComprobantes] = useState<ComprobanteResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<ViewFilter>("TODAS");
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Detail modal state
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [detail, setDetail] = useState<ComprobanteResponse | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  const cargarComprobantes = async (tipo: ViewFilter) => {
    try {
      setLoading(true);
      setError(null);
      if (tipo === "TODAS") {
        const [fa, fb, fc, cotiz, nc] = await Promise.all([
          comprobantesApi.porTipo("FACTURA_A"),
          comprobantesApi.porTipo("FACTURA_B"),
          comprobantesApi.porTipo("FACTURA_C"),
          comprobantesApi.porTipo("COTIZACION"),
          comprobantesApi.porTipo("NOTA_CREDITO"),
        ]);
        setComprobantes([...fa, ...fb, ...fc, ...cotiz, ...nc]);
      } else {
        const data = await comprobantesApi.porTipo(tipo as TipoComprobante);
        setComprobantes(data);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadCurrentFilter = useCallback(() => {
    cargarComprobantes(filter);
  }, [filter]);

  usePolling(loadCurrentFilter, 10000);

  // Fetch detail when a row is selected
  useEffect(() => {
    if (selectedId === null) {
      setDetail(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        setDetailLoading(true);
        setDetailError(null);
        const data = await comprobantesApi.get(selectedId);
        if (!cancelled) setDetail(data);
      } catch (err: any) {
        if (!cancelled) setDetailError(err.message || "Error al cargar detalle");
      } finally {
        if (!cancelled) setDetailLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [selectedId]);

  // Filter by search
  const filtered = searchQuery
    ? comprobantes.filter(c => {
        const q = searchQuery.toLowerCase();
        return (
          (c.cliente_razon_social || "").toLowerCase().includes(q) ||
          String(c.numero).includes(q) ||
          c.tipo.toLowerCase().includes(q) ||
          (c.canal || "WEB").toLowerCase().includes(q) ||
          (c.fecha || "").includes(q) ||
          (c.vendedor_nombre || "").toLowerCase().includes(q)
        );
      })
    : comprobantes;

  // Sort by date descending
  const sorted = [...filtered].sort((a, b) => {
    if (a.fecha && b.fecha) return new Date(b.fecha).getTime() - new Date(a.fecha).getTime();
    return b.id - a.id;
  });

  const totalGeneral = sorted.reduce((sum, c) => sum + c.total, 0);

  const exportCSV = () => {
    if (sorted.length === 0) return;
    const headers = ["Tipo", "PuntoVenta", "Numero", "Cliente", "Vendedor", "Fecha", "Canal", "Sincronizacion", "Total"];
    const rows = sorted.map(c => [
      tipoComprobanteLabel(c.tipo),
      c.punto_venta,
      c.numero,
      c.cliente_razon_social || `Cliente #${c.cliente_id}`,
      c.vendedor_nombre || "",
      c.fecha ? new Date(c.fecha).toLocaleDateString("es-AR") : "",
      c.canal || "WEB",
      c.estado_sincronizacion,
      c.total.toFixed(2),
    ].join(";"));
    const csv = [headers.join(";"), ...rows].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `comprobantes_${filter}_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Listen for Ribbon actions
  useEffect(() => {
    const handler = (e: Event) => {
      const action = (e as CustomEvent).detail;
      if (action === "consultas:focus-search") {
        searchInputRef.current?.focus();
      } else if (action === "consultas:export-csv") {
        exportCSV();
      }
    };
    window.addEventListener("ribbon-action", handler);
    return () => window.removeEventListener("ribbon-action", handler);
  }, [sorted, filter]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleImprimir = async (id: number, comp: ComprobanteResponse, e: React.MouseEvent) => {
    e.stopPropagation(); // Don't open detail modal
    try {
      const blob = await comprobantesApi.pdf(id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${comp.tipo}_${comp.punto_venta.toString().padStart(4, "0")}-${comp.numero.toString().padStart(8, "0")}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      const msg = err.message || "Error desconocido";
      alert(msg.includes("404") || msg.includes("Not Found")
        ? "No se pudo generar el PDF. Verificá que el backend esté actualizado."
        : `Error al generar PDF: ${msg}`);
    }
  };

  const handleDetailPdf = async () => {
    if (!detail) return;
    await handleImprimir(detail.id, detail, { stopPropagation: () => {} } as React.MouseEvent);
  };

  // Sync badge
  const syncBadge = (estado: string) => {
    if (estado === "SINCRONIZADO") {
      return <span className="px-1.5 py-0.5 text-[10px] font-medium rounded bg-[#d4edda] text-[#155724]">Sinc</span>;
    }
    return <span className="px-1.5 py-0.5 text-[10px] font-medium rounded bg-[#fff3cd] text-[#856404]">Pend</span>;
  };

  // Canal badge
  const canalBadge = (canal?: string) => {
    const c = canal || "WEB";
    if (c === "WHATSAPP") {
      return <span className="px-1.5 py-0.5 text-[10px] font-medium rounded bg-[#d4edda] text-[#155724]">📱 WA</span>;
    }
    return <span className="px-1.5 py-0.5 text-[10px] font-medium rounded bg-[#e8e8e8] text-[#555]">🖥 Web</span>;
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#c0392b] text-white">
        <div className="flex items-center gap-2">
          <FileText size={18} />
          <span className="font-semibold text-sm">Consultas de Comprobantes</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#f5d5d0]">
            {sorted.length} resultado(s) | Total: {formatMoney(totalGeneral)}
          </span>
          <button
            onClick={() => cargarComprobantes(filter)}
            className="flex items-center gap-1 px-2 py-1 bg-[#a93226] hover:bg-[#922b21] border border-[#922b21] text-xs"
          >
            <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
            <span>Actualizar</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs + Search */}
      <div className="px-4 py-2 bg-[#f5f5f5] border-b border-[#c0c0c0]">
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          {FILTER_OPTIONS.map(tipo => (
            <button
              key={tipo}
              onClick={() => setFilter(tipo)}
              className={`px-3 py-1 text-xs font-medium border ${
                filter === tipo
                  ? "bg-[#c0392b] text-white border-[#c0392b]"
                  : "bg-white text-[#666] border-[#c0c0c0] hover:bg-[#f0f0f0]"
              }`}
            >
              {FILTER_LABELS[tipo]}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 border border-[#c0c0c0] bg-white px-2 py-1">
          <Search size={14} className="text-[#999]" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Buscar por cliente, número, tipo, vendedor, canal..."
            className="flex-1 outline-none text-sm"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery("")} className="text-[#999] hover:text-[#333]">
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="px-4 py-2 bg-[#ffe0e0] text-[#c0392b] text-sm border-b border-[#c0392b]">
          ⚠ {error}
        </div>
      )}

      {/* Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Table */}
        <div className={`flex-1 overflow-auto ${selectedId ? "hidden md:block md:w-1/2" : ""}`}>
          {loading ? (
            <div className="flex items-center justify-center h-full text-[#999]">
              <RefreshCw size={24} className="animate-spin mr-2" />
              <span>Cargando comprobantes...</span>
            </div>
          ) : sorted.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-[#999]">
              <FileText size={48} className="mb-2 opacity-50" />
              <span className="text-sm">No hay comprobantes para este filtro</span>
            </div>
          ) : (
            <table className="w-full border-collapse text-sm">
              <thead className="bg-[#f0f0f0] sticky top-0">
                <tr className="border-b border-[#c0c0c0]">
                  <th className="text-left px-3 py-2 font-medium text-[#333]">Tipo</th>
                  <th className="text-left px-3 py-2 font-medium text-[#333]">N°</th>
                  <th className="text-left px-3 py-2 font-medium text-[#333]">Cliente</th>
                  <th className="text-left px-3 py-2 font-medium text-[#333]">Vendedor</th>
                  <th className="text-left px-3 py-2 font-medium text-[#333]">Fecha</th>
                  <th className="text-center px-3 py-2 font-medium text-[#333]">Origen</th>
                  <th className="text-center px-3 py-2 font-medium text-[#333] w-[50px]">Sinc</th>
                  <th className="text-right px-3 py-2 font-medium text-[#333]">Total</th>
                  <th className="text-center px-3 py-2 font-medium text-[#333] w-[60px]">PDF</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((comp, index) => (
                  <tr
                    key={comp.id}
                    onClick={() => setSelectedId(comp.id)}
                    className={`border-b border-[#e8e8e8] hover:bg-[#fff8e8] cursor-pointer ${
                      index % 2 === 0 ? "bg-white" : "bg-[#fafafa]"
                    } ${
                      selectedId === comp.id ? "ring-2 ring-inset ring-[#c0392b] bg-[#fff0f0]" : ""
                    }`}
                  >
                    <td className="px-3 py-2">
                      <span className={`px-2 py-0.5 text-xs font-medium rounded ${
                        comp.tipo === "COTIZACION"
                          ? "bg-[#fef3cd] text-[#856404]"
                          : comp.tipo === "FACTURA_A"
                          ? "bg-[#d4edda] text-[#155724]"
                          : comp.tipo === "NOTA_CREDITO"
                          ? "bg-[#f8d7da] text-[#721c24]"
                          : "bg-[#cce5ff] text-[#004085]"
                      }`}>
                        {tipoComprobanteLabel(comp.tipo)}
                      </span>
                    </td>
                    <td className="px-3 py-2 font-mono text-xs text-[#333]">
                      {comp.punto_venta.toString().padStart(4, "0")}-{comp.numero.toString().padStart(8, "0")}
                    </td>
                    <td className="px-3 py-2 text-[#333]">
                      {comp.cliente_razon_social || `Cliente #${comp.cliente_id}`}
                    </td>
                    <td className="px-3 py-2 text-[#666] text-xs">
                      {comp.vendedor_nombre || "—"}
                    </td>
                    <td className="px-3 py-2 text-[#666] text-xs">
                      {comp.fecha ? new Date(comp.fecha).toLocaleDateString("es-AR") : "—"}
                    </td>
                    <td className="px-3 py-2 text-center">{canalBadge(comp.canal)}</td>
                    <td className="px-3 py-2 text-center">{syncBadge(comp.estado_sincronizacion)}</td>
                    <td className="px-3 py-2 text-right font-mono font-medium text-[#333]">
                      {formatMoney(comp.total)}
                    </td>
                    <td className="px-3 py-2 text-center">
                      <button
                        onClick={(e) => handleImprimir(comp.id, comp, e)}
                        className="p-1 text-[#5080b0] hover:text-[#4070a0] hover:bg-[#f0f0f0] rounded"
                        title="Descargar PDF"
                      >
                        <Download size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Detail Panel */}
        {selectedId && (
          <div className="w-full md:w-1/2 border-l border-[#c0c0c0] bg-[#fafafa] flex flex-col overflow-auto">
            <div className="flex items-center justify-between px-3 py-2 bg-[#c0392b] text-white">
              <span className="font-semibold text-sm">Detalle de Comprobante</span>
              <button onClick={() => setSelectedId(null)} className="hover:text-[#f5d5d0]">
                <X size={16} />
              </button>
            </div>

            {detailLoading ? (
              <div className="flex items-center justify-center h-32 text-[#999]">
                <RefreshCw size={20} className="animate-spin mr-2" />
                <span>Cargando detalle...</span>
              </div>
            ) : detailError ? (
              <div className="p-4 text-[#c0392b] text-sm">Error: {detailError}</div>
            ) : detail ? (
              <div className="p-4 text-sm space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div>
                    <span className={`px-2 py-0.5 text-xs font-medium rounded ${
                      detail.tipo === "COTIZACION"
                        ? "bg-[#fef3cd] text-[#856404]"
                        : detail.tipo === "FACTURA_A"
                        ? "bg-[#d4edda] text-[#155724]"
                        : detail.tipo === "NOTA_CREDITO"
                        ? "bg-[#f8d7da] text-[#721c24]"
                        : "bg-[#cce5ff] text-[#004085]"
                    }`}>
                      {tipoComprobanteLabel(detail.tipo)}
                    </span>
                    <span className="ml-2 font-mono text-xs text-[#666]">
                      {detail.punto_venta.toString().padStart(4, "0")}-{detail.numero.toString().padStart(8, "0")}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {canalBadge(detail.canal)}
                    {syncBadge(detail.estado_sincronizacion)}
                  </div>
                </div>

                {/* Client + Vendor info */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 bg-white border border-[#e0e0e0] p-3 rounded">
                  <div><span className="text-[#999]">Cliente:</span> <span className="font-medium">{detail.cliente_razon_social || `Cliente #${detail.cliente_id}`}</span></div>
                  <div><span className="text-[#999]">Vendedor:</span> <span className="font-medium">{detail.vendedor_nombre || "—"}</span></div>
                  <div><span className="text-[#999]">Fecha:</span> <span>{detail.fecha ? new Date(detail.fecha).toLocaleDateString("es-AR") : "—"}</span></div>
                  <div><span className="text-[#999]">Consumidor Final:</span> <span>{detail.consumidor_final ? "Sí" : "No"}</span></div>
                  {detail.cotizacion_origen_id && (
                    <div><span className="text-[#999]">Origen Cotización:</span> <span className="text-[#5080b0]">#{detail.cotizacion_origen_id}</span></div>
                  )}
                </div>

                {/* Line items */}
                <div>
                  <h4 className="font-medium text-[#333] mb-1 text-xs uppercase tracking-wide">Detalles</h4>
                  <table className="w-full border-collapse text-xs">
                    <thead className="bg-[#f0f0f0]">
                      <tr>
                        <th className="text-left px-2 py-1 border-b border-[#c0c0c0]">Código</th>
                        <th className="text-left px-2 py-1 border-b border-[#c0c0c0]">Descripción</th>
                        <th className="text-right px-2 py-1 border-b border-[#c0c0c0]">Cant.</th>
                        <th className="text-right px-2 py-1 border-b border-[#c0c0c0]">P.Unit.</th>
                        <th className="text-right px-2 py-1 border-b border-[#c0c0c0]">Dto%</th>
                        <th className="text-right px-2 py-1 border-b border-[#c0c0c0]">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detail.detalles.map((d, i) => (
                        <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-[#fafafa]"}>
                          <td className="px-2 py-1 font-mono text-[#c0392b]">{d.articulo_codigo}</td>
                          <td className="px-2 py-1">{d.articulo_descripcion || d.articulo_codigo}</td>
                          <td className="px-2 py-1 text-right">{d.cantidad}</td>
                          <td className="px-2 py-1 text-right font-mono">{formatMoney(d.precio_unitario)}</td>
                          <td className="px-2 py-1 text-right">{d.porc_dto > 0 ? `${d.porc_dto}%` : "—"}</td>
                          <td className="px-2 py-1 text-right font-mono font-medium">{formatMoney(d.subtotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Payment methods */}
                {detail.formas_pago.length > 0 && (
                  <div>
                    <h4 className="font-medium text-[#333] mb-1 text-xs uppercase tracking-wide">Formas de Pago</h4>
                    <table className="w-full border-collapse text-xs">
                      <thead className="bg-[#f0f0f0]">
                        <tr>
                          <th className="text-left px-2 py-1 border-b border-[#c0c0c0]">Forma</th>
                          <th className="text-right px-2 py-1 border-b border-[#c0c0c0]">Monto</th>
                          <th className="text-right px-2 py-1 border-b border-[#c0c0c0]">Cuotas</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detail.formas_pago.map((fp, i) => (
                          <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-[#fafafa]"}>
                            <td className="px-2 py-1">{fp.forma_pago_nombre || `Forma #${fp.forma_pago_id}`}</td>
                            <td className="px-2 py-1 text-right font-mono">{formatMoney(fp.monto)}</td>
                            <td className="px-2 py-1 text-right">{fp.cuotas > 1 ? `${fp.cuotas} cuotas` : "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Totals */}
                <div className="bg-white border border-[#e0e0e0] p-3 rounded">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#666]">Subtotal:</span>
                    <span className="font-mono">{formatMoney(detail.subtotal)}</span>
                  </div>
                  {detail.descuento_pie > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-[#666]">Descuento:</span>
                      <span className="font-mono text-[#c0392b]">-{formatMoney(detail.descuento_pie)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-bold border-t border-[#c0c0c0] pt-1 mt-1">
                    <span>Total:</span>
                    <span className="text-[#006600]">{formatMoney(detail.total)}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={handleDetailPdf}
                    className="flex items-center gap-1 px-3 py-1.5 bg-[#5080b0] text-white text-sm hover:bg-[#4070a0] border border-[#4070a0]"
                  >
                    <Download size={14} />
                    <span>Descargar PDF</span>
                  </button>
                  <button
                    onClick={() => setSelectedId(null)}
                    className="px-3 py-1.5 border border-[#c0c0c0] text-sm text-[#666] hover:bg-[#f0f0f0]"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>

      {/* Footer */}
      {sorted.length > 0 && !selectedId && (
        <div className="px-4 py-2 bg-[#f5f5f5] border-t border-[#c0c0c0] flex items-center justify-between text-sm">
          <div className="flex items-center gap-4">
            <span className="text-[#666]">{sorted.length} comprobante(s)</span>
            <span className="text-xs text-[#999]">
              🖩 Web: {sorted.filter(c => (c.canal || "WEB") === "WEB").length} |
              📱 WhatsApp: {sorted.filter(c => c.canal === "WHATSAPP").length}
            </span>
          </div>
          <span className="font-medium text-[#333]">Total: {formatMoney(totalGeneral)}</span>
        </div>
      )}
    </div>
  );
}