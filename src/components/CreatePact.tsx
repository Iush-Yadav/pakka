import React, { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, Clock, MapPin, Heart, Utensils, Shield, ShieldAlert, Lock, Search } from 'lucide-react';
import { CardCorners } from './BackgroundGrid';
import { Pact } from '../types';
import Mascot from './Mascot';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet's default icon path issues with Webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// A component to center the map when targetCoordinates changes
function MapUpdater({ center }: { center: {lat: number, lng: number} }) {
  const map = useMap();
  useEffect(() => {
    map.setView([center.lat, center.lng], map.getZoom());
  }, [center, map]);
  return null;
}

// A component to handle map clicks and drags to update location
function MapEvents({ onLocationSelect }: { onLocationSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onLocationSelect(Number(e.latlng.lat.toFixed(4)), Number(e.latlng.lng.toFixed(4)));
    },
  });
  return null;
}

interface CreatePactProps {
  onBack: () => void;
  onLockPact: (pact: Partial<Pact>) => void;
}

export default function CreatePact({ onBack, onLockPact }: CreatePactProps) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('2026-06-27');
  const [time, setTime] = useState('07:00');
  const [stakeAmount, setStakeAmount] = useState(50);
  const [consequenceType, setConsequenceType] = useState<'anti-charity' | 'buy-dinner'>('anti-charity');
  const [isSolo, setIsSolo] = useState(true);
  const [invitees, setInvitees] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [locationName, setLocationName] = useState('Central Park');
  const [targetCoordinates, setTargetCoordinates] = useState({ lat: 40.7128, lng: -74.0060 }); // NYC default
  const [userCoordinates, setUserCoordinates] = useState<{lat: number, lng: number} | null>(null);

  const handleSearchLocation = async () => {
    if (!locationName.trim()) return;
    setIsLocating(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(locationName)}`, {
        headers: { 'User-Agent': 'PakkaApp/1.0' }
      });
      const data = await res.json();
      if (data && data.length > 0) {
        setTargetCoordinates({
          lat: Number(Number(data[0].lat).toFixed(4)),
          lng: Number(Number(data[0].lon).toFixed(4))
        });
      } else {
        alert("Location not found.");
      }
    } catch (error) {
      console.error(error);
      alert("Failed to search location.");
    } finally {
      setIsLocating(false);
    }
  };

  const handleGetCurrentLocation = () => {
    setIsLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserCoordinates({
            lat: Number(pos.coords.latitude.toFixed(4)),
            lng: Number(pos.coords.longitude.toFixed(4))
          });
          setIsLocating(false);
        },
        async () => {
          // Fallback to IP-based location if permission denied
          try {
            const res = await fetch('https://ipapi.co/json/');
            const data = await res.json();
            if (data && data.latitude && data.longitude) {
              setUserCoordinates({
                lat: Number(data.latitude.toFixed(4)),
                lng: Number(data.longitude.toFixed(4))
              });
            } else {
              alert('Failed to get location.');
            }
          } catch (e) {
            alert('Failed to get location.');
          }
          setIsLocating(false);
        }
      );
    } else {
      setIsLocating(false);
      alert('Geolocation is not supported by your browser.');
    }
  };

  const handleLock = () => {
    if (!title.trim()) {
      alert('Please enter a pact title first.');
      return;
    }
    
    // Package details to construct a new locked pact
    onLockPact({
      title: title,
      isSolo: isSolo,
      frequency: 'Daily',
      endsInDays: 7,
      successRate: 100,
      completionRate: 0,
      stakeAmount: stakeAmount,
      consequenceType: consequenceType,
      status: 'locked',
      date: date,
      time: time,
      locationName: locationName,
      locationCoords: targetCoordinates,
      membersCount: isSolo ? 1 : invitees.split(',').length + 1
    });
  };

  return (
    <div className="flex-1 overflow-y-auto no-scrollbar pb-24 relative z-10 px-5 pt-2">
      
      {/* Title block */}
      <div className="text-center mt-4 mb-6 relative">
        <div className="absolute top-0 right-4 animate-bounce">
          <Mascot type="write" className="w-12 h-12" />
        </div>
        <h2 className="font-sans font-black text-2xl text-black tracking-tight leading-none">
          Draft New Pact
        </h2>
        <span className="font-mono text-[9px] text-black/40 uppercase tracking-[0.2em] font-semibold mt-1.5 block">
          INITIALIZATION SEQUENCE
        </span>
      </div>

      {/* Title, Date & Time Entry Form card */}
      <div className="duo-card p-5 relative mb-5">
        <CardCorners color="border-black/10" />

        <div className="space-y-4">
          {/* Title input */}
          <div>
            <label className="font-mono text-[10px] text-black/50 uppercase tracking-widest block mb-1.5 font-bold">
              Pact Title
            </label>
            <input 
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Morning Run 5K"
              className="w-full bg-black/5 border border-black/10 rounded-lg py-3 px-4 text-sm text-black font-sans font-medium focus:outline-none focus:border-brand-orange focus:bg-white transition-all placeholder:text-black/30"
            />
          </div>

          {/* Date & Time dual grid inputs */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="font-mono text-[10px] text-black/50 uppercase tracking-widest block mb-1.5 font-bold">
                Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/40" />
                <input 
                  type="date"
                  value={date}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-black/5 border border-black/10 rounded-lg py-2.5 pl-10 pr-3 text-xs text-black font-mono focus:outline-none focus:border-brand-orange focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label className="font-mono text-[10px] text-black/50 uppercase tracking-widest block mb-1.5 font-bold">
                Time
              </label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/40" />
                <input 
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full bg-black/5 border border-black/10 rounded-lg py-2.5 pl-10 pr-3 text-xs text-black font-mono focus:outline-none focus:border-brand-orange focus:bg-white transition-all"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Geolocation Validation card */}
      <div className="duo-card p-5 relative mb-5">
        <CardCorners color="border-black/10" />

        <div className="flex justify-between items-center mb-3">
          <label className="font-mono text-[10px] text-black/50 uppercase tracking-widest font-bold">
            Location Validation
          </label>
          <span className="bg-brand-orange/10 text-brand-orange text-[8px] font-bold px-1.5 py-0.5 rounded-sm uppercase tracking-wider border border-brand-orange/20">
            STRICT GPS REQ.
          </span>
        </div>

        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={locationName}
            onChange={(e) => setLocationName(e.target.value)}
            placeholder="Search Target Location"
            className="flex-1 bg-black/5 border border-black/10 rounded-lg py-2 px-3 text-xs text-black font-mono focus:outline-none focus:border-brand-orange focus:bg-white transition-all"
          />
          <button
            onClick={handleSearchLocation}
            className="px-3 bg-black rounded-lg text-white font-mono text-[10px] uppercase tracking-wider hover:bg-black/80"
          >
            Search
          </button>
        </div>

        {/* Leaflet Map */}
        <div className="aspect-video w-full rounded-xl overflow-hidden border border-black/10 relative mb-3 z-0">
          <MapContainer 
            center={[targetCoordinates.lat, targetCoordinates.lng]} 
            zoom={15} 
            zoomControl={false}
            style={{ height: '100%', width: '100%', zIndex: 0 }}
            attributionControl={false}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker 
              position={[targetCoordinates.lat, targetCoordinates.lng]} 
              draggable={true}
              eventHandlers={{
                dragend: (e) => {
                  const marker = e.target;
                  const pos = marker.getLatLng();
                  setTargetCoordinates({
                    lat: Number(pos.lat.toFixed(4)),
                    lng: Number(pos.lng.toFixed(4))
                  });
                }
              }}
            />
            {userCoordinates && (
              <Marker position={[userCoordinates.lat, userCoordinates.lng]} opacity={0.6} />
            )}
            <MapUpdater center={targetCoordinates} />
            <MapEvents onLocationSelect={(lat, lng) => setTargetCoordinates({ lat, lng })} />
          </MapContainer>
          
          {isLocating && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center text-black gap-2 font-mono text-xs z-20">
              <Shield className="w-4 h-4 animate-spin text-brand-orange" /> LOCATING...
            </div>
          )}
          <button 
            onClick={handleGetCurrentLocation}
            className="absolute bottom-2 left-2 bg-white text-black p-2 rounded-lg shadow border border-black/10 hover:bg-black/5 z-[400]"
            title="Get current location"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>

        {/* Current locked coordinate label readout */}
        <div className="flex flex-col gap-1 font-mono text-[10px] text-black/60 items-center justify-center mb-2">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-brand-orange" />
            <span>Target: <span className="font-bold text-black">{targetCoordinates.lat}° N</span>, <span className="font-bold text-black">{Math.abs(targetCoordinates.lng)}° W</span></span>
          </div>
          {userCoordinates && (
            <div className="flex items-center gap-1.5 text-emerald-600">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>You: <span className="font-bold">{userCoordinates.lat}° N</span>, <span className="font-bold">{Math.abs(userCoordinates.lng)}° W</span></span>
            </div>
          )}
        </div>
        <p className="font-sans text-[10px] text-black/40 text-center leading-snug">
          Check-in requires physical presence within a strict 50-meter radius of the locked coordinates. Spoofing will result in immediate forfeiture.
        </p>
      </div>

      {/* Stake amount slider card */}
      <div className="duo-card p-5 relative mb-5">
        <CardCorners color="border-black/10" />

        <div className="flex justify-between items-start mb-2">
          <span className="font-mono text-[10px] text-black/50 uppercase tracking-widest font-bold">
            Stake Amount
          </span>
          {/* Giant amount number */}
          <span className="font-sans font-black text-5xl text-brand-orange tracking-tighter block">
            ₹{stakeAmount}
          </span>
        </div>

        {/* Range Slider */}
        <input 
          type="range"
          min="10"
          max="500"
          step="10"
          value={stakeAmount}
          onChange={(e) => setStakeAmount(Number(e.target.value))}
          className="w-full accent-brand-orange cursor-pointer h-1 bg-black/10 rounded-lg appearance-none mt-4"
        />

        <div className="flex justify-between font-mono text-[9px] text-black/40 mt-2">
          <span>₹10</span>
          <span>₹500</span>
        </div>
      </div>

      {/* Consequence Protocol selection row */}
      <div className="mb-8">
        <label className="font-mono text-[10px] text-black/50 uppercase tracking-widest block mb-3 font-bold">
          Consequence Protocol
        </label>

        <div className="grid grid-cols-2 gap-4 mb-3">
          {/* Protocol 1: Anti-Charity */}
          <div
            onClick={() => setConsequenceType('anti-charity')}
            className={`duo-card p-4 cursor-pointer relative border transition-all duration-300 flex flex-col justify-between
              ${consequenceType === 'anti-charity' 
                ? 'border-brand-orange bg-brand-orange/[0.02] border-l-4 border-l-brand-orange' 
                : 'hover:bg-white/60'
              }
            `}
          >
            {/* Corner dot check marker */}
            {consequenceType === 'anti-charity' && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-brand-orange" />
            )}
            
            <Heart className={`w-5 h-5 mb-2 ${consequenceType === 'anti-charity' ? 'text-brand-orange' : 'text-black/50'}`} />
            
            <div className="text-left">
              <h4 className="font-sans font-bold text-sm text-black">
                Anti-Charity
              </h4>
              <p className="font-sans text-[11px] text-black/40 mt-0.5 leading-snug">
                Donation to opposed cause on failure.
              </p>
            </div>
          </div>

          {/* Protocol 2: Buy Dinner */}
          <div
            onClick={() => setConsequenceType('buy-dinner')}
            className={`duo-card p-4 cursor-pointer relative border transition-all duration-300 flex flex-col justify-between
              ${consequenceType === 'buy-dinner' 
                ? 'border-brand-orange bg-brand-orange/[0.02] border-l-4 border-l-brand-orange' 
                : 'hover:bg-white/60'
              }
            `}
          >
            {consequenceType === 'buy-dinner' && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-brand-orange" />
            )}
            
            <Utensils className={`w-5 h-5 mb-2 ${consequenceType === 'buy-dinner' ? 'text-brand-orange' : 'text-black/50'}`} />
            
            <div className="text-left">
              <h4 className="font-sans font-bold text-sm text-black">
                Buy Dinner
              </h4>
              <p className="font-sans text-[11px] text-black/40 mt-0.5 leading-snug">
                Funds restaurant UPI for partner check-in.
              </p>
            </div>
          </div>
        </div>
        
        {/* New 48 Hour Rule Warning */}
        <div className="bg-brand-orange/10 border border-brand-orange/20 rounded-xl p-3 flex gap-3 items-start">
          <Clock className="w-4 h-4 text-brand-orange flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-mono text-[9px] text-brand-orange uppercase tracking-widest font-bold block mb-0.5">
              48-HOUR ENFORCEMENT RULE
            </span>
            <p className="font-sans text-[10px] text-black/60 leading-snug">
              If the protocol is not successfully executed within 48 hours of the deadline, your escrowed funds will be automatically forfeited to charity, with no appeals.
            </p>
          </div>
        </div>
      </div>

      {/* Group Invite Toggle */}
      <div className="duo-card p-5 relative mb-8">
        <CardCorners color="border-black/10" />
        <div className="flex justify-between items-center mb-3">
          <label className="font-mono text-[10px] text-black/50 uppercase tracking-widest font-bold">
            Group Pact
          </label>
          <button 
            onClick={() => setIsSolo(!isSolo)}
            className={`w-10 h-5 rounded-full relative transition-colors ${!isSolo ? 'bg-brand-orange' : 'bg-black/10'}`}
          >
            <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${!isSolo ? 'left-5.5' : 'left-0.5'}`} />
          </button>
        </div>
        {!isSolo && (
          <div className="animate-fade-in">
            <input 
              type="text"
              value={invitees}
              onChange={(e) => setInvitees(e.target.value)}
              placeholder="Friend's @username or email (comma separated)"
              className="w-full bg-black/5 border border-black/10 rounded-lg py-2.5 px-3 text-xs text-black font-mono focus:outline-none focus:border-brand-orange focus:bg-white transition-all placeholder:text-black/30"
            />
          </div>
        )}
      </div>

      {/* Lock Pact Action Button */}
      <button
        onClick={handleLock}
        className="w-full py-3.5 duo-btn flex items-center justify-center gap-2 font-bold uppercase tracking-wider text-xs"
      >
        <Lock className="w-4 h-4 text-[#fff]/80" /> Lock Pact (Escrow ₹{stakeAmount})
      </button>

      {/* Technical Escrow Warning disclaimer */}
      <div className="mt-4 flex items-start gap-2 max-w-xs mx-auto text-center justify-center text-black/35 font-mono text-[8px] uppercase tracking-wider">
        <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0 text-brand-orange/50 mt-0.5" />
        <span>SECURE_ESCROW ACTIVE: funds are automatically locked and verified upon commitment</span>
      </div>
    </div>
  );
}
