import React, { useEffect, useRef } from 'react';
import { usePlayer } from '../context/PlayerContext';

interface VisualizerProps {
  height?: number;
  barCount?: number;
  className?: string;
}

const Visualizer: React.FC<VisualizerProps> = ({
  height    = 80,
  barCount  = 32,
  className = '',
}) => {
  const { analyserNode, isPlaying } = usePlayer();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dataArray  = new Uint8Array(analyserNode ? analyserNode.frequencyBinCount : barCount);
    const barWidth   = canvas.width / barCount;
    const gap        = 2;

    const draw = () => {
      rafRef.current = requestAnimationFrame(draw);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (analyserNode && isPlaying) {
        analyserNode.getByteFrequencyData(dataArray);
      } else {
        // Flat idle animation when paused
        for (let i = 0; i < barCount; i++) {
          dataArray[i] = isPlaying ? dataArray[i] : Math.floor(4 + Math.sin(Date.now() / 800 + i) * 3);
        }
      }

      for (let i = 0; i < barCount; i++) {
        // Map frequency bin to bar index
        const binIndex  = Math.floor((i / barCount) * (analyserNode?.frequencyBinCount ?? barCount));
        const rawVal    = analyserNode && isPlaying ? dataArray[binIndex] : dataArray[i];
        const barHeight = Math.max(3, (rawVal / 255) * canvas.height);

        const x = i * barWidth + gap / 2;
        const y = canvas.height - barHeight;

        // Gradient: bottom white → top green
        const grad = ctx.createLinearGradient(0, canvas.height, 0, 0);
        grad.addColorStop(0,   'rgba(255,255,255,0.9)');
        grad.addColorStop(0.5, 'rgba(16,185,129,0.8)');
        grad.addColorStop(1,   'rgba(16,185,129,0.4)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth - gap, barHeight, [2, 2, 0, 0]);
        ctx.fill();
      }
    };

    draw();
    return () => cancelAnimationFrame(rafRef.current);
  }, [analyserNode, isPlaying, barCount]);

  return (
    <canvas
      ref={canvasRef}
      width={barCount * 14}
      height={height}
      className={`w-full ${className}`}
      style={{ imageRendering: 'pixelated' }}
    />
  );
};

export default Visualizer;
