import { useRef, useMemo, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Grid, Environment, PerspectiveCamera, Line } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';
import { ShapeElement, FoldElement, Point2D } from '../../types';

interface Viewer3DProps {
  className?: string;
}

// Convert 2D points to 3D mesh
const ShapeMesh: React.FC<{
  shape: ShapeElement;
  folds: FoldElement[];
  isSelected: boolean;
}> = ({ shape, folds, isSelected }) => {
  // Create geometry from shape points
  const geometry = useMemo(() => {
    const shapeGeom = new THREE.Shape();
    if (shape.points.length > 0) {
      shapeGeom.moveTo(shape.points[0].x / 100, -shape.points[0].y / 100);
      for (let i = 1; i < shape.points.length; i++) {
        shapeGeom.lineTo(shape.points[i].x / 100, -shape.points[i].y / 100);
      }
      shapeGeom.closePath();
    }

    const extrudeSettings = {
      steps: 1,
      depth: 0.02,
      bevelEnabled: false,
    };

    return new THREE.ExtrudeGeometry(shapeGeom, extrudeSettings);
  }, [shape.points]);

  // Calculate rotation based on folds
  const rotation = useMemo(() => {
    let rotX = 0;
    let rotY = 0;
    const rotZ = (shape.rotation * Math.PI) / 180;

    // Find folds that affect this shape
    for (const fold of folds) {
      if (fold.affectedElements.includes(shape.id)) {
        const foldAngle = (fold.currentAngle * Math.PI) / 180;

        // Calculate fold axis direction
        const dx = fold.endPoint.x - fold.startPoint.x;
        const dy = fold.endPoint.y - fold.startPoint.y;
        const angle = Math.atan2(dy, dx);

        // Apply rotation based on fold type
        if (fold.foldType === 'valley') {
          rotX += foldAngle * Math.sin(angle);
          rotY += foldAngle * Math.cos(angle);
        } else if (fold.foldType === 'mountain') {
          rotX -= foldAngle * Math.sin(angle);
          rotY -= foldAngle * Math.cos(angle);
        }
      }
    }

    return new THREE.Euler(rotX, rotY, rotZ);
  }, [shape, folds]);

  const position = useMemo(() => {
    return new THREE.Vector3(
      shape.position.x / 100 - 4,
      0.01,
      shape.position.y / 100 - 3
    );
  }, [shape.position]);

  return (
    <mesh
      geometry={geometry}
      position={position}
      rotation={rotation}
    >
      <meshStandardMaterial
        color={isSelected ? '#4fc3f7' : shape.fill === 'transparent' ? '#ffffff' : shape.fill}
        side={THREE.DoubleSide}
        transparent
        opacity={0.9}
      />
    </mesh>
  );
};

// Fold line visualization using drei's Line component
const FoldLine: React.FC<{
  fold: FoldElement;
  isSelected: boolean;
}> = ({ fold, isSelected }) => {
  const points = useMemo(() => {
    return [
      [fold.startPoint.x / 100 - 4, 0.03, fold.startPoint.y / 100 - 3] as [number, number, number],
      [fold.endPoint.x / 100 - 4, 0.03, fold.endPoint.y / 100 - 3] as [number, number, number],
    ];
  }, [fold]);

  const color = useMemo(() => {
    if (isSelected) return '#2196F3';
    return fold.foldType === 'valley' ? '#FF5722' : '#4CAF50';
  }, [fold.foldType, isSelected]);

  return (
    <Line
      points={points}
      color={color}
      lineWidth={2}
      dashed={fold.foldType === 'valley'}
      dashSize={0.1}
      gapSize={0.05}
    />
  );
};

// Joint visualization
const JointMarker: React.FC<{
  position: Point2D;
  jointType: string;
  isSelected: boolean;
}> = ({ position, jointType, isSelected }) => {
  const color = useMemo(() => {
    if (isSelected) return '#2196F3';
    switch (jointType) {
      case 'glue-tab': return '#FFC107';
      case 'slot': return '#795548';
      case 'rivet': return '#607D8B';
      case 'hinge': return '#009688';
      default: return '#888888';
    }
  }, [jointType, isSelected]);

  return (
    <mesh position={[position.x / 100 - 4, 0.05, position.y / 100 - 3]}>
      <sphereGeometry args={[0.1, 16, 16]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
};

// Card base (the flat card before folding)
const CardBase: React.FC = () => {
  const { design } = useStore();

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      <planeGeometry args={[design.canvasSize.width / 100, design.canvasSize.height / 100]} />
      <meshStandardMaterial
        color={design.backgroundColor}
        side={THREE.DoubleSide}
        transparent
        opacity={0.5}
      />
    </mesh>
  );
};

// Scene content
const SceneContent: React.FC = () => {
  const { design, selection } = useStore();

  const shapes = design.elements.filter((el) => el.type === 'shape') as ShapeElement[];
  const folds = design.elements.filter((el) => el.type === 'fold') as FoldElement[];
  const joints = design.elements.filter((el) => el.type === 'joint');

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
      <directionalLight position={[-10, 10, -5]} intensity={0.3} />

      {/* Grid helper */}
      <Grid
        position={[0, -0.01, 0]}
        args={[20, 20]}
        cellSize={0.5}
        cellThickness={0.5}
        cellColor="#cccccc"
        sectionSize={2}
        sectionThickness={1}
        sectionColor="#888888"
        fadeDistance={30}
        fadeStrength={1}
        followCamera={false}
      />

      {/* Card base outline */}
      <CardBase />

      {/* Render shapes */}
      {shapes.map((shape) => (
        <ShapeMesh
          key={shape.id}
          shape={shape}
          folds={folds}
          isSelected={selection.elementIds.includes(shape.id)}
        />
      ))}

      {/* Render fold lines */}
      {folds.map((fold) => (
        <FoldLine
          key={fold.id}
          fold={fold}
          isSelected={selection.elementIds.includes(fold.id)}
        />
      ))}

      {/* Render joints */}
      {joints.map((joint: any) => (
        <JointMarker
          key={joint.id}
          position={joint.position}
          jointType={joint.jointType}
          isSelected={selection.elementIds.includes(joint.id)}
        />
      ))}
    </>
  );
};

// Camera controller
const CameraController: React.FC = () => {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(5, 8, 10);
    camera.lookAt(0, 0, 0);
  }, [camera]);

  return null;
};

export const Viewer3D: React.FC<Viewer3DProps> = ({ className }) => {
  const { simulation } = useStore();

  return (
    <div className={`relative w-full h-full bg-gray-100 ${className}`}>
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[5, 8, 10]} fov={50} />
        <CameraController />
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={2}
          maxDistance={30}
        />
        <SceneContent />
        <Environment preset="studio" />
      </Canvas>

      {/* Simulation controls overlay */}
      <div className="absolute bottom-4 left-4 bg-white/90 px-4 py-2 rounded-lg shadow">
        <div className="text-sm font-medium">
          Fold Progress: {Math.round(simulation.progress * 100)}%
        </div>
      </div>
    </div>
  );
};

export default Viewer3D;
