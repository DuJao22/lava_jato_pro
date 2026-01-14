
import React, { useMemo, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, AreaChart, Area, Legend, PieChart, Pie, Cell 
} from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Car, Calendar } from 'lucide-react';
import { Faturamento, Despesa } from '../types';
import { format, subDays, startOfDay, endOfDay, isWithinInterval, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface DashboardProps {
  faturamentos: Faturamento[];
  despesas: Despesa[];
}

export const Dashboard: React.FC<DashboardProps> = ({ faturamentos, despesas }) => {
  const [filterDays, setFilterDays] = useState(7);

  const filteredData = useMemo(() => {
    const now = new Date();
    const startDate = subDays(now, filterDays);
    
    const fat = faturamentos.filter(f => isWithinInterval(parseISO(f.data), { start: startOfDay(startDate), end: endOfDay(now) }));
    const desp = despesas.filter(d => isWithinInterval(parseISO(d.data), { start: startOfDay(startDate), end: endOfDay(now) }));
    
    return { fat, desp };
  }, [faturamentos, despesas, filterDays]);

  const summary = useMemo(() => {
    const totalF = filteredData.fat.reduce((acc, curr) => acc + curr.valor, 0);
    const totalD = filteredData.desp.reduce((acc, curr) => acc + curr.valorTotal, 0);
    return {
      totalF,
      totalD,
      lucro: totalF - totalD,
      veiculos: filteredData.fat.length
    };
  }, [filteredData]);

  const chartData = useMemo(() => {
    const dataMap: Record<string, { date: string, faturamento: number, despesa: number }> = {};
    
    // Fill last N days
    for (let i = 0; i <= filterDays; i++) {
      const d = format(subDays(new Date(), i), 'yyyy-MM-dd');
      dataMap[d] = { date: format(subDays(new Date(), i), 'dd/MM'), faturamento: 0, despesa: 0 };
    }

    filteredData.fat.forEach(f => {
      if (dataMap[f.data]) dataMap[f.data].faturamento += f.valor;
    });

    filteredData.desp.forEach(d => {
      if (dataMap[d.data]) dataMap[d.data].despesa += d.valorTotal;
    });

    return Object.values(dataMap).sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredData, filterDays]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b'];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Bem-vindo ao Dashboard</h2>
          <p className="text-slate-500">Sistema desenvolvido por <span className="font-semibold text-blue-600">João Layón</span></p>
        </div>
        <div className="flex items-center gap-2 bg-white p-1 rounded-xl shadow-sm border border-slate-200">
          {[7, 15, 30].map(days => (
            <button
              key={days}
              onClick={() => setFilterDays(days)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filterDays === days ? 'bg-blue-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              Últimos {days} dias
            </button>
          ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Faturamento Total" value={summary.totalF} icon={DollarSign} color="blue" />
        <StatCard title="Total de Despesas" value={summary.totalD} icon={TrendingDown} color="red" />
        <StatCard title="Lucro Líquido" value={summary.lucro} icon={TrendingUp} color="emerald" />
        <StatCard title="Veículos Lavados" value={summary.veiculos} icon={Car} color="amber" unit="unid." />
      </div>

      {/* Main Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-700">Fluxo Financeiro (R$)</h3>
            <div className="flex gap-4 text-xs">
              <span className="flex items-center gap-1"><span className="w-3 h-3 bg-blue-500 rounded-full"></span> Faturamento</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 bg-red-400 rounded-full"></span> Despesas</span>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorFat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="faturamento" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorFat)" />
                <Area type="monotone" dataKey="despesa" stroke="#f87171" strokeWidth={3} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center">
          <h3 className="font-bold text-slate-700 self-start mb-6 text-center w-full">Distribuição por Porte</h3>
          <div className="h-[250px] w-full">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'P', value: filteredData.fat.filter(f => f.porte === 'Pequeno').length },
                      { name: 'M', value: filteredData.fat.filter(f => f.porte === 'Médio').length },
                      { name: 'G', value: filteredData.fat.filter(f => f.porte === 'Grande').length },
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {COLORS.map((color, index) => (
                      <Cell key={`cell-${index}`} fill={color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
             </ResponsiveContainer>
          </div>
          <div className="text-center mt-4 text-sm text-slate-500">
            Frequência de tamanhos atendidos no período
          </div>
        </div>
      </div>
    </div>
  );
};

interface StatCardProps {
  title: string;
  value: number;
  icon: any;
  color: 'blue' | 'emerald' | 'amber' | 'red';
  unit?: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, color, unit = 'R$' }) => {
  const bgColors = {
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    red: 'bg-red-50 text-red-600'
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-xl ${bgColors[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="text-2xl font-bold text-slate-900">
            {unit === 'R$' ? `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : `${value} ${unit}`}
          </p>
        </div>
      </div>
    </div>
  );
};
