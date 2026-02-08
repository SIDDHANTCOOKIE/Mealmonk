import React, { useEffect, useRef } from 'react';
import { AppTheme } from '../types';

interface TechBackgroundProps {
  variant: 'grid' | 'wave' | 'calm' | 'progress';
  theme?: AppTheme;
}

const TechBackground: React.FC<TechBackgroundProps> = ({ variant, theme = AppTheme.STANDARD }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    // Theme Colors
    const isArnold = theme === AppTheme.ARNOLD;
    const primaryColor = isArnold ? '239, 68, 68' : '16, 185, 129'; // Red-500 vs Emerald-500
    const secondaryColor = isArnold ? '245, 158, 11' : '52, 211, 153'; // Amber-500 vs Emerald-400

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resize);
    resize();

    const drawGrid = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const gridSize = 60;
      const offset = (time * 0.5) % gridSize;
      
      // Radial Gradient Mask
      const gradient = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 0,
        canvas.width / 2, canvas.height / 2, canvas.width * 0.8
      );
      gradient.addColorStop(0, `rgba(${primaryColor}, 0.05)`);
      gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.02)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1;

      // Vertical lines
      for (let x = 0; x <= canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }

      // Horizontal moving lines (Scanline effect)
      for (let y = offset; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
    };

    const drawWave = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const waveCount = 3;
      
      for(let i = 0; i < waveCount; i++) {
        ctx.beginPath();
        ctx.moveTo(0, canvas.height / 2);
        
        for (let x = 0; x < canvas.width; x += 5) {
          const y = canvas.height / 2 + 
                    Math.sin(x * 0.002 + time * 0.01 + i) * 60 * (1 + i * 0.3) +
                    Math.cos(x * 0.005 + time * 0.02) * 20;
          ctx.lineTo(x, y);
        }

        const waveGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        waveGradient.addColorStop(0, `rgba(${primaryColor}, ${0.05 - i * 0.01})`);
        waveGradient.addColorStop(1, `rgba(${primaryColor}, 0)`);

        ctx.lineTo(canvas.width, canvas.height);
        ctx.lineTo(0, canvas.height);
        ctx.fillStyle = waveGradient;
        ctx.fill();
        
        ctx.strokeStyle = `rgba(${secondaryColor}, ${0.15 - i * 0.04})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    };

    const drawParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      for (let i = 0; i < 50; i++) {
        const x = (Math.sin(i * 123.12 + time * 0.001) * 0.5 + 0.5) * canvas.width;
        const y = (Math.cos(i * 321.43 + time * 0.002) * 0.5 + 0.5) * canvas.height;
        const r = (Math.sin(i) + 2) + Math.sin(time * 0.05 + i) * 1;
        
        const opacity = 0.03 + Math.sin(time * 0.02 + i * 10) * 0.02;
        
        ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
        ctx.beginPath();
        ctx.arc(x, y, Math.abs(r), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const render = () => {
      time++;
      if (variant === 'grid') drawGrid();
      if (variant === 'wave') drawWave();
      if (variant === 'calm' || variant === 'progress') drawParticles();
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [variant, theme]);

  return (
    <canvas 
      ref={canvasRef} 
      className="fixed inset-0 w-full h-full pointer-events-none -z-10 transition-opacity duration-1000"
    />
  );
};

export default TechBackground;