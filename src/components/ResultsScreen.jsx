import React from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
const labels = ['ТҮСІНБЕДІМ', 'СҰРАҒЫМ БАР', 'ТҮСІНДІМ'];
const colors = ['#9b78df', '#f08eb2', '#ffd84d'];
export default function ResultsScreen({ counts, onBack, onNew }) {
  const total = counts.reduce((a,b) => a+b, 0);
  return <main className="results-screen"><div className="results-card"><div className="eyebrow">САБАҚТЫҢ ҚОРЫТЫНДЫСЫ</div><h1>НӘТИЖЕЛЕР</h1><p className="results-total">Барлық дауыс <strong>{total}</strong></p><div className="result-list">{labels.map((label,i) => { const pct = total ? Math.round(counts[i] / total * 100) : 0; return <div className="result-row" key={label}><div className="result-line"><span className="result-dot" style={{background:colors[i]}}/><b>{label}</b><strong>{counts[i]} <small>({pct}%)</small></strong></div><div className="progress-track"><div className="progress-fill" style={{width:`${pct}%`,background:colors[i]}}/></div></div>; })}</div><div className="results-actions"><button className="secondary-btn" onClick={onBack}><ArrowLeft size={19}/> Басты экран</button><button className="primary-btn" onClick={onNew}><RotateCcw size={19}/> Жаңа дауыс беру</button></div></div></main>;
}
