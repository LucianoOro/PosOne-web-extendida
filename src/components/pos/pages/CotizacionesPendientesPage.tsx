import { useState, useCallback } from "react";
import { Search, FileText, ArrowRightCircle, RefreshCw, X, Filter } from "lucide-react";
import { comprobantesApi } from "@/api/api";
import { tipoComprobanteLabel } from "@/lib/helpers";
import type { ComprobanteResponse, TipoComprobante } from "@/api/types";
import { usePolling } from "@/hooks/usePolling";

type ViewMode = "pendientes" | "todas";

export function CotizacionesPendientesPage() {
  const [cotizaciones, setCotizaciones] = useState<ComprobanteResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("pendientes");

  const cargarCotizaciones = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      if (viewMode === "pendientes") {
        const data = await comprobantesApi.cotizacionesPendientes();
        setCotizaciones(data);
      } else {
        const data = await comprobantesApi.porTipo("COTIZACION" as TipoComprobante);
        setCotizaciones(data);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [viewMode]);

  usePolling(cargarCotizaciones, 8000);

  // Filtrar por búsqueda (cliente, número, canal)
  const cotizacionesFiltradas = searchQuery
    ? cotizaciones.filter(c =>
        (c.cliente_razon_social || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        String(c.numero).includes(searchQuery) ||
        (c.canal || "WEB").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.tipo).toLowerCase().includes(searchQuery.toLowerCase())
      )
    : cotizaciones;

  const totalPendientes = cotizacionesFiltradas.reduce((sum, c) => sum + c.total, 0);

  // Imprimir PDF de una cotización
  const handleImprimir = async (id: number, cot: ComprobanteResponse) => {
    try {
      const blob = await comprobantesApi.pdf(id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Cotizacion_${cot.punto_venta.toString().padStart(4, "0")}-${cot.numero.toString().padStart(8, "0")}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      const msg = err.message || "Error desconocido";
      alert(msg.includes("404") || msg.includes("Not Found")
        ? "No se pudo generar el PDF. Verificá que el backend esté actualizado y reiniciado."
        : `Error al generar PDF: ${msg}`);
    }
  };

  // Convertir cotización a factura
  const handleConvertir = async (cotId: number, cot: ComprobanteResponse) => {
    if (!confirm(`¿Convertir cotización #${cot.numero} en Factura B?`)) return;
    try {
      await comprobantesApi.convertirCotizacion(cotId, { tipo: "FACTURA_B" });
      alert("✅ Cotización convertida a Factura B correctamente");
      // Remover de la lista sin recargar toda la página
      setCotizaciones(prev => prev.filter(c => c.id !== cotId));
    } catch (err: any) {
      const msg = err.message || "Error desconocido";
      if (msg.includes("bloqueado")) {
        alert("⚠ No se puede convertir: uno o más artículos de esta cotización están bloqueados.\n\nDetalles: " + msg);
      } else if (msg.includes("ya convertida") || msg.includes("YA_CONVERTIDA")) {
        alert("⚠ Esta cotización ya fue convertida a factura anteriormente.");
        setCotizaciones(prev => prev.filter(c => c.id !== cotId));
      } else if (msg.includes("CAJA_NO_ABIERTA")) {
        alert("⚠ No hay caja abierta. Abrí una caja antes de convertir la cotización.");
      } else if (msg.includes("STOCK_INSUFICIENTE")) {
        alert("⚠ No hay stock suficiente para alguno de los artículos. El stock puede haber cambiado desde que se hizo la cotización.");
      } else {
        alert("Error al convertir: " + msg);
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#c0392b] text-white">
        <div className="flex items-center gap-2">
          <FileText size={18} />
          <span className="font-semibold text-sm">Cotizaciones</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#f5d5d0]">
            {cotizacionesFiltradas.length} cotización(es) | Total: ${totalPendientes.toFixed(2)}
          </span>
          <button
            onClick={cargarCotizaciones}
            className="flex items-center gap-1 px-2 py-1 bg-[#a93226] hover:bg-[#922b21] border border-[#922b21] text-xs"
          >
            <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
            <span>Actualizar</span>
          </button>
        </div>
      </div>

      {/* View Mode Tabs + Search Bar */}
      <div className="flex items-center gap-2 px-4 py-2 bg-[#f5f5f5] border-b border-[#c0c0c0]">
        {/* Tabs */}
        <div className="flex border border-[#c0c0c0]">
          <button
            onClick={() => setViewMode("pendientes")}
            className={`px-3 py-1 text-xs font-medium ${
              viewMode === "pendientes"
                ? "bg-[#c0392b] text-white"
                : "bg-white text-[#666] hover:bg-[#f0f0f0]"
            }`}
          >
            Pendientes
          </button>
          <button
            onClick={() => setViewMode("todas")}
            className={`px-3 py-1 text-xs font-medium ${
              viewMode === "todas"
                ? "bg-[#c0392b] text-white"
                : "bg-white text-[#666] hover:bg-[#f0f0f0]"
            }`}
          >
            Todas
          </button>
        </div>
        {/* Search */}
        <div className="flex items-center gap-1 flex-1 border border-[#c0c0c0] bg-white px-2 py-1">
          <Search size={14} className="text-[#999]" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Buscar por cliente, número, canal..."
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
      <div className="flex-1 overflow-auto">
        {loading ? (
          <div className="flex items-center justify-center h-full text-[#999]">
            <RefreshCw size={24} className="animate-spin mr-2" />
            <span>Cargando cotizaciones...</span>
          </div>
        ) : cotizacionesFiltradas.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-[#999]">
            <FileText size={48} className="mb-2 opacity-50" />
            <span className="text-sm">
              {viewMode === "pendientes"
                ? "No hay cotizaciones pendientes"
                : "No hay cotizaciones"}
            </span>
            <span className="text-xs mt-1">
              {viewMode === "pendientes"
                ? "Las cotizaciones convertidas a factura no aparecen aquí"
                : "Aún no se crearon cotizaciones en el sistema"}
            </span>
          </div>
        ) : (
          <table className="w-full border-collapse text-sm">
            <thead className="bg-[#f0f0f0] sticky top-0">
              <tr className="border-b border-[#c0c0c0]">
                <th className="text-left px-3 py-2 font-medium text-[#333]">N°</th>
                <th className="text-left px-3 py-2 font-medium text-[#333]">Cliente</th>
                <th className="text-left px-3 py-2 font-medium text-[#333]">Fecha</th>
                <th className="text-center px-3 py-2 font-medium text-[#333]">Origen</th>
                <th className="text-center px-3 py-2 font-medium text-[#333]">Estado</th>
                <th className="text-right px-3 py-2 font-medium text-[#333]">Total</th>
                <th className="text-center px-3 py-2 font-medium text-[#333]">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cotizacionesFiltradas.map((cot, index) => (
                <tr
                  key={cot.id}
                  className={`border-b border-[#e8e8e8] hover:bg-[#fff8e8] ${
                    index % 2 === 0 ? "bg-white" : "bg-[#fafafa]"
                  }`}
                >
                  <td className="px-3 py-2 font-mono text-[#333] text-xs">
                    {cot.punto_venta.toString().padStart(4, "0")}-{cot.numero.toString().padStart(8, "0")}
                  </td>
                  <td className="px-3 py-2 text-[#333]">
                    {cot.cliente_razon_social || `Cliente #${cot.cliente_id}`}
                  </td>
                  <td className="px-3 py-2 text-[#666] text-xs">
                    {cot.fecha ? new Date(cot.fecha).toLocaleDateString("es-AR") : "—"}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <span className={`px-2 py-0.5 text-xs font-medium rounded ${
                      (cot.canal || "WEB") === "WHATSAPP"
                        ? "bg-[#d4edda] text-[#155724]"
                        : "bg-[#e8e8e8] text-[#555]"
                    }`}>
                      {(cot.canal || "WEB") === "WHATSAPP" ? "📱 WhatsApp" : "🖥 Web"}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-center">
                    <span className={`px-2 py-0.5 text-xs font-medium rounded ${
                      cot.cotizacion_origen_id
                        ? "bg-[#d4edda] text-[#155724]"
                        : "bg-[#fef3cd] text-[#856404]"
                    }`}>
                      {cot.cotizacion_origen_id ? "Convertida" : "Pendiente"}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right font-mono font-medium text-[#333]">
                    ${cot.total.toFixed(2)}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => handleImprimir(cot.id, cot)}
                        className="px-2 py-1 text-xs bg-[#5080b0] text-white hover:bg-[#4070a0] border border-[#4070a0]"
                        title="Imprimir PDF"
                      >
                        📄 PDF
                      </button>
                      {!cot.cotizacion_origen_id && (
                        <button
                          onClick={() => handleConvertir(cot.id, cot)}
                          className="px-2 py-1 text-xs bg-[#4a7c4a] text-white hover:bg-[#3a6c3a] border border-[#3a6c3a] flex items-center gap-1"
                          title="Convertir a Factura B"
                        >
                          <ArrowRightCircle size={12} />
                          Facturar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Footer Summary */}
      {cotizacionesFiltradas.length > 0 && (
        <div className="px-4 py-2 bg-[#f5f5f5] border-t border-[#c0c0c0] flex items-center justify-between text-sm">
          <div className="flex items-center gap-4">
            <span className="text-[#666]">
              {viewMode === "pendientes"
                ? `${cotizacionesFiltradas.length} pendiente(s)`
                : `${cotizacionesFiltradas.length} cotización(es)`}
            </span>
            <span className="text-xs text-[#999]">
              🖥 Web: {cotizacionesFiltradas.filter(c => (c.canal || "WEB") === "WEB").length} |
              📱 WhatsApp: {cotizacionesFiltradas.filter(c => c.canal === "WHATSAPP").length}
            </span>
          </div>
          <span className="font-medium text-[#333]">
            Total: ${totalPendientes.toFixed(2)}
          </span>
        </div>
      )}
    </div>
  );
}

// tipoLabel replaced by tipoComprobanteLabel from helpers