import { useState } from 'react';
import './App.css';
import type { Mode } from './types';
import { ModeSelector } from './components/ModeSelector';
import { ChatInterface } from './components/ChatInterface';
import { TaskBoard } from './components/TaskBoard';
import { KnowledgeGraphViz } from './components/KnowledgeGraphViz';
import { CostDashboard } from './components/CostDashboard';
import { ApprovalWidget } from './components/ApprovalWidget';

type Tab = 'chat' | 'tasks' | 'knowledge' | 'costs' | 'approvals';

const TABS: { id: Tab; label: string }[] = [
  { id: 'chat', label: '💬 Chat' },
  { id: 'tasks', label: '📋 Tasks' },
  { id: 'knowledge', label: '🧠 Knowledge Graph' },
  { id: 'costs', label: '💰 Costs' },
  { id: 'approvals', label: '✅ Approvals' },
];

function App() {
  const [mode, setMode] = useState<Mode>('hybrid');
  const [activeTab, setActiveTab] = useState<Tab>('chat');

  return (
    <div className="atlas-app">
      <header className="atlas-header">
        <div className="atlas-header-inner">
          <div className="atlas-brand">
            <span className="atlas-logo">⬡</span>
            <h1 className="atlas-title">ATLAS</h1>
            <span className="atlas-subtitle">Multi-Agent Intelligent Assistant</span>
          </div>
          <ModeSelector mode={mode} onModeChange={setMode} />
        </div>
      </header>

      <nav className="atlas-nav">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`atlas-tab${activeTab === tab.id ? ' atlas-tab--active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main className="atlas-main">
        <div className="atlas-card">
          {activeTab === 'chat' && <ChatInterface mode={mode} />}
          {activeTab === 'tasks' && <TaskBoard />}
          {activeTab === 'knowledge' && <KnowledgeGraphViz />}
          {activeTab === 'costs' && <CostDashboard />}
          {activeTab === 'approvals' && <ApprovalWidget />}
        </div>
      </main>
    </div>
  );
}

export default App;
