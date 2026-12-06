import React, { useEffect, useRef } from 'react';
import { createJarSimulation } from '../physics/JarPhysics.js';

export default function Jar({ color, initialTokens, onReady, onSnapshot, label }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    if (!canvasRef.current) return;
    const simulation = createJarSimulation(canvasRef.current, color, initialTokens, onSnapshot);
    onReady(simulation);
    return () => { simulation.destroy(); onReady(null); };
  }, []);
  return <div className="jar-wrap" aria-label={`${label}: әйнек банка`}><canvas ref={canvasRef} className="jar-canvas" /></div>;
}
