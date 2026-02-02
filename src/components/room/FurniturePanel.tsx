import { useState, DragEvent } from 'react';
import { FurnitureItem } from '@/types/furniture';
import { furnitureLibrary, furnitureCategories } from '@/data/furnitureLibrary';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import {
  Sofa,
  Armchair,
  Square,
  MonitorUp,
  BedDouble,
  BedSingle,
  BookOpen,
  Tv,
  Lamp,
  Flower2,
  TreeDeciduous,
  Camera,
  Plus,
} from 'lucide-react';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Sofa,
  Armchair,
  Square,
  MonitorUp,
  BedDouble,
  BedSingle,
  BookOpen,
  Tv,
  Lamp,
  Flower2,
  TreeDeciduous,
};

interface FurniturePanelProps {
  customFurniture: FurnitureItem[];
  onOpenPhotoCapture: () => void;
}

export const FurniturePanel = ({
  customFurniture,
  onOpenPhotoCapture,
}: FurniturePanelProps) => {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredFurniture =
    selectedCategory === 'all'
      ? furnitureLibrary
      : furnitureLibrary.filter((item) => item.type === selectedCategory);

  const handleDragStart = (e: DragEvent<HTMLDivElement>, item: FurnitureItem) => {
    e.dataTransfer.setData('furniture', JSON.stringify(item));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const renderFurnitureItem = (item: FurnitureItem) => {
    const IconComponent = iconMap[item.icon];

    return (
      <div
        key={item.id}
        draggable
        onDragStart={(e) => handleDragStart(e, item)}
        className="group flex flex-col items-center gap-2 p-3 rounded-lg border border-border bg-card hover:border-primary hover:shadow-md transition-all cursor-grab active:cursor-grabbing"
      >
        <div
          className="w-12 h-12 rounded-md flex items-center justify-center"
          style={{ backgroundColor: item.color }}
        >
          {item.imageUrl ? (
            <img
              src={item.imageUrl}
              alt={item.name}
              className="w-full h-full object-cover rounded-md"
            />
          ) : IconComponent ? (
            <IconComponent className="w-6 h-6 text-primary-foreground" />
          ) : (
            <Square className="w-6 h-6 text-primary-foreground" />
          )}
        </div>
        <span className="text-xs font-medium text-center text-foreground">
          {item.name}
        </span>
        <span className="text-[10px] text-muted-foreground">
          {item.width} × {item.height}
        </span>
      </div>
    );
  };

  return (
    <div className="w-72 bg-card border-r border-border flex flex-col">
      <div className="p-4 border-b border-border">
        <h2 className="font-semibold text-foreground mb-3">Furniture Library</h2>
        <Button
          variant="default"
          className="w-full gap-2"
          onClick={onOpenPhotoCapture}
        >
          <Camera className="w-4 h-4" />
          Add from Photo
        </Button>
      </div>

      {/* Categories */}
      <div className="p-3 border-b border-border">
        <div className="flex gap-1 pb-2 overflow-x-auto">
          {furnitureCategories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? 'default' : 'outline'}
              size="sm"
              className="whitespace-nowrap text-xs flex-shrink-0"
              onClick={() => setSelectedCategory(category.id)}
            >
              {category.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Furniture Items */}
      <ScrollArea className="flex-1 p-3">
        <div className="grid grid-cols-2 gap-2">
          {filteredFurniture.map(renderFurnitureItem)}
        </div>

        {/* Custom Furniture Section */}
        {customFurniture.length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Your Furniture
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {customFurniture.map(renderFurnitureItem)}
            </div>
          </div>
        )}
      </ScrollArea>
    </div>
  );
};
