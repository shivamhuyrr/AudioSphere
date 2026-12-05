import React from 'react';
import { ChevronRight } from 'lucide-react';

interface SectionRowProps {
  title:    string;
  onSeeAll?: () => void;
  children: React.ReactNode;
}

const SectionRow: React.FC<SectionRowProps> = ({ title, onSeeAll, children }) => {
  return (
    <section className="mb-8 select-none">
      
      {/* Section top metadata */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-black text-white tracking-tight">{title}</h3>
        {onSeeAll && (
          <button
            onClick={onSeeAll}
            className="flex items-center gap-0.5 text-[10px] font-bold text-dark-muted hover:text-white uppercase tracking-widest transition-colors group"
          >
            <span>See all</span>
            <ChevronRight size={12} className="transition-transform group-hover:translate-x-0.5" />
          </button>
        )}
      </div>

      {/* Scroller tray */}
      <div className="flex gap-4 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
        {children}
      </div>

    </section>
  );
};

export default SectionRow;
