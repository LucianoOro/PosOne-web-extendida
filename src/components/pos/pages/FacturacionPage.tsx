import { useState, useEffect, useCallback } from "react";
import { Search, Plus, Trash2, Save, Printer, X, FileText } from "lucide-react";
import { articulosApi, clientesApi, comprobantesApi, catalogoApi, cajaApi } from "@/api/api";
import type { ArticuloResponse, ClienteResponse, FormaPagoResponse, TipoComprobante, CajaResponse, ComprobanteResponse } from "@/api/types";

interface ItemFactura {
  articulo_codigo: string;
  articulo_descripcion: string;
  cantidad: number;
  precio_unitario: number;
  porc_dto: number;
  subtotal: number;
}

interface PagoFactura {
  forma_pago_id: number;
  forma_pago_nombre: string;
  monto: number;
  cuotas: number;
  lote: string;
  nro_cupon: string;
}

export function FacturacionPage() {
  // Tipo comprobante
  const [tipoComprobante, setTipoComprobante] = useState<TipoComprobante>("FACTURA_B");

  // Caja — para verificar que esté abierta
  const [cajaAbierta, setCajaAbierta] = useState<CajaResponse | null>(null);

  // Cliente
  const [clienteId, setClienteId] = useState(1);
  const [clienteNombre, setClienteNombre] = useState("Consumidor Final");
  const [clienteCuit, setClienteCuit] = useState("");
  const [clienteCondIva, setClienteCondIva] = useState("Consumidor Final");
  const [clienteSearchQuery, setClienteSearchQuery] = useState("");
  const [clienteSearchResults, setClienteSearchResults] = useState<ClienteResponse[]>([]);
  const [showClienteSearch, setShowClienteSearch] = useState(false);
  const [isSearchingCliente, setIsSearchingCliente] = useState(false);
  const [isEditingCliente, setIsEditingCliente] = useState(false);

  // Artículos
  const [items, setItems] = useState<ItemFactura[]>([]);
  const [articuloSearchQuery, setArticuloSearchQuery] = useState("");
  const [articuloSearchResults, setArticuloSearchResults] = useState<ArticuloResponse[]>([]);
  const [showArticuloSearch, setShowArticuloSearch] = useState(false);

  // Formas de pago
  const [formasPago, setFormasPago] = useState<FormaPagoResponse[]>([]);
  const [pagos, setPagos] = useState<PagoFactura[]>([
    { forma_pago_id: 1, forma_pago_nombre: "Efectivo", monto: 0, cuotas: 1, lote: "", nro_cupon: "" },
  ]);

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastComprobante, setLastComprobante] = useState<{ tipo: string; numero: number } | null>(null);
  const [lastComprobanteId, setLastComprobanteId] = useState<number | null>(null);

  // Cotización pendientes
  const [showCotizaciones, setShowCotizaciones] = useState(false);
  const [cotizacionesPendientes, setCotizacionesPendientes] = useState<ComprobanteResponse[]>([]);
  const [cotizacionOrigen, setCotizacionOrigen] = useState<number | null>(null); // ID de cotización a convertir

  // Totales
  const subtotal = items.reduce((sum, i) => sum + i.subtotal, 0);
  const descuentoPie = 0;
  const total = subtotal - descuentoPie;
  const totalPagos = pagos.reduce((sum, p) => sum + p.monto, 0);
  const vuelto = Math.max(0, totalPagos - total);

  // Cargar datos iniciales
  useEffect(() => {
    catalogoApi.formasPago().then(setFormasPago).catch(console.error);
    cajaApi.abierta().then(setCajaAbierta).catch(() => setCajaAbierta(null));
  }, []);

  // Búsqueda de clientes — no sobreescribir si el usuario está escribiendo
  const handleClienteSearch = useCallback(async () => {
    if (!clienteSearchQuery.trim()) return;
    try {
      setIsSearchingCliente(true);
      const results = await clientesApi.search(clienteSearchQuery);
      setClienteSearchResults(results);
      setShowClienteSearch(true);
    } catch { /* ignorar errores de búsqueda */ }
    finally { setIsSearchingCliente(false); }
  }, [clienteSearchQuery]);

  const handleClienteSelect = (c: ClienteResponse) => {
    setClienteId(c.id);
    setClienteNombre(c.razon_social);
    setClienteCuit(c.cuit);
    setClienteCondIva(c.condicion_iva.replace(/_/g, " "));
    setShowClienteSearch(false);
    setClienteSearchQuery("");
    setIsEditingCliente(false);
  };

  const handleResetCliente = () => {
    setClienteId(1);
    setClienteNombre("Consumidor Final");
    setClienteCuit("");
    setClienteCondIva("Consumidor Final");
    setIsEditingCliente(false);
  };

  // Cargar cotizaciones pendientes
  const handleLoadCotizaciones = async () => {
    try {
      const data = await comprobantesApi.cotizacionesPendientes();
      setCotizacionesPendientes(data);
      setShowCotizaciones(true);
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Seleccionar una cotización del popup y rellenar el formulario
  const handleSelectCotizacion = async (cot: ComprobanteResponse) => {
    setTipoComprobante("FACTURA_B");
    setClienteId(cot.cliente_id);
    setClienteNombre(cot.cliente_razon_social || `Cliente #${cot.cliente_id}`);
    setClienteCuit("");
    setClienteCondIva(cot.consumidor_final ? "Consumidor Final" : "");
    setItems(cot.detalles.map(d => ({
      articulo_codigo: d.articulo_codigo,
      articulo_descripcion: d.articulo_descripcion || d.articulo_codigo,
      cantidad: d.cantidad,
      precio_unitario: d.precio_unitario,
      porc_dto: d.porc_dto,
      subtotal: d.subtotal,
    })));
    setPagos(cot.formas_pago.map(fp => ({
      forma_pago_id: fp.forma_pago_id,
      forma_pago_nombre: fp.forma_pago_nombre || "Efectivo",
      monto: fp.monto,
      cuotas: fp.cuotas || 1,
      lote: fp.lote || "",
      nro_cupon: fp.nro_cupon || "",
    })));
    setCotizacionOrigen(cot.id);
    setShowCotizaciones(false);
    setError(null);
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

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemQtyChange = (index: number, qty: number) => {
    if (qty <= 0) return;
    setItems(items.map((item, i) =>
      i === index
        ? { ...item, cantidad: qty, subtotal: qty * item.precio_unitario * (1 - item.porc_dto / 100) }
        : item
    ));
  };

  // Manejar pago
  const handlePagoChange = (index: number, field: keyof PagoFactura, value: number | string) => {
    setPagos(pagos.map((p, i) => {
      if (i !== index) return p;
      if (field === "forma_pago_id") {
        const fp = formasPago.find(f => f.id === value);
        return { ...p, forma_pago_id: value as number, forma_pago_nombre: fp?.nombre || "" };
      }
      return { ...p, [field]: value };
    }));
  };

  const addPago = () => {
    setPagos([...pagos, { forma_pago_id: 1, forma_pago_nombre: "Efectivo", monto: 0, cuotas: 1, lote: "", nro_cupon: "" }]);
  };

  const removePago = (index: number) => {
    if (pagos.length <= 1) return;
    setPagos(pagos.filter((_, i) => i !== index));
  };

  // Helper: ¿esta forma de pago es tarjeta?
  const isTarjeta = (fpId: number) => {
    const fp = formasPago.find(f => f.id === fpId);
    return fp?.tiene_recargo || false;
  };

// Emitir comprobante o convertir cotización
  const handleGuardar = async () => {
    if (!cajaAbierta) {
      setError("Debe abrir una caja antes de facturar. Vaya a Caja → Abrir Caja.");
      return;
    }
    if (items.length === 0) {
      setError("Debe agregar al menos un artículo");
      return;
    }
    const totalPagado = pagos.reduce((s, p) => s + p.monto, 0);
    if (Math.abs(totalPagado - total) > 0.01 && totalPagado < total) {
      setError(`El total de pagos ($${totalPagado.toFixed(2)}) no alcanza el total ($${total.toFixed(2)})`);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      let result;
      if (cotizacionOrigen) {
        // Convertir cotización a factura
        result = await comprobantesApi.convertirCotizacion(cotizacionOrigen, { tipo: tipoComprobante });
      } else {
        // Crear comprobante nuevo
        result = await comprobantesApi.crear({
          tipo: tipoComprobante,
          cliente_id: clienteId,
          vendedor_id: 1,
          detalles: items.map(i => ({
            articulo_codigo: i.articulo_codigo,
            cantidad: i.cantidad,
            porc_dto: i.porc_dto,
          })),
          formas_pago: pagos.map(p => ({
            forma_pago_id: p.forma_pago_id,
            monto: p.monto,
            cuotas: p.cuotas,
            lote: p.lote,
            nro_cupon: p.nro_cupon,
          })),
        });
      }
      setLastComprobante({ tipo: result.tipo, numero: result.numero });
      setLastComprobanteId(result.id);
      // Reset
      setItems([]);
      setPagos([{ forma_pago_id: 1, forma_pago_nombre: "Efectivo", monto: 0, cuotas: 1, lote: "", nro_cupon: "" }]);
      handleResetCliente();
      setCotizacionOrigen(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelar = () => {
    setItems([]);
    setPagos([{ forma_pago_id: 1, forma_pago_nombre: "Efectivo", monto: 0, cuotas: 1, lote: "", nro_cupon: "" }]);
    setError(null);
    setLastComprobante(null);
    setLastComprobanteId(null);
    setCotizacionOrigen(null);
  };

  // Imprimir comprobante (descarga PDF)
  const handleImprimir = async () => {
    if (!lastComprobanteId) {
      setError("Primero debe guardar un comprobante para poder imprimirlo");
      return;
    }
    try {
      setLoading(true);
      const blob = await comprobantesApi.pdf(lastComprobanteId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${lastComprobante!.tipo}_${String(lastComprobante!.numero).padStart(8, "0")}.pdf`;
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

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Tipo de Factura selector + Cotizaciones Pendientes */}
      <div className="flex items-center gap-2 p-2 bg-[#f0f0f0] border-b border-[#c0c0c0]">
        {(["FACTURA_A", "FACTURA_B"] as TipoComprobante[]).map((tipo) => (
          <button
            key={tipo}
            onClick={() => setTipoComprobante(tipo)}
            className={`px-3 py-1 border text-sm ${
              tipoComprobante === tipo
                ? "bg-[#c0392b] text-white border-[#c0392b]"
                : "border-[#c0c0c0] bg-white hover:bg-[#f8f8f8]"
            }`}
          >
            {tipo === "FACTURA_A" ? "Factura A" : "Factura B"}
          </button>
        ))}
        <div className="flex-1" />
        <button
          onClick={handleLoadCotizaciones}
          className="flex items-center gap-1 px-3 py-1 border border-[#5080b0] bg-[#5080b0] text-white hover:bg-[#4070a0] text-sm"
        >
          <FileText size={14} />
          <span>Cotiz. Pendientes</span>
        </button>
      </div>

      {/* Modal de Cotizaciones Pendientes */}
      {showCotizaciones && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowCotizaciones(false)}>
          <div className="bg-white border border-[#c0c0c0] shadow-2xl w-[700px] max-h-[80vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3 bg-[#5080b0] text-white">
              <h3 className="text-base font-bold">Cotizaciones Pendientes</h3>
              <button onClick={() => setShowCotizaciones(false)} className="text-white hover:text-[#ccc]">
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-auto">
              {cotizacionesPendientes.length === 0 ? (
                <div className="p-6 text-center text-[#666]">No hay cotizaciones pendientes</div>
              ) : (
                <table className="w-full border-collapse text-sm">
                  <thead className="bg-[#e8e8e8] sticky top-0">
                    <tr>
                      <th className="text-left px-3 py-2 border-b border-[#c0c0c0]">N°</th>
                      <th className="text-left px-3 py-2 border-b border-[#c0c0c0]">Cliente</th>
                      <th className="text-left px-3 py-2 border-b border-[#c0c0c0]">Fecha</th>
                      <th className="text-right px-3 py-2 border-b border-[#c0c0c0]">Total</th>
                      <th className="text-center px-3 py-2 border-b border-[#c0c0c0] w-[120px]">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cotizacionesPendientes.map((cot) => (
                      <tr key={cot.id} className="hover:bg-[#f0f0f0]">
                        <td className="px-3 py-2 border-b border-[#e8e8e8] font-mono">{cot.numero}</td>
                        <td className="px-3 py-2 border-b border-[#e8e8e8]">{cot.cliente_razon_social || `Cliente #${cot.cliente_id}`}</td>
                        <td className="px-3 py-2 border-b border-[#e8e8e8]">{cot.fecha ? new Date(cot.fecha).toLocaleDateString("es-AR") : "-"}</td>
                        <td className="px-3 py-2 border-b border-[#e8e8e8] text-right font-mono">${cot.total.toFixed(2)}</td>
                        <td className="px-3 py-2 border-b border-[#e8e8e8] text-center">
                          <button
                            onClick={() => handleSelectCotizacion(cot)}
                            className="px-2 py-1 bg-[#c0392b] text-white text-xs hover:bg-[#a93226]"
                          >
                            Facturar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* EMISION label — nombre del formulario */}
      <div className="px-3 py-1.5 bg-[#c0392b] text-white text-sm font-bold">
        EMISIÓN — {tipoComprobante === "FACTURA_A" ? "Factura A" : "Factura B"}
      </div>

      {/* Success message */}
      {lastComprobante && (
        <div className="p-2 bg-green-50 border-b border-green-200 text-green-800 text-sm flex justify-between items-center">
          <span>✅ Comprobante emitido: {lastComprobante.tipo} #{lastComprobante.numero}</span>
          <button onClick={() => setLastComprobante(null)} className="underline">Cerrar</button>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="p-2 bg-red-50 border-b border-red-200 text-red-700 text-sm flex justify-between items-center">
          <span>❌ {error}</span>
          <button onClick={() => setError(null)} className="underline">Cerrar</button>
        </div>
      )}

      {/* Caja no abierta warning */}
      {!cajaAbierta && (
        <div className="p-2 bg-yellow-50 border-b border-yellow-200 text-yellow-800 text-sm">
          ⚠️ No hay caja abierta. Vaya a Caja → Abrir Caja antes de facturar.
        </div>
      )}

      {/* Client Section */}
      <div className="p-3 border-b border-[#c0c0c0] bg-[#fafafa]">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 relative">
            <label className="text-sm text-[#666] w-[60px]">Cliente:</label>
            <input
              type="text"
              className="border border-[#c0c0c0] px-2 py-1 text-sm w-[200px] bg-white"
              placeholder="Buscar cliente..."
              value={isEditingCliente ? clienteSearchQuery : clienteSearchQuery || clienteNombre}
              onChange={(e) => {
                setIsEditingCliente(true);
                setClienteSearchQuery(e.target.value);
                setShowClienteSearch(false);
              }}
              onKeyDown={(e) => { if (e.key === "Enter") handleClienteSearch(); }}
              onBlur={() => {
                // Si salió sin seleccionar, resetea al nombre actual
                setTimeout(() => {
                  setIsEditingCliente(false);
                  setClienteSearchQuery("");
                  setShowClienteSearch(false);
                }, 200);
              }}
            />
            <button onClick={handleClienteSearch} disabled={isSearchingCliente} className="p-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8]">
              <Search size={16} />
            </button>
            {showClienteSearch && clienteSearchResults.length > 0 && (
              <div className="absolute top-full left-[60px] z-50 bg-white border border-[#c0c0c0] shadow-lg max-h-48 overflow-y-auto w-[300px]">
                {clienteSearchResults.map((c) => (
                  <button
                    key={c.id}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-[#f0f0f0] border-b border-[#e8e8e8]"
                    onClick={() => handleClienteSelect(c)}
                  >
                    <span className="font-medium">{c.razon_social}</span>
                    <span className="text-[#999] ml-2">{c.cuit}</span>
                  </button>
                ))}
              </div>
            )}
            {clienteId !== 1 && (
              <button onClick={handleResetCliente} className="text-xs text-[#c0392b] underline">
                Consumidor Final
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-[#666] w-[60px]">CUIT:</label>
            <input
              type="text"
              className="border border-[#c0c0c0] px-2 py-1 text-sm w-[150px] bg-[#f5f5f5]"
              value={clienteCuit}
              readOnly
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-[#666] w-[80px]">Cond. IVA:</label>
            <input
              type="text"
              className="border border-[#c0c0c0] px-2 py-1 text-sm w-[180px] bg-[#f5f5f5]"
              value={clienteCondIva}
              readOnly
            />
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
                  <button
                    key={a.codigo}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-[#f0f0f0] border-b border-[#e8e8e8]"
                    onClick={() => handleArticuloSelect(a)}
                  >
                    <span className="font-mono text-[#c0392b]">{a.codigo}</span>
                    <span className="ml-2">{a.descripcion}</span>
                    <span className="float-right font-mono">${a.precio_publico.toFixed(2)}</span>
                    {a.stock_actual <= a.stock_minimo && (
                      <span className="ml-2 text-xs text-[#c0392b]">⚠ Stock bajo</span>
                    )}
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
                <th className="text-right px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[60px]">% Dto</th>
                <th className="text-right px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[100px]">Subtotal</th>
                <th className="w-[40px]"></th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr className="hover:bg-[#f5f5f5]">
                  <td className="px-3 py-2 border-b border-[#e8e8e8] text-[#666]" colSpan={7}>
                    No hay artículos agregados
                  </td>
                </tr>
              ) : items.map((item, idx) => (
                <tr key={idx} className="hover:bg-[#f5f5f5]">
                  <td className="px-3 py-2 border-b border-[#e8e8e8] font-mono text-[#c0392b]">{item.articulo_codigo}</td>
                  <td className="px-3 py-2 border-b border-[#e8e8e8]">{item.articulo_descripcion}</td>
                  <td className="px-3 py-2 border-b border-[#e8e8e8] text-right">
                    <input
                      type="number"
                      min="1"
                      value={item.cantidad}
                      onChange={(e) => handleItemQtyChange(idx, parseInt(e.target.value) || 1)}
                      className="w-[60px] text-right border border-[#c0c0c0] px-1 py-0.5 text-sm"
                    />
                  </td>
                  <td className="px-3 py-2 border-b border-[#e8e8e8] text-right font-mono">${item.precio_unitario.toFixed(2)}</td>
                  <td className="px-3 py-2 border-b border-[#e8e8e8] text-right">{item.porc_dto}%</td>
                  <td className="px-3 py-2 border-b border-[#e8e8e8] text-right font-mono font-bold">${item.subtotal.toFixed(2)}</td>
                  <td className="px-1 border-b border-[#e8e8e8]">
                    <button onClick={() => handleRemoveItem(idx)} className="p-1 text-[#c0392b] hover:bg-red-50">
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Section */}
      {items.length > 0 && (
        <div className="border-b border-[#c0c0c0] bg-[#fafafa] p-2">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-medium text-[#333]">Forma de Pago:</span>
            <button onClick={addPago} className="flex items-center gap-1 px-2 py-0.5 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8] text-xs">
              <Plus size={12} /> Agregar
            </button>
          </div>
          {pagos.map((pago, idx) => {
            const fp = formasPago.find(f => f.id === pago.forma_pago_id);
            const esTarjeta = fp?.tiene_recargo || false;
            const recargo = esTarjeta && pago.monto > 0 ? pago.monto * (fp?.recargo_financiero || 0) / 100 : 0;
            const totalConRecargo = pago.monto + recargo;
            const montoCuota = esTarjeta && pago.cuotas > 0 ? totalConRecargo / pago.cuotas : 0;

            return (
              <div key={idx} className="flex items-center gap-2 mb-1">
                <select
                  value={pago.forma_pago_id}
                  onChange={(e) => handlePagoChange(idx, "forma_pago_id", parseInt(e.target.value))}
                  className="border border-[#c0c0c0] px-2 py-1 text-sm w-[180px]"
                >
                  {formasPago.map((fp) => (
                    <option key={fp.id} value={fp.id}>{fp.nombre}{fp.tiene_recargo ? ` (+${fp.recargo_financiero}%)` : ""}</option>
                  ))}
                </select>
                <input
                  type="number"
                  value={pago.monto || ""}
                  onChange={(e) => handlePagoChange(idx, "monto", parseFloat(e.target.value) || 0)}
                  className="border border-[#c0c0c0] px-2 py-1 text-sm w-[120px] text-right font-mono"
                  placeholder="$0.00"
                />
                {esTarjeta && (
                  <>
                    <span className="text-xs text-[#666]">Cuotas:</span>
                    <input
                      type="number"
                      min="1"
                      value={pago.cuotas}
                      onChange={(e) => handlePagoChange(idx, "cuotas", parseInt(e.target.value) || 1)}
                      className="border border-[#c0c0c0] px-2 py-0.5 text-sm w-[60px] text-center"
                    />
                    <span className="text-xs text-[#666]">
                      {pago.cuotas}× ${montoCuota.toFixed(2)}
                    </span>
                    {recargo > 0 && (
                      <span className="text-xs text-[#c0392b]">
                        Recargo: ${recargo.toFixed(2)} | Total: ${totalConRecargo.toFixed(2)}
                      </span>
                    )}
                    <input
                      type="text"
                      placeholder="Lote"
                      value={pago.lote}
                      onChange={(e) => handlePagoChange(idx, "lote", e.target.value)}
                      className="border border-[#c0c0c0] px-2 py-0.5 text-sm w-[80px]"
                    />
                    <input
                      type="text"
                      placeholder="Cupón"
                      value={pago.nro_cupon}
                      onChange={(e) => handlePagoChange(idx, "nro_cupon", e.target.value)}
                      className="border border-[#c0c0c0] px-2 py-0.5 text-sm w-[80px]"
                    />
                  </>
                )}
                {pagos.length > 1 && (
                  <button onClick={() => removePago(idx)} className="p-1 text-[#c0392b] hover:bg-red-50">
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
            );
          })}
          {/* Vuelto */}
          {totalPagos > total && (
            <div className="flex items-center gap-2 mt-1 text-sm">
              <span className="text-[#666]">Vuelto:</span>
              <span className="font-mono font-bold text-[#006600]">${vuelto.toFixed(2)}</span>
            </div>
          )}
        </div>
      )}

      {/* Totals Section */}
      <div className="border-t-2 border-[#c0c0c0] bg-[#f5f5f5]">
        <div className="flex justify-between items-center p-3">
          <div className="flex gap-2">
            <button
              onClick={handleGuardar}
              disabled={loading || items.length === 0}
              className="flex items-center gap-1 px-4 py-2 bg-[#4a7c4a] text-white hover:bg-[#3a6c3a] border border-[#3a6c3a] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save size={16} />
              <span>{loading ? "Guardando..." : "Guardar"}</span>
            </button>
            <button onClick={handleImprimir} disabled={!lastComprobanteId} className="flex items-center gap-1 px-4 py-2 bg-[#5080b0] text-white hover:bg-[#4070a0] border border-[#4070a0] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] disabled:opacity-50 disabled:cursor-not-allowed">
              <Printer size={16} />
              <span>Imprimir</span>
            </button>
            <button onClick={handleCancelar} className="flex items-center gap-1 px-4 py-2 bg-[#c0392b] text-white hover:bg-[#a93226] border border-[#a93226] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
              <X size={16} />
              <span>Cancelar</span>
            </button>
          </div>
          <div className="flex flex-col items-end gap-1 text-sm">
            <div className="flex items-center gap-4">
              <span className="text-[#666]">Subtotal:</span>
              <span className="font-mono w-[100px] text-right">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex items-center gap-4 text-lg font-bold border-t border-[#c0c0c0] pt-1">
              <span className="text-[#333]">TOTAL:</span>
              <span className="font-mono w-[100px] text-right text-[#006600]">${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}