
import React, { useState } from 'react';
import { Plus, Trash2, Edit2, Wallet } from 'lucide-react';
import { Despesa } from '../types';

interface DespesasViewProps {
  data: Despesa[];
  onAdd: (d: Omit<Despesa, 'id' | 'valorTotal'>) => void;
  onUpdate: (d: Omit<Despesa, 'valorTotal'>) => void;
  onDelete: (id: string) => void;
}

export const DespesasView: React.FC<DespesasViewProps> = ({ data, onAdd, onUpdate, onDelete }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    freelancer: '',
    lanche: '',
    outros: '',
    data: new Date().toISOString().split('T')[0]
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      freelancer: parseFloat(formData.freelancer) || 0,
      lanche: parseFloat(formData.lanche) || 0,
      outros: parseFloat(formData.outros) || 0,
      data: formData.data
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
    setFormData({ freelancer: '', lanche: '', outros: '', data: new Date().toISOString().split('T')[0] });
    setEditingId(null);
  };

  const startEdit = (d: Despesa) => {
    setFormData({
      freelancer: d.freelancer.toString(),
      lanche: d.lanche.toString(),
      outros: d.outros.toString(),
      data: d.data
    });
    setEditingId(d.id);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold text-slate-700">Controle de Saídas</h2>
        <button 
          onClick={() => { resetForm(); setIsModalOpen(true); }}
          className="bg-red-500 text-white px-6 py-2 rounded-xl font-medium shadow-lg shadow-red-900/20 hover:bg-red-600 transition-all flex items-center gap-2"
        >
          <Plus className="w-5 h-5" /> Nova Despesa
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Data</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Freelancers</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Lanches</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Outros</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Total</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.sort((a,b) => b.data.localeCompare(a.data)).map((d) => (
                <tr key={d.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-6 py-4 text-sm text-slate-600">{d.data.split('-').reverse().join('/')}</td>
                  <td className="px-6 py-4 text-slate-700">R$ {d.freelancer.toFixed(2)}</td>
                  <td className="px-6 py-4 text-slate-700">R$ {d.lanche.toFixed(2)}</td>
                  <td className="px-6 py-4 text-slate-700">R$ {d.outros.toFixed(2)}</td>
                  <td className="px-6 py-4 font-bold text-red-600">R$ {d.valorTotal.toFixed(2)}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => startEdit(d)} className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => onDelete(d.id)} className="p-2 text-slate-400 hover:text-red-600 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {data.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400 italic">
                    Nenhuma despesa registrada.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">{editingId ? 'Editar' : 'Lançar'} Despesas</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <Plus className="w-6 h-6 rotate-45" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Data dos Gastos</label>
                  <input 
                    required type="date" className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-red-500" 
                    value={formData.data} onChange={e => setFormData({...formData, data: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Freelancers (R$)</label>
                  <input 
                    type="number" step="0.01" className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-red-500" 
                    placeholder="Total pago para freelancers"
                    value={formData.freelancer} onChange={e => setFormData({...formData, freelancer: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Lanches (R$)</label>
                    <input 
                      type="number" step="0.01" className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-red-500" 
                      placeholder="0,00"
                      value={formData.lanche} onChange={e => setFormData({...formData, lanche: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Outros (R$)</label>
                    <input 
                      type="number" step="0.01" className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-red-500" 
                      placeholder="0,00"
                      value={formData.outros} onChange={e => setFormData({...formData, outros: e.target.value})}
                    />
                  </div>
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2 border border-slate-200 rounded-xl font-medium text-slate-600">Cancelar</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 shadow-lg shadow-red-900/20">Salvar Saída</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
