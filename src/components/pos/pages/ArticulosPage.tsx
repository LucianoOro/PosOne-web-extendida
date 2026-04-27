import { useState, useEffect, useCallback } from "react";
import { Search, Plus, Edit, Trash2, FileDown, FileUp } from "lucide-react";
import { articulosApi, catalogoApi } from "@/api/api";
import type { ArticuloResponse, RubroResponse } from "@/api/types";
import { usePolling } from "@/hooks/usePolling";

export function ArticulosPage() {
  const [articulos, setArticulos] = useState<ArticuloResponse[]>([]);
  const [rubros, setRubros] = useState<RubroResponse[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRubro, setSelectedRubro] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedCodigo, setSelectedCodigo] = useState<string | null>(null);

  useEffect(() => {
    catalogoApi.rubros().then(setRubros).catch(console.error);
    loadArticulos();
  }, []);

  usePolling(() => {
    if (!searchQuery) loadArticulos();
  }, 10000);

  const loadArticulos = useCallback(async () => {
    try {
      setLoading(true);
      const data = selectedRubro
        ? await articulosApi.porRubro(selectedRubro)
        : await articulosApi.list(true);
      setArticulos(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [selectedRubro]);

  useEffect(() => {
    if (!searchQuery) loadArticulos();
  }, [searchQuery === "", loadArticulos]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadArticulos();
      return;
    }
    try {
      setLoading(true);
      const data = await articulosApi.search(searchQuery);
      setArticulos(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRubroFilter = (rubroId: string) => {
    const id = rubroId ? parseInt(rubroId) : null;
    setSelectedRubro(id);
  };

  useEffect(() => {
    if (selectedRubro !== null || !searchQuery) {
      loadArticulos();
    }
  }, [selectedRubro]);

  const stockColor = (a: ArticuloResponse) => {
    if (a.inventario_estado === "BLOQUEADO") return "text-[#cc0000]";
    if (a.inventario_estado === "BAJO") return "text-[#cc8800]";
    return "text-[#006600]";
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="flex items-center gap-2 p-2 bg-[#f0f0f0] border-b border-[#c0c0c0]">
        <span className="px-3 py-1 bg-[#e07020] text-white text-sm font-medium">ARTÍCULOS</span>
        <div className="flex gap-1">
          <button className="flex items-center gap-1 px-3 py-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8] text-sm">
            <Plus size={14} className="text-[#4a7c4a]" />
            <span>Nuevo</span>
          </button>
          <button className="flex items-center gap-1 px-3 py-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8] text-sm">
            <Edit size={14} className="text-[#5080b0]" />
            <span>Modificar</span>
          </button>
          <button className="flex items-center gap-1 px-3 py-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8] text-sm">
            <Trash2 size={14} className="text-[#c05050]" />
            <span>Eliminar</span>
          </button>
          <div className="border-l border-[#c0c0c0] mx-1" />
          <button className="flex items-center gap-1 px-3 py-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8] text-sm">
            <FileDown size={14} />
            <span>Importar</span>
          </button>
          <button className="flex items-center gap-1 px-3 py-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8] text-sm">
            <FileUp size={14} />
            <span>Exportar</span>
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="p-3 border-b border-[#c0c0c0] bg-[#fafafa]">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-sm text-[#666]">Buscar:</label>
            <input
              type="text"
              className="border border-[#c0c0c0] px-2 py-1 text-sm w-[250px] bg-white"
              placeholder="Código, descripción..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleSearch(); }}
            />
            <button onClick={handleSearch} className="p-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8]">
              <Search size={16} />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-[#666]">Categoría:</label>
            <select
              className="border border-[#c0c0c0] px-2 py-1 text-sm w-[150px] bg-white"
              value={selectedRubro || ""}
              onChange={(e) => handleRubroFilter(e.target.value)}
            >
              <option value="">Todas</option>
              {rubros.map((r) => (
                <option key={r.id} value={r.id}>{r.nombre}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        {loading ? (
          <div className="flex items-center justify-center h-full text-[#666]">Cargando...</div>
        ) : (
          <table className="w-full border-collapse text-sm">
            <thead className="bg-[#e8e8e8] sticky top-0">
              <tr>
                <th className="text-left px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[80px]">Código</th>
                <th className="text-left px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0]">Descripción</th>
                <th className="text-right px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[100px]">P. Público</th>
                <th className="text-right px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[100px]">P. Mayorista</th>
                <th className="text-right px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[80px]">Stock</th>
                <th className="text-left px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[120px]">Rubro</th>
              </tr>
            </thead>
            <tbody>
              {articulos.length === 0 ? (
                <tr>
                  <td className="px-3 py-2 text-[#666]" colSpan={6}>No se encontraron artículos</td>
                </tr>
              ) : articulos.map((a, idx) => (
                <tr
                  key={a.codigo}
                  onClick={() => setSelectedCodigo(a.codigo === selectedCodigo ? null : a.codigo)}
                  className={`cursor-pointer hover:bg-[#e8f4ff] ${idx % 2 === 0 ? 'bg-white' : 'bg-[#fafafa]'} ${a.codigo === selectedCodigo ? 'bg-[#d0e8ff]' : ''}`}
                >
                  <td className="px-3 py-2 border-b border-[#e8e8e8] font-mono text-[#7a3c2a]">{a.codigo}</td>
                  <td className="px-3 py-2 border-b border-[#e8e8e8]">{a.descripcion}</td>
                  <td className="px-3 py-2 border-b border-[#e8e8e8] text-right font-mono">${a.precio_publico.toFixed(2)}</td>
                  <td className="px-3 py-2 border-b border-[#e8e8e8] text-right font-mono">${a.precio_mayorista.toFixed(2)}</td>
                  <td className={`px-3 py-2 border-b border-[#e8e8e8] text-right ${stockColor(a)}`}>
                    {a.stock_actual}
                  </td>
                  <td className="px-3 py-2 border-b border-[#e8e8e8]">{a.rubro_nombre || `#${a.rubro_id}`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Status Bar */}
      <div className="px-3 py-2 bg-[#e8e8e8] border-t border-[#c0c0c0] text-sm text-[#666]">
        Total de artículos: {articulos.length}
      </div>
    </div>
  );
}