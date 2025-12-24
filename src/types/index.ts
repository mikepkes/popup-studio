// Core types for the Popup Card Designer

export type ViewMode = '2d' | '3d';

export type ToolType =
  | 'select'
  | 'pan'
  | 'rectangle'
  | 'polygon'
  | 'line'
  | 'fold'
  | 'score'
  | 'cut'
  | 'glue'
  | 'component';

export type FoldType =
  | 'valley'    // Folds inward (like a valley)
  | 'mountain'  // Folds outward (like a mountain peak)
  | 'step'      // Creates a step/platform
  | 'v-fold'    // V-shaped popup fold
  | 'parallel'  // Parallel fold for platforms
  | 'box'       // Box/tent fold
  | 'angle';    // Angled fold

export type JointType =
  | 'glue-tab'      // Tab with glue area
  | 'slot'          // Slot for inserting tabs
  | 'rivet'         // Paper rivet/brad fastener
  | 'thread'        // Thread/string attachment point
  | 'hinge'         // Flexible hinge joint
  | 'living-hinge'; // Living hinge pattern (laser cut)

export interface Point2D {
  x: number;
  y: number;
}

export interface Point3D extends Point2D {
  z: number;
}

// Base element that all card elements extend
export interface BaseElement {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  parentId?: string;
  layer: number;
}

// A shape element (rectangle, polygon, etc.)
export interface ShapeElement extends BaseElement {
  type: 'shape';
  shapeType: 'rectangle' | 'polygon' | 'circle' | 'custom';
  points: Point2D[];
  fill: string;
  stroke: string;
  strokeWidth: number;
  rotation: number;
  position: Point2D;
}

// A fold line that determines how the card folds
export interface FoldElement extends BaseElement {
  type: 'fold';
  foldType: FoldType;
  startPoint: Point2D;
  endPoint: Point2D;
  angle: number;           // Maximum fold angle in degrees (0-180)
  currentAngle: number;    // Current angle for animation
  affectedElements: string[]; // IDs of elements that fold with this line
}

// A score line (partial cut for easier folding)
export interface ScoreElement extends BaseElement {
  type: 'score';
  startPoint: Point2D;
  endPoint: Point2D;
  depth: number;  // 0-1, how deep the score is
}

// A cut line
export interface CutElement extends BaseElement {
  type: 'cut';
  points: Point2D[];  // Can be a path
  isClosed: boolean;
}

// A joint/fastener point
export interface JointElement extends BaseElement {
  type: 'joint';
  jointType: JointType;
  position: Point2D;
  size: { width: number; height: number };
  rotation: number;
  connectedTo?: string;  // ID of connected element
  properties: JointProperties;
}

export interface JointProperties {
  tabLength?: number;
  slotWidth?: number;
  hingeFlexibility?: number;
  glueArea?: number;
}

// A reusable component
export interface ComponentElement extends BaseElement {
  type: 'component';
  componentId: string;  // Reference to component in library
  position: Point2D;
  scale: number;
  rotation: number;
}

export type CardElement =
  | ShapeElement
  | FoldElement
  | ScoreElement
  | CutElement
  | JointElement
  | ComponentElement;

// Component library item
export interface ComponentDefinition {
  id: string;
  name: string;
  description: string;
  category: string;
  thumbnail?: string;
  elements: CardElement[];
  foldSequence?: string[];  // Order of folds for animation
}

// A complete card design
export interface CardDesign {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  canvasSize: { width: number; height: number };
  elements: CardElement[];
  components: ComponentElement[];
  foldSequence: string[];  // IDs of folds in animation order
  backgroundColor: string;
}

// Selection state
export interface Selection {
  elementIds: string[];
  boundingBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

// History entry for undo/redo
export interface HistoryEntry {
  id: string;
  timestamp: number;
  description: string;
  elements: CardElement[];
}

// Fold simulation state
export interface FoldSimulation {
  isPlaying: boolean;
  progress: number;  // 0-1
  speed: number;
  currentStep: number;
}

// Grid and snap settings
export interface GridSettings {
  enabled: boolean;
  size: number;
  snapToGrid: boolean;
  showGuides: boolean;
}

// Canvas state
export interface CanvasState {
  zoom: number;
  panOffset: Point2D;
  rotation: number;
}
