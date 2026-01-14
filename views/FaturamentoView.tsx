
import React, { useState } from 'react';
import { Plus, Search, Trash2, Edit2, Car } from 'lucide-react';
import { Faturamento, Porte } from '../types';

interface FaturamentoViewProps {
  data: Faturamento[];
  onAdd: (f: Omit<Faturamento, 'id'>) => void;
  onUpdate: (f: Faturamento) => void;
  onDelete: (id: string) => void;
}

export const FaturamentoView: React.FC<FaturamentoViewProps> = ({ data, onAdd, onUpdate, onDelete }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    carro: '',
    placa: '',
    porte: Porte.PEQUENO,
    valor: '',
    data: new Date().toISOString().split('T')[0]
  });

  const filtered = data.filter(f => 
    f.carro.toLowerCase().includes(searchTerm.toLowerCase()) || 
    f.placa.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a,b) => b.data.localeCompare(a.data));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...formData,
      valor: parseFloat(formData.valor) || 0,
    };

    if (editingId) {
      onUpdate({ ...payload, id: editingId });
    } else {
      onAdd(payload);
    }

    resetForm();
    setIsModalOpen(false);
  };

  const resetForm = () => {
    setFormData({
      carro: '',
      placa: '',
      porte: Porte.PEQUENO,
      valor: '',
      data: new Date().toISOString().split('T')[0]
    });
    setEditingId(null);
  };

  const startEdit = (f: Faturamento) => {
    setFormData({
      carro: f.carro,
      placa: f.placa,
      porte: f.porte,
      valor: f.valor.toString(),
      data: f.data
    });
    setEditingId(f.id);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Buscar veículo ou placa..." 
            className="w-full pl-11 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button 
          onClick={() => { resetForm(); setIsModalOpen(true); }}
          className="bg-blue-600 text-white px-6 py-2 rounded-xl font-medium shadow-lg shadow-blue-900/20 hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" /> Novo Registro
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Data</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Carro</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Placa</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Porte</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Valor</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((f) => (
                <tr key={f.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-6 py-4 text-sm text-slate-600">{f.data.split('-').reverse().join('/')}</td>
                  <td className="px-6 py-4 font-medium text-slate-900">{f.carro}</td>
                  <td className="px-6 py-4 text-sm font-mono text-slate-600">{f.placa}</td>
                  <td className="px-6 py-4">
                    <span className={`
                      px-3 py-1 rounded-full text-[10px] font-bold uppercase
                      ${f.porte === Porte.PEQUENO ? 'bg-blue-100 text-blue-700' : 
                        f.porte === Porte.MEDIO ? 'bg-emerald-100 text-emerald-700' : 
                        'bg-amber-100 text-amber-700'}
                    `}>
                      {f.porte}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-900">R$ {f.valor.toFixed(2)}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => startEdit(f)} className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => onDelete(f.id)} className="p-2 text-slate-400 hover:text-red-600 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400 italic">
                    Nenhum registro encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">{editingId ? 'Editar' : 'Novo'} Faturamento</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <Plus className="w-6 h-6 rotate-45" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Carro / Modelo</label>
                  <input 
                    required 
                    type="text" 
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" 
                    placeholder="Ex: Honda Civic"
                    value={formData.carro}
                    onChange={e => setFormData({...formData, carro: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Placa</label>
                  <input 
                    required 
                    type="text" 
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 uppercase" 
                    placeholder="ABC-1234"
                    value={formData.placa}
                    onChange={e => setFormData({...formData, placa: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Data</label>
                  <input 
                    required 
                    type="date" 
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" 
                    value={formData.data}
                    onChange={e => setFormData({...formData, data: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Porte</label>
                  <select 
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.porte}
                    onChange={e => setFormData({...formData, porte: e.target.value as Porte})}
                  >
                    <option value={Porte.PEQUENO}>Pequeno</option>
                    <option value={Porte.MEDIO}>Médio</option>
                    <option value={Porte.GRANDE}>Grande</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Valor (R$)</label>
                  <input 
                    required 
                    type="number" 
                    step="0.01" 
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" 
                    placeholder="0,00"
                    value={formData.valor}
                    onChange={e => setFormData({...formData, valor: e.target.value})}
                  />
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2 border border-slate-200 rounded-xl font-medium text-slate-600 hover:bg-slate-50">Cancelar</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 shadow-lg shadow-blue-900/20">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
