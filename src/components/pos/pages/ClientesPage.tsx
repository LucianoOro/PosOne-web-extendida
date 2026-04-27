import { useState, useEffect, useCallback } from "react";
import { Search, Plus, Edit, Trash2, FileText } from "lucide-react";
import { clientesApi } from "@/api/api";
import type { ClienteResponse } from "@/api/types";

export function ClientesPage() {
  const [clientes, setClientes] = useState<ClienteResponse[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    loadClientes();
  }, []);

  const loadClientes = async () => {
    try {
      setLoading(true);
      const data = await clientesApi.list(true);
      setClientes(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadClientes();
      return;
    }
    try {
      setLoading(true);
      const data = await clientesApi.search(searchQuery);
      setClientes(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatCondIva = (c: string) => c.replace(/_/g, " ");

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="flex items-center gap-2 p-2 bg-[#f0f0f0] border-b border-[#c0c0c0]">
        <span className="px-3 py-1 bg-[#5080b0] text-white text-sm font-medium">CLIENTES</span>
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
          <button className="flex items-center gap-1 px-3 py-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8] text-sm">
            <FileText size={14} />
            <span>Cuenta Corriente</span>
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
              placeholder="Razón social, CUIT..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleSearch(); }}
            />
            <button onClick={handleSearch} className="p-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8]">
              <Search size={16} />
            </button>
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
                <th className="text-left px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[50px]">ID</th>
                <th className="text-left px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0]">Razón Social</th>
                <th className="text-left px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[150px]">CUIT</th>
                <th className="text-left px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[180px]">Cond. IVA</th>
                <th className="text-left px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[150px]">Teléfono</th>
                <th className="text-center px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[60px]">Activo</th>
              </tr>
            </thead>
            <tbody>
              {clientes.length === 0 ? (
                <tr>
                  <td className="px-3 py-2 text-[#666]" colSpan={6}>No se encontraron clientes</td>
                </tr>
              ) : clientes.map((c, idx) => (
                <tr
                  key={c.id}
                  onClick={() => setSelectedId(c.id === selectedId ? null : c.id)}
                  className={`cursor-pointer hover:bg-[#e8f4ff] ${idx % 2 === 0 ? 'bg-white' : 'bg-[#fafafa]'} ${c.id === selectedId ? 'bg-[#d0e8ff]' : ''}`}
                >
                  <td className="px-3 py-2 border-b border-[#e8e8e8]">{c.id}</td>
                  <td className="px-3 py-2 border-b border-[#e8e8e8] font-medium">{c.razon_social}</td>
                  <td className="px-3 py-2 border-b border-[#e8e8e8] font-mono">{c.cuit}</td>
                  <td className="px-3 py-2 border-b border-[#e8e8e8]">{formatCondIva(c.condicion_iva)}</td>
                  <td className="px-3 py-2 border-b border-[#e8e8e8]">{c.telefono}</td>
                  <td className="px-3 py-2 border-b border-[#e8e8e8] text-center">
                    <span className={c.activo ? "text-[#006600]" : "text-[#cc0000]"}>
                      {c.activo ? "✓" : "✗"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Status Bar */}
      <div className="px-3 py-2 bg-[#e8e8e8] border-t border-[#c0c0c0] text-sm text-[#666]">
        Total de clientes: {clientes.length}
      </div>
    </div>
  );
}