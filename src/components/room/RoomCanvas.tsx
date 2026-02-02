import { useRef, useState, useMemo, Suspense, useEffect } from 'react';
import { Canvas, useThree, ThreeEvent } from '@react-three/fiber';
import { OrbitControls, Grid, useTexture, Html, useCursor } from '@react-three/drei';
import { PlacedFurniture, RoomSettings, FurnitureItem } from '@/types/furniture';
import * as THREE from 'three';

interface RoomCanvasProps {
  roomSettings: RoomSettings;
  placedFurniture: PlacedFurniture[];
  selectedFurniture: string | null;
  onSelectFurniture: (instanceId: string | null) => void;
  onMoveFurniture: (instanceId: string, x: number, y: number) => void;
  onAddFurniture: (item: FurnitureItem, x: number, y: number) => void;
}

// Textured Box for Photo Furniture
const TexturedFurniture = ({ 
  item, 
  isSelected, 
  onClick, 
  onPointerDown 
}: { 
  item: PlacedFurniture; 
  isSelected: boolean; 
  onClick: (e: ThreeEvent<MouseEvent>) => void;
  onPointerDown: (e: ThreeEvent<MouseEvent>) => void;
}) => {
  // Load texture if imageUrl exists
  const texture = useTexture(item.imageUrl || '');
  
  // Basic dimensions mapping
  // width -> x, height (depth) -> z.
  // We'll give it a standard vertical height (y) since it's missing in 2D data
  const verticalHeight = 80; // cm

  return (
    <mesh
      position={[item.x, verticalHeight / 2, item.y]}
      rotation={[0, -item.rotation * (Math.PI / 180), 0]}
      onClick={onClick}
      onPointerDown={onPointerDown}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[item.width, verticalHeight, item.height]} />
      <meshStandardMaterial 
        map={texture} 
        color={isSelected ? '#ffcccc' : 'white'} // Tint if selected
      />
      {isSelected && (
        <lineSegments>
          <edgesGeometry args={[new THREE.BoxGeometry(item.width, verticalHeight, item.height)]} />
          <lineBasicMaterial color="red" linewidth={2} />
        </lineSegments>
      )}
    </mesh>
  );
};

// Standard Colored Box for Library Furniture
const StandardFurniture = ({ 
  item, 
  isSelected, 
  onClick, 
  onPointerDown 
}: { 
  item: PlacedFurniture; 
  isSelected: boolean; 
  onClick: (e: ThreeEvent<MouseEvent>) => void;
  onPointerDown: (e: ThreeEvent<MouseEvent>) => void;
}) => {
  const [hovered, setHover] = useState(false);
  useCursor(hovered);

  const verticalHeight = item.type === 'table' ? 75 : 
                         item.type === 'chair' ? 90 : 
                         item.type === 'bed' ? 50 : 100;

  return (
    <group
      position={[item.x, verticalHeight / 2, item.y]}
      rotation={[0, -item.rotation * (Math.PI / 180), 0]}
      onClick={onClick}
      onPointerDown={onPointerDown}
      onPointerOver={() => setHover(true)}
      onPointerOut={() => setHover(false)}
    >
      <mesh castShadow receiveShadow>
        <boxGeometry args={[item.width, verticalHeight, item.height]} />
        <meshStandardMaterial 
          color={isSelected ? '#4f46e5' : item.color} 
          metalness={0.1}
          roughness={0.8}
        />
      </mesh>
      
      {/* Label */}
      {hovered && (
        <Html position={[0, verticalHeight/2 + 10, 0]} center>
          <div className="bg-black/80 text-white px-2 py-1 rounded text-xs whitespace-nowrap">
            {item.name}
          </div>
        </Html>
      )}

      {isSelected && (
         <mesh position={[0, 0, 0]}>
            <boxGeometry args={[item.width + 2, verticalHeight + 2, item.height + 2]} />
            <meshBasicMaterial color="#ef4444" wireframe />
         </mesh>
      )}
    </group>
  );
};

// Main Scene Component to handle Dragging Logic
const Scene = ({ 
  roomSettings, 
  placedFurniture, 
  selectedFurniture, 
  onSelectFurniture, 
  onMoveFurniture,
  dropHandlerRef
}: RoomCanvasProps & { dropHandlerRef: React.MutableRefObject<((e: DragEvent, bounds: DOMRect) => any) | null> }) => {
  const { camera, raycaster, gl } = useThree();
  const planeRef = useRef<THREE.Mesh>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  // Assign drop handler to ref
  const dropHandler = (e: DragEvent, bounds: DOMRect) => {
      const x = e.clientX - bounds.left;
      const y = e.clientY - bounds.top;
      
      // Normalize to -1 to 1
      const ndcX = (x / bounds.width) * 2 - 1;
      const ndcY = -(y / bounds.height) * 2 + 1;

      raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
      const intersects = raycaster.intersectObjects([planeRef.current!]);

      if (intersects.length > 0) {
        const point = intersects[0].point;
        // Snap to grid
        const snappedX = Math.round(point.x / roomSettings.gridSize) * roomSettings.gridSize;
        const snappedZ = Math.round(point.z / roomSettings.gridSize) * roomSettings.gridSize;
        
        // Parse data
        try {
          const data = e.dataTransfer?.getData('furniture');
          if (data) {
             return { x: snappedX, z: snappedZ, data: JSON.parse(data) };
          }
        } catch(err) { console.error(err) }
      }
      return null;
  };

  // Update ref whenever dependencies change
  useEffect(() => {
    dropHandlerRef.current = dropHandler;
  }, [camera, raycaster, roomSettings]);

  const handlePointerDown = (e: ThreeEvent<MouseEvent>, id: string) => {
    e.stopPropagation();
    onSelectFurniture(id);
    setDraggingId(id);
  };

  const handlePlanePointerMove = (e: ThreeEvent<MouseEvent>) => {
    if (draggingId) {
      const point = e.point;
      const snappedX = Math.round(point.x / roomSettings.gridSize) * roomSettings.gridSize;
      const snappedZ = Math.round(point.z / roomSettings.gridSize) * roomSettings.gridSize;
      onMoveFurniture(draggingId, snappedX, snappedZ);
    }
  };

  const handlePointerUp = () => {
    setDraggingId(null);
  };

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[50, 100, 50]} intensity={1} castShadow />
      
      <Grid 
        args={[roomSettings.width, roomSettings.height]} 
        cellSize={roomSettings.gridSize} 
        cellThickness={1}
        cellColor="#6f6f6f"
        sectionSize={roomSettings.gridSize * 5}
        sectionThickness={1.5}
        sectionColor="#9d4b4b"
        fadeDistance={5000}
        infiniteGrid
      />
      
      {/* Invisible Plane for Dragging */}
      <mesh 
        ref={planeRef}
        rotation={[-Math.PI / 2, 0, 0]} 
        position={[0, -0.1, 0]} 
        onPointerMove={handlePlanePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <planeGeometry args={[10000, 10000]} />
        <meshBasicMaterial visible={false} />
      </mesh>

      {/* Furniture */}
      {placedFurniture.map((furniture) => (
        <Suspense key={furniture.instanceId} fallback={null}>
          {furniture.imageUrl ? (
            <TexturedFurniture
              item={furniture}
              isSelected={selectedFurniture === furniture.instanceId}
              onClick={(e) => { e.stopPropagation(); onSelectFurniture(furniture.instanceId); }}
              onPointerDown={(e) => handlePointerDown(e, furniture.instanceId)}
            />
          ) : (
            <StandardFurniture
              item={furniture}
              isSelected={selectedFurniture === furniture.instanceId}
              onClick={(e) => { e.stopPropagation(); onSelectFurniture(furniture.instanceId); }}
              onPointerDown={(e) => handlePointerDown(e, furniture.instanceId)}
            />
          )}
        </Suspense>
      ))}

      <OrbitControls makeDefault minPolarAngle={0} maxPolarAngle={Math.PI / 2} />
    </>
  );
};

export const RoomCanvas = (props: RoomCanvasProps) => {
  const dropHandlerRef = useRef<((e: any, bounds: DOMRect) => any) | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (dropHandlerRef.current && containerRef.current) {
       const bounds = containerRef.current.getBoundingClientRect();
       const result = dropHandlerRef.current(e.nativeEvent, bounds);
       if (result) {
         props.onAddFurniture(result.data, result.x, result.z);
       }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div 
      ref={containerRef}
      className="flex-1 overflow-hidden relative bg-gradient-to-br from-slate-50 to-slate-200"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
       <Canvas shadows camera={{ position: [0, 500, 500], fov: 45 }}>
          <Scene {...props} dropHandlerRef={dropHandlerRef} />
       </Canvas>
       
       <div className="absolute top-4 right-4 bg-white/80 p-2 rounded shadow text-xs pointer-events-none">
          <p>Left Click + Drag: Move Objects</p>
          <p>Right Click / One Finger: Rotate Camera</p>
       </div>
    </div>
  );
};
