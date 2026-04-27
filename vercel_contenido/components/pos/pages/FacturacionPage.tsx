"use client";

import { Search, Plus, Trash2, Save, Printer, X } from "lucide-react";

export function FacturacionPage() {
  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header - EMISION */}
      <div className="flex items-center gap-2 p-2 bg-[#f0f0f0] border-b border-[#c0c0c0]">
        <span className="px-3 py-1 bg-[#7a3c2a] text-white text-sm font-medium">EMISION</span>
        <div className="flex gap-1">
          <button className="px-3 py-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8] text-sm">
            Factura A
          </button>
          <button className="px-3 py-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8] text-sm">
            Factura B
          </button>
          <button className="px-3 py-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8] text-sm">
            Nota Crédito
          </button>
          <button className="px-3 py-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8] text-sm">
            Recibo
          </button>
        </div>
      </div>

      {/* Client Section */}
      <div className="p-3 border-b border-[#c0c0c0] bg-[#fafafa]">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-sm text-[#666] w-[60px]">Cliente:</label>
            <input
              type="text"
              className="border border-[#c0c0c0] px-2 py-1 text-sm w-[200px] bg-white"
              placeholder="Buscar cliente..."
            />
            <button className="p-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8]">
              <Search size={16} />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-[#666] w-[60px]">CUIT:</label>
            <input
              type="text"
              className="border border-[#c0c0c0] px-2 py-1 text-sm w-[150px] bg-white"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-[#666] w-[80px]">Cond. IVA:</label>
            <select className="border border-[#c0c0c0] px-2 py-1 text-sm w-[180px] bg-white">
              <option>Consumidor Final</option>
              <option>Responsable Inscripto</option>
              <option>Monotributista</option>
              <option>Exento</option>
            </select>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center gap-2 p-2 bg-[#f0f0f0] border-b border-[#c0c0c0]">
          <button className="flex items-center gap-1 px-2 py-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8] text-sm">
            <Plus size={14} />
            <span>Agregar</span>
          </button>
          <button className="flex items-center gap-1 px-2 py-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8] text-sm">
            <Trash2 size={14} />
            <span>Eliminar</span>
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2">
            <label className="text-sm text-[#666]">Artículo:</label>
            <input
              type="text"
              className="border border-[#c0c0c0] px-2 py-1 text-sm w-[200px] bg-white"
              placeholder="Código o descripción..."
            />
            <button className="p-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8]">
              <Search size={16} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <table className="w-full border-collapse text-sm">
            <thead className="bg-[#e8e8e8] sticky top-0">
              <tr>
                <th className="text-left px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[80px]">Código</th>
                <th className="text-left px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0]">Descripción</th>
                <th className="text-right px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[80px]">Cantidad</th>
                <th className="text-right px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[100px]">Precio Unit.</th>
                <th className="text-right px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[60px]">% Dto</th>
                <th className="text-right px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[100px]">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              <tr className="hover:bg-[#f5f5f5]">
                <td className="px-3 py-2 border-b border-[#e8e8e8] text-[#666]" colSpan={6}>
                  No hay artículos agregados
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Totals Section */}
      <div className="border-t-2 border-[#c0c0c0] bg-[#f5f5f5]">
        <div className="flex justify-between items-center p-3">
          <div className="flex gap-2">
            <button className="flex items-center gap-1 px-4 py-2 bg-[#4a7c4a] text-white hover:bg-[#3a6c3a] border border-[#3a6c3a] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
              <Save size={16} />
              <span>Guardar</span>
            </button>
            <button className="flex items-center gap-1 px-4 py-2 bg-[#5080b0] text-white hover:bg-[#4070a0] border border-[#4070a0] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
              <Printer size={16} />
              <span>Imprimir</span>
            </button>
            <button className="flex items-center gap-1 px-4 py-2 bg-[#c05050] text-white hover:bg-[#b04040] border border-[#b04040] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
              <X size={16} />
              <span>Cancelar</span>
            </button>
          </div>
          <div className="flex flex-col items-end gap-1 text-sm">
            <div className="flex items-center gap-4">
              <span className="text-[#666]">Subtotal:</span>
              <span className="font-mono w-[100px] text-right">$0.00</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-[#666]">IVA 21%:</span>
              <span className="font-mono w-[100px] text-right">$0.00</span>
            </div>
            <div className="flex items-center gap-4 text-lg font-bold border-t border-[#c0c0c0] pt-1">
              <span className="text-[#333]">TOTAL:</span>
              <span className="font-mono w-[100px] text-right text-[#006600]">$0.00</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
