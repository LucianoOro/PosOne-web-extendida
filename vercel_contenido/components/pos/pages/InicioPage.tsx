"use client";

import { GaugeMeter } from "../GaugeMeter";
import { Printer, FileText, ChevronDown } from "lucide-react";

interface EventLogEntry {
  id: string;
  origen: string;
  evento: string;
  hora: string;
  origenColor?: string;
  eventoColor?: string;
}

const eventData: EventLogEntry[] = [
  { id: "1", origen: "Caja", evento: "Caja Cerrada : 4 , Cajero : demo", hora: "11:20", origenColor: "#0066cc", eventoColor: "#cc6600" },
  { id: "2", origen: "Caja", evento: "Caja Abierta : 4 , Cajero : DEMO", hora: "11:18", origenColor: "#0066cc", eventoColor: "#009900" },
  { id: "3", origen: "Sistema", evento: "Parametros Modificados", hora: "11:09", origenColor: "#cc6600", eventoColor: "#009900" },
  { id: "4", origen: "Caja", evento: "Caja Cerrada : 3 , Cajero : demo", hora: "10:43", origenColor: "#0066cc", eventoColor: "#cc6600" },
  { id: "5", origen: "Caja", evento: "Caja Abierta : 3 , Cajero : DEMO", hora: "10:39", origenColor: "#0066cc", eventoColor: "#009900" },
  { id: "6", origen: "Caja", evento: "Caja Cerrada : 2 , Cajero : demo", hora: "10:39", origenColor: "#0066cc", eventoColor: "#cc6600" },
  { id: "7", origen: "Caja", evento: "Caja Abierta : 2 , Cajero : DEMO", hora: "10:38", origenColor: "#0066cc", eventoColor: "#009900" },
  { id: "8", origen: "Sistema", evento: "Parametros Modificados", hora: "10:35", origenColor: "#cc6600", eventoColor: "#009900" },
  { id: "9", origen: "Caja", evento: "Caja Cerrada : 1 , Cajero : demo", hora: "10:34", origenColor: "#0066cc", eventoColor: "#cc6600" },
  { id: "10", origen: "Caja", evento: "Caja Abierta : 1 , Cajero : DEMO", hora: "10:33", origenColor: "#0066cc", eventoColor: "#009900" },
  { id: "11", origen: "Actualizacion", evento: "Actualización de Datos Correcta", hora: "10:31", origenColor: "#cc6600", eventoColor: "#009900" },
  { id: "12", origen: "Sistema", evento: "Parametros Modificados", hora: "10:12", origenColor: "#cc6600", eventoColor: "#009900" },
  { id: "13", origen: "Sistema", evento: "Parametros Modificados", hora: "10:10", origenColor: "#cc6600", eventoColor: "#009900" },
];

export function InicioPage() {
  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header Info Section */}
      <div className="flex border-b border-[#c0c0c0] bg-[#fafafa]">
        {/* Left - Cashier Info */}
        <div className="flex-1 p-4 border-r border-[#c0c0c0]">
          <div className="space-y-1 text-sm">
            <div className="flex">
              <span className="w-[160px] text-[#666]">Cajero Activo :</span>
              <span className="text-[#cc0000] font-medium">No Definido</span>
            </div>
            <div className="flex">
              <span className="w-[160px] text-[#666]">Fecha Ingreso Cajero :</span>
              <span className="text-[#cc0000] font-medium">No Disponible</span>
            </div>
            <div className="flex">
              <span className="w-[160px] text-[#666]">Datos Actualizados :</span>
              <span className="text-[#0066cc]">27/09/2021 10:09</span>
            </div>
            <div className="flex">
              <span className="w-[160px] text-[#666]">Envío Movimientos :</span>
              <span className="text-[#0066cc]">27/09/2021 10:09</span>
            </div>
            <div className="flex">
              <span className="w-[160px] text-[#666]">Último Cierre Zeta :</span>
              <span className="text-[#cc0000] font-medium">No Realizado</span>
            </div>
          </div>
        </div>

        {/* Center - Buttons */}
        <div className="flex-1 p-4 flex flex-col gap-3 border-r border-[#c0c0c0]">
          <button className="flex items-center justify-center gap-3 px-4 py-3 border border-[#c0c0c0] bg-[#f8f8f8] hover:bg-[#f0f0f0] text-[#666] shadow-[inset_0_1px_0_#fff,0_1px_2px_rgba(0,0,0,0.1)]">
            <FileText size={24} className="text-[#999]" />
            <span className="text-sm">Factura Electronica</span>
          </button>
          <button className="flex items-center justify-center gap-3 px-4 py-3 border border-[#c0c0c0] bg-[#f8f8f8] hover:bg-[#f0f0f0] text-[#333] shadow-[inset_0_1px_0_#fff,0_1px_2px_rgba(0,0,0,0.1)]">
            <Printer size={24} className="text-[#666]" />
            <span className="text-sm">Impresora Fiscal</span>
          </button>
          <a href="#" className="text-[#0066cc] text-sm hover:underline text-center">
            Favor Abrir Caja
          </a>
        </div>

        {/* Right - Gauge */}
        <div className="w-[200px] p-4 flex items-center justify-center">
          <GaugeMeter value={15} />
        </div>
      </div>

      {/* Date Filter */}
      <div className="p-2 border-b border-[#c0c0c0] bg-[#f5f5f5]">
        <button className="flex items-center gap-1 px-3 py-1 border border-[#c0c0c0] bg-white text-sm hover:bg-[#f8f8f8]">
          <span>Fecha</span>
          <ChevronDown size={14} />
        </button>
      </div>

      {/* Event Log Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-[#f0f0f0] sticky top-0">
            <tr className="border-b border-[#c0c0c0]">
              <th className="text-left px-3 py-2 font-medium text-[#333] border-r border-[#c0c0c0] w-8"></th>
              <th className="text-left px-3 py-2 font-medium text-[#333] border-r border-[#c0c0c0] w-[150px]">Origen</th>
              <th className="text-left px-3 py-2 font-medium text-[#333] border-r border-[#c0c0c0]">Evento</th>
              <th className="text-left px-3 py-2 font-medium text-[#333] border-r border-[#c0c0c0] w-[80px]">Hora</th>
              <th className="text-left px-3 py-2 font-medium text-[#333] w-[80px]">Atención</th>
              <th className="w-4"></th>
            </tr>
          </thead>
          <tbody>
            {/* Date Group Header */}
            <tr className="bg-[#f8f8f8]">
              <td className="px-3 py-1.5 border-b border-[#e0e0e0]">
                <span className="text-[#666]">◀</span>
              </td>
              <td colSpan={5} className="px-3 py-1.5 border-b border-[#e0e0e0] font-medium text-[#333]">
                ◀ Fecha: 27/9/2021
              </td>
            </tr>
            {eventData.map((event, index) => (
              <tr 
                key={event.id} 
                className={`border-b border-[#e8e8e8] hover:bg-[#f5f5f5] ${index % 2 === 0 ? 'bg-white' : 'bg-[#fafafa]'}`}
              >
                <td className="px-3 py-1.5 border-r border-[#e8e8e8]"></td>
                <td 
                  className="px-3 py-1.5 border-r border-[#e8e8e8]"
                  style={{ color: event.origenColor }}
                >
                  {event.origen}
                </td>
                <td 
                  className="px-3 py-1.5 border-r border-[#e8e8e8]"
                  style={{ color: event.eventoColor }}
                >
                  {event.evento}
                </td>
                <td className="px-3 py-1.5 border-r border-[#e8e8e8] text-[#0066cc]">
                  {event.hora}
                </td>
                <td className="px-3 py-1.5 text-center">
                  <input type="checkbox" className="w-4 h-4" />
                </td>
                <td></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
