import { useState, useEffect, useCallback } from "react";
import { Search, Plus, Trash2, Save, FileText, X, Printer } from "lucide-react";
import { articulosApi, clientesApi, comprobantesApi } from "@/api/api";
import type { ArticuloResponse, ClienteResponse, TipoComprobante } from "@/api/types";

interface ItemCotizacion {
  articulo_codigo: string;
  articulo_descripcion: string;
  cantidad: number;
  precio_unitario: number;
  porc_dto: number;
  subtotal: number;
}

export function CotizacionPage() {
  // Cliente
  const [clienteId, setClienteId] = useState(1);
  const [clienteNombre, setClienteNombre] = useState("Consumidor Final");
  const [clienteCuit, setClienteCuit] = useState("");
  const [clienteSearchQuery, setClienteSearchQuery] = useState("");
  const [clienteSearchResults, setClienteSearchResults] = useState<ClienteResponse[]>([]);
  const [showClienteSearch, setShowClienteSearch] = useState(false);
  const [isEditingCliente, setIsEditingCliente] = useState(false);

  // Artículos
  const [items, setItems] = useState<ItemCotizacion[]>([]);
  const [articuloSearchQuery, setArticuloSearchQuery] = useState("");
  const [articuloSearchResults, setArticuloSearchResults] = useState<ArticuloResponse[]>([]);
  const [showArticuloSearch, setShowArticuloSearch] = useState(false);

  // Cotizaciones pendientes
  const [cotizacionesPendientes, setCotizacionesPendientes] = useState<any[]>([]);
  const [showPendientes, setShowPendientes] = useState(false);
  const [modo, setModo] = useState<"nueva" | "pendientes">("nueva");

  // UI
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [lastCotizacionId, setLastCotizacionId] = useState<number | null>(null);

  const subtotal = items.reduce((sum, i) => sum + i.subtotal, 0);
  const total = subtotal;

  // Búsqueda de clientes
  const handleClienteSearch = useCallback(async () => {
    if (!clienteSearchQuery.trim()) return;
    try {
      const results = await clientesApi.search(clienteSearchQuery);
      setClienteSearchResults(results);
      setShowClienteSearch(true);
    } catch { /* ignorar */ }
  }, [clienteSearchQuery]);

  const handleClienteSelect = (c: ClienteResponse) => {
    setClienteId(c.id);
    setClienteNombre(c.razon_social);
    setClienteCuit(c.cuit);
    setShowClienteSearch(false);
    setClienteSearchQuery("");
    setIsEditingCliente(false);
  };

  const handleResetCliente = () => {
    setClienteId(1);
    setClienteNombre("Consumidor Final");
    setClienteCuit("");
    setIsEditingCliente(false);
  };

  // Búsqueda de artículos
  const handleArticuloSearch = useCallback(async () => {
    if (!articuloSearchQuery.trim()) return;
    try {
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
          ? { ...i, cantidad: i.cantidad + 1, subtotal: (i.cantidad + 1) * i.precio_unitario * (1 - i.porc_dto / 100) }
          : i
      ));
    } else {
      setItems([...items, {
        articulo_codigo: a.codigo,
        articulo_descripcion: a.descripcion,
        cantidad: 1,
        precio_unitario: a.precio_publico,
        porc_dto: 0,
        subtotal: a.precio_publico,
      }]);
    }
    setShowArticuloSearch(false);
    setArticuloSearchQuery("");
  };

  const handleRemoveItem = (index: number) => setItems(items.filter((_, i) => i !== index));

  const handleItemQtyChange = (index: number, qty: number) => {
    if (qty <= 0) return;
    setItems(items.map((item, i) =>
      i === index ? { ...item, cantidad: qty, subtotal: qty * item.precio_unitario * (1 - item.porc_dto / 100) } : item
    ));
  };

  // Guardar cotización
  const handleGuardar = async () => {
    if (items.length === 0) { setError("Debe agregar al menos un artículo"); return; }
    try {
      setLoading(true);
      setError(null);
      const result = await comprobantesApi.crear({
        tipo: "COTIZACION" as TipoComprobante,
        cliente_id: clienteId,
        vendedor_id: 1,
        detalles: items.map(i => ({ articulo_codigo: i.articulo_codigo, cantidad: i.cantidad, porc_dto: i.porc_dto })),
        formas_pago: [{ forma_pago_id: 1, monto: total }],
      });
      setLastCotizacionId(result.id);
      setSuccess(`Cotización #${result.numero} creada correctamente`);
      setItems([]);
      handleResetCliente();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Imprimir cotización (descarga PDF)
  const handleImprimir = async () => {
    if (!lastCotizacionId) {
      setError("Primero debe guardar una cotización para poder imprimir");
      return;
    }
    try {
      setLoading(true);
      const blob = await comprobantesApi.pdf(lastCotizacionId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `COTIZACION.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Cargar cotizaciones pendientes
  const loadPendientes = async () => {
    try {
      const data = await comprobantesApi.cotizacionesPendientes();
      setCotizacionesPendientes(data);
      setShowPendientes(true);
      setModo("pendientes");
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Convertir cotización a factura
  const handleConvertir = async (cotizacionId: number) => {
    try {
      setLoading(true);
      setError(null);
      const result = await comprobantesApi.convertirCotizacion(cotizacionId, { tipo: "FACTURA_B" as TipoComprobante });
      setSuccess(`Cotización #${cotizacionId} convertida a Factura B #${result.numero}`);
      loadPendientes();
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
        <span className="px-3 py-1 bg-[#5080b0] text-white text-sm font-medium">COTIZACIÓN</span>
        <div className="flex gap-1">
          <button onClick={() => { setModo("nueva"); setItems([]); }} className={`px-3 py-1 border text-sm ${modo === "nueva" ? "bg-[#5080b0] text-white border-[#5080b0]" : "border-[#c0c0c0] bg-white hover:bg-[#f8f8f8]"}`}>
            Nueva
          </button>
          <button onClick={loadPendientes} className={`px-3 py-1 border text-sm ${modo === "pendientes" ? "bg-[#5080b0] text-white border-[#5080b0]" : "border-[#c0c0c0] bg-white hover:bg-[#f8f8f8]"}`}>
            Pendientes
          </button>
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

      {/* Pendientes view */}
      {modo === "pendientes" ? (
        <div className="flex-1 overflow-auto p-4">
          <table className="w-full border-collapse text-sm">
            <thead className="bg-[#e8e8e8] sticky top-0">
              <tr>
                <th className="text-left px-3 py-2 border-b border-[#c0c0c0]">N°</th>
                <th className="text-left px-3 py-2 border-b border-[#c0c0c0]">Cliente</th>
                <th className="text-left px-3 py-2 border-b border-[#c0c0c0]">Fecha</th>
                <th className="text-right px-3 py-2 border-b border-[#c0c0c0]">Total</th>
                <th className="text-center px-3 py-2 border-b border-[#c0c0c0]">Acción</th>
              </tr>
            </thead>
            <tbody>
              {cotizacionesPendientes.length === 0 ? (
                <tr><td className="px-3 py-2 text-[#666]" colSpan={5}>No hay cotizaciones pendientes</td></tr>
              ) : cotizacionesPendientes.map((cot) => (
                <tr key={cot.id} className="hover:bg-[#f5f5f5]">
                  <td className="px-3 py-2 border-b border-[#e8e8e8] font-mono">{cot.numero}</td>
                  <td className="px-3 py-2 border-b border-[#e8e8e8]">{cot.cliente_razon_social || `Cliente #${cot.cliente_id}`}</td>
                  <td className="px-3 py-2 border-b border-[#e8e8e8]">{cot.fecha ? new Date(cot.fecha).toLocaleDateString("es-AR") : "-"}</td>
                  <td className="px-3 py-2 border-b border-[#e8e8e8] text-right font-mono">${cot.total.toFixed(2)}</td>
                  <td className="px-3 py-2 border-b border-[#e8e8e8] text-center">
                    <button onClick={() => handleConvertir(cot.id)} className="px-2 py-1 bg-[#5080b0] text-white text-xs hover:bg-[#4070a0]">
                      Convertir a Factura B
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* Nueva cotización */
        <>
          {/* Client Section */}
          <div className="p-3 border-b border-[#c0c0c0] bg-[#fafafa]">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 relative">
                <label className="text-sm text-[#666] w-[60px]">Cliente:</label>
                <input
                  type="text"
                  className="border border-[#c0c0c0] px-2 py-1 text-sm w-[200px] bg-white"
                  placeholder="Buscar cliente..."
                  value={isEditingCliente ? clienteSearchQuery : (clienteSearchQuery || clienteNombre)}
                  onChange={(e) => { setIsEditingCliente(true); setClienteSearchQuery(e.target.value); setShowClienteSearch(false); }}
                  onKeyDown={(e) => { if (e.key === "Enter") handleClienteSearch(); }}
                  onBlur={() => { setTimeout(() => { setIsEditingCliente(false); setClienteSearchQuery(""); setShowClienteSearch(false); }, 200); }}
                />
                <button onClick={handleClienteSearch} className="p-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8]">
                  <Search size={16} />
                </button>
                {showClienteSearch && clienteSearchResults.length > 0 && (
                  <div className="absolute top-full left-[60px] z-50 bg-white border border-[#c0c0c0] shadow-lg max-h-48 overflow-y-auto w-[300px]">
                    {clienteSearchResults.map((c) => (
                      <button key={c.id} className="w-full text-left px-3 py-2 text-sm hover:bg-[#f0f0f0] border-b border-[#e8e8e8]" onClick={() => handleClienteSelect(c)}>
                        <span className="font-medium">{c.razon_social}</span>
                        <span className="text-[#999] ml-2">{c.cuit}</span>
                      </button>
                    ))}
                  </div>
                )}
                {clienteId !== 1 && (
                  <button onClick={handleResetCliente} className="text-xs text-[#c0392b] underline">Consumidor Final</button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <label className="text-sm text-[#666] w-[60px]">CUIT:</label>
                <input type="text" className="border border-[#c0c0c0] px-2 py-1 text-sm w-[150px] bg-[#f5f5f5]" value={clienteCuit} readOnly />
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="flex items-center gap-2 p-2 bg-[#f0f0f0] border-b border-[#c0c0c0]">
              <div className="flex-1" />
              <div className="flex items-center gap-2 relative">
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
                  <div className="absolute top-full right-0 z-50 bg-white border border-[#c0c0c0] shadow-lg max-h-64 overflow-y-auto w-[400px]">
                    {articuloSearchResults.map((a) => (
                      <button key={a.codigo} className="w-full text-left px-3 py-2 text-sm hover:bg-[#f0f0f0] border-b border-[#e8e8e8]" onClick={() => handleArticuloSelect(a)}>
                        <span className="font-mono text-[#c0392b]">{a.codigo}</span>
                        <span className="ml-2">{a.descripcion}</span>
                        <span className="float-right font-mono">${a.precio_publico.toFixed(2)}</span>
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
                    <th className="text-right px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[80px]">Cantidad</th>
                    <th className="text-right px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[100px]">Precio Unit.</th>
                    <th className="text-right px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[100px]">Subtotal</th>
                    <th className="w-[40px]"></th>
                  </tr>
                </thead>
                <tbody>
                  {items.length === 0 ? (
                    <tr><td className="px-3 py-2 text-[#666]" colSpan={6}>No hay artículos agregados</td></tr>
                  ) : items.map((item, idx) => (
                    <tr key={idx} className="hover:bg-[#f5f5f5]">
                      <td className="px-3 py-2 border-b border-[#e8e8e8] font-mono text-[#c0392b]">{item.articulo_codigo}</td>
                      <td className="px-3 py-2 border-b border-[#e8e8e8]">{item.articulo_descripcion}</td>
                      <td className="px-3 py-2 border-b border-[#e8e8e8] text-right">
                        <input type="number" min="1" value={item.cantidad} onChange={(e) => handleItemQtyChange(idx, parseInt(e.target.value) || 1)} className="w-[60px] text-right border border-[#c0c0c0] px-1 py-0.5 text-sm" />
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
                <button onClick={handleGuardar} disabled={loading || items.length === 0} className="flex items-center gap-1 px-4 py-2 bg-[#5080b0] text-white hover:bg-[#4070a0] border border-[#4070a0] disabled:opacity-50 disabled:cursor-not-allowed">
                  <Save size={16} />
                  <span>{loading ? "Guardando..." : "Guardar Cotización"}</span>
                </button>
                <button onClick={handleImprimir} disabled={!lastCotizacionId} className="flex items-center gap-1 px-4 py-2 bg-[#5080b0] text-white hover:bg-[#4070a0] border border-[#4070a0] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] disabled:opacity-50 disabled:cursor-not-allowed">
                  <Printer size={16} />
                  <span>Imprimir</span>
                </button>
                <button className="flex items-center gap-1 px-4 py-2 bg-[#5080b0] text-white hover:bg-[#4070a0] border border-[#4070a0]">
                  <FileText size={16} />
                  <span>Generar PDF</span>
                </button>
                <button onClick={() => { setItems([]); setError(null); setSuccess(null); }} className="flex items-center gap-1 px-4 py-2 bg-[#c0392b] text-white hover:bg-[#a93226] border border-[#a93226]">
                  <X size={16} />
                  <span>Cancelar</span>
                </button>
              </div>
              <div className="flex flex-col items-end gap-1 text-sm">
                <div className="flex items-center gap-4 text-lg font-bold">
                  <span className="text-[#333]">TOTAL:</span>
                  <span className="font-mono w-[100px] text-right text-[#006600]">${total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}