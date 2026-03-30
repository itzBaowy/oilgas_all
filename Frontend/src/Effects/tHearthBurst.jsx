import React, { useState, useEffect, useCallback, useRef } from 'react';
import './tHearthBurst.css'; 

const BURST_CONFIG = {
  particuleCount: 20,
  colors: ['#fd4949', '#9317b9', '#f0cb15', '#1ed330', '#36dfeb'],
  shapes: ['❤', '♥', '❣'],
};

const THearthBurst = () => {
  const [bursts, setBursts] = useState([]);
  const burstIdCounter = useRef(0);

  const createBurst = useCallback((x, y) => {
    const newBurstId = burstIdCounter.current++;
    const newParticules = [];

    for (let i = 0; i < BURST_CONFIG.particuleCount; i++) {
      const angle = Math.random() * Math.PI * 2; 
      
      const speed = 80 + Math.random() * 260; 

      const dx = Math.cos(angle) * speed;
      const dy = Math.sin(angle) * speed;

      const rotation = Math.random() * 360;

      newParticules.push({
        id: i,
        char: BURST_CONFIG.shapes[Math.floor(Math.random() * BURST_CONFIG.shapes.length)],
        color: BURST_CONFIG.colors[Math.floor(Math.random() * BURST_CONFIG.colors.length)],
        delay: Math.random() * 0.15, 
        size: 12 + Math.random() * 18, 
        dx: dx,
        dy: dy,
        rotation: rotation
      });
    }

    const newBurst = {
      id: newBurstId,
      x: x,
      y: y,
      particules: newParticules,
    };

    setBursts((prevBursts) => [...prevBursts, newBurst]);

 
    setTimeout(() => {
      setBursts((prevBursts) => prevBursts.filter((b) => b.id !== newBurstId));
    }, 1300);
  }, []);

  useEffect(() => {
    window.triggerHearthBurst = createBurst;
    return () => {
      delete window.triggerHearthBurst;
    };
  }, [createBurst]);

  return (
    <div className="heart-burst-container">
      {bursts.map((burst) => (
        <div
          key={burst.id}
          className="heart-burst"
          style={{ left: `${burst.x}px`, top: `${burst.y}px` }}
        >
          {burst.particules.map((p) => (
            <span
              key={p.id}
              className="heart-particule"
              style={{
                color: p.color,
                fontSize: `${p.size}px`,
                '--dx': `${p.dx}px`, 
                '--dy': `${p.dy}px`,
                animationDelay: `${p.delay}s`,
              }}
            >
              {p.char}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
};

export default THearthBurst;