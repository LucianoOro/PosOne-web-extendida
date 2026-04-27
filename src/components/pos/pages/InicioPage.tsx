import { useState, useCallback } from "react";
import { GaugeMeter } from "../GaugeMeter";
import { Printer, FileText, ChevronDown, RefreshCw, Package, ShoppingCart, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { cajaApi, comprobantesApi, articulosApi } from "@/api/api";
import { tipoComprobanteLabel, formatMoney } from "@/lib/helpers";
import type { CajaResponse, ComprobanteResponse, ArticuloResponse, TipoComprobante } from "@/api/types";
import { usePolling } from "@/hooks/usePolling";

interface EventLogEntry {
  id: string;
  origen: string;
  evento: string;
  hora: string;
  origenColor?: string;
  eventoColor?: string;
}

export function InicioPage() {
  const [caja, setCaja] = useState<CajaResponse | null>(null);
  const [comprobantesHoy, setComprobantesHoy] = useState<ComprobanteResponse[]>([]);
  const [articulosBajoStock, setArticulosBajoStock] = useState<ArticuloResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargarDatos = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [cajaData, bajaData] = await Promise.all([
        cajaApi.abierta(),
        articulosApi.bajoStock(),
      ]);
      setCaja(cajaData);
      setArticulosBajoStock(bajaData || []);

      if (cajaData) {
        try {
          const comps = await comprobantesApi.porCaja(cajaData.id);
          setComprobantesHoy(comps);
        } catch {
          setComprobantesHoy([]);
        }
      } else {
        setComprobantesHoy([]);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  usePolling(cargarDatos, 5000);

  // Construir event log a partir de datos reales
  const eventLog: EventLogEntry[] = [
    // Caja events
    ...(caja
      ? [{
          id: "caja-abierta",
          origen: "Caja",
          evento: `Caja Abierta : ${caja.id}, Vendedor : ${caja.vendedor_nombre || "N/A"}`,
          hora: caja.fecha_apertura ? new Date(caja.fecha_apertura).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" }) : "--:--",
          origenColor: "#0066cc",
          eventoColor: "#009900",
        }]
      : [{
          id: "caja-cerrada",
          origen: "Caja",
          evento: "No hay caja abierta",
          hora: "",
          origenColor: "#0066cc",
          eventoColor: "#cc0000",
        }]
    ),
    // Comprobantes
    ...comprobantesHoy.slice(0, 10).map((comp, i) => ({
      id: `comp-${comp.id}`,
      origen: tipoComprobanteLabel(comp.tipo),
      evento: `${tipoComprobanteLabel(comp.tipo)} #${comp.numero} - ${comp.cliente_razon_social || "Consumidor Final"} - ${formatMoney(comp.total)}`,
      hora: comp.fecha ? new Date(comp.fecha).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" }) : "--:--",
      origenColor: comp.tipo === "COTIZACION" ? "#cc6600" : "#009900",
      eventoColor: "#333",
    })),
    // Alertas de bajo stock
    ...articulosBajoStock.slice(0, 5).map((art, i) => ({
      id: `bajo-stock-${art.codigo}`,
      origen: "Stock",
      evento: `⚠ Bajo stock: ${art.descripcion} (Stock: ${art.stock_actual}, Mín: ${art.stock_minimo})`,
      hora: "",
      origenColor: "#cc0000",
      eventoColor: "#cc6600",
    })),
  ].reverse(); // Mostrar más recientes arriba

  const fechaHoy = new Date().toLocaleDateString("es-AR", { day: "numeric", month: "numeric", year: "numeric" });
  const totalVentas = comprobantesHoy
    .filter(c => c.tipo !== "COTIZACION")
    .reduce((sum, c) => sum + c.total, 0);
  const totalCotizaciones = comprobantesHoy
    .filter(c => c.tipo === "COTIZACION")
    .length;
  const stockAlertCount = articulosBajoStock.length;

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header Info Section */}
      <div className="flex border-b border-[#c0c0c0] bg-[#fafafa]">
        {/* Left - Cashier Info */}
        <div className="flex-1 p-4 border-r border-[#c0c0c0]">
          <div className="space-y-1 text-sm">
            <div className="flex">
              <span className="w-[180px] text-[#666]">Estado de Caja :</span>
              {caja ? (
                <span className="text-[#009900] font-medium flex items-center gap-1">
                  <CheckCircle2 size={14} />
                  Abierta (Vendedor: {caja.vendedor_nombre || "N/A"})
                </span>
              ) : (
                <span className="text-[#cc0000] font-medium flex items-center gap-1">
                  <XCircle size={14} />
                  Cerrada
                </span>
              )}
            </div>
            {caja && (
              <div className="flex">
                <span className="w-[180px] text-[#666]">Apertura :</span>
                <span className="text-[#0066cc]">
                  {caja.fecha_apertura ? new Date(caja.fecha_apertura).toLocaleString("es-AR") : "N/A"}
                </span>
              </div>
            )}
            <div className="flex">
              <span className="w-[180px] text-[#666]">Total Ventas Hoy :</span>
              <span className="text-[#009900] font-medium">${totalVentas.toFixed(2)}</span>
            </div>
            <div className="flex">
              <span className="w-[180px] text-[#666]">Cotizaciones Hoy :</span>
              <span className="text-[#0066cc]">{totalCotizaciones}</span>
            </div>
            <div className="flex">
              <span className="w-[180px] text-[#666]">Alertas Stock Bajo :</span>
              <span className={`${stockAlertCount > 0 ? "text-[#cc0000] font-medium" : "text-[#009900]"}`}>
                {stockAlertCount > 0 ? `⚠ ${stockAlertCount} artículo(s)` : "✓ Sin alertas"}
              </span>
            </div>
          </div>
        </div>

        {/* Center - Stats Cards */}
        <div className="flex-1 p-4 flex flex-col gap-3 border-r border-[#c0c0c0]">
          <div className="flex items-center gap-3 p-3 border border-[#c0c0c0] bg-white shadow-[inset_0_1px_0_#fff,0_1px_2px_rgba(0,0,0,0.1)]">
            <ShoppingCart size={20} className="text-[#009900]" />
            <div>
              <div className="text-xs text-[#666]">Comprobantes</div>
              <div className="text-lg font-bold text-[#333]">{comprobantesHoy.length}</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 border border-[#c0c0c0] bg-white shadow-[inset_0_1px_0_#fff,0_1px_2px_rgba(0,0,0,0.1)]">
            <Package size={20} className="text-[#0066cc]" />
            <div>
              <div className="text-xs text-[#666]">Bajo Stock</div>
              <div className={`text-lg font-bold ${stockAlertCount > 0 ? "text-[#cc0000]" : "text-[#009900]"}`}>
                {stockAlertCount}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-xs text-[#009900]">
              <span className="w-1.5 h-1.5 bg-[#009900] rounded-full animate-pulse" />
              Auto
            </span>
            <button
              onClick={cargarDatos}
              className="flex items-center justify-center gap-2 px-4 py-2 border border-[#5080b0] bg-[#5080b0] text-white hover:bg-[#4070a0] text-sm"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              <span>Actualizar</span>
            </button>
          </div>
        </div>

        {/* Right - Gauge */}
        <div className="w-[200px] p-4 flex flex-col items-center justify-center">
          <GaugeMeter value={comprobantesHoy.length * 5} />
          <div className="text-xs text-[#666] mt-1">Actividad</div>
        </div>
      </div>

      {/* Date Filter */}
      <div className="p-2 border-b border-[#c0c0c0] bg-[#f5f5f5] flex items-center gap-2">
        <div className="flex items-center gap-1 px-3 py-1 border border-[#c0c0c0] bg-white text-sm">
          <span>📅</span>
          <span>Hoy: {fechaHoy}</span>
        </div>
        {error && (
          <span className="text-[#cc0000] text-sm">⚠ {error}</span>
        )}
      </div>

      {/* Event Log Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-[#f0f0f0] sticky top-0">
            <tr className="border-b border-[#c0c0c0]">
              <th className="text-left px-3 py-2 font-medium text-[#333] border-r border-[#c0c0c0] w-8"></th>
              <th className="text-left px-3 py-2 font-medium text-[#333] border-r border-[#c0c0c0] w-[150px]">Origen</th>
              <th className="text-left px-3 py-2 font-medium text-[#333] border-r border-[#c0c0c0]">Evento</th>
              <th className="text-left px-3 py-2 font-medium text-[#333] border-r border-[#c0c0c0] w-[80px]">Hora</th>
            </tr>
          </thead>
          <tbody>
            {eventLog.length === 0 && !loading && (
              <tr>
                <td colSpan={4} className="text-center py-8 text-[#999]">
                  No hay actividad registrada. Abrí una caja para empezar.
                </td>
              </tr>
            )}
            {eventLog.map((event, index) => (
              <tr
                key={event.id}
                className={`border-b border-[#e8e8e8] hover:bg-[#f5f5f5] ${index % 2 === 0 ? 'bg-white' : 'bg-[#fafafa]'}`}
              >
                <td className="px-3 py-1.5 border-r border-[#e8e8e8]">
                  {event.origen === "Stock" ? (
                    <AlertTriangle size={14} className="text-[#cc0000]" />
                  ) : event.origen === "Caja" ? (
                    <FileText size={14} className="text-[#0066cc]" />
                  ) : (
                    <CheckCircle2 size={14} className="text-[#009900]" />
                  )}
                </td>
                <td
                  className="px-3 py-1.5 border-r border-[#e8e8e8] font-medium"
                  style={{ color: event.origenColor }}
                >
                  {event.origen}
                </td>
                <td
                  className="px-3 py-1.5 border-r border-[#e8e8e8]"
                  style={{ color: event.eventoColor }}
                >
                  {event.evento}
                </td>
                <td className="px-3 py-1.5 border-r border-[#e8e8e8] text-[#0066cc]">
                  {event.hora}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// tipoLabel replaced by tipoComprobanteLabel from helpers