"use client";

import { useNavigate } from "react-router-dom";
import {
  FileCheck,
  Package,
  Globe,
  Users,
  Calculator,
  RefreshCw,
  Home,
  PanelLeftClose,
  KeyRound,
  HelpCircle,
  User,
} from "lucide-react";

interface ToolbarButtonProps {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
}

function ToolbarButton({ icon, label, onClick }: ToolbarButtonProps) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center justify-center px-3 py-1 hover:bg-[#e0e0e0] active:bg-[#d0d0d0] border-r border-[#c0c0c0] min-w-[70px]"
    >
      <div className="text-[#333] mb-0.5">{icon}</div>
      <span className="text-[10px] text-[#333] whitespace-nowrap">{label}</span>
    </button>
  );
}

interface TopToolbarProps {
  onToggleSidebar?: () => void;
}

export function TopToolbar({ onToggleSidebar }: TopToolbarProps) {
  const navigate = useNavigate();

  return (
    <div className="h-[70px] bg-gradient-to-b from-[#f8f8f8] to-[#e8e8e8] border-b-2 border-[#a0a0a0] flex items-stretch shadow-[inset_0_1px_0_#fff]">
      {/* Company Section */}
      <div className="flex items-center border-r-2 border-[#c0c0c0] px-3 bg-gradient-to-b from-[#f0f0f0] to-[#e0e0e0]">
        <div className="text-center">
          <div className="font-bold text-[#333] text-sm">CASE SA</div>
          <div className="text-[10px] text-[#666] border-t border-[#c0c0c0] pt-0.5">Empresa</div>
        </div>
      </div>

      {/* User Section */}
      <div className="flex items-center border-r-2 border-[#c0c0c0] px-3 bg-gradient-to-b from-[#f0f0f0] to-[#e0e0e0]">
        <div className="flex flex-col items-start">
          <div className="flex items-center gap-1">
            <User size={12} className="text-[#666]" />
            <span className="text-xs text-[#333]">demo</span>
          </div>
          <div className="flex items-center gap-1">
            <User size={12} className="text-[#4a7c4a]" />
            <span className="text-xs text-[#4a7c4a] font-semibold">SEBA</span>
          </div>
          <div className="text-[10px] text-[#666] border-t border-[#c0c0c0] pt-0.5 w-full text-center">Ingreso</div>
        </div>
      </div>

      {/* Quick Access Section */}
      <div className="flex items-stretch border-r-2 border-[#c0c0c0]">
        <div className="flex flex-col">
          <div className="flex-1 flex items-stretch">
            <ToolbarButton
              icon={<FileCheck size={24} className="text-[#4a7c4a]" />}
              label="Facturación"
              onClick={() => navigate("/facturacion")}
            />
            <ToolbarButton
              icon={<Package size={24} className="text-[#e07020]" />}
              label="Artículos"
              onClick={() => navigate("/articulos")}
            />
            <ToolbarButton
              icon={<Globe size={24} className="text-[#5090c0]" />}
              label="Stock Web"
              onClick={() => navigate("/stock")}
            />
            <ToolbarButton
              icon={<Users size={24} className="text-[#40a040]" />}
              label="Clientes"
              onClick={() => navigate("/clientes")}
            />
            <ToolbarButton
              icon={<Calculator size={24} className="text-[#d0a020]" />}
              label="Caja"
              onClick={() => navigate("/caja")}
            />
            <ToolbarButton
              icon={<RefreshCw size={24} className="text-[#7070c0]" />}
              label="Sincroniza Datos"
            />
          </div>
          <div className="text-[10px] text-[#666] text-center border-t border-[#c0c0c0] py-0.5 bg-[#e8e8e8]">
            Accesos Directos
          </div>
        </div>
      </div>

      {/* Interface Section */}
      <div className="flex items-stretch border-r-2 border-[#c0c0c0]">
        <div className="flex flex-col">
          <div className="flex-1 flex items-stretch">
            <ToolbarButton
              icon={<Home size={24} className="text-[#e07020]" />}
              label="Inicio"
              onClick={() => navigate("/")}
            />
            <ToolbarButton
              icon={<PanelLeftClose size={24} className="text-[#666]" />}
              label="Ocultar Menú"
              onClick={onToggleSidebar}
            />
          </div>
          <div className="text-[10px] text-[#666] text-center border-t border-[#c0c0c0] py-0.5 bg-[#e8e8e8]">
            Interfaz
          </div>
        </div>
      </div>

      {/* System Section */}
      <div className="flex items-stretch">
        <div className="flex flex-col">
          <div className="flex-1 flex items-stretch">
            <ToolbarButton
              icon={<KeyRound size={24} className="text-[#7070c0]" />}
              label="Licencia"
            />
            <ToolbarButton
              icon={<HelpCircle size={24} className="text-[#5090c0]" />}
              label="Ayuda"
            />
          </div>
          <div className="text-[10px] text-[#666] text-center border-t border-[#c0c0c0] py-0.5 bg-[#e8e8e8]">
            Sistema
          </div>
        </div>
      </div>

      {/* Spacer */}
      <div className="flex-1" />
    </div>
  );
}
