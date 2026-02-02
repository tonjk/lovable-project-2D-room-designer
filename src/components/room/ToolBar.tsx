import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  RotateCw,
  Trash2,
  Grid3X3,
  Download,
  RefreshCw,
  Settings2,
} from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { RoomSettings } from '@/types/furniture';

interface ToolBarProps {
  roomSettings: RoomSettings;
  onUpdateRoomSettings: (settings: Partial<RoomSettings>) => void;
  selectedFurniture: string | null;
  onRotateFurniture: (instanceId: string) => void;
  onRemoveFurniture: (instanceId: string) => void;
  onClearRoom: () => void;
  onExport: () => void;
}

export const ToolBar = ({
  roomSettings,
  onUpdateRoomSettings,
  selectedFurniture,
  onRotateFurniture,
  onRemoveFurniture,
  onClearRoom,
  onExport,
}: ToolBarProps) => {
  return (
    <div className="h-14 bg-card border-b border-border flex items-center justify-between px-4">
      <div className="flex items-center gap-2">
        <h1 className="text-lg font-semibold text-foreground mr-4">RoomCrafter</h1>
        
        <Separator orientation="vertical" className="h-6" />

        {/* Room Settings */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <Settings2 className="w-4 h-4" />
              Room Size
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80">
            <div className="space-y-4">
              <h4 className="font-medium text-foreground">Room Settings</h4>
              
              <div className="space-y-2">
                <Label className="text-sm">Width: {roomSettings.width}px</Label>
                <Slider
                  value={[roomSettings.width]}
                  onValueChange={([value]) => onUpdateRoomSettings({ width: value })}
                  min={300}
                  max={1000}
                  step={50}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm">Height: {roomSettings.height}px</Label>
                <Slider
                  value={[roomSettings.height]}
                  onValueChange={([value]) => onUpdateRoomSettings({ height: value })}
                  min={300}
                  max={800}
                  step={50}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm">Grid Size: {roomSettings.gridSize}px</Label>
                <Slider
                  value={[roomSettings.gridSize]}
                  onValueChange={([value]) => onUpdateRoomSettings({ gridSize: value })}
                  min={10}
                  max={50}
                  step={5}
                />
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {/* Grid Toggle */}
        <div className="flex items-center gap-2 ml-2">
          <Switch
            id="show-grid"
            checked={roomSettings.showGrid}
            onCheckedChange={(checked) => onUpdateRoomSettings({ showGrid: checked })}
          />
          <Label htmlFor="show-grid" className="text-sm flex items-center gap-1">
            <Grid3X3 className="w-4 h-4" />
            Grid
          </Label>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Furniture Actions */}
        {selectedFurniture && (
          <>
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => onRotateFurniture(selectedFurniture)}
            >
              <RotateCw className="w-4 h-4" />
              Rotate
            </Button>
            <Button
              variant="destructive"
              size="sm"
              className="gap-2"
              onClick={() => onRemoveFurniture(selectedFurniture)}
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </Button>
            <Separator orientation="vertical" className="h-6" />
          </>
        )}

        <Button variant="outline" size="sm" className="gap-2" onClick={onClearRoom}>
          <RefreshCw className="w-4 h-4" />
          Clear
        </Button>

        <Button variant="default" size="sm" className="gap-2" onClick={onExport}>
          <Download className="w-4 h-4" />
          Export
        </Button>
      </div>
    </div>
  );
};
