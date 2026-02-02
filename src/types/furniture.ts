export interface FurnitureItem {
  id: string;
  name: string;
  type: 'sofa' | 'chair' | 'table' | 'bed' | 'desk' | 'lamp' | 'shelf' | 'plant' | 'custom';
  width: number;
  height: number;
  color: string;
  icon: string;
  isCustom?: boolean;
  imageUrl?: string;
}

export interface PlacedFurniture extends FurnitureItem {
  instanceId: string;
  x: number;
  y: number;
  rotation: number;
}

export interface Room {
  id: string;
  name: string;
  width: number;
  height: number;
  furniture: PlacedFurniture[];
}

export interface RoomSettings {
  width: number;
  height: number;
  gridSize: number;
  showGrid: boolean;
}
