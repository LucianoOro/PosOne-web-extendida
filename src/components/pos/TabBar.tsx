
import { X } from "lucide-react";

interface Tab {
  id: string;
  label: string;
  badge?: string;
  badgeColor?: string;
  closable?: boolean;
}

interface TabBarProps {
  tabs: Tab[];
  activeTab: string;
  onTabClick: (tabId: string) => void;
  onTabClose?: (tabId: string) => void;
}

export function TabBar({ tabs, activeTab, onTabClick, onTabClose }: TabBarProps) {
  return (
    <div className="bg-[#e8e8e8] border-b border-[#c0c0c0] flex items-end px-1 pt-1">
      {tabs.map((tab) => (
        <div
          key={tab.id}
          onClick={() => onTabClick(tab.id)}
          className={`flex items-center gap-1 px-3 py-1.5 cursor-pointer border border-b-0 text-sm ${
            activeTab === tab.id
              ? "bg-white border-[#c0c0c0] text-[#333] -mb-px z-10"
              : "bg-[#d8d8d8] border-[#b0b0b0] text-[#666] hover:bg-[#e0e0e0]"
          }`}
        >
          <span>{tab.label}</span>
          {tab.badge && (
            <span
              className="px-1 py-0 text-[9px] font-bold text-white tracking-wide rounded-sm"
              style={{ backgroundColor: tab.badgeColor || "#c0392b" }}
            >
              {tab.badge}
            </span>
          )}
          {tab.closable !== false && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onTabClose?.(tab.id);
              }}
              className="ml-1 p-0.5 hover:bg-[#d0d0d0] rounded"
            >
              <X size={12} />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
