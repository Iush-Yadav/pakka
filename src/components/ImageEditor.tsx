import React, { useState, useRef, useEffect } from 'react';
import { X, Check, ZoomIn, Wand2, Image as ImageIcon, Upload } from 'lucide-react';

interface ImageEditorProps {
  imageUrl: string | null;
  onClose: () => void;
  onSave: (dataUrl: string) => void;
}

export default function ImageEditor({ imageUrl, onClose, onSave }: ImageEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  
  // Crop state
  const [scale, setScale] = useState(1);
  const [posX, setPosX] = useState(0);
  const [posY, setPosY] = useState(0);
  
  // Filters
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [sepia, setSepia] = useState(0);
  const [hue, setHue] = useState(0);

  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Load image
  useEffect(() => {
    if (!imageUrl) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      setImage(img);
      setScale(1);
      setPosX(0);
      setPosY(0);
    };
    img.src = imageUrl;
  }, [imageUrl]);

  // draw on canvas
  useEffect(() => {
    if (!canvasRef.current || !image) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    
    const w = canvasRef.current.width;
    const h = canvasRef.current.height;
    
    ctx.clearRect(0, 0, w, h);
    
    // Fill white background to avoid black background on JPEG export for transparent images
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) sepia(${sepia}%) hue-rotate(${hue}deg)`;
    
    // draw image scaled
    const imgAspect = image.width / image.height;
    const canvasAspect = w / h;
    
    let drawW, drawH;
    if (imgAspect > canvasAspect) {
      drawH = h * scale;
      drawW = drawH * imgAspect;
    } else {
      drawW = w * scale;
      drawH = drawW / imgAspect;
    }
    
    const cx = w / 2 + posX;
    const cy = h / 2 + posY;
    
    ctx.drawImage(image, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
    
  }, [image, scale, posX, posY, brightness, contrast, saturation, sepia, hue]);

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - posX, y: e.clientY - posY });
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  
  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setPosX(e.clientX - dragStart.x);
    setPosY(e.clientY - dragStart.y);
  };
  
  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  };
  
  const handleSave = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.8);
    onSave(dataUrl);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result) {
          const img = new Image();
          img.onload = () => {
             setImage(img);
             setScale(1);
             setPosX(0);
             setPosY(0);
          };
          img.src = evt.target.result as string;
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-neutral-100 flex flex-col items-center justify-center p-0 sm:p-4">
       <div className="w-full max-w-md bg-white sm:rounded-3xl shadow-xl border border-black/5 flex flex-col overflow-hidden h-full sm:h-[90vh] max-h-full">
         {/* Header */}
         <div className="p-4 border-b border-black/5 flex items-center justify-between">
           <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-black/5">
             <X className="w-5 h-5 text-black" />
           </button>
           <h2 className="font-sans font-black tracking-tight text-lg">Edit Avatar</h2>
           <button onClick={handleSave} className="w-8 h-8 flex items-center justify-center rounded-full bg-black text-white hover:bg-black/80">
             <Check className="w-5 h-5" />
           </button>
         </div>
         
         {/* Canvas Area */}
         <div className="relative bg-neutral-100 border-b border-black/5 flex flex-col items-center justify-center p-6 h-64 overflow-hidden select-none touch-none">
           {image ? (
             <div className="relative rounded-full overflow-hidden shadow-inner border-4 border-white">
               <canvas
                 ref={canvasRef}
                 width={256}
                 height={256}
                 className="cursor-move bg-white w-48 h-48 sm:w-56 sm:h-56 touch-none"
                 onPointerDown={handlePointerDown}
                 onPointerMove={handlePointerMove}
                 onPointerUp={handlePointerUp}
                 onPointerCancel={handlePointerUp}
               />
               {/* Grid overlay to hint at crop */}
               <div className="absolute inset-0 pointer-events-none border border-black/10 rounded-full" />
             </div>
           ) : (
             <div className="text-black/40 flex flex-col items-center">
               <ImageIcon className="w-12 h-12 mb-2" />
               <p className="font-mono text-[10px] font-bold uppercase">No Image Loaded</p>
             </div>
           )}
         </div>
         
         {/* Controls */}
         <div className="flex-1 overflow-y-auto p-5 space-y-6">
           {/* Upload New */}
           <div className="flex justify-center mb-2">
             <label className="duo-btn bg-black text-white text-xs px-4 py-2 cursor-pointer flex items-center gap-2">
               <Upload className="w-3.5 h-3.5" /> Upload Custom Image
               <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
             </label>
           </div>
           
           <div className="space-y-4">
             <h3 className="font-mono text-[10px] text-black/50 font-bold uppercase tracking-widest flex items-center gap-2">
               <ZoomIn className="w-3 h-3" /> Resize & Pan
             </h3>
             <input type="range" min="0.5" max="3" step="0.1" value={scale} onChange={(e) => setScale(parseFloat(e.target.value))} className="w-full accent-black" />
             <p className="text-[10px] text-black/40 text-center font-mono">Drag image in the circle to pan</p>
           </div>
           
           <div className="space-y-4">
             <h3 className="font-mono text-[10px] text-black/50 font-bold uppercase tracking-widest flex items-center gap-2">
               <Wand2 className="w-3 h-3" /> Filters & Effects
             </h3>
             
             <div>
               <label className="text-[10px] font-bold uppercase flex justify-between">
                 <span>Brightness</span> <span>{brightness}%</span>
               </label>
               <input type="range" min="0" max="200" value={brightness} onChange={(e) => setBrightness(parseInt(e.target.value))} className="w-full accent-brand-orange" />
             </div>
             
             <div>
               <label className="text-[10px] font-bold uppercase flex justify-between">
                 <span>Contrast</span> <span>{contrast}%</span>
               </label>
               <input type="range" min="0" max="200" value={contrast} onChange={(e) => setContrast(parseInt(e.target.value))} className="w-full accent-brand-orange" />
             </div>
             
             <div>
               <label className="text-[10px] font-bold uppercase flex justify-between">
                 <span>Saturation</span> <span>{saturation}%</span>
               </label>
               <input type="range" min="0" max="200" value={saturation} onChange={(e) => setSaturation(parseInt(e.target.value))} className="w-full accent-brand-orange" />
             </div>
             
             <div>
               <label className="text-[10px] font-bold uppercase flex justify-between">
                 <span>Hue Shift</span> <span>{hue}°</span>
               </label>
               <input type="range" min="0" max="360" value={hue} onChange={(e) => setHue(parseInt(e.target.value))} className="w-full accent-brand-orange" />
             </div>
             
             <div>
               <label className="text-[10px] font-bold uppercase flex justify-between">
                 <span>Sepia</span> <span>{sepia}%</span>
               </label>
               <input type="range" min="0" max="100" value={sepia} onChange={(e) => setSepia(parseInt(e.target.value))} className="w-full accent-brand-orange" />
             </div>
           </div>
         </div>
       </div>
    </div>
  );
}
