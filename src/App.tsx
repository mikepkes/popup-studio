import React, { useEffect, useState } from 'react';
import { useStore } from './store/useStore';
import {
  Canvas2D,
  Viewer3D,
  Toolbar,
  PropertiesPanel,
  SimulationControls,
  ComponentLibrary,
  LayersPanel,
} from './components';

function App() {
  const { viewMode, design, undo, redo, history, historyIndex } = useStore();
  const [showComponentLibrary, setShowComponentLibrary] = useState(true);
  const [showLayers, setShowLayers] = useState(true);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Undo/Redo
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* Header */}
      <header className="bg-gray-800 text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold">Popup Studio</h1>
          <span className="text-gray-400 text-sm">|</span>
          <span className="text-gray-300 text-sm">{design.name}</span>
        </div>

        <div className="flex items-center gap-4">
          {/* Undo/Redo */}
          <div className="flex gap-1">
            <button
              onClick={undo}
              disabled={historyIndex <= 0}
              className="px-3 py-1 rounded bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              title="Undo (Ctrl+Z)"
            >
              ↶ Undo
            </button>
            <button
              onClick={redo}
              disabled={historyIndex >= history.length - 1}
              className="px-3 py-1 rounded bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              title="Redo (Ctrl+Shift+Z)"
            >
              ↷ Redo
            </button>
          </div>

          {/* View toggles */}
          <div className="flex gap-2 border-l border-gray-600 pl-4">
            <button
              onClick={() => setShowComponentLibrary(!showComponentLibrary)}
              className={`px-3 py-1 rounded text-sm ${
                showComponentLibrary ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              Components
            </button>
            <button
              onClick={() => setShowLayers(!showLayers)}
              className={`px-3 py-1 rounded text-sm ${
                showLayers ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              Layers
            </button>
          </div>

          {/* Export button */}
          <button
            onClick={() => {
              const dataStr = JSON.stringify(design, null, 2);
              const blob = new Blob([dataStr], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = `${design.name.replace(/\s+/g, '-').toLowerCase()}.json`;
              link.click();
              URL.revokeObjectURL(url);
            }}
            className="px-4 py-1 rounded bg-green-600 hover:bg-green-500 text-sm"
          >
            Export
          </button>
        </div>
      </header>

      {/* Toolbar */}
      <Toolbar />

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left sidebar - Component Library */}
        {showComponentLibrary && <ComponentLibrary />}

        {/* Left sidebar - Layers */}
        {showLayers && <LayersPanel />}

        {/* Main canvas area */}
        <div className="flex-1 relative">
          {viewMode === '2d' ? (
            <Canvas2D className="absolute inset-0" />
          ) : (
            <Viewer3D className="absolute inset-0" />
          )}
        </div>

        {/* Right sidebar - Properties */}
        <PropertiesPanel />
      </div>

      {/* Bottom controls - Simulation */}
      <SimulationControls />

      {/* Help overlay */}
      <div className="fixed bottom-20 right-4 bg-white/90 p-3 rounded-lg shadow-lg text-xs text-gray-600 max-w-xs">
        <h4 className="font-semibold text-gray-800 mb-2">Quick Tips</h4>
        <ul className="space-y-1">
          <li><strong>2D Mode:</strong> Design your card layout</li>
          <li><strong>3D Mode:</strong> Preview folded result</li>
          <li><strong>Folds:</strong> Draw valley/mountain folds</li>
          <li><strong>Joints:</strong> Add glue tabs & fasteners</li>
          <li><strong>Simulation:</strong> Animate card opening</li>
        </ul>
      </div>
    </div>
  );
}

export default App;
