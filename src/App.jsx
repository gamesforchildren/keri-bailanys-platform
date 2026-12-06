import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Settings, Sparkles, Volume2, VolumeX } from 'lucide-react';
import Character from './components/Character.jsx';
import Jar from './components/Jar.jsx';
import TeacherPanel from './components/TeacherPanel.jsx';
import ResultsScreen from './components/ResultsScreen.jsx';
import { defaults, loadState, saveState } from './utils/storage.js';
import { playVoteSound } from './utils/sound.js';

const options = [
  { type:'ennui', name:'ENNUI', category:'ТҮСІНБЕДІМ', translation:'Мен түсінбедім', color:'#9b78df', frequency:420 },
  { type:'embarrassment', name:'EMBARRASSMENT', category:'СҰРАҒЫМ БАР', translation:'Менің сұрағым бар', color:'#f08eb2', frequency:560 },
  { type:'joy', name:'JOY', category:'ТҮСІНДІМ', translation:'Мен түсіндім', color:'#ffd84d', frequency:760 }
];

export default function App() {
  const [stored, setStored] = useState(loadState);
  const [counts, setCounts] = useState(stored.counts);
  const [active, setActive] = useState(stored.active);
  const [sound, setSound] = useState(stored.sound);
  const [tokens, setTokens] = useState(stored.tokens);
  const [panelOpen, setPanelOpen] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [pulses, setPulses] = useState([false,false,false]);
  const simulations = useRef([null,null,null]);
  const pulseTimers = useRef([]);
  const total = useMemo(() => counts.reduce((a,b)=>a+b,0), [counts]);

  useEffect(() => { saveState({ counts, active, sound, tokens }); }, [counts, active, sound, tokens]);
  useEffect(() => () => pulseTimers.current.forEach(clearTimeout), []);

  const updateSnapshot = (index, snapshot) => {
    setTokens(current => {
      const next = current.map((list,i) => i === index ? snapshot : list);
      return next;
    });
  };
  const registerSimulation = (index, simulation) => { simulations.current[index] = simulation; };

  const vote = (index) => {
    if (!active || showResults) return;
    const simulation = simulations.current[index];
    if (!simulation) return;
    if (!simulation.addToken()) return;
    setCounts(current => current.map((n,i) => i === index ? n+1 : n));
    setPulses(current => current.map((v,i) => i === index ? true : v));
    clearTimeout(pulseTimers.current[index]);
    pulseTimers.current[index] = setTimeout(() => setPulses(current => current.map((v,i)=>i===index?false:v)), 520);
    playVoteSound(sound, options[index].frequency);
  };

  const reset = () => {
    if (!window.confirm('Барлық дауысты өшіріп, жаңа дауыс беруді бастайсыз ба?')) return;
    saveState({ counts:[0,0,0], active:true, sound, tokens:[[],[],[]] });
    window.location.reload();
  };
  const startNew = () => {
    if (!window.confirm('Жаңа дауыс беруді бастау керек пе? Бұрынғы нәтижелер өшіріледі.')) return;
    saveState({ counts:[0,0,0], active:true, sound, tokens:[[],[],[]] });
    window.location.reload();
  };
  const fullscreen = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  };

  if (showResults) return <ResultsScreen counts={counts} onBack={()=>setShowResults(false)} onNew={startNew}/>;

  return <div className="app-shell">
    <div className="sky-decor decor-one"/><div className="sky-decor decor-two"/><div className="star star-a">✦</div><div className="star star-b">✧</div><div className="star star-c">✦</div>
    <header className="main-header"><div className="header-kicker"><Sparkles size={18}/> БІЗДІҢ САБАҚТЫҢ КЕРІ БАЙЛАНЫСЫ <Sparkles size={18}/></div><h1>КЕРІ БАЙЛАНЫС</h1><p>Өзіңе сәйкес кейіпкерді таңда!</p></header>
    <button className="teacher-toggle" onClick={()=>setPanelOpen(v=>!v)} aria-label="Мұғалім баптаулары"><Settings size={23}/></button>
    <button className="sound-toggle" onClick={()=>setSound(v=>!v)} aria-label="Дыбысты қосу немесе өшіру">{sound?<Volume2/>:<VolumeX/>}</button>
    <main className="voting-grid">{options.map((item,index)=><section className={`voting-column column-${index}`} key={item.type}>
      <div className="column-title" style={{'--accent':item.color}}>{item.category}</div>
      <Character {...item} count={counts[index]} disabled={!active} pulse={pulses[index]} onVote={()=>vote(index)}/>
      <Jar color={item.color} label={item.category} initialTokens={stored.tokens[index] || []} onReady={simulation=>registerSimulation(index,simulation)} onSnapshot={snapshot=>updateSnapshot(index,snapshot)}/>
      <div className="jar-count" style={{'--accent':item.color}}><span>ЖЕТОНДАР</span><strong>{counts[index]}</strong></div>
    </section>)}</main>
    <footer className="bottom-bar"><div className="vote-total"><span className="total-icon">★</span><span>БАРЛЫҚ ДАУЫС</span><strong>{total}</strong></div><div className={`vote-state ${active?'':'closed'}`}>{active?'● ДАУЫС БЕРУ АШЫҚ':'● ДАУЫС БЕРУ АЯҚТАЛДЫ'}</div></footer>
    {!active && <div className="closed-banner">Дауыс беру аяқталды. Мұғалім нәтижелерді аша алады.</div>}
    <TeacherPanel open={panelOpen} onClose={()=>setPanelOpen(false)} active={active} sound={sound} onToggleSound={()=>setSound(v=>!v)} onStart={()=>setActive(true)} onFinish={()=>{setActive(false);setShowResults(true);setPanelOpen(false);}} onResults={()=>{setShowResults(true);setPanelOpen(false);}} onReset={reset} onFullscreen={fullscreen}/>
  </div>;
}
