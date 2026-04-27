"use client";

import { useLocation, useNavigate } from "react-router-dom";
import {
  FileCheck,
  FileText,
  XCircle,
  Search,
  Receipt,
  PlusCircle,
  MinusCircle,
  ArrowDownCircle,
  CreditCard,
  Clock,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";

interface MenuItemProps {
  icon: React.ReactNode;
  label: string;
  path?: string;
  active?: boolean;
  onClick?: () => void;
}

function MenuItem({ icon, label, path, active, onClick }: MenuItemProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const isActive = active ?? (path ? location.pathname === path : false);

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else if (path) {
      navigate(path);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={`w-full flex items-center gap-2 px-3 py-2 text-left text-sm transition-colors ${
        isActive
          ? "bg-[#5a2a1a] text-white border-l-4 border-[#ffa050]"
          : "text-[#e8e0d8] hover:bg-[#6b3424] border-l-4 border-transparent"
      }`}
    >
      <span className="w-5 h-5 flex items-center justify-center">{icon}</span>
      <span>{label}</span>
    </button>
  );
}

interface MenuSectionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function MenuSection({ title, children, defaultOpen = true }: MenuSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-[#5a2a1a]">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-[#c8c0b8] uppercase tracking-wider hover:bg-[#6b3424]"
      >
        <span>{title}</span>
        {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
      </button>
      {isOpen && <div className="pb-1">{children}</div>}
    </div>
  );
}

export function Sidebar() {
  return (
    <div className="w-[180px] bg-[#7a3c2a] flex flex-col h-full border-r border-[#5a2a1a] shadow-[2px_0_4px_rgba(0,0,0,0.2)]">
      {/* Header */}
      <div className="px-3 py-3 border-b border-[#5a2a1a]">
        <div className="text-[10px] text-[#c8c0b8] uppercase tracking-wider">Menu Principal</div>
      </div>

      {/* Menu Sections */}
      <div className="flex-1 overflow-y-auto">
        <MenuSection title="Movimientos" defaultOpen={true}>
          <MenuItem
            icon={<FileCheck size={16} className="text-[#90d090]" />}
            label="Facturación"
            path="/facturacion"
          />
          <MenuItem
            icon={<FileText size={16} className="text-[#6090d0]" />}
            label="Cotización"
            path="/cotizacion"
          />
          <MenuItem
            icon={<XCircle size={16} className="text-[#d06060]" />}
            label="Anulación"
            path="/anulacion"
          />
          <MenuItem
            icon={<Search size={16} className="text-[#a0a0d0]" />}
            label="Consultas"
            path="/consultas"
          />
          <MenuItem
            icon={<Receipt size={16} className="text-[#d0a060]" />}
            label="Recibos"
            path="/recibos"
          />
          <MenuItem
            icon={<PlusCircle size={16} className="text-[#60d060]" />}
            label="Ingreso Caja"
            path="/ingreso-caja"
          />
          <MenuItem
            icon={<MinusCircle size={16} className="text-[#d09060]" />}
            label="Salida Caja"
            path="/salida-caja"
          />
          <MenuItem
            icon={<ArrowDownCircle size={16} className="text-[#60a0d0]" />}
            label="Egresos"
            path="/egresos"
          />
          <MenuItem
            icon={<CreditCard size={16} className="text-[#6080c0]" />}
            label="Orden Pago"
            path="/orden-pago"
          />
          <MenuItem
            icon={<Clock size={16} className="text-[#c0a060]" />}
            label="Cotizacion Pendientes"
            path="/cotizacion-pendientes"
          />
        </MenuSection>

        <MenuSection title="Stock" defaultOpen={false}>
          <MenuItem
            icon={<FileText size={16} className="text-[#90d090]" />}
            label="Pedido Nuevo"
            path="/stock"
          />
        </MenuSection>

        <MenuSection title="Informes" defaultOpen={false}>
          <MenuItem
            icon={<FileText size={16} className="text-[#90d090]" />}
            label="Reportes"
            path="/informes"
          />
        </MenuSection>

        <MenuSection title="Datos" defaultOpen={false}>
          <MenuItem
            icon={<FileText size={16} className="text-[#90d090]" />}
            label="Artículos"
            path="/articulos"
          />
          <MenuItem
            icon={<FileText size={16} className="text-[#90d090]" />}
            label="Clientes"
            path="/clientes"
          />
        </MenuSection>

        <MenuSection title="Sistema" defaultOpen={false}>
          <MenuItem
            icon={<FileText size={16} className="text-[#90d090]" />}
            label="Configuración"
            path="/sistema"
          />
        </MenuSection>
      </div>

      {/* Footer */}
      <div className="px-3 py-2 border-t border-[#5a2a1a] text-[10px] text-[#a09890]">
        PosONE v1.0
      </div>
    </div>
  );
}
