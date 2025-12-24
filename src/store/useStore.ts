import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import {
  ViewMode,
  ToolType,
  CardElement,
  CardDesign,
  Selection,
  HistoryEntry,
  FoldSimulation,
  GridSettings,
  CanvasState,
  ComponentDefinition,
  FoldElement,
} from '../types';

interface AppState {
  // View
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;

  // Current tool
  currentTool: ToolType;
  setCurrentTool: (tool: ToolType) => void;

  // Card design
  design: CardDesign;
  setDesign: (design: CardDesign) => void;
  updateDesign: (updates: Partial<CardDesign>) => void;

  // Elements
  addElement: (element: CardElement) => void;
  updateElement: (id: string, updates: Partial<CardElement>) => void;
  removeElement: (id: string) => void;
  getElementById: (id: string) => CardElement | undefined;

  // Selection
  selection: Selection;
  setSelection: (selection: Selection) => void;
  clearSelection: () => void;
  addToSelection: (elementId: string) => void;
  removeFromSelection: (elementId: string) => void;

  // History
  history: HistoryEntry[];
  historyIndex: number;
  pushHistory: (description: string) => void;
  undo: () => void;
  redo: () => void;

  // Fold simulation
  simulation: FoldSimulation;
  setSimulation: (simulation: Partial<FoldSimulation>) => void;
  playSimulation: () => void;
  pauseSimulation: () => void;
  resetSimulation: () => void;
  stepSimulation: (delta: number) => void;

  // Grid settings
  gridSettings: GridSettings;
  setGridSettings: (settings: Partial<GridSettings>) => void;

  // Canvas state
  canvasState: CanvasState;
  setCanvasState: (state: Partial<CanvasState>) => void;

  // Component library
  componentLibrary: ComponentDefinition[];
  addComponent: (component: ComponentDefinition) => void;
  removeComponent: (id: string) => void;

  // Fold-specific operations
  updateFoldAngle: (foldId: string, angle: number) => void;
  setFoldAffectedElements: (foldId: string, elementIds: string[]) => void;
}

const createEmptyDesign = (): CardDesign => ({
  id: uuidv4(),
  name: 'Untitled Card',
  createdAt: new Date(),
  updatedAt: new Date(),
  canvasSize: { width: 800, height: 600 },
  elements: [],
  components: [],
  foldSequence: [],
  backgroundColor: '#ffffff',
});

export const useStore = create<AppState>((set, get) => ({
  // View
  viewMode: '2d',
  setViewMode: (mode) => set({ viewMode: mode }),

  // Current tool
  currentTool: 'select',
  setCurrentTool: (tool) => set({ currentTool: tool }),

  // Card design
  design: createEmptyDesign(),
  setDesign: (design) => set({ design }),
  updateDesign: (updates) =>
    set((state) => ({
      design: { ...state.design, ...updates, updatedAt: new Date() },
    })),

  // Elements
  addElement: (element) =>
    set((state) => ({
      design: {
        ...state.design,
        elements: [...state.design.elements, element],
        updatedAt: new Date(),
      },
    })),

  updateElement: (id, updates) =>
    set((state) => ({
      design: {
        ...state.design,
        elements: state.design.elements.map((el) =>
          el.id === id ? { ...el, ...updates } as CardElement : el
        ),
        updatedAt: new Date(),
      },
    })),

  removeElement: (id) =>
    set((state) => ({
      design: {
        ...state.design,
        elements: state.design.elements.filter((el) => el.id !== id),
        updatedAt: new Date(),
      },
    })),

  getElementById: (id) => {
    const state = get();
    return state.design.elements.find((el) => el.id === id);
  },

  // Selection
  selection: { elementIds: [] },
  setSelection: (selection) => set({ selection }),
  clearSelection: () => set({ selection: { elementIds: [] } }),
  addToSelection: (elementId) =>
    set((state) => ({
      selection: {
        ...state.selection,
        elementIds: [...state.selection.elementIds, elementId],
      },
    })),
  removeFromSelection: (elementId) =>
    set((state) => ({
      selection: {
        ...state.selection,
        elementIds: state.selection.elementIds.filter((id) => id !== elementId),
      },
    })),

  // History
  history: [],
  historyIndex: -1,
  pushHistory: (description) =>
    set((state) => {
      const entry: HistoryEntry = {
        id: uuidv4(),
        timestamp: Date.now(),
        description,
        elements: JSON.parse(JSON.stringify(state.design.elements)),
      };
      const newHistory = state.history.slice(0, state.historyIndex + 1);
      return {
        history: [...newHistory, entry],
        historyIndex: newHistory.length,
      };
    }),

  undo: () =>
    set((state) => {
      if (state.historyIndex <= 0) return state;
      const newIndex = state.historyIndex - 1;
      const entry = state.history[newIndex];
      return {
        historyIndex: newIndex,
        design: {
          ...state.design,
          elements: JSON.parse(JSON.stringify(entry.elements)),
        },
      };
    }),

  redo: () =>
    set((state) => {
      if (state.historyIndex >= state.history.length - 1) return state;
      const newIndex = state.historyIndex + 1;
      const entry = state.history[newIndex];
      return {
        historyIndex: newIndex,
        design: {
          ...state.design,
          elements: JSON.parse(JSON.stringify(entry.elements)),
        },
      };
    }),

  // Fold simulation
  simulation: {
    isPlaying: false,
    progress: 0,
    speed: 1,
    currentStep: 0,
  },
  setSimulation: (updates) =>
    set((state) => ({
      simulation: { ...state.simulation, ...updates },
    })),

  playSimulation: () =>
    set((state) => ({
      simulation: { ...state.simulation, isPlaying: true },
    })),

  pauseSimulation: () =>
    set((state) => ({
      simulation: { ...state.simulation, isPlaying: false },
    })),

  resetSimulation: () =>
    set((state) => {
      // Reset all fold angles
      const elements = state.design.elements.map((el): CardElement => {
        if (el.type === 'fold') {
          return { ...el, currentAngle: 0 } as FoldElement;
        }
        return el;
      });
      return {
        simulation: { ...state.simulation, progress: 0, currentStep: 0 },
        design: { ...state.design, elements },
      };
    }),

  stepSimulation: (delta) =>
    set((state) => {
      const newProgress = Math.min(1, Math.max(0, state.simulation.progress + delta));

      // Update fold angles based on progress
      const elements = state.design.elements.map((el): CardElement => {
        if (el.type === 'fold') {
          const fold = el as FoldElement;
          return {
            ...fold,
            currentAngle: fold.angle * newProgress,
          } as FoldElement;
        }
        return el;
      });

      return {
        simulation: { ...state.simulation, progress: newProgress },
        design: { ...state.design, elements },
      };
    }),

  // Grid settings
  gridSettings: {
    enabled: true,
    size: 20,
    snapToGrid: true,
    showGuides: true,
  },
  setGridSettings: (settings) =>
    set((state) => ({
      gridSettings: { ...state.gridSettings, ...settings },
    })),

  // Canvas state
  canvasState: {
    zoom: 1,
    panOffset: { x: 0, y: 0 },
    rotation: 0,
  },
  setCanvasState: (updates) =>
    set((state) => ({
      canvasState: { ...state.canvasState, ...updates },
    })),

  // Component library
  componentLibrary: [],
  addComponent: (component) =>
    set((state) => ({
      componentLibrary: [...state.componentLibrary, component],
    })),
  removeComponent: (id) =>
    set((state) => ({
      componentLibrary: state.componentLibrary.filter((c) => c.id !== id),
    })),

  // Fold-specific operations
  updateFoldAngle: (foldId, angle) =>
    set((state) => ({
      design: {
        ...state.design,
        elements: state.design.elements.map((el): CardElement =>
          el.id === foldId && el.type === 'fold'
            ? { ...el, currentAngle: angle } as FoldElement
            : el
        ),
      },
    })),

  setFoldAffectedElements: (foldId, elementIds) =>
    set((state) => ({
      design: {
        ...state.design,
        elements: state.design.elements.map((el): CardElement =>
          el.id === foldId && el.type === 'fold'
            ? { ...el, affectedElements: elementIds } as FoldElement
            : el
        ),
      },
    })),
}));
