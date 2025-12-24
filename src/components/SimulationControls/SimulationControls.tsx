import React, { useEffect, useRef } from 'react';
import { useStore } from '../../store/useStore';

export const SimulationControls: React.FC = () => {
  const {
    simulation,
    setSimulation,
    playSimulation,
    pauseSimulation,
    resetSimulation,
    stepSimulation,
    design,
  } = useStore();

  const animationRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  // Animation loop
  useEffect(() => {
    if (!simulation.isPlaying) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      return;
    }

    const animate = (time: number) => {
      if (!lastTimeRef.current) {
        lastTimeRef.current = time;
      }

      const delta = (time - lastTimeRef.current) / 1000;
      lastTimeRef.current = time;

      // Step simulation based on speed
      const step = delta * simulation.speed * 0.3;

      if (simulation.progress < 1) {
        stepSimulation(step);
        animationRef.current = requestAnimationFrame(animate);
      } else {
        pauseSimulation();
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [simulation.isPlaying, simulation.speed, simulation.progress, stepSimulation, pauseSimulation]);

  const foldCount = design.elements.filter((el) => el.type === 'fold').length;

  return (
    <div className="bg-white border-t border-gray-200 p-4">
      <div className="flex items-center gap-4">
        <h3 className="text-sm font-semibold text-gray-700 min-w-fit">Fold Simulation</h3>

        {/* Playback controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={resetSimulation}
            className="p-2 rounded hover:bg-gray-100"
            title="Reset"
          >
            ⏮
          </button>

          <button
            onClick={() => stepSimulation(-0.1)}
            className="p-2 rounded hover:bg-gray-100"
            title="Step Back"
          >
            ⏪
          </button>

          {simulation.isPlaying ? (
            <button
              onClick={pauseSimulation}
              className="p-2 rounded bg-blue-500 text-white hover:bg-blue-600"
              title="Pause"
            >
              ⏸
            </button>
          ) : (
            <button
              onClick={playSimulation}
              className="p-2 rounded bg-blue-500 text-white hover:bg-blue-600"
              title="Play"
              disabled={foldCount === 0}
            >
              ▶
            </button>
          )}

          <button
            onClick={() => stepSimulation(0.1)}
            className="p-2 rounded hover:bg-gray-100"
            title="Step Forward"
          >
            ⏩
          </button>

          <button
            onClick={() => setSimulation({ progress: 1 })}
            className="p-2 rounded hover:bg-gray-100"
            title="End"
          >
            ⏭
          </button>
        </div>

        {/* Progress slider */}
        <div className="flex-1 flex items-center gap-4">
          <span className="text-sm text-gray-500">0%</span>
          <input
            type="range"
            min="0"
            max="100"
            value={simulation.progress * 100}
            onChange={(e) => setSimulation({ progress: parseInt(e.target.value) / 100 })}
            className="flex-1"
          />
          <span className="text-sm text-gray-500">100%</span>
        </div>

        {/* Speed control */}
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">Speed:</label>
          <select
            value={simulation.speed}
            onChange={(e) => setSimulation({ speed: parseFloat(e.target.value) })}
            className="px-2 py-1 border border-gray-300 rounded text-sm"
          >
            <option value="0.25">0.25x</option>
            <option value="0.5">0.5x</option>
            <option value="1">1x</option>
            <option value="2">2x</option>
            <option value="4">4x</option>
          </select>
        </div>

        {/* Status */}
        <div className="text-sm text-gray-500 min-w-fit">
          {Math.round(simulation.progress * 100)}% • {foldCount} fold{foldCount !== 1 ? 's' : ''}
        </div>
      </div>
    </div>
  );
};

export default SimulationControls;
