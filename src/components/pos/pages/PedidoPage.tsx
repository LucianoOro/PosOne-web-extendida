import { useState, useCallback } from "react";
import { Search, Plus, Trash2, Save, FileText, X, Package } from "lucide-react";
import { articulosApi, pedidosStockApi } from "@/api/api";
import type { ArticuloResponse, PedidoStockResponse } from "@/api/types";

interface ItemPedido {
  articulo_codigo: string;
  articulo_descripcion: string;
  rubro_nombre: string | null;
  stock_actual: number;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

export function PedidoPage() {
  const [items, setItems] = useState<ItemPedido[]>([]);
  const [articuloSearchQuery, setArticuloSearchQuery] = useState("");
  const [articuloSearchResults, setArticuloSearchResults] = useState<ArticuloResponse[]>([]);
  const [showArticuloSearch, setShowArticuloSearch] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [lastPedido, setLastPedido] = useState<PedidoStockResponse | null>(null);

  const totalItems = items.reduce((sum, i) => sum + i.cantidad, 0);
  const totalMonto = items.reduce((sum, i) => sum + i.subtotal, 0);

  const handleArticuloSearch = useCallback(async () => {
    if (!articuloSearchQuery.trim()) return;
    try {
      // Solo artículos con stock bajo o crítico son típicos para pedidos
      const results = await articulosApi.search(articuloSearchQuery);
      setArticuloSearchResults(results);
      setShowArticuloSearch(true);
    } catch { /* ignorar */ }
  }, [articuloSearchQuery]);

  const handleArticuloSelect = (a: ArticuloResponse) => {
    const existing = items.find(i => i.articulo_codigo === a.codigo);
    if (existing) {
      setItems(items.map(i =>
        i.articulo_codigo === a.codigo
          ? { ...i, cantidad: i.cantidad + 1, subtotal: (i.cantidad + 1) * i.precio_unitario }
          : i
      ));
    } else {
      setItems([...items, {
        articulo_codigo: a.codigo,
        articulo_descripcion: a.descripcion,
        rubro_nombre: a.rubro_nombre || null,
        stock_actual: a.stock_actual,
        cantidad: 1,
        precio_unitario: a.precio_mayorista > 0 ? a.precio_mayorista : a.precio_publico,
        subtotal: a.precio_mayorista > 0 ? a.precio_mayorista : a.precio_publico,
      }]);
    }
    setShowArticuloSearch(false);
    setArticuloSearchQuery("");
  };

  const handleRemoveItem = (index: number) => setItems(items.filter((_, i) => i !== index));

  const handleQtyChange = (index: number, qty: number) => {
    if (qty <= 0) return;
    setItems(items.map((item, i) =>
      i === index ? { ...item, cantidad: qty, subtotal: qty * item.precio_unitario } : item
    ));
  };

  const handleGuardar = async () => {
    if (items.length === 0) { setError("Debe agregar al menos un artículo al pedido"); return; }
    try {
      setLoading(true);
      setError(null);
      const result = await pedidosStockApi.crear({
        vendedor_id: 1,
        detalles: items.map(i => ({ articulo_codigo: i.articulo_codigo, cantidad: i.cantidad })),
      });
      setLastPedido(result);
      setSuccess(`Pedido de Stock #${result.id} creado correctamente`);
      setItems([]);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="flex items-center gap-2 p-2 bg-[#f0f0f0] border-b border-[#c0c0c0]">
        <span className="px-3 py-1 bg-[#5090c0] text-white text-sm font-medium">STOCK</span>
        <div className="flex gap-1">
          <button className="px-3 py-1 border border-[#c0c0c0] bg-[#e0e0e0] text-sm font-medium">
            Pedido Nuevo
          </button>
        </div>
      </div>

      {/* Info Section */}
      <div className="p-3 border-b border-[#c0c0c0] bg-[#fafafa]">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-sm text-[#666] w-[80px]">Vendedor:</label>
            <input type="text" className="border border-[#c0c0c0] px-2 py-1 text-sm w-[200px] bg-[#f5f5f5]" value="Vendedor Default" readOnly />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-[#666] w-[60px]">Fecha:</label>
            <input type="text" className="border border-[#c0c0c0] px-2 py-1 text-sm w-[150px] bg-[#f5f5f5]" value={new Date().toLocaleDateString("es-AR")} readOnly />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-[#666] w-[80px]">N° Pedido:</label>
            <input type="text" className="border border-[#c0c0c0] px-2 py-1 text-sm w-[100px] bg-[#f0f0f0]" value={lastPedido ? `#${lastPedido.id}` : "Auto"} readOnly />
          </div>
        </div>
      </div>

      {/* Success / Error */}
      {success && (
        <div className="p-2 bg-green-50 border-b border-green-200 text-green-800 text-sm flex justify-between items-center">
          <span>✅ {success}</span>
          <button onClick={() => setSuccess(null)} className="underline">Cerrar</button>
        </div>
      )}
      {error && (
        <div className="p-2 bg-red-50 border-b border-red-200 text-red-700 text-sm flex justify-between items-center">
          <span>❌ {error}</span>
          <button onClick={() => setError(null)} className="underline">Cerrar</button>
        </div>
      )}

      {/* Items Table */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center gap-2 p-2 bg-[#f0f0f0] border-b border-[#c0c0c0]">
          <div className="flex-1" />
          <div className="flex items-center gap-2 relative">
            <Package size={16} className="text-[#666]" />
            <label className="text-sm text-[#666]">Artículo:</label>
            <input
              type="text"
              className="border border-[#c0c0c0] px-2 py-1 text-sm w-[200px] bg-white"
              placeholder="Código o descripción..."
              value={articuloSearchQuery}
              onChange={(e) => setArticuloSearchQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleArticuloSearch(); }}
            />
            <button onClick={handleArticuloSearch} className="p-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8]">
              <Search size={16} />
            </button>
            {showArticuloSearch && articuloSearchResults.length > 0 && (
              <div className="absolute top-full right-0 z-50 bg-white border border-[#c0c0c0] shadow-lg max-h-64 overflow-y-auto w-[450px]">
                {articuloSearchResults.map((a) => (
                  <button key={a.codigo} className="w-full text-left px-3 py-2 text-sm hover:bg-[#f0f0f0] border-b border-[#e8e8e8]" onClick={() => handleArticuloSelect(a)}>
                    <span className="font-mono text-[#c0392b]">{a.codigo}</span>
                    <span className="ml-2">{a.descripcion}</span>
                    <span className="ml-2 text-xs text-[#666]">Stock: {a.stock_actual}</span>
                    <span className="float-right font-mono">${a.precio_mayorista > 0 ? a.precio_mayorista.toFixed(2) : a.precio_publico.toFixed(2)}</span>
                    {a.stock_actual <= a.stock_minimo && <span className="ml-1 text-xs text-[#c0392b]">⚠ Bajo</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <table className="w-full border-collapse text-sm">
            <thead className="bg-[#e8e8e8] sticky top-0">
              <tr>
                <th className="text-left px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[80px]">Código</th>
                <th className="text-left px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0]">Descripción</th>
                <th className="text-right px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[80px]">Stock Act.</th>
                <th className="text-right px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[80px]">Cantidad</th>
                <th className="text-right px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[100px]">Costo Unit.</th>
                <th className="text-right px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[100px]">Subtotal</th>
                <th className="w-[40px]"></th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr><td className="px-3 py-2 text-[#666]" colSpan={7}>No hay artículos agregados al pedido</td></tr>
              ) : items.map((item, idx) => (
                <tr key={idx} className="hover:bg-[#f5f5f5]">
                  <td className="px-3 py-2 border-b border-[#e8e8e8] font-mono text-[#c0392b]">{item.articulo_codigo}</td>
                  <td className="px-3 py-2 border-b border-[#e8e8e8]">{item.articulo_descripcion}</td>
                  <td className={`px-3 py-2 border-b border-[#e8e8e8] text-right ${item.stock_actual <= 5 ? "text-[#c0392b] font-bold" : ""}`}>{item.stock_actual}</td>
                  <td className="px-3 py-2 border-b border-[#e8e8e8] text-right">
                    <input type="number" min="1" value={item.cantidad} onChange={(e) => handleQtyChange(idx, parseInt(e.target.value) || 1)} className="w-[60px] text-right border border-[#c0c0c0] px-1 py-0.5 text-sm" />
                  </td>
                  <td className="px-3 py-2 border-b border-[#e8e8e8] text-right font-mono">${item.precio_unitario.toFixed(2)}</td>
                  <td className="px-3 py-2 border-b border-[#e8e8e8] text-right font-mono font-bold">${item.subtotal.toFixed(2)}</td>
                  <td className="px-1 border-b border-[#e8e8e8]">
                    <button onClick={() => handleRemoveItem(idx)} className="p-1 text-[#c0392b] hover:bg-red-50"><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Totals */}
      <div className="border-t-2 border-[#c0c0c0] bg-[#f5f5f5]">
        <div className="flex justify-between items-center p-3">
          <div className="flex gap-2">
            <button onClick={handleGuardar} disabled={loading || items.length === 0} className="flex items-center gap-1 px-4 py-2 bg-[#4a7c4a] text-white hover:bg-[#3a6c3a] border border-[#3a6c3a] disabled:opacity-50 disabled:cursor-not-allowed">
              <Save size={16} />
              <span>{loading ? "Guardando..." : "Guardar"}</span>
            </button>
            <button className="flex items-center gap-1 px-4 py-2 bg-[#5080b0] text-white hover:bg-[#4070a0] border border-[#4070a0]">
              <FileText size={16} />
              <span>Imprimir</span>
            </button>
            <button onClick={() => { setItems([]); setError(null); setSuccess(null); }} className="flex items-center gap-1 px-4 py-2 bg-[#c0392b] text-white hover:bg-[#a93226] border border-[#a93226]">
              <X size={16} />
              <span>Cancelar</span>
            </button>
          </div>
          <div className="flex flex-col items-end gap-1 text-sm">
            <div className="flex items-center gap-4">
              <span className="text-[#666]">Total Artículos:</span>
              <span className="font-mono w-[60px] text-right">{totalItems}</span>
            </div>
            <div className="flex items-center gap-4 text-lg font-bold">
              <span className="text-[#333]">TOTAL PEDIDO:</span>
              <span className="font-mono w-[100px] text-right text-[#006600]">${totalMonto.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}