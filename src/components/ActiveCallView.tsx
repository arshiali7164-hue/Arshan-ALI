import React, { useEffect, useState } from 'react';
import { Phone, Video, Mic, MicOff, PhoneOff, VideoOff, Camera, SignalHigh, SignalMedium, SignalLow, Signal, SwitchCamera } from 'lucide-react';
import { User } from '../types';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface ActiveCallViewProps {
  contact: User;
  type: 'video' | 'audio';
  onEndCall: () => void;
}

export function ActiveCallView({ contact, type, onEndCall }: ActiveCallViewProps) {
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(type === 'audio');
  const [quality, setQuality] = useState<'high' | 'medium' | 'low'>('high');

  useEffect(() => {
    const timer = setInterval(() => setDuration(prev => prev + 1), 1000);
    
    // Simulate network quality changes
    const qualityTimer = setInterval(() => {
      const rand = Math.random();
      if (rand > 0.8) setQuality('medium');
      else if (rand > 0.95) setQuality('low');
      else setQuality('high');
    }, 5000);

    return () => {
      clearInterval(timer);
      clearInterval(qualityTimer);
    };
  }, []);

  const formatDuration = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getSignalIcon = () => {
    switch (quality) {
      case 'high': return <SignalHigh className="w-5 h-5 text-green-500" />;
      case 'medium': return <SignalMedium className="w-5 h-5 text-yellow-500" />;
      case 'low': return <SignalLow className="w-5 h-5 text-red-500" />;
      default: return <Signal className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-[100] bg-[#0b141a] flex flex-col justify-between items-center overflow-hidden"
    >
      {/* Network Status Header */}
      <div className="absolute top-0 inset-x-0 p-6 flex justify-between items-center z-20">
        <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-full backdrop-blur-md">
          {getSignalIcon()}
          <span className="text-white text-xs font-medium">End-to-end Encrypted</span>
        </div>
      </div>

      {/* Video Background if video call and not off, just simulate for now */}
      {!isVideoOff && (
        <div className="absolute inset-0 z-0 flex items-center justify-center bg-black">
          {/* Simulated opposite user's camera */}
          <div className="w-full h-full opacity-30 flex items-center justify-center">
            <Video className="w-24 h-24 text-white" />
          </div>
        </div>
      )}

      {/* Header Info */}
      <div className="z-10 flex flex-col items-center mt-16 px-4 text-center">
        {!isVideoOff ? (
          <>
            <motion.img 
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              src={contact.avatar} 
              alt={contact.name} 
              className="w-20 h-20 rounded-full mb-4 border-2 border-white shadow-lg z-10"
            />
            <h2 className="text-[#e9edef] text-2xl font-medium drop-shadow-md z-10">{contact.name}</h2>
            <p className="text-white drop-shadow-md text-lg z-10">{formatDuration(duration)}</p>
          </>
        ) : (
          <>
            <div className="w-32 h-32 rounded-full overflow-hidden mb-6 border-4 border-[#202c33] shadow-lg">
              <img src={contact.avatar} alt={contact.name} className="w-full h-full object-cover" />
            </div>
            <h2 className="text-[#e9edef] text-3xl font-medium mb-2">{contact.name}</h2>
            <p className="text-[#8696a0] text-lg mb-8">{formatDuration(duration)}</p>
          </>
        )}
      </div>

      {/* Own Video PIP */}
      {!isVideoOff && (
        <div className="absolute right-6 top-6 w-32 h-48 bg-[#202c33] rounded-xl overflow-hidden shadow-2xl border-2 border-white/20 z-20 flex items-center justify-center">
          <Camera className="w-8 h-8 text-[#8696a0]" />
        </div>
      )}

      {/* Controls */}
      <div className={cn("z-10 w-full p-8 flex justify-center gap-6", !isVideoOff ? "bg-gradient-to-t from-black/80 to-transparent" : "bg-[#111b21]")}>
        {!isVideoOff && type === 'video' && (
          <button 
            className="p-4 rounded-full bg-[#202c33] text-white hover:bg-white/20 transition backdrop-blur-md"
            onClick={() => alert('Flipping camera... (Simulated)')}
          >
            <SwitchCamera className="w-6 h-6" />
          </button>
        )}
        
        <button 
          onClick={() => setIsVideoOff(!isVideoOff)}
          className={cn("p-4 rounded-full transition", isVideoOff ? "bg-white text-black" : "bg-[#202c33] text-white hover:bg-white/20")}
        >
          {isVideoOff ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
        </button>

        <button 
          onClick={() => setIsMuted(!isMuted)}
          className={cn("p-4 rounded-full transition", isMuted ? "bg-white text-black" : "bg-[#202c33] text-white hover:bg-white/20")}
        >
          {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
        </button>
        
        <button 
          onClick={onEndCall}
          className="p-4 rounded-full bg-red-500 text-white hover:bg-red-600 transition shadow-lg shadow-red-500/20"
        >
          <PhoneOff className="w-6 h-6" />
        </button>
      </div>
    </motion.div>
  );
}
