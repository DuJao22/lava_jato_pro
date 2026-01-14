
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './views/Dashboard';
import { FaturamentoView } from './views/FaturamentoView';
import { DespesasView } from './views/DespesasView';
import { RelatoriosView } from './views/RelatoriosView';
import { Faturamento, Despesa, Porte } from './types';

const API_BASE_URL = 'http://127.0.0.1:5000/api';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'dashboard' | 'faturamento' | 'despesas' | 'relatorios'>('dashboard');
  const [faturamentos, setFaturamentos] = useState<Faturamento[]>([]);
  const [despesas, setDespesas] = useState<Despesa[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUsingMock, setIsUsingMock] = useState(false);

  const fetchData = async () => {
    try {
      const [fatRes, despRes] = await Promise.all([
        fetch(`${API_BASE_URL}/faturamento`),
        fetch(`${API_BASE_URL}/despesas`)
      ]);
      
      if (!fatRes.ok || !despRes.ok) throw new Error("Erro na resposta do servidor");

      const fatData = await fatRes.json();
      const despData = await despRes.json();
      setFaturamentos(fatData);
      setDespesas(despData);
      setIsUsingMock(false);
    } catch (error) {
      console.warn("API Offline. Usando dados locais (Mock):", error);
      setIsUsingMock(true);
      // Carregar do localStorage como fallback para demonstração
      const savedFat = localStorage.getItem('lava_pro_fat');
      const savedDesp = localStorage.getItem('lava_pro_desp');
      if (savedFat) setFaturamentos(JSON.parse(savedFat));
      if (savedDesp) setDespesas(JSON.parse(savedDesp));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Persistir dados localmente apenas se a API estiver offline
  useEffect(() => {
    if (isUsingMock) {
      localStorage.setItem('lava_pro_fat', JSON.stringify(faturamentos));
      localStorage.setItem('lava_pro_desp', JSON.stringify(despesas));
    }
  }, [faturamentos, despesas, isUsingMock]);

  const handleAddFaturamento = async (f: Omit<Faturamento, 'id'>) => {
    if (isUsingMock) {
      const newItem = { ...f, id: Math.random().toString(36).substr(2, 9) };
      setFaturamentos(prev => [...prev, newItem]);
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/faturamento`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(f)
      });
      const newItem = await res.json();
      setFaturamentos(prev => [...prev, newItem]);
    } catch (error) {
      console.error("Erro ao adicionar:", error);
    }
  };

  const handleUpdateFaturamento = async (f: Faturamento) => {
    if (isUsingMock) {
      setFaturamentos(prev => prev.map(item => item.id === f.id ? f : item));
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/faturamento/${f.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(f)
      });
      const updatedItem = await res.json();
      setFaturamentos(prev => prev.map(item => item.id === f.id ? updatedItem : item));
    } catch (error) {
      console.error("Erro ao atualizar:", error);
    }
  };

  const handleDeleteFaturamento = async (id: string) => {
    if (isUsingMock) {
      setFaturamentos(prev => prev.filter(f => f.id !== id));
      return;
    }
    try {
      await fetch(`${API_BASE_URL}/faturamento/${id}`, { method: 'DELETE' });
      setFaturamentos(prev => prev.filter(f => f.id !== id));
    } catch (error) {
      console.error("Erro ao deletar:", error);
    }
  };

  const handleAddDespesa = async (d: Omit<Despesa, 'id' | 'valorTotal'>) => {
    if (isUsingMock) {
      const valorTotal = d.freelancer + d.lanche + d.outros;
      const newItem = { ...d, valorTotal, id: Math.random().toString(36).substr(2, 9) };
      setDespesas(prev => [...prev, newItem]);
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/despesas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(d)
      });
      const newItem = await res.json();
      setDespesas(prev => [...prev, newItem]);
    } catch (error) {
      console.error("Erro ao adicionar despesa:", error);
    }
  };

  const handleUpdateDespesa = async (d: Omit<Despesa, 'valorTotal'>) => {
    if (isUsingMock) {
      setDespesas(prev => prev.map(item => item.id === d.id ? { ...d, valorTotal: d.freelancer + d.lanche + d.outros } : item));
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/despesas/${d.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(d)
      });
      const updatedItem = await res.json();
      setDespesas(prev => prev.map(item => item.id === d.id ? updatedItem : item));
    } catch (error) {
      console.error("Erro ao atualizar despesa:", error);
    }
  };

  const handleDeleteDespesa = async (id: string) => {
    if (isUsingMock) {
      setDespesas(prev => prev.filter(d => d.id !== id));
      return;
    }
    try {
      await fetch(`${API_BASE_URL}/despesas/${id}`, { method: 'DELETE' });
      setDespesas(prev => prev.filter(d => d.id !== id));
    } catch (error) {
      console.error("Erro ao deletar despesa:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-slate-500 font-medium">Conectando ao SQLite Cloud...</p>
        </div>
      </div>
    );
  }

  return (
    <Layout currentView={currentView} onNavigate={setCurrentView}>
      {isUsingMock && (
        <div className="mb-6 bg-amber-50 border border-amber-200 p-3 rounded-xl flex items-center justify-between">
          <p className="text-amber-700 text-sm">
            <strong>Aviso:</strong> Servidor Backend offline. O sistema está operando em modo de demonstração local (Mock).
          </p>
          <button onClick={fetchData} className="text-xs bg-amber-200 px-3 py-1 rounded-lg hover:bg-amber-300 transition-colors">Tentar Reconectar</button>
        </div>
      )}
      {currentView === 'dashboard' && <Dashboard faturamentos={faturamentos} despesas={despesas} />}
      {currentView === 'faturamento' && (
        <FaturamentoView 
          data={faturamentos} 
          onAdd={handleAddFaturamento} 
          onUpdate={handleUpdateFaturamento}
          onDelete={handleDeleteFaturamento}
        />
      )}
      {currentView === 'despesas' && (
        <DespesasView 
          data={despesas} 
          onAdd={handleAddDespesa} 
          onUpdate={handleUpdateDespesa}
          onDelete={handleDeleteDespesa}
        />
      )}
      {currentView === 'relatorios' && <RelatoriosView faturamentos={faturamentos} despesas={despesas} />}
    </Layout>
  );
};

export default App;
