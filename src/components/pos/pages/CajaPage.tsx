import { useState, useCallback } from "react";
import { DollarSign, Lock, Unlock, FileText, ArrowUp, ArrowDown } from "lucide-react";
import { cajaApi } from "@/api/api";
import type { CajaResponse } from "@/api/types";
import { usePolling } from "@/hooks/usePolling";

export function CajaPage() {
  const [caja, setCaja] = useState<CajaResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saldoInicial, setSaldoInicial] = useState(0);
  const [showAbrirDialog, setShowAbrirDialog] = useState(false);

  const fetchCaja = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await cajaApi.abierta();
      setCaja(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  usePolling(fetchCaja, 5000);

  const handleAbrirCaja = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await cajaApi.abrir({ vendedor_id: 1, saldo_inicial: saldoInicial });
      setCaja(data);
      setShowAbrirDialog(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCerrarCaja = async () => {
    if (!caja) return;
    if (!confirm("¿Está seguro de cerrar la caja?")) return;
    try {
      setLoading(true);
      setError(null);
      const data = await cajaApi.cerrar(caja.id, { diferencia: 0 });
      setCaja(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const estaAbierta = caja?.estado === "ABIERTA";
  const estaCerrada = !caja || caja.estado === "CERRADA";

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="flex items-center gap-2 p-2 bg-[#f0f0f0] border-b border-[#c0c0c0]">
        <span className="px-3 py-1 bg-[#d0a020] text-white text-sm font-medium">CAJA</span>
        <div className="flex gap-1">
          {estaCerrada && (
            <button
              onClick={() => setShowAbrirDialog(true)}
              disabled={loading}
              className="flex items-center gap-1 px-3 py-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8] text-sm disabled:opacity-50"
            >
              <Unlock size={14} className="text-[#4a7c4a]" />
              <span>Abrir Caja</span>
            </button>
          )}
          {estaAbierta && (
            <button
              onClick={handleCerrarCaja}
              disabled={loading}
              className="flex items-center gap-1 px-3 py-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8] text-sm disabled:opacity-50"
            >
              <Lock size={14} className="text-[#c05050]" />
              <span>Cerrar Caja</span>
            </button>
          )}
          <button className="flex items-center gap-1 px-3 py-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8] text-sm">
            <FileText size={14} />
            <span>Cierre Z</span>
          </button>
        </div>
      </div>

      {/* Diálogo Abrir Caja */}
      {showAbrirDialog && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white border border-[#c0c0c0] shadow-lg p-6 w-80">
            <h3 className="text-lg font-bold text-[#333] mb-4">Abrir Caja</h3>
            <div className="mb-4">
              <label className="block text-sm text-[#666] mb-1">Saldo Inicial ($)</label>
              <input
                type="number"
                value={saldoInicial}
                onChange={(e) => setSaldoInicial(parseFloat(e.target.value) || 0)}
                className="w-full border border-[#c0c0c0] px-3 py-2 text-sm font-mono"
                autoFocus
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setShowAbrirDialog(false)}
                className="px-4 py-1 border border-[#c0c0c0] text-sm hover:bg-[#f0f0f0]"
              >
                Cancelar
              </button>
              <button
                onClick={handleAbrirCaja}
                disabled={loading}
                className="px-4 py-1 bg-[#4a7c4a] text-white text-sm hover:bg-[#3a6c3a] disabled:opacity-50"
              >
                {loading ? "Abriendo..." : "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="p-2 bg-red-50 border-b border-red-200 text-red-700 text-sm">
          {error}
          <button onClick={() => setError(null)} className="ml-2 underline">Cerrar</button>
        </div>
      )}

      {/* Status */}
      <div className="p-4 border-b border-[#c0c0c0] bg-[#fafafa]">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <span className="text-sm text-[#666]">Estado:</span>
            <span className={`px-2 py-0.5 text-sm border ${
              estaAbierta
                ? "bg-[#eeffee] text-[#006600] border-[#aaffaa]"
                : "bg-[#ffeeee] text-[#cc0000] border-[#ffcccc]"
            }`}>
              {estaAbierta ? "ABIERTA" : "CERRADA"}
            </span>
          </div>
          {caja && (
            <>
              <div className="flex items-center gap-2">
                <span className="text-sm text-[#666]">Caja N°:</span>
                <span className="text-sm font-bold text-[#333]">{caja.id}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-[#666]">Cajero:</span>
                <span className="text-sm text-[#333]">{caja.vendedor_nombre || `Vendedor #${caja.vendedor_id}`}</span>
              </div>
              {caja.fecha_apertura && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-[#666]">Apertura:</span>
                  <span className="text-sm text-[#333]">
                    {new Date(caja.fecha_apertura).toLocaleString("es-AR")}
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Cash Summary */}
      <div className="p-4 border-b border-[#c0c0c0]">
        <h3 className="text-sm font-bold text-[#333] mb-3 border-b border-[#c0c0c0] pb-1">Resumen de Caja</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="border border-[#c0c0c0] bg-[#fafafa]">
            <div className="flex items-center gap-2 px-3 py-2 bg-[#e8e8e8] border-b border-[#c0c0c0]">
              <ArrowUp size={16} className="text-[#4a7c4a]" />
              <span className="text-sm font-medium text-[#333]">Ingresos</span>
            </div>
            <div className="p-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#666]">Saldo Inicial:</span>
                <span className="font-mono">${caja?.saldo_inicial?.toFixed(2) ?? "0.00"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#666]">Efectivo:</span>
                <span className="font-mono">$0.00</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#666]">Tarjetas:</span>
                <span className="font-mono">$0.00</span>
              </div>
              <div className="flex justify-between border-t border-[#c0c0c0] pt-2 font-bold">
                <span>Total Ingresos:</span>
                <span className="font-mono text-[#4a7c4a]">${caja?.saldo_inicial?.toFixed(2) ?? "0.00"}</span>
              </div>
            </div>
          </div>

          <div className="border border-[#c0c0c0] bg-[#fafafa]">
            <div className="flex items-center gap-2 px-3 py-2 bg-[#e8e8e8] border-b border-[#c0c0c0]">
              <ArrowDown size={16} className="text-[#c05050]" />
              <span className="text-sm font-medium text-[#333]">Egresos</span>
            </div>
            <div className="p-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#666]">Retiros:</span>
                <span className="font-mono">$0.00</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#666]">Pagos:</span>
                <span className="font-mono">$0.00</span>
              </div>
              <div className="flex justify-between border-t border-[#c0c0c0] pt-2 font-bold">
                <span>Total Egresos:</span>
                <span className="font-mono text-[#c05050]">$0.00</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Balance */}
      <div className="p-4 bg-[#f0f0f0] border-b border-[#c0c0c0]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DollarSign size={24} className="text-[#4a7c4a]" />
            <span className="text-lg font-bold text-[#333]">Saldo en Caja:</span>
          </div>
          <span className="text-2xl font-bold font-mono text-[#006600]">
            ${caja?.saldo_inicial?.toFixed(2) ?? "0.00"}
          </span>
        </div>
      </div>

      {/* Recent Movements */}
      <div className="flex-1 overflow-auto">
        <div className="p-3 bg-[#e8e8e8] border-b border-[#c0c0c0]">
          <h3 className="text-sm font-medium text-[#333]">Últimos Movimientos</h3>
        </div>
        <table className="w-full border-collapse text-sm">
          <thead className="bg-[#f0f0f0] sticky top-0">
            <tr>
              <th className="text-left px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0]">Hora</th>
              <th className="text-left px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0]">Tipo</th>
              <th className="text-left px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0]">Descripción</th>
              <th className="text-right px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0]">Monto</th>
            </tr>
          </thead>
          <tbody>
            {!caja ? (
              <tr>
                <td className="px-3 py-2 text-[#666]" colSpan={4}>
                  No hay caja abierta. Presione "Abrir Caja" para comenzar.
                </td>
              </tr>
            ) : (
              <tr>
                <td className="px-3 py-2 text-[#666]" colSpan={4}>
                  No hay movimientos recientes
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}