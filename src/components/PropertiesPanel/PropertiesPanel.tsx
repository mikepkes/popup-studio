import React from 'react';
import { useStore } from '../../store/useStore';
import {
  CardElement,
  ShapeElement,
  FoldElement,
  ScoreElement,
  CutElement,
  JointElement,
  FoldType,
  JointType,
} from '../../types';

export const PropertiesPanel: React.FC = () => {
  const { design, selection, updateElement, removeElement, pushHistory } = useStore();

  const selectedElements = design.elements.filter((el) =>
    selection.elementIds.includes(el.id)
  );

  if (selectedElements.length === 0) {
    return (
      <div className="w-72 bg-white border-l border-gray-200 p-4">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Properties</h3>
        <p className="text-gray-500 text-sm">Select an element to edit its properties</p>
      </div>
    );
  }

  const element = selectedElements[0];

  const handleUpdate = (updates: Partial<CardElement>) => {
    updateElement(element.id, updates);
    pushHistory(`Update ${element.type}`);
  };

  const handleDelete = () => {
    removeElement(element.id);
    pushHistory(`Delete ${element.type}`);
  };

  return (
    <div className="w-72 bg-white border-l border-gray-200 p-4 overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-700">Properties</h3>
        <button
          onClick={handleDelete}
          className="text-red-500 hover:text-red-700 text-sm"
        >
          Delete
        </button>
      </div>

      {/* Common properties */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Name</label>
          <input
            type="text"
            value={element.name}
            onChange={(e) => handleUpdate({ name: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          />
        </div>

        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={element.visible}
              onChange={(e) => handleUpdate({ visible: e.target.checked })}
              className="rounded"
            />
            <span className="text-sm text-gray-600">Visible</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={element.locked}
              onChange={(e) => handleUpdate({ locked: e.target.checked })}
              className="rounded"
            />
            <span className="text-sm text-gray-600">Locked</span>
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Layer</label>
          <input
            type="number"
            value={element.layer}
            onChange={(e) => handleUpdate({ layer: parseInt(e.target.value) })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          />
        </div>

        {/* Type-specific properties */}
        {element.type === 'shape' && (
          <ShapeProperties
            shape={element as ShapeElement}
            onUpdate={handleUpdate}
          />
        )}

        {element.type === 'fold' && (
          <FoldProperties
            fold={element as FoldElement}
            onUpdate={handleUpdate}
            allElements={design.elements}
          />
        )}

        {element.type === 'score' && (
          <ScoreProperties
            score={element as ScoreElement}
            onUpdate={handleUpdate}
          />
        )}

        {element.type === 'cut' && (
          <CutProperties
            cut={element as CutElement}
            onUpdate={handleUpdate}
          />
        )}

        {element.type === 'joint' && (
          <JointProperties
            joint={element as JointElement}
            onUpdate={handleUpdate}
          />
        )}
      </div>
    </div>
  );
};

// Shape-specific properties
const ShapeProperties: React.FC<{
  shape: ShapeElement;
  onUpdate: (updates: Partial<ShapeElement>) => void;
}> = ({ shape, onUpdate }) => (
  <div className="space-y-4 pt-4 border-t border-gray-200">
    <h4 className="text-sm font-semibold text-gray-700">Shape Properties</h4>

    <div>
      <label className="block text-sm font-medium text-gray-600 mb-1">Fill Color</label>
      <div className="flex gap-2">
        <input
          type="color"
          value={shape.fill === 'transparent' ? '#ffffff' : shape.fill}
          onChange={(e) => onUpdate({ fill: e.target.value })}
          className="w-12 h-8 border border-gray-300 rounded cursor-pointer"
        />
        <button
          onClick={() => onUpdate({ fill: 'transparent' })}
          className="px-3 py-1 text-xs border border-gray-300 rounded hover:bg-gray-100"
        >
          Clear
        </button>
      </div>
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-600 mb-1">Stroke Color</label>
      <input
        type="color"
        value={shape.stroke}
        onChange={(e) => onUpdate({ stroke: e.target.value })}
        className="w-12 h-8 border border-gray-300 rounded cursor-pointer"
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-600 mb-1">
        Stroke Width: {shape.strokeWidth}px
      </label>
      <input
        type="range"
        min="0"
        max="10"
        value={shape.strokeWidth}
        onChange={(e) => onUpdate({ strokeWidth: parseInt(e.target.value) })}
        className="w-full"
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-600 mb-1">
        Rotation: {shape.rotation}°
      </label>
      <input
        type="range"
        min="0"
        max="360"
        value={shape.rotation}
        onChange={(e) => onUpdate({ rotation: parseInt(e.target.value) })}
        className="w-full"
      />
    </div>

    <div className="grid grid-cols-2 gap-2">
      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">X</label>
        <input
          type="number"
          value={Math.round(shape.position.x)}
          onChange={(e) =>
            onUpdate({ position: { ...shape.position, x: parseInt(e.target.value) } })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">Y</label>
        <input
          type="number"
          value={Math.round(shape.position.y)}
          onChange={(e) =>
            onUpdate({ position: { ...shape.position, y: parseInt(e.target.value) } })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        />
      </div>
    </div>
  </div>
);

// Fold-specific properties
const FoldProperties: React.FC<{
  fold: FoldElement;
  onUpdate: (updates: Partial<FoldElement>) => void;
  allElements: CardElement[];
}> = ({ fold, onUpdate, allElements }) => {
  const foldTypes: FoldType[] = ['valley', 'mountain', 'step', 'v-fold', 'parallel', 'box', 'angle'];
  const shapes = allElements.filter((el) => el.type === 'shape');

  return (
    <div className="space-y-4 pt-4 border-t border-gray-200">
      <h4 className="text-sm font-semibold text-gray-700">Fold Properties</h4>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">Fold Type</label>
        <select
          value={fold.foldType}
          onChange={(e) => onUpdate({ foldType: e.target.value as FoldType })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          {foldTypes.map((type) => (
            <option key={type} value={type}>
              {type.charAt(0).toUpperCase() + type.slice(1).replace('-', ' ')}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">
          Fold Angle: {fold.angle}°
        </label>
        <input
          type="range"
          min="0"
          max="180"
          value={fold.angle}
          onChange={(e) => onUpdate({ angle: parseInt(e.target.value) })}
          className="w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">
          Current Angle: {Math.round(fold.currentAngle)}°
        </label>
        <input
          type="range"
          min="0"
          max={fold.angle}
          value={fold.currentAngle}
          onChange={(e) => onUpdate({ currentAngle: parseInt(e.target.value) })}
          className="w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-2">
          Affected Elements
        </label>
        <div className="space-y-1 max-h-32 overflow-y-auto border border-gray-200 rounded p-2">
          {shapes.map((shape) => (
            <label key={shape.id} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={fold.affectedElements.includes(shape.id)}
                onChange={(e) => {
                  const newAffected = e.target.checked
                    ? [...fold.affectedElements, shape.id]
                    : fold.affectedElements.filter((id) => id !== shape.id);
                  onUpdate({ affectedElements: newAffected });
                }}
                className="rounded"
              />
              <span className="text-sm text-gray-600">{shape.name}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <span className="text-gray-500">Start:</span>
          <span className="ml-1">
            ({Math.round(fold.startPoint.x)}, {Math.round(fold.startPoint.y)})
          </span>
        </div>
        <div>
          <span className="text-gray-500">End:</span>
          <span className="ml-1">
            ({Math.round(fold.endPoint.x)}, {Math.round(fold.endPoint.y)})
          </span>
        </div>
      </div>
    </div>
  );
};

// Score-specific properties
const ScoreProperties: React.FC<{
  score: ScoreElement;
  onUpdate: (updates: Partial<ScoreElement>) => void;
}> = ({ score, onUpdate }) => (
  <div className="space-y-4 pt-4 border-t border-gray-200">
    <h4 className="text-sm font-semibold text-gray-700">Score Properties</h4>

    <div>
      <label className="block text-sm font-medium text-gray-600 mb-1">
        Depth: {Math.round(score.depth * 100)}%
      </label>
      <input
        type="range"
        min="0"
        max="100"
        value={score.depth * 100}
        onChange={(e) => onUpdate({ depth: parseInt(e.target.value) / 100 })}
        className="w-full"
      />
      <p className="text-xs text-gray-500 mt-1">
        How deep the score cuts into the paper
      </p>
    </div>

    <div className="grid grid-cols-2 gap-2 text-xs">
      <div>
        <span className="text-gray-500">Start:</span>
        <span className="ml-1">
          ({Math.round(score.startPoint.x)}, {Math.round(score.startPoint.y)})
        </span>
      </div>
      <div>
        <span className="text-gray-500">End:</span>
        <span className="ml-1">
          ({Math.round(score.endPoint.x)}, {Math.round(score.endPoint.y)})
        </span>
      </div>
    </div>
  </div>
);

// Cut-specific properties
const CutProperties: React.FC<{
  cut: CutElement;
  onUpdate: (updates: Partial<CutElement>) => void;
}> = ({ cut, onUpdate }) => (
  <div className="space-y-4 pt-4 border-t border-gray-200">
    <h4 className="text-sm font-semibold text-gray-700">Cut Properties</h4>

    <div className="flex items-center gap-2">
      <input
        type="checkbox"
        checked={cut.isClosed}
        onChange={(e) => onUpdate({ isClosed: e.target.checked })}
        className="rounded"
      />
      <span className="text-sm text-gray-600">Closed path</span>
    </div>

    <div className="text-xs text-gray-500">
      Points: {cut.points.length}
    </div>
  </div>
);

// Joint-specific properties
const JointProperties: React.FC<{
  joint: JointElement;
  onUpdate: (updates: Partial<JointElement>) => void;
}> = ({ joint, onUpdate }) => {
  const jointTypes: JointType[] = [
    'glue-tab',
    'slot',
    'rivet',
    'thread',
    'hinge',
    'living-hinge',
  ];

  return (
    <div className="space-y-4 pt-4 border-t border-gray-200">
      <h4 className="text-sm font-semibold text-gray-700">Joint Properties</h4>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">Joint Type</label>
        <select
          value={joint.jointType}
          onChange={(e) => onUpdate({ jointType: e.target.value as JointType })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          {jointTypes.map((type) => (
            <option key={type} value={type}>
              {type
                .split('-')
                .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                .join(' ')}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Width</label>
          <input
            type="number"
            value={joint.size.width}
            onChange={(e) =>
              onUpdate({
                size: { ...joint.size, width: parseInt(e.target.value) },
              })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Height</label>
          <input
            type="number"
            value={joint.size.height}
            onChange={(e) =>
              onUpdate({
                size: { ...joint.size, height: parseInt(e.target.value) },
              })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">
          Rotation: {joint.rotation}°
        </label>
        <input
          type="range"
          min="0"
          max="360"
          value={joint.rotation}
          onChange={(e) => onUpdate({ rotation: parseInt(e.target.value) })}
          className="w-full"
        />
      </div>

      {joint.jointType === 'glue-tab' && (
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">
            Tab Length: {joint.properties.tabLength || 20}
          </label>
          <input
            type="range"
            min="10"
            max="50"
            value={joint.properties.tabLength || 20}
            onChange={(e) =>
              onUpdate({
                properties: { ...joint.properties, tabLength: parseInt(e.target.value) },
              })
            }
            className="w-full"
          />
        </div>
      )}

      {joint.jointType === 'slot' && (
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">
            Slot Width: {joint.properties.slotWidth || 2}mm
          </label>
          <input
            type="range"
            min="1"
            max="10"
            value={joint.properties.slotWidth || 2}
            onChange={(e) =>
              onUpdate({
                properties: { ...joint.properties, slotWidth: parseInt(e.target.value) },
              })
            }
            className="w-full"
          />
        </div>
      )}

      {(joint.jointType === 'hinge' || joint.jointType === 'living-hinge') && (
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">
            Flexibility: {Math.round((joint.properties.hingeFlexibility || 0.5) * 100)}%
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={(joint.properties.hingeFlexibility || 0.5) * 100}
            onChange={(e) =>
              onUpdate({
                properties: {
                  ...joint.properties,
                  hingeFlexibility: parseInt(e.target.value) / 100,
                },
              })
            }
            className="w-full"
          />
        </div>
      )}
    </div>
  );
};

export default PropertiesPanel;
