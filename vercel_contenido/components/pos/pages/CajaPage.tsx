"use client";

import { DollarSign, Lock, Unlock, FileText, ArrowUp, ArrowDown } from "lucide-react";

export function CajaPage() {
  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="flex items-center gap-2 p-2 bg-[#f0f0f0] border-b border-[#c0c0c0]">
        <span className="px-3 py-1 bg-[#d0a020] text-white text-sm font-medium">CAJA</span>
        <div className="flex gap-1">
          <button className="flex items-center gap-1 px-3 py-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8] text-sm">
            <Unlock size={14} className="text-[#4a7c4a]" />
            <span>Abrir Caja</span>
          </button>
          <button className="flex items-center gap-1 px-3 py-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8] text-sm">
            <Lock size={14} className="text-[#c05050]" />
            <span>Cerrar Caja</span>
          </button>
          <button className="flex items-center gap-1 px-3 py-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8] text-sm">
            <FileText size={14} />
            <span>Cierre Z</span>
          </button>
        </div>
      </div>

      {/* Status */}
      <div className="p-4 border-b border-[#c0c0c0] bg-[#fafafa]">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <span className="text-sm text-[#666]">Estado:</span>
            <span className="px-2 py-0.5 bg-[#ffeeee] text-[#cc0000] text-sm border border-[#ffcccc]">CERRADA</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-[#666]">Caja N°:</span>
            <span className="text-sm font-bold text-[#333]">4</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-[#666]">Cajero:</span>
            <span className="text-sm text-[#333]">demo</span>
          </div>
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
                <span className="text-[#666]">Efectivo:</span>
                <span className="font-mono">$0.00</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#666]">Tarjetas:</span>
                <span className="font-mono">$0.00</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#666]">Otros:</span>
                <span className="font-mono">$0.00</span>
              </div>
              <div className="flex justify-between border-t border-[#c0c0c0] pt-2 font-bold">
                <span>Total Ingresos:</span>
                <span className="font-mono text-[#4a7c4a]">$0.00</span>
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
              <div className="flex justify-between">
                <span className="text-[#666]">Otros:</span>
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
          <span className="text-2xl font-bold font-mono text-[#006600]">$0.00</span>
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
            <tr>
              <td className="px-3 py-2 text-[#666]" colSpan={4}>
                No hay movimientos recientes
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
