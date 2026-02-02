import { useState, useRef, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Camera, Upload, Wand2, Loader2, Image as ImageIcon } from 'lucide-react';
import { FurnitureItem } from '@/types/furniture';
import { toast } from 'sonner';

interface PhotoCaptureDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddCustomFurniture: (item: FurnitureItem) => void;
}

export const PhotoCaptureDialog = ({
  open,
  onOpenChange,
  onAddCustomFurniture,
}: PhotoCaptureDialogProps) => {
  const [step, setStep] = useState<'capture' | 'configure'>('capture');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [furnitureName, setFurnitureName] = useState('');
  const [dimensions, setDimensions] = useState({ width: 100, height: 100 });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
      }
    } catch (error) {
      toast.error('Unable to access camera. Please use file upload instead.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const captureFromCamera = () => {
    if (!videoRef.current) return;

    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0);
      const imageData = canvas.toDataURL('image/jpeg');
      setCapturedImage(imageData);
      stopCamera();
      setStep('configure');
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setCapturedImage(e.target?.result as string);
        setStep('configure');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProcess3D = useCallback(async () => {
    if (!capturedImage || !furnitureName) {
      toast.error('Please provide a name for your furniture');
      return;
    }

    setIsProcessing(true);
    
    // Simulate 3D processing (in real app, this would call an AI API)
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const newFurniture: FurnitureItem = {
      id: `custom_${Date.now()}`,
      name: furnitureName,
      type: 'custom',
      width: dimensions.width,
      height: dimensions.height,
      color: 'hsl(200, 30%, 50%)',
      icon: 'Square',
      isCustom: true,
      imageUrl: capturedImage,
    };

    onAddCustomFurniture(newFurniture);
    setIsProcessing(false);
    toast.success(`"${furnitureName}" added to your furniture library!`);
    handleClose();
  }, [capturedImage, furnitureName, dimensions, onAddCustomFurniture]);

  const handleClose = () => {
    stopCamera();
    setCapturedImage(null);
    setFurnitureName('');
    setDimensions({ width: 100, height: 100 });
    setStep('capture');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wand2 className="w-5 h-5 text-primary" />
            {step === 'capture' ? 'Capture Furniture Photo' : 'Configure Furniture'}
          </DialogTitle>
          <DialogDescription>
            {step === 'capture'
              ? 'Take a photo or upload an image of furniture to add it to your room'
              : 'Adjust the size and name of your furniture piece'}
          </DialogDescription>
        </DialogHeader>

        {step === 'capture' && (
          <div className="space-y-4">
            {/* Camera View */}
            <div className="relative aspect-video bg-muted rounded-lg overflow-hidden flex items-center justify-center">
              {isCameraActive ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center text-muted-foreground">
                  <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Camera preview or uploaded image</p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              {!isCameraActive ? (
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={startCamera}
                >
                  <Camera className="w-4 h-4" />
                  Open Camera
                </Button>
              ) : (
                <Button
                  variant="default"
                  className="flex-1 gap-2"
                  onClick={captureFromCamera}
                >
                  <Camera className="w-4 h-4" />
                  Capture Photo
                </Button>
              )}

              <Button
                variant="outline"
                className="flex-1 gap-2"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-4 h-4" />
                Upload Image
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileUpload}
              />
            </div>
          </div>
        )}

        {step === 'configure' && capturedImage && (
          <div className="space-y-6">
            {/* Preview */}
            <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
              <img
                src={capturedImage}
                alt="Captured furniture"
                className="w-full h-full object-contain"
              />
            </div>

            {/* Configuration */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="furniture-name">Furniture Name</Label>
                <Input
                  id="furniture-name"
                  placeholder="e.g., Vintage Armchair"
                  value={furnitureName}
                  onChange={(e) => setFurnitureName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Width: {dimensions.width} cm</Label>
                <Slider
                  value={[dimensions.width]}
                  onValueChange={([value]) =>
                    setDimensions((prev) => ({ ...prev, width: value }))
                  }
                  min={20}
                  max={300}
                  step={10}
                />
              </div>

              <div className="space-y-2">
                <Label>Depth: {dimensions.height} cm</Label>
                <Slider
                  value={[dimensions.height]}
                  onValueChange={([value]) =>
                    setDimensions((prev) => ({ ...prev, height: value }))
                  }
                  min={20}
                  max={300}
                  step={10}
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setCapturedImage(null);
                  setStep('capture');
                }}
              >
                Retake
              </Button>
              <Button
                variant="default"
                className="flex-1 gap-2"
                onClick={handleProcess3D}
                disabled={isProcessing || !furnitureName}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating 3D Model...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    Generate 3D Model
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
