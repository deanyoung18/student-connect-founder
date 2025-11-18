import React, { useState, useRef, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { X, ZoomIn, ZoomOut } from "lucide-react";

export default function ImageCropModal({ isOpen, onClose, imageUrl, onSave }) {
  const [zoomPercent, setZoomPercent] = useState(0);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [imageLoaded, setImageLoaded] = useState(false);
  const [minZoom, setMinZoom] = useState(1);
  const [maxZoom, setMaxZoom] = useState(3);
  const containerRef = useRef(null);
  const imageRef = useRef(null);

  const getActualZoom = (percent) => {
    return minZoom + (percent / 100) * (maxZoom - minZoom);
  };

  const getPercentFromZoom = (zoom) => {
    return ((zoom - minZoom) / (maxZoom - minZoom)) * 100;
  };

  const actualZoom = getActualZoom(zoomPercent);

  useEffect(() => {
    if (isOpen && imageUrl) {
      setImageLoaded(false);
      const img = new Image();
      img.onload = () => {
        imageRef.current = img;
        
        const container = containerRef.current;
        if (!container) return;

        const containerWidth = container.offsetWidth;
        const containerHeight = container.offsetHeight;

        const imgAspect = img.width / img.height;
        const containerAspect = containerWidth / containerHeight;

        let fitZoom;
        if (imgAspect > containerAspect) {
          fitZoom = containerHeight / img.height;
        } else {
          fitZoom = containerWidth / img.width;
        }

        setMinZoom(fitZoom);
        setMaxZoom(fitZoom * 3);
        setZoomPercent(0);
        setPosition({ x: 0, y: 0 });
        setImageLoaded(true);
      };
      img.src = imageUrl;
    }
  }, [isOpen, imageUrl]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !imageLoaded) return;

    const handleWheel = (e) => {
      e.preventDefault();
      
      const zoomSpeed = 4;
      const delta = -e.deltaY * zoomSpeed * 0.01;
      
      const newZoomPercent = Math.max(0, Math.min(100, zoomPercent + delta));
      
      if (newZoomPercent !== zoomPercent) {
        const rect = container.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        const containerCenterX = rect.width / 2;
        const containerCenterY = rect.height / 2;
        
        const offsetX = mouseX - containerCenterX;
        const offsetY = mouseY - containerCenterY;
        
        const oldZoom = getActualZoom(zoomPercent);
        const newZoom = getActualZoom(newZoomPercent);
        const zoomDiff = newZoom - oldZoom;
        const zoomRatio = zoomDiff / oldZoom;
        
        setPosition({
          x: position.x - offsetX * zoomRatio * 0.5,
          y: position.y - offsetY * zoomRatio * 0.5,
        });
        
        setZoomPercent(newZoomPercent);
      }
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    
    return () => {
      container.removeEventListener('wheel', handleWheel);
    };
  }, [zoomPercent, position, imageLoaded, minZoom, maxZoom]);

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e) => {
    setIsDragging(true);
    const touch = e.touches[0];
    setDragStart({
      x: touch.clientX - position.x,
      y: touch.clientY - position.y,
    });
  };

  const handleTouchMove = (e) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    setPosition({
      x: touch.clientX - dragStart.x,
      y: touch.clientY - dragStart.y,
    });
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  const handleSave = async () => {
    const container = containerRef.current;
    const img = imageRef.current;
    if (!container || !img) return;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    const size = 500;
    canvas.width = size;
    canvas.height = size;

    const containerWidth = container.offsetWidth;
    const containerHeight = container.offsetHeight;

    const scale = size / containerWidth;
    const scaledZoom = actualZoom * scale;

    const imgWidth = img.width * scaledZoom;
    const imgHeight = img.height * scaledZoom;

    const scaledX = (position.x - (containerWidth - imgWidth) / 2) * scale;
    const scaledY = (position.y - (containerHeight - imgHeight) / 2) * scale;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);

    ctx.drawImage(
      img,
      -scaledX,
      -scaledY,
      img.width * scaledZoom,
      img.height * scaledZoom
    );

    canvas.toBlob((blob) => {
      onSave(blob);
    }, "image/jpeg", 0.95);
  };

  const handleCancel = () => {
    setZoomPercent(0);
    setPosition({ x: 0, y: 0 });
    setImageLoaded(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleCancel}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-[#333333]">Adjust Your Photo</h2>
            <button
              onClick={handleCancel}
              className="text-[#6B7280] hover:text-[#333333]"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div
            ref={containerRef}
            className="relative w-full aspect-square bg-gray-100 rounded-lg overflow-hidden cursor-move select-none"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {imageLoaded && (
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{
                  transform: `translate(${position.x}px, ${position.y}px)`,
                }}
              >
                <img
                  src={imageUrl}
                  alt="Crop preview"
                  draggable={false}
                  className="max-w-none select-none"
                  style={{
                    transform: `scale(${actualZoom})`,
                    transition: isDragging ? "none" : "transform 0.1s ease-out",
                  }}
                />
              </div>
            )}

            <div className="absolute inset-0 pointer-events-none">
              <svg className="w-full h-full">
                <circle
                  cx="50%"
                  cy="50%"
                  r="45%"
                  fill="none"
                  stroke="white"
                  strokeWidth="2"
                  strokeOpacity="0.5"
                  strokeDasharray="8 4"
                />
              </svg>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-[#333333] flex items-center gap-2">
                  <ZoomOut className="w-4 h-4 text-[#6B7280]" />
                  Zoom
                  <ZoomIn className="w-4 h-4 text-[#6B7280]" />
                </label>
                <span className="text-sm text-[#6B7280]">{Math.round(zoomPercent)}%</span>
              </div>
              <Slider
                value={[zoomPercent]}
                onValueChange={([value]) => setZoomPercent(value)}
                min={0}
                max={100}
                step={0.5}
                className="w-full"
              />
            </div>

            <p className="text-sm text-[#6B7280] text-center">
              Drag to reposition • Scroll to zoom • Use slider for precise control
            </p>
          </div>

          <div className="flex gap-3 mt-6">
            <Button
              onClick={handleCancel}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="flex-1 bg-[#00C9A7] hover:bg-[#00B396]"
            >
              Save Photo
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}