import { useState, useCallback } from 'react';
import { PlacedFurniture, RoomSettings, FurnitureItem } from '@/types/furniture';

const generateInstanceId = () => `inst_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

export const useRoomDesigner = () => {
  const [roomSettings, setRoomSettings] = useState<RoomSettings>({
    width: 600,
    height: 500,
    gridSize: 20,
    showGrid: true,
  });

  const [placedFurniture, setPlacedFurniture] = useState<PlacedFurniture[]>([]);
  const [selectedFurniture, setSelectedFurniture] = useState<string | null>(null);
  const [customFurniture, setCustomFurniture] = useState<FurnitureItem[]>([]);

  const addFurniture = useCallback((item: FurnitureItem, x: number, y: number) => {
    const newFurniture: PlacedFurniture = {
      ...item,
      instanceId: generateInstanceId(),
      x,
      y,
      rotation: 0,
    };
    setPlacedFurniture((prev) => [...prev, newFurniture]);
    return newFurniture.instanceId;
  }, []);

  const moveFurniture = useCallback((instanceId: string, x: number, y: number) => {
    setPlacedFurniture((prev) =>
      prev.map((item) =>
        item.instanceId === instanceId ? { ...item, x, y } : item
      )
    );
  }, []);

  const rotateFurniture = useCallback((instanceId: string) => {
    setPlacedFurniture((prev) =>
      prev.map((item) =>
        item.instanceId === instanceId
          ? { ...item, rotation: (item.rotation + 90) % 360 }
          : item
      )
    );
  }, []);

  const removeFurniture = useCallback((instanceId: string) => {
    setPlacedFurniture((prev) => prev.filter((item) => item.instanceId !== instanceId));
    setSelectedFurniture(null);
  }, []);

  const addCustomFurniture = useCallback((item: FurnitureItem) => {
    setCustomFurniture((prev) => [...prev, item]);
  }, []);

  const clearRoom = useCallback(() => {
    setPlacedFurniture([]);
    setSelectedFurniture(null);
  }, []);

  const updateRoomSettings = useCallback((settings: Partial<RoomSettings>) => {
    setRoomSettings((prev) => ({ ...prev, ...settings }));
  }, []);

  return {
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
  };
};
