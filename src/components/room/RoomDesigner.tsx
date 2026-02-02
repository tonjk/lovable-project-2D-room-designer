import { useState } from 'react';
import { useRoomDesigner } from '@/hooks/useRoomDesigner';
import { RoomCanvas } from './RoomCanvas';
import { FurniturePanel } from './FurniturePanel';
import { ToolBar } from './ToolBar';
import { PhotoCaptureDialog } from './PhotoCaptureDialog';
import { toast } from 'sonner';

export const RoomDesigner = () => {
  const {
    roomSettings,
    updateRoomSettings,
    placedFurniture,
    selectedFurniture,
    setSelectedFurniture,
    customFurniture,
    addFurniture,
    moveFurniture,
    rotateFurniture,
    removeFurniture,
    addCustomFurniture,
    clearRoom,
  } = useRoomDesigner();

  const [isPhotoCaptureOpen, setIsPhotoCaptureOpen] = useState(false);

  const handleExport = () => {
    const data = {
      roomSettings,
      furniture: placedFurniture,
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'room-layout.json';
    a.click();
    URL.revokeObjectURL(url);
    
    toast.success('Room layout exported successfully!');
  };

  const handleClearRoom = () => {
    if (placedFurniture.length > 0) {
      clearRoom();
      toast.info('Room cleared');
    }
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      <ToolBar
        roomSettings={roomSettings}
        onUpdateRoomSettings={updateRoomSettings}
        selectedFurniture={selectedFurniture}
        onRotateFurniture={rotateFurniture}
        onRemoveFurniture={removeFurniture}
        onClearRoom={handleClearRoom}
        onExport={handleExport}
      />

      <div className="flex-1 flex overflow-hidden">
        <FurniturePanel
          customFurniture={customFurniture}
          onOpenPhotoCapture={() => setIsPhotoCaptureOpen(true)}
        />

        <RoomCanvas
          roomSettings={roomSettings}
          placedFurniture={placedFurniture}
          selectedFurniture={selectedFurniture}
          onSelectFurniture={setSelectedFurniture}
          onMoveFurniture={moveFurniture}
          onAddFurniture={addFurniture}
        />
      </div>

      <PhotoCaptureDialog
        open={isPhotoCaptureOpen}
        onOpenChange={setIsPhotoCaptureOpen}
        onAddCustomFurniture={addCustomFurniture}
      />
    </div>
  );
};
