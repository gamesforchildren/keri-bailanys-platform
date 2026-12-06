import React from 'react';
import { BarChart3, Check, Maximize, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
export default function TeacherPanel({ open, onClose, active, sound, onToggleSound, onStart, onFinish, onResults, onReset, onFullscreen }) {
  if (!open) return null;
  return <div className="teacher-panel"><div className="panel-head"><b>МҰҒАЛІМ БАПТАУЛАРЫ</b><button className="icon-btn" onClick={onClose} aria-label="Жабу"><X/></button></div>
    <div className="panel-status"><span className={`status-dot ${active?'online':'offline'}`}/>{active?'Дауыс беру жүріп жатыр':'Дауыс беру аяқталды'}</div>
    {active ? <button className="panel-action" onClick={onFinish}><Check/> Дауыс беруді аяқтау</button> : <button className="panel-action" onClick={onStart}><Check/> Дауыс беруді бастау</button>}
    <button className="panel-action" onClick={onResults}><BarChart3/> Нәтижелерді көру</button>
    <button className="panel-action" onClick={onToggleSound}>{sound?<Volume2/>:<VolumeX/>} Дыбыс {sound?'қосулы':'өшірулі'}</button>
    <button className="panel-action" onClick={onFullscreen}><Maximize/> Толық экран</button>
    <button className="panel-action danger" onClick={onReset}><RotateCcw/> Нәтижелерді тазарту</button>
    <p className="panel-foot">Басқару тек мұғалімге арналған</p>
  </div>;
}
