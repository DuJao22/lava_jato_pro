
import React, { useMemo } from 'react';
import { Download, FileText, Printer, ChevronRight } from 'lucide-react';
import { Faturamento, Despesa } from '../types';

interface RelatoriosViewProps {
  faturamentos: Faturamento[];
  despesas: Despesa[];
}

export const RelatoriosView: React.FC<RelatoriosViewProps> = ({ faturamentos, despesas }) => {
  const summary = useMemo(() => {
    const totalFat = faturamentos.reduce((a, b) => a + b.valor, 0);
    const totalDesp = despesas.reduce((a, b) => a + b.valorTotal, 0);
    return {
      totalFat,
      totalDesp,
      lucro: totalFat - totalDesp,
      avgTicket: faturamentos.length ? totalFat / faturamentos.length : 0,
      totalCars: faturamentos.length
    };
  }, [faturamentos, despesas]);

  const handlePrint = () => window.print();

  return (
    <div className="space-y-8 print:p-0">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Relatórios Consolidados</h2>
          <p className="text-slate-500">Resumo financeiro geral do estabelecimento.</p>
        </div>
        <div className="flex gap-2 print:hidden">
          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-all font-medium"
          >
            <Printer className="w-4 h-4" /> Imprimir
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all font-medium">
            <Download className="w-4 h-4" /> Exportar (PDF/CSV)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SummaryItem label="Faturamento Bruto" value={summary.totalFat} type="positive" />
        <SummaryItem label="Custo Operacional" value={summary.totalDesp} type="negative" />
        <SummaryItem label="Margem de Lucro" value={summary.lucro} type={summary.lucro >= 0 ? 'positive' : 'negative'} />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" /> Histórico Operacional
          </h3>
          <span className="text-xs text-slate-400 font-medium">{summary.totalCars} atendimentos realizados</span>
        </div>
        <div className="p-6">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div>
                <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4 border-l-4 border-blue-500 pl-3">Últimas Entradas</h4>
                <div className="space-y-3">
                  {faturamentos.slice(-5).reverse().map(f => (
                    <div key={f.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl hover:bg-blue-50 transition-colors group">
                      <div>
                        <p className="font-semibold text-slate-800 group-hover:text-blue-700 transition-colors">{f.carro}</p>
                        <p className="text-xs text-slate-500">{f.data.split('-').reverse().join('/')}</p>
                      </div>
                      <span className="font-bold text-emerald-600">R$ {f.valor.toFixed(2)}</span>
                    </div>
                  ))}
                  {faturamentos.length === 0 && <p className="text-sm text-slate-400 italic">Nenhum dado.</p>}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4 border-l-4 border-red-500 pl-3">Últimas Saídas</h4>
                <div className="space-y-3">
                   {despesas.slice(-5).reverse().map(d => (
                    <div key={d.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl hover:bg-red-50 transition-colors group">
                      <div>
                        <p className="font-semibold text-slate-800 group-hover:text-red-700 transition-colors">Gastos Operacionais</p>
                        <p className="text-xs text-slate-500">{d.data.split('-').reverse().join('/')}</p>
                      </div>
                      <span className="font-bold text-red-600">R$ {d.valorTotal.toFixed(2)}</span>
                    </div>
                  ))}
                  {despesas.length === 0 && <p className="text-sm text-slate-400 italic">Nenhum dado.</p>}
                </div>
              </div>
           </div>
        </div>
      </div>

      <div className="mt-8 pt-8 border-t border-slate-200 text-center text-sm text-slate-400 print:block hidden">
        <p>Sistema desenvolvido por João Layón</p>
        <p>Relatório gerado em {new Date().toLocaleDateString('pt-BR')} às {new Date().toLocaleTimeString('pt-BR')}</p>
      </div>
    </div>
  );
};

const SummaryItem: React.FC<{ label: string, value: number, type: 'positive' | 'negative' }> = ({ label, value, type }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
    <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
    <p className={`text-2xl font-black ${type === 'positive' ? 'text-emerald-600' : 'text-red-600'}`}>
      R$ {value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
    </p>
  </div>
);
