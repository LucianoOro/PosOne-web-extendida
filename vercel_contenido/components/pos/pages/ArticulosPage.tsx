"use client";

import { Search, Plus, Edit, Trash2, FileDown, FileUp } from "lucide-react";

const sampleArticles = [
  { codigo: "001", descripcion: "Producto de Ejemplo 1", precio: 150.0, stock: 100, categoria: "General" },
  { codigo: "002", descripcion: "Producto de Ejemplo 2", precio: 250.0, stock: 50, categoria: "General" },
  { codigo: "003", descripcion: "Producto de Ejemplo 3", precio: 75.5, stock: 200, categoria: "Bebidas" },
];

export function ArticulosPage() {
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
            />
            <button className="p-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8]">
              <Search size={16} />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-[#666]">Categoría:</label>
            <select className="border border-[#c0c0c0] px-2 py-1 text-sm w-[150px] bg-white">
              <option value="">Todas</option>
              <option>General</option>
              <option>Bebidas</option>
              <option>Alimentos</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-[#e8e8e8] sticky top-0">
            <tr>
              <th className="text-left px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[80px]">Código</th>
              <th className="text-left px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0]">Descripción</th>
              <th className="text-right px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[100px]">Precio</th>
              <th className="text-right px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[80px]">Stock</th>
              <th className="text-left px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[120px]">Categoría</th>
            </tr>
          </thead>
          <tbody>
            {sampleArticles.map((article, index) => (
              <tr 
                key={article.codigo} 
                className={`hover:bg-[#e8f4ff] cursor-pointer ${index % 2 === 0 ? 'bg-white' : 'bg-[#fafafa]'}`}
              >
                <td className="px-3 py-2 border-b border-[#e8e8e8] font-mono">{article.codigo}</td>
                <td className="px-3 py-2 border-b border-[#e8e8e8]">{article.descripcion}</td>
                <td className="px-3 py-2 border-b border-[#e8e8e8] text-right font-mono">${article.precio.toFixed(2)}</td>
                <td className="px-3 py-2 border-b border-[#e8e8e8] text-right">{article.stock}</td>
                <td className="px-3 py-2 border-b border-[#e8e8e8]">{article.categoria}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Status Bar */}
      <div className="px-3 py-2 bg-[#e8e8e8] border-t border-[#c0c0c0] text-sm text-[#666]">
        Total de artículos: {sampleArticles.length}
      </div>
    </div>
  );
}
