import React, { useState } from 'react';
import { useStore } from '../../store/useStore';
import { ComponentDefinition, ComponentElement, ShapeElement, FoldElement } from '../../types';
import { v4 as uuidv4 } from 'uuid';

// Predefined popup card components
const presetComponents: ComponentDefinition[] = [
  {
    id: 'v-fold-basic',
    name: 'Basic V-Fold',
    description: 'Simple V-fold popup element',
    category: 'Folds',
    elements: [
      {
        id: 'v-fold-shape',
        name: 'V-Fold Panel',
        type: 'shape',
        shapeType: 'rectangle',
        visible: true,
        locked: false,
        layer: 0,
        position: { x: 0, y: 0 },
        points: [
          { x: 0, y: 0 },
          { x: 100, y: 0 },
          { x: 100, y: 80 },
          { x: 0, y: 80 },
        ],
        fill: '#e3f2fd',
        stroke: '#1976d2',
        strokeWidth: 2,
        rotation: 0,
      } as ShapeElement,
      {
        id: 'v-fold-line',
        name: 'V-Fold Line',
        type: 'fold',
        foldType: 'v-fold',
        visible: true,
        locked: false,
        layer: 1,
        startPoint: { x: 0, y: 40 },
        endPoint: { x: 100, y: 40 },
        angle: 90,
        currentAngle: 0,
        affectedElements: ['v-fold-shape'],
      } as FoldElement,
    ],
  },
  {
    id: 'box-fold',
    name: 'Box Fold',
    description: 'Creates a box/tent popup',
    category: 'Folds',
    elements: [
      {
        id: 'box-top',
        name: 'Box Top',
        type: 'shape',
        shapeType: 'rectangle',
        visible: true,
        locked: false,
        layer: 0,
        position: { x: 0, y: 0 },
        points: [
          { x: 0, y: 0 },
          { x: 80, y: 0 },
          { x: 80, y: 60 },
          { x: 0, y: 60 },
        ],
        fill: '#fff3e0',
        stroke: '#e65100',
        strokeWidth: 2,
        rotation: 0,
      } as ShapeElement,
      {
        id: 'box-fold-left',
        name: 'Left Fold',
        type: 'fold',
        foldType: 'mountain',
        visible: true,
        locked: false,
        layer: 1,
        startPoint: { x: 0, y: 0 },
        endPoint: { x: 0, y: 60 },
        angle: 90,
        currentAngle: 0,
        affectedElements: ['box-top'],
      } as FoldElement,
      {
        id: 'box-fold-right',
        name: 'Right Fold',
        type: 'fold',
        foldType: 'mountain',
        visible: true,
        locked: false,
        layer: 1,
        startPoint: { x: 80, y: 0 },
        endPoint: { x: 80, y: 60 },
        angle: 90,
        currentAngle: 0,
        affectedElements: ['box-top'],
      } as FoldElement,
    ],
  },
  {
    id: 'parallel-fold',
    name: 'Parallel Fold',
    description: 'Platform that rises parallel to the base',
    category: 'Folds',
    elements: [
      {
        id: 'platform',
        name: 'Platform',
        type: 'shape',
        shapeType: 'rectangle',
        visible: true,
        locked: false,
        layer: 0,
        position: { x: 0, y: 0 },
        points: [
          { x: 0, y: 0 },
          { x: 120, y: 0 },
          { x: 120, y: 40 },
          { x: 0, y: 40 },
        ],
        fill: '#e8f5e9',
        stroke: '#2e7d32',
        strokeWidth: 2,
        rotation: 0,
      } as ShapeElement,
      {
        id: 'support-left',
        name: 'Left Support',
        type: 'shape',
        shapeType: 'rectangle',
        visible: true,
        locked: false,
        layer: 0,
        position: { x: -30, y: 40 },
        points: [
          { x: 0, y: 0 },
          { x: 30, y: 0 },
          { x: 30, y: 50 },
          { x: 0, y: 50 },
        ],
        fill: '#c8e6c9',
        stroke: '#2e7d32',
        strokeWidth: 2,
        rotation: 0,
      } as ShapeElement,
      {
        id: 'parallel-fold-line',
        name: 'Fold Line',
        type: 'fold',
        foldType: 'parallel',
        visible: true,
        locked: false,
        layer: 1,
        startPoint: { x: 0, y: 40 },
        endPoint: { x: 120, y: 40 },
        angle: 90,
        currentAngle: 0,
        affectedElements: ['platform'],
      } as FoldElement,
    ],
  },
  {
    id: 'glue-tab',
    name: 'Glue Tab',
    description: 'Tab for gluing pieces together',
    category: 'Joints',
    elements: [
      {
        id: 'tab-shape',
        name: 'Glue Tab',
        type: 'shape',
        shapeType: 'polygon',
        visible: true,
        locked: false,
        layer: 0,
        position: { x: 0, y: 0 },
        points: [
          { x: 0, y: 30 },
          { x: 10, y: 0 },
          { x: 50, y: 0 },
          { x: 60, y: 30 },
        ],
        fill: 'rgba(255, 193, 7, 0.3)',
        stroke: '#ffc107',
        strokeWidth: 2,
        rotation: 0,
      } as ShapeElement,
    ],
  },
  {
    id: 'step-fold',
    name: 'Step Fold',
    description: 'Creates a step/stair effect',
    category: 'Folds',
    elements: [
      {
        id: 'step-panel',
        name: 'Step Panel',
        type: 'shape',
        shapeType: 'rectangle',
        visible: true,
        locked: false,
        layer: 0,
        position: { x: 0, y: 0 },
        points: [
          { x: 0, y: 0 },
          { x: 100, y: 0 },
          { x: 100, y: 50 },
          { x: 0, y: 50 },
        ],
        fill: '#fce4ec',
        stroke: '#c2185b',
        strokeWidth: 2,
        rotation: 0,
      } as ShapeElement,
      {
        id: 'step-fold-1',
        name: 'Step Fold 1',
        type: 'fold',
        foldType: 'step',
        visible: true,
        locked: false,
        layer: 1,
        startPoint: { x: 0, y: 25 },
        endPoint: { x: 100, y: 25 },
        angle: 90,
        currentAngle: 0,
        affectedElements: ['step-panel'],
      } as FoldElement,
    ],
  },
];

export const ComponentLibrary: React.FC = () => {
  const { componentLibrary, addComponent, addElement, pushHistory } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');

  const allComponents = [...presetComponents, ...componentLibrary];

  const categories = ['All', ...new Set(allComponents.map((c) => c.category))];

  const filteredComponents = allComponents.filter((component) => {
    const matchesCategory =
      selectedCategory === 'All' || component.category === selectedCategory;
    const matchesSearch =
      searchTerm === '' ||
      component.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      component.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleAddToCanvas = (component: ComponentDefinition) => {
    // Clone elements with new IDs and offset position
    const offset = { x: 100, y: 100 };
    const idMap = new Map<string, string>();

    // First pass: create new IDs
    component.elements.forEach((el) => {
      idMap.set(el.id, uuidv4());
    });

    // Second pass: clone elements with new IDs and updated references
    component.elements.forEach((el) => {
      const newId = idMap.get(el.id)!;
      let newElement = { ...el, id: newId };

      // Offset position for shapes
      if (el.type === 'shape') {
        const shape = el as ShapeElement;
        newElement = {
          ...newElement,
          position: {
            x: shape.position.x + offset.x,
            y: shape.position.y + offset.y,
          },
        } as ShapeElement;
      }

      // Offset points for folds
      if (el.type === 'fold') {
        const fold = el as FoldElement;
        newElement = {
          ...newElement,
          startPoint: {
            x: fold.startPoint.x + offset.x,
            y: fold.startPoint.y + offset.y,
          },
          endPoint: {
            x: fold.endPoint.x + offset.x,
            y: fold.endPoint.y + offset.y,
          },
          affectedElements: fold.affectedElements.map((id) => idMap.get(id) || id),
        } as FoldElement;
      }

      addElement(newElement);
    });

    pushHistory(`Add ${component.name}`);
  };

  const handleSaveAsComponent = () => {
    // This would open a modal to save selected elements as a component
    // For now, just show a placeholder
    alert('Select elements and save them as a reusable component');
  };

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-700 mb-3">Components</h3>

        {/* Search */}
        <input
          type="text"
          placeholder="Search components..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm mb-3"
        />

        {/* Category filter */}
        <div className="flex flex-wrap gap-1">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-2 py-1 text-xs rounded ${
                selectedCategory === category
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Component list */}
      <div className="flex-1 overflow-y-auto p-2">
        <div className="space-y-2">
          {filteredComponents.map((component) => (
            <div
              key={component.id}
              className="p-3 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 cursor-pointer transition-colors"
              onClick={() => handleAddToCanvas(component)}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-sm font-medium text-gray-700">
                    {component.name}
                  </h4>
                  <p className="text-xs text-gray-500 mt-1">
                    {component.description}
                  </p>
                </div>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                  {component.elements.length}
                </span>
              </div>

              {/* Preview icons */}
              <div className="flex gap-1 mt-2">
                {component.elements.slice(0, 4).map((el) => (
                  <span
                    key={el.id}
                    className="text-xs px-1.5 py-0.5 rounded"
                    style={{
                      backgroundColor:
                        el.type === 'shape'
                          ? '#e3f2fd'
                          : el.type === 'fold'
                          ? '#fff3e0'
                          : '#f3e5f5',
                      color:
                        el.type === 'shape'
                          ? '#1565c0'
                          : el.type === 'fold'
                          ? '#e65100'
                          : '#7b1fa2',
                    }}
                  >
                    {el.type}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="p-4 border-t border-gray-200">
        <button
          onClick={handleSaveAsComponent}
          className="w-full px-4 py-2 bg-blue-500 text-white rounded-md text-sm hover:bg-blue-600"
        >
          Save Selection as Component
        </button>
      </div>
    </div>
  );
};

export default ComponentLibrary;
