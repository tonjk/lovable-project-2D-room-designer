import { useRef, useState, useCallback, DragEvent } from 'react';
import { PlacedFurniture, RoomSettings, FurnitureItem } from '@/types/furniture';
import { cn } from '@/lib/utils';

interface RoomCanvasProps {
  roomSettings: RoomSettings;
  placedFurniture: PlacedFurniture[];
  selectedFurniture: string | null;
  onSelectFurniture: (instanceId: string | null) => void;
  onMoveFurniture: (instanceId: string, x: number, y: number) => void;
  onAddFurniture: (item: FurnitureItem, x: number, y: number) => void;
}

export const RoomCanvas = ({
  roomSettings,
  placedFurniture,
  selectedFurniture,
  onSelectFurniture,
  onMoveFurniture,
  onAddFurniture,
}: RoomCanvasProps) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [draggingFurniture, setDraggingFurniture] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
      onSelectFurniture(null);
    }
  };

  const handleFurnitureMouseDown = (
    e: React.MouseEvent,
    furniture: PlacedFurniture
  ) => {
    e.stopPropagation();
    onSelectFurniture(furniture.instanceId);
    setDraggingFurniture(furniture.instanceId);
    
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!draggingFurniture || !canvasRef.current) return;

      const rect = canvasRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left - dragOffset.x;
      const y = e.clientY - rect.top - dragOffset.y;

      const snappedX = roomSettings.showGrid
        ? Math.round(x / roomSettings.gridSize) * roomSettings.gridSize
        : x;
      const snappedY = roomSettings.showGrid
        ? Math.round(y / roomSettings.gridSize) * roomSettings.gridSize
        : y;

      onMoveFurniture(draggingFurniture, snappedX, snappedY);
    },
    [draggingFurniture, dragOffset, roomSettings, onMoveFurniture]
  );

  const handleMouseUp = () => {
    setDraggingFurniture(null);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const data = e.dataTransfer.getData('furniture');
    if (!data || !canvasRef.current) return;

    const item: FurnitureItem = JSON.parse(data);
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - item.width / 2;
    const y = e.clientY - rect.top - item.height / 2;

    const snappedX = roomSettings.showGrid
      ? Math.round(x / roomSettings.gridSize) * roomSettings.gridSize
      : x;
    const snappedY = roomSettings.showGrid
      ? Math.round(y / roomSettings.gridSize) * roomSettings.gridSize
      : y;

    onAddFurniture(item, snappedX, snappedY);
  };

  const getGridPattern = () => {
    if (!roomSettings.showGrid) return undefined;
    const size = roomSettings.gridSize;
    return `repeating-linear-gradient(
      0deg,
      transparent,
      transparent ${size - 1}px,
      hsl(var(--border) / 0.3) ${size - 1}px,
      hsl(var(--border) / 0.3) ${size}px
    ),
    repeating-linear-gradient(
      90deg,
      transparent,
      transparent ${size - 1}px,
      hsl(var(--border) / 0.3) ${size - 1}px,
      hsl(var(--border) / 0.3) ${size}px
    )`;
  };

  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="flex items-center justify-center min-h-full">
        <div
          ref={canvasRef}
          className="relative bg-card border-2 border-border rounded-lg shadow-lg cursor-crosshair"
          style={{
            width: roomSettings.width,
            height: roomSettings.height,
            backgroundImage: getGridPattern(),
          }}
          onClick={handleCanvasClick}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          {/* Room walls indicator */}
          <div className="absolute inset-0 border-4 border-secondary/30 rounded-lg pointer-events-none" />
          
          {placedFurniture.map((furniture) => {
            const isRotated = furniture.rotation === 90 || furniture.rotation === 270;
            const displayWidth = isRotated ? furniture.height : furniture.width;
            const displayHeight = isRotated ? furniture.width : furniture.height;

            return (
              <div
                key={furniture.instanceId}
                className={cn(
                  'absolute cursor-move transition-shadow rounded-sm flex items-center justify-center',
                  selectedFurniture === furniture.instanceId
                    ? 'ring-2 ring-primary ring-offset-2 shadow-xl z-10'
                    : 'hover:ring-1 hover:ring-primary/50 shadow-md'
                )}
                style={{
                  left: furniture.x,
                  top: furniture.y,
                  width: displayWidth,
                  height: displayHeight,
                  backgroundColor: furniture.color,
                  transform: `rotate(${furniture.rotation}deg)`,
                  transformOrigin: 'center center',
                }}
                onMouseDown={(e) => handleFurnitureMouseDown(e, furniture)}
              >
                {furniture.imageUrl ? (
                  <img
                    src={furniture.imageUrl}
                    alt={furniture.name}
                    className="w-full h-full object-cover rounded-sm"
                    style={{ transform: `rotate(-${furniture.rotation}deg)` }}
                  />
                ) : (
                  <span
                    className="text-xs font-medium text-center px-1 truncate"
                    style={{ 
                      color: 'rgba(255,255,255,0.9)',
                      transform: `rotate(-${furniture.rotation}deg)`,
                      maxWidth: '100%',
                    }}
                  >
                    {furniture.name}
                  </span>
                )}
              </div>
            );
          })}

          {/* Empty state */}
          {placedFurniture.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <p className="text-muted-foreground text-sm">
                Drag furniture here to start designing
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
