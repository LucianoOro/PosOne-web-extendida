"use client";

import { Search, Plus, Edit, Trash2, FileText } from "lucide-react";

const sampleClients = [
  { id: "001", nombre: "Consumidor Final", cuit: "00-00000000-0", condIva: "Consumidor Final", telefono: "-", direccion: "-" },
  { id: "002", nombre: "Cliente Ejemplo SA", cuit: "30-12345678-9", condIva: "Responsable Inscripto", telefono: "011-4567-8901", direccion: "Av. Corrientes 1234" },
  { id: "003", nombre: "Juan Pérez", cuit: "20-98765432-1", condIva: "Monotributista", telefono: "011-9876-5432", direccion: "Calle Falsa 123" },
];

export function ClientesPage() {
  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="flex items-center gap-2 p-2 bg-[#f0f0f0] border-b border-[#c0c0c0]">
        <span className="px-3 py-1 bg-[#40a040] text-white text-sm font-medium">CLIENTES</span>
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
              placeholder="Nombre, CUIT..."
            />
            <button className="p-1 border border-[#c0c0c0] bg-white hover:bg-[#f8f8f8]">
              <Search size={16} />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-[#666]">Cond. IVA:</label>
            <select className="border border-[#c0c0c0] px-2 py-1 text-sm w-[180px] bg-white">
              <option value="">Todas</option>
              <option>Consumidor Final</option>
              <option>Responsable Inscripto</option>
              <option>Monotributista</option>
              <option>Exento</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-[#e8e8e8] sticky top-0">
            <tr>
              <th className="text-left px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[60px]">ID</th>
              <th className="text-left px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0]">Nombre / Razón Social</th>
              <th className="text-left px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[130px]">CUIT</th>
              <th className="text-left px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[150px]">Cond. IVA</th>
              <th className="text-left px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0] w-[120px]">Teléfono</th>
              <th className="text-left px-3 py-2 font-medium text-[#333] border-b border-[#c0c0c0]">Dirección</th>
            </tr>
          </thead>
          <tbody>
            {sampleClients.map((client, index) => (
              <tr 
                key={client.id} 
                className={`hover:bg-[#e8f4ff] cursor-pointer ${index % 2 === 0 ? 'bg-white' : 'bg-[#fafafa]'}`}
              >
                <td className="px-3 py-2 border-b border-[#e8e8e8] font-mono">{client.id}</td>
                <td className="px-3 py-2 border-b border-[#e8e8e8]">{client.nombre}</td>
                <td className="px-3 py-2 border-b border-[#e8e8e8] font-mono">{client.cuit}</td>
                <td className="px-3 py-2 border-b border-[#e8e8e8]">{client.condIva}</td>
                <td className="px-3 py-2 border-b border-[#e8e8e8]">{client.telefono}</td>
                <td className="px-3 py-2 border-b border-[#e8e8e8]">{client.direccion}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Status Bar */}
      <div className="px-3 py-2 bg-[#e8e8e8] border-t border-[#c0c0c0] text-sm text-[#666]">
        Total de clientes: {sampleClients.length}
      </div>
    </div>
  );
}
