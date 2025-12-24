import React from 'react';
import { useStore } from '../../store/useStore';
import { ToolType, FoldType, JointType } from '../../types';

interface ToolButtonProps {
  tool: ToolType;
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}

const ToolButton: React.FC<ToolButtonProps> = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`
      flex flex-col items-center justify-center p-2 rounded-lg transition-colors
      ${active ? 'bg-blue-500 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}
    `}
    title={label}
  >
    <span className="text-xl">{icon}</span>
    <span className="text-xs mt-1">{label}</span>
  </button>
);

export const Toolbar: React.FC = () => {
  const { currentTool, setCurrentTool, viewMode, setViewMode } = useStore();

  const tools: { type: ToolType; icon: string; label: string }[] = [
    { type: 'select', icon: '↖', label: 'Select' },
    { type: 'pan', icon: '✋', label: 'Pan' },
    { type: 'rectangle', icon: '▢', label: 'Rectangle' },
    { type: 'polygon', icon: '⬡', label: 'Polygon' },
    { type: 'line', icon: '╱', label: 'Line' },
    { type: 'fold', icon: '⤵', label: 'Fold' },
    { type: 'score', icon: '┄', label: 'Score' },
    { type: 'cut', icon: '✂', label: 'Cut' },
    { type: 'glue', icon: '🔗', label: 'Joint' },
    { type: 'component', icon: '📦', label: 'Component' },
  ];

  return (
    <div className="bg-white border-b border-gray-200 p-2">
      <div className="flex items-center gap-4">
        {/* View toggle */}
        <div className="flex bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setViewMode('2d')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              viewMode === '2d'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            2D Layout
          </button>
          <button
            onClick={() => setViewMode('3d')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              viewMode === '3d'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            3D View
          </button>
        </div>

        <div className="h-8 w-px bg-gray-300" />

        {/* Tools */}
        <div className="flex gap-1">
          {tools.map((tool) => (
            <ToolButton
              key={tool.type}
              tool={tool.type}
              icon={tool.icon}
              label={tool.label}
              active={currentTool === tool.type}
              onClick={() => setCurrentTool(tool.type)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Toolbar;
