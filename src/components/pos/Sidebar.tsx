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
  ChevronDown,
  ChevronRight,
  ClipboardList,
} from "lucide-react";
import { useState } from "react";

interface MenuItemProps {
  icon: React.ReactNode;
  label: string;
  path?: string;
  active?: boolean;
  onClick?: () => void;
  onNavigate?: (path: string) => void;
}

function MenuItem({ icon, label, path, active, onClick, onNavigate }: MenuItemProps) {
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else if (path && onNavigate) {
      onNavigate(path);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={`w-full flex items-center gap-2 px-3 py-2 text-left text-sm transition-colors ${
        active
          ? "bg-[#922b21] text-white border-l-4 border-[#f5b041]"
          : "text-[#f5d5d0] hover:bg-[#a93226] border-l-4 border-transparent"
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
    <div className="border-b border-[#922b21]">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-[#e8b4ae] uppercase tracking-wider hover:bg-[#a93226]"
      >
        <span>{title}</span>
        {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
      </button>
      {isOpen && <div className="pb-1">{children}</div>}
    </div>
  );
}

interface SidebarProps {
  onNavigate?: (path: string) => void;
}

export function Sidebar({ onNavigate }: SidebarProps) {
  return (
    <div className="w-[180px] bg-[#c0392b] flex flex-col h-full border-r border-[#922b21] shadow-[2px_0_4px_rgba(0,0,0,0.2)]">
      {/* Header */}
      <div className="px-3 py-3 border-b border-[#922b21]">
        <div className="text-[10px] text-[#e8b4ae] uppercase tracking-wider">Menu Principal</div>
      </div>

      {/* Menu Sections */}
      <div className="flex-1 overflow-y-auto">
        <MenuSection title="Movimientos" defaultOpen={true}>
          <MenuItem
            icon={<FileCheck size={16} className="text-[#90d090]" />}
            label="Facturación"
            path="/facturacion"
            onNavigate={onNavigate}
          />
          <MenuItem
            icon={<FileText size={16} className="text-[#6090d0]" />}
            label="Cotización"
            path="/cotizacion"
            onNavigate={onNavigate}
          />
          <MenuItem
            icon={<ClipboardList size={16} className="text-[#e8a040]" />}
            label="Cotiz. Pendientes"
            path="/cotizaciones-pendientes"
            onNavigate={onNavigate}
          />
          <MenuItem
            icon={<XCircle size={16} className="text-[#f5a0a0]" />}
            label="Anulación"
            path="/anulacion"
            onNavigate={onNavigate}
          />
          <MenuItem
            icon={<Search size={16} className="text-[#a0a0d0]" />}
            label="Consultas"
            path="/consultas"
            onNavigate={onNavigate}
          />
          <MenuItem
            icon={<Receipt size={16} className="text-[#f0c060]" />}
            label="Recibos"
            path="/recibos"
            onNavigate={onNavigate}
          />
          <MenuItem
            icon={<PlusCircle size={16} className="text-[#60d060]" />}
            label="Ingreso Caja"
            path="/ingreso-caja"
            onNavigate={onNavigate}
          />
          <MenuItem
            icon={<MinusCircle size={16} className="text-[#f09060]" />}
            label="Salida Caja"
            path="/salida-caja"
            onNavigate={onNavigate}
          />
          <MenuItem
            icon={<ArrowDownCircle size={16} className="text-[#60a0d0]" />}
            label="Egresos"
            path="/egresos"
            onNavigate={onNavigate}
          />
          <MenuItem
            icon={<CreditCard size={16} className="text-[#6080c0]" />}
            label="Orden Pago"
            path="/orden-pago"
            onNavigate={onNavigate}
          />
        </MenuSection>

        <MenuSection title="Stock" defaultOpen={false}>
          <MenuItem
            icon={<FileText size={16} className="text-[#90d090]" />}
            label="Pedido Nuevo"
            path="/stock"
            onNavigate={onNavigate}
          />
        </MenuSection>

        <MenuSection title="Informes" defaultOpen={false}>
          <MenuItem
            icon={<FileText size={16} className="text-[#90d090]" />}
            label="Reportes"
            path="/informes"
            onNavigate={onNavigate}
          />
        </MenuSection>

        <MenuSection title="Datos" defaultOpen={false}>
          <MenuItem
            icon={<FileText size={16} className="text-[#90d090]" />}
            label="Artículos"
            path="/articulos"
            onNavigate={onNavigate}
          />
          <MenuItem
            icon={<FileText size={16} className="text-[#6090d0]" />}
            label="Clientes"
            path="/clientes"
            onNavigate={onNavigate}
          />
        </MenuSection>

        <MenuSection title="Sistema" defaultOpen={false}>
          <MenuItem
            icon={<FileText size={16} className="text-[#a0a0a0]" />}
            label="Caja"
            path="/caja"
            onNavigate={onNavigate}
          />
          <MenuItem
            icon={<FileText size={16} className="text-[#a0a0a0]" />}
            label="Configuración"
            path="/sistema"
            onNavigate={onNavigate}
          />
        </MenuSection>
      </div>

      {/* Footer */}
      <div className="px-3 py-2 border-t border-[#922b21] text-[10px] text-[#e8b4ae]">
        PosONE v1.0
      </div>
    </div>
  );
}