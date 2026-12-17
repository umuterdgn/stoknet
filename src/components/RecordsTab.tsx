import React from 'react';

interface RecordItem {
  id: string;
  name: string;
  price: string;
}

export const RecordsTab: React.FC<{ records: RecordItem[] }> = ({ records }) => {
  return (
    <div className="w-full bg-[#0A0A0C] border border-zinc-800 rounded-xl p-4">
      <h3 className="text-lg font-semibold text-zinc-100 mb-4">Kayıtlı Ürünler</h3>
      <ul className="divide-y divide-zinc-800">
        {records.map((rec) => (
          <li key={rec.id} className="py-3 flex items-center justify-between">
            <span className="text-zinc-300 font-medium text-base">{rec.name}</span>
            <span className="text-cyan-400 font-bold text-base px-3 py-2 min-h-[44px] flex items-center">{rec.price}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};