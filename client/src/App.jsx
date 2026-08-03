import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { Activity, ShieldAlert, RefreshCw } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

// Connected to Live Render Backend
const BACKEND_URL = 'https://smart-sla-guardian-api.onrender.com';
const socket = io(BACKEND_URL);

export default function App() {
  const [incidents, setIncidents] = useState([]);
  const [diagResults, setDiagResults] = useState(null);
  const [loadingDiag, setLoadingDiag] = useState(false);

  useEffect(() => {
    socket.on('initial_queue', (data) => setIncidents(data));
    socket.on('new_incident', (incident) => {
      setIncidents((prev) => [incident, ...prev]);
    });

    return () => {
      socket.off('initial_queue');
      socket.off('new_incident');
    };
  }, []);

  // 1-Click Diagnostic Trigger (API Ping / Auth Verification)
  const runDiagnostic = async (endpoint) => {
    setLoadingDiag(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/diagnostics/ping`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ endpoint })
      });
      const data = await res.json();
      setDiagResults(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingDiag(false);
    }
  };

  // Chart Data Preparation
  const chartData = {
    labels: incidents.slice(0, 10).reverse().map((i) => i.id),
    datasets: [
      {
        label: 'Urgency Score',
        data: incidents.slice(0, 10).reverse().map((i) => i.urgencyScore),
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239, 68, 68, 0.2)',
        tension: 0.3
      }
    ]
  };

  return (
    <div style={{ fontFamily: 'sans-serif', backgroundColor: '#0f172a', color: '#f8fafc', minHeight: '100vh', padding: '24px' }}>
      {/* Header */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', borderBottom: '1px solid #334155', paddingBottom: '16px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '10px', margin: 0 }}>
            <ShieldAlert color="#ef4444" size={32} /> Smart SLA Guardian
          </h1>
          <p style={{ color: '#94a3b8', margin: '4px 0 0 0' }}>Real-Time Webhook Triage Engine & SLA Monitor</p>
        </div>
        <div style={{ background: '#1e293b', padding: '8px 16px', borderRadius: '8px', border: '1px solid #334155' }}>
          <span style={{ color: '#22c55e', fontWeight: 'bold' }}>● Live Render Server Connected</span>
        </div>
      </header>

      {/* Grid Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        {/* Left Column: Live Incident Stream */}
        <div>
          <h2 style={{ fontSize: '18px', color: '#cbd5e1', marginBottom: '16px' }}>🚨 Active Incident Queue</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '500px', overflowY: 'auto' }}>
            {incidents.length === 0 ? (
              <p style={{ color: '#64748b' }}>Waiting for webhooks...</p>
            ) : (
              incidents.map((inc) => (
                <div key={inc.id} style={{
                  background: '#1e293b',
                  borderRadius: '8px',
                  padding: '16px',
                  borderLeft: `6px solid ${inc.urgencyLevel === 'CRITICAL' ? '#ef4444' : inc.urgencyLevel === 'HIGH' ? '#f97316' : '#eab308'}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <span style={{ fontWeight: 'bold', color: '#38bdf8' }}>{inc.id}</span>
                      <span style={{ fontSize: '12px', background: '#334155', padding: '2px 8px', borderRadius: '4px' }}>{inc.customerTier.toUpperCase()}</span>
                      <span style={{ fontSize: '12px', background: '#7f1d1d', color: '#fca5a5', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold' }}>
                        {inc.urgencyLevel} ({inc.urgencyScore} PTS)
                      </span>
                    </div>
                    <div style={{ fontSize: '14px', marginTop: '6px', color: '#f1f5f9' }}>{inc.title}</div>
                    <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>Service: {inc.service} | Target SLA: {inc.slaTargetMinutes}m</div>
                  </div>
                  <button 
                    onClick={() => runDiagnostic(inc.endpoint)}
                    style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <Activity size={14} /> Diagnostic
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Dynamic Analytics & Diagnostics */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Chart Panel */}
          <div style={{ background: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
            <h3 style={{ fontSize: '16px', color: '#cbd5e1', marginTop: 0 }}>Urgency Metrics</h3>
            <Line data={chartData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
          </div>

          {/* 1-Click Diagnostic Trigger Panel */}
          <div style={{ background: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
            <h3 style={{ fontSize: '16px', color: '#cbd5e1', marginTop: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <RefreshCw size={18} /> API Diagnostics Panel
            </h3>
            {loadingDiag ? (
              <p style={{ color: '#94a3b8' }}>Executing endpoint health check...</p>
            ) : diagResults ? (
              <div style={{ fontSize: '13px', background: '#0f172a', padding: '12px', borderRadius: '6px', fontFamily: 'monospace' }}>
                <div>Endpoint: <span style={{ color: '#38bdf8' }}>{diagResults.targetEndpoint}</span></div>
                <div>Status: <span style={{ color: diagResults.status === 200 ? '#22c55e' : '#ef4444' }}>{diagResults.status}</span></div>
                <div>Latency: {diagResults.latencyMs}ms</div>
                <div>Headers: {diagResults.headersCheck}</div>
              </div>
            ) : (
              <p style={{ color: '#64748b', fontSize: '13px' }}>Click "Diagnostic" on any incident to run instant endpoint check.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}