import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { PipeSegment, CalculatedMetrics } from './types';
import PipeRegistry from './components/PipeRegistry';
import PipeDetail from './components/PipeDetail';

const api = axios.create({ baseURL: '/api' });

function App() {
  const [pipes, setPipes] = useState<PipeSegment[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [metricsMap, setMetricsMap] = useState<Record<string, CalculatedMetrics>>({});

  const selectedPipe = useMemo(() => pipes.find((pipe) => pipe.pipeNodeId === selectedId) || null, [pipes, selectedId]);
  const selectedMetrics = selectedId ? metricsMap[selectedId] : undefined;

  const loadPipes = async () => {
    const res = await api.get<PipeSegment[]>('/pipes');
    setPipes(res.data);
    const metrics = res.data.reduce((acc, pipe) => ({ ...acc, [pipe.pipeNodeId]: (pipe as any).metrics }), {});
    setMetricsMap(metrics as Record<string, CalculatedMetrics>);
  };

  useEffect(() => { loadPipes(); }, []);

  const handleSave = async (pipe: PipeSegment) => {
    const existing = pipes.some((item) => item.pipeNodeId === pipe.pipeNodeId);
    const res = existing ? await api.put(`/pipes/${pipe.pipeNodeId}`, pipe) : await api.post('/pipes', pipe);
    const updatedPipe = res.data as PipeSegment;
    setPipes((current) => {
      const found = current.find((item) => item.pipeNodeId === updatedPipe.pipeNodeId);
      if (found) return current.map((item) => (item.pipeNodeId === updatedPipe.pipeNodeId ? updatedPipe : item));
      return [...current, updatedPipe];
    });
    setMetricsMap((current) => ({ ...current, [updatedPipe.pipeNodeId]: (updatedPipe as any).metrics }));
    setSelectedId(updatedPipe.pipeNodeId);
  };

  const handleEvent = async (pipeId: string, event: any) => {
    const res = await api.post(`/pipes/${pipeId}/events`, event);
    const updatedPipe = res.data as PipeSegment;
    setPipes((current) => current.map((item) => (item.pipeNodeId === updatedPipe.pipeNodeId ? updatedPipe : item)));
    setMetricsMap((current) => ({ ...current, [updatedPipe.pipeNodeId]: (updatedPipe as any).metrics }));
    setSelectedId(updatedPipe.pipeNodeId);
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="brand">PIPEYE</p>
          <p className="tagline">Uralsk underground pipe condition forecasting and RUL analysis</p>
        </div>
      </header>
      <main className="app-main">
        <div className="registry-panel">
          <PipeRegistry pipes={pipes} metricsMap={metricsMap} onSelect={setSelectedId} onSave={handleSave} selectedId={selectedId} />
        </div>
        <div className="detail-panel">
          {selectedPipe ? (
            <PipeDetail pipe={selectedPipe} metrics={selectedMetrics!} onEvent={handleEvent} />
          ) : (
            <div className="detail-empty">
              <h2>Select or create a pipe segment</h2>
              <p>Choose a pipe from the registry to inspect the map, forecast, and condition event log.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
