import React, { useState, useEffect } from 'react';

export type MascotType = 'hello' | 'write' | 'megaphone' | 'map' | 'celebrate' | 'welcome' | 'motivate' | 'cheer' | 'sad' | 'done';

interface MascotProps {
  type?: MascotType;
  className?: string;
  forceId?: string; // used for settings preview
}

export default function Mascot({ type = 'hello', className = "", forceId }: MascotProps) {
  const [imageError, setImageError] = useState(false);
  const [selectedMascot, setSelectedMascot] = useState('mascot1');

  useEffect(() => {
    if (forceId) {
      setSelectedMascot(forceId);
      setImageError(false);
      return;
    }
    
    // Check for localStorage updates
    const getMascotId = () => {
      const settings = localStorage.getItem('pakka_settings');
      if (settings) {
        try {
          const parsed = JSON.parse(settings);
          if (parsed.customAvatarUrl) {
            return parsed.customAvatarUrl;
          }
          if (parsed.mascotId) {
            return parsed.mascotId;
          }
        } catch(e) {}
      }
      return 'mascot1';
    };

    setSelectedMascot(getMascotId());
    setImageError(false);

    // To listen for settings changes from same window
    const handleStorage = () => {
      setSelectedMascot(getMascotId());
      setImageError(false);
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('pakka_settings_updated', handleStorage);
    
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('pakka_settings_updated', handleStorage);
    };
  }, [forceId]);

  // Gamified emojis as fallbacks until real mascots are uploaded
  const icons: Record<MascotType, string> = {
    'hello': '👾',
    'welcome': '👾',
    'write': '✍️',
    'megaphone': '📣',
    'motivate': '🔥',
    'map': '🗺️',
    'celebrate': '🎉',
    'cheer': '🎉',
    'done': '✅',
    'sad': '😢'
  };
  
  const bgColors: Record<MascotType, string> = {
    'hello': 'bg-[#B4FF39]',
    'welcome': 'bg-[#B4FF39]',
    'write': 'bg-[#FF90E8]',
    'megaphone': 'bg-[#FF4D00]',
    'motivate': 'bg-[#FF4D00]',
    'map': 'bg-[#00E5FF]',
    'celebrate': 'bg-[#FFD700]',
    'cheer': 'bg-[#FFD700]',
    'done': 'bg-[#B4FF39]',
    'sad': 'bg-[#A3A3A3]'
  };

  // The path to the custom mascot images in the public folder
  const imageSrc = selectedMascot.startsWith('data:image') 
    ? selectedMascot 
    : `/mascots/${selectedMascot}.png`;

  return (
    <div className={`relative flex items-center justify-center rounded-2xl border-[3px] border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] ${bgColors[type]} overflow-hidden ${className}`}>
      {!imageError ? (
        <img 
          src={imageSrc} 
          alt={`Mascot`} 
          className="w-full h-full object-cover transform hover:scale-110 transition-transform"
          onError={() => setImageError(true)}
        />
      ) : (
        <span className="text-3xl filter drop-shadow-md transform hover:scale-110 transition-transform" aria-label={type}>
          {icons[type]}
        </span>
      )}
    </div>
  );
}


