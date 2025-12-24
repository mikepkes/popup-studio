import React from 'react';
import { useStore } from '../../store/useStore';
import { CardElement } from '../../types';

export const LayersPanel: React.FC = () => {
  const {
    design,
    selection,
    setSelection,
    updateElement,
    removeElement,
    pushHistory,
  } = useStore();

  // Sort elements by layer (highest first)
  const sortedElements = [...design.elements].sort((a, b) => b.layer - a.layer);

  const handleSelect = (element: CardElement, event: React.MouseEvent) => {
    if (event.shiftKey) {
      // Multi-select
      if (selection.elementIds.includes(element.id)) {
        setSelection({
          elementIds: selection.elementIds.filter((id) => id !== element.id),
        });
      } else {
        setSelection({
          elementIds: [...selection.elementIds, element.id],
        });
      }
    } else {
      setSelection({ elementIds: [element.id] });
    }
  };

  const handleToggleVisibility = (element: CardElement) => {
    updateElement(element.id, { visible: !element.visible });
  };

  const handleToggleLock = (element: CardElement) => {
    updateElement(element.id, { locked: !element.locked });
  };

  const handleMoveUp = (element: CardElement) => {
    const currentLayer = element.layer;
    const maxLayer = Math.max(...design.elements.map((e) => e.layer));
    if (currentLayer < maxLayer) {
      updateElement(element.id, { layer: currentLayer + 1 });
      pushHistory('Move layer up');
    }
  };

  const handleMoveDown = (element: CardElement) => {
    const currentLayer = element.layer;
    if (currentLayer > 0) {
      updateElement(element.id, { layer: currentLayer - 1 });
      pushHistory('Move layer down');
    }
  };

  const handleDelete = (element: CardElement) => {
    removeElement(element.id);
    pushHistory(`Delete ${element.name}`);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'shape':
        return '▢';
      case 'fold':
        return '⤵';
      case 'score':
        return '┄';
      case 'cut':
        return '✂';
      case 'joint':
        return '🔗';
      case 'component':
        return '📦';
      default:
        return '•';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'shape':
        return 'bg-blue-100 text-blue-700';
      case 'fold':
        return 'bg-orange-100 text-orange-700';
      case 'score':
        return 'bg-purple-100 text-purple-700';
      case 'cut':
        return 'bg-red-100 text-red-700';
      case 'joint':
        return 'bg-yellow-100 text-yellow-700';
      case 'component':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-700">Layers</h3>
          <span className="text-sm text-gray-500">
            {design.elements.length} items
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {sortedElements.length === 0 ? (
          <div className="p-4 text-gray-500 text-sm text-center">
            No elements yet. Use the tools above to add elements.
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {sortedElements.map((element) => {
              const isSelected = selection.elementIds.includes(element.id);

              return (
                <div
                  key={element.id}
                  onClick={(e) => handleSelect(element, e)}
                  className={`
                    flex items-center gap-2 p-2 rounded cursor-pointer transition-colors
                    ${isSelected ? 'bg-blue-100 border border-blue-300' : 'hover:bg-gray-50 border border-transparent'}
                    ${element.locked ? 'opacity-60' : ''}
                  `}
                >
                  {/* Visibility toggle */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleVisibility(element);
                    }}
                    className={`text-sm ${element.visible ? 'text-gray-600' : 'text-gray-300'}`}
                    title={element.visible ? 'Hide' : 'Show'}
                  >
                    {element.visible ? '👁' : '👁‍🗨'}
                  </button>

                  {/* Type icon */}
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded ${getTypeColor(element.type)}`}
                  >
                    {getTypeIcon(element.type)}
                  </span>

                  {/* Name */}
                  <span className="flex-1 text-sm text-gray-700 truncate">
                    {element.name}
                  </span>

                  {/* Lock toggle */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleLock(element);
                    }}
                    className={`text-xs ${element.locked ? 'text-gray-600' : 'text-gray-300'}`}
                    title={element.locked ? 'Unlock' : 'Lock'}
                  >
                    {element.locked ? '🔒' : '🔓'}
                  </button>

                  {/* Actions dropdown */}
                  {isSelected && (
                    <div className="flex gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveUp(element);
                        }}
                        className="text-xs text-gray-500 hover:text-gray-700"
                        title="Move up"
                      >
                        ↑
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveDown(element);
                        }}
                        className="text-xs text-gray-500 hover:text-gray-700"
                        title="Move down"
                      >
                        ↓
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(element);
                        }}
                        className="text-xs text-red-500 hover:text-red-700"
                        title="Delete"
                      >
                        ×
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="p-4 border-t border-gray-200">
        <h4 className="text-xs font-semibold text-gray-500 mb-2">LEGEND</h4>
        <div className="grid grid-cols-2 gap-1 text-xs">
          <div className="flex items-center gap-1">
            <span className={`px-1 rounded ${getTypeColor('shape')}`}>▢</span>
            <span className="text-gray-600">Shape</span>
          </div>
          <div className="flex items-center gap-1">
            <span className={`px-1 rounded ${getTypeColor('fold')}`}>⤵</span>
            <span className="text-gray-600">Fold</span>
          </div>
          <div className="flex items-center gap-1">
            <span className={`px-1 rounded ${getTypeColor('score')}`}>┄</span>
            <span className="text-gray-600">Score</span>
          </div>
          <div className="flex items-center gap-1">
            <span className={`px-1 rounded ${getTypeColor('cut')}`}>✂</span>
            <span className="text-gray-600">Cut</span>
          </div>
          <div className="flex items-center gap-1">
            <span className={`px-1 rounded ${getTypeColor('joint')}`}>🔗</span>
            <span className="text-gray-600">Joint</span>
          </div>
          <div className="flex items-center gap-1">
            <span className={`px-1 rounded ${getTypeColor('component')}`}>📦</span>
            <span className="text-gray-600">Component</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LayersPanel;
