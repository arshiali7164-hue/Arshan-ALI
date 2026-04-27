import React, { useRef, useState, useEffect } from 'react';
import { ArrowLeft, Camera, Plus, X } from 'lucide-react';
import { User, StatusUpdate, UserStatus } from '../types';
import { CameraView } from './CameraView';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { ME } from '../constants';

interface StatusViewProps {
  user: User;
  onClose: () => void;
}

// Mock other users' statuses
const MOCK_OTHER_STATUSES: UserStatus[] = [
  {
    user: {
      id: '2',
      name: 'John Doe',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John'
    },
    updates: [
      {
        id: 's1',
        type: 'image',
        mediaUrl: 'https://images.unsplash.com/photo-1542204165-65bf26472b9b?auto=format&fit=crop&q=80&w=800',
        timestamp: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
        viewed: false,
        caption: 'Enjoying the view!'
      }
    ]
  },
  {
    user: {
      id: '3',
      name: 'Jane Smith',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jane'
    },
    updates: [
      {
        id: 's2',
        type: 'image',
        mediaUrl: 'https://images.unsplash.com/photo-1627987258902-601438992e62?auto=format&fit=crop&q=80&w=800',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        viewed: true,
      }
    ]
  }
];

export function StatusView({ user, onClose }: StatusViewProps) {
  const [myStatusUpdates, setMyStatusUpdates] = useState<StatusUpdate[]>([]);
  const [otherStatuses, setOtherStatuses] = useState<UserStatus[]>(MOCK_OTHER_STATUSES);
  
  const [activeStory, setActiveStory] = useState<{ userStatus: UserStatus, currentUpdateIndex: number } | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const viewedStatuses = otherStatuses.filter(s => s.updates.every(u => u.viewed));
  const recentStatuses = otherStatuses.filter(s => s.updates.some(u => !u.viewed));

  const handleAddStatus = (mediaUrl: string, type: 'image' | 'video', caption: string) => {
    const newUpdate: StatusUpdate = {
      id: Math.random().toString(36).substring(7),
      mediaUrl,
      type,
      caption,
      timestamp: new Date().toISOString(),
      viewed: true, // I viewed my own status
    };
    setMyStatusUpdates([newUpdate, ...myStatusUpdates]);
  };

  const handleStatusClick = (userStatus: UserStatus) => {
    // Mark as viewed when clicking
    if (userStatus.user.id !== user.id) {
      setOtherStatuses(prev => prev.map(s => {
        if (s.user.id === userStatus.user.id) {
          return { ...s, updates: s.updates.map(u => ({ ...u, viewed: true })) };
        }
        return s;
      }));
    }
    setActiveStory({ userStatus, currentUpdateIndex: 0 });
  };

  const handleNextStory = () => {
    if (!activeStory) return;
    if (activeStory.currentUpdateIndex < activeStory.userStatus.updates.length - 1) {
      setActiveStory(prev => prev ? { ...prev, currentUpdateIndex: prev.currentUpdateIndex + 1 } : null);
    } else {
      setActiveStory(null);
    }
  };

  const handlePrevStory = () => {
    if (!activeStory) return;
    if (activeStory.currentUpdateIndex > 0) {
      setActiveStory(prev => prev ? { ...prev, currentUpdateIndex: prev.currentUpdateIndex - 1 } : null);
    }
  };

  const renderStatusItem = (userStatus: UserStatus | null, isMine: boolean = false, key?: string) => {
    const hasUnviewed = userStatus?.updates.some(u => !u.viewed);
    const lastUpdate = userStatus?.updates[userStatus.updates.length - 1];

    return (
      <div 
        key={key || 'my-status'}
        className="flex items-center gap-4 mb-4 cursor-pointer hover:bg-white/5 p-2 rounded-lg transition"
        onClick={() => {
          if (isMine && (!userStatus || userStatus.updates.length === 0)) {
            setShowCamera(true);
          } else if (userStatus && userStatus.updates.length > 0) {
            handleStatusClick(userStatus);
          }
        }}
      >
        <div className="relative">
          <div className={cn(
            "w-12 h-12 rounded-full p-0.5 border-2",
            isMine && (!userStatus || userStatus.updates.length === 0) ? "border-transparent" : (hasUnviewed ? "border-[#00a884]" : "border-[#8696a0]")
          )}>
            <img 
              src={isMine ? user.avatar : (userStatus?.user.avatar || '')} 
              alt="Avatar" 
              className="w-full h-full rounded-full object-cover" 
            />
          </div>
          {isMine && (
            <div 
              className="absolute bottom-0 right-0 bg-[#00a884] rounded-full p-1 border-2 border-[#111b21] cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                setShowCamera(true);
              }}
            >
              <Plus className="w-4 h-4 text-white" />
            </div>
          )}
        </div>
        <div className="flex flex-col">
          <span className="text-[#e9edef] font-medium text-[15px]">{isMine ? 'My status' : userStatus?.user.name}</span>
          <span className="text-[#8696a0] text-[13px]">
            {isMine && (!userStatus || userStatus.updates.length === 0) 
              ? 'Tap to add status update' 
              : new Date(lastUpdate?.timestamp || '').toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' })
            }
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-[#111b21] relative z-50">
      <div className="h-[60px] bg-[#202c33] flex items-center px-4 shrink-0 shadow-sm border-b border-[#222d34]">
        <button onClick={onClose} className="hover:bg-white/10 p-1.5 rounded-full transition text-[#e9edef] mr-4">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-[16px] font-medium text-[#e9edef]">Status</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
        {renderStatusItem(myStatusUpdates.length > 0 ? { user, updates: myStatusUpdates } : null, true)}

        {recentStatuses.length > 0 && (
          <div className="mt-6">
            <h4 className="text-[#8696a0] text-[13px] font-medium mb-4 uppercase tracking-wide px-2">Recent updates</h4>
            {recentStatuses.map(s => renderStatusItem(s, false, s.user.id))}
          </div>
        )}

        {viewedStatuses.length > 0 && (
          <div className="mt-6">
            <h4 className="text-[#8696a0] text-[13px] font-medium mb-4 uppercase tracking-wide px-2">Viewed updates</h4>
            {viewedStatuses.map(s => renderStatusItem(s, false, s.user.id))}
          </div>
        )}
      </div>

      {showCamera && (
        <div className="absolute inset-0 z-[60]">
          <CameraView 
            onCapture={(mediaUrl, type, caption) => {
              handleAddStatus(mediaUrl, type, caption);
              setShowCamera(false);
            }} 
            onClose={() => setShowCamera(false)} 
          />
        </div>
      )}

      {/* Story Viewer Overlay */}
      <AnimatePresence>
        {activeStory && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[100] bg-black flex flex-col"
          >
            {/* Top Bar inside Story */}
            <div className="absolute top-0 inset-x-0 p-4 z-[110] flex flex-col gap-2 bg-gradient-to-b from-black/80 to-transparent">
              <div className="flex gap-1 w-full max-w-md mx-auto">
                {activeStory.userStatus.updates.map((u, i) => (
                  <div key={u.id} className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-white transition-all duration-300"
                      style={{ 
                        width: i < activeStory.currentUpdateIndex ? '100%' : (i === activeStory.currentUpdateIndex ? '100%' : '0%') 
                      }} 
                    />
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between mt-2 w-full max-w-md mx-auto">
                <div className="flex items-center gap-3">
                  <button onClick={() => setActiveStory(null)}>
                    <ArrowLeft className="w-6 h-6 text-white drop-shadow-md" />
                  </button>
                  <img src={activeStory.userStatus.user.avatar} className="w-10 h-10 rounded-full border border-white" alt="" />
                  <div className="flex flex-col text-white shadow-black drop-shadow-md">
                    <span className="font-medium">{activeStory.userStatus.user.name}</span>
                    <span className="text-xs text-white/80">
                      {new Date(activeStory.userStatus.updates[activeStory.currentUpdateIndex].timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Tap areas for next/prev */}
            <div className="absolute inset-y-0 left-0 w-1/3 z-[105]" onClick={handlePrevStory} />
            <div className="absolute inset-y-0 right-0 w-2/3 z-[105]" onClick={handleNextStory} />
            
            <div className="relative w-full h-full flex items-center justify-center bg-[#111b21]">
              <div className="relative w-full max-w-md h-full flex flex-col">
                {activeStory.userStatus.updates[activeStory.currentUpdateIndex].type === 'image' ? (
                  <img 
                    src={activeStory.userStatus.updates[activeStory.currentUpdateIndex].mediaUrl} 
                    alt="Story" 
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <video 
                    src={activeStory.userStatus.updates[activeStory.currentUpdateIndex].mediaUrl} 
                    className="w-full h-full object-contain"
                    autoPlay
                    controls
                  />
                )}
                {activeStory.userStatus.updates[activeStory.currentUpdateIndex].caption && (
                  <div className="absolute bottom-8 inset-x-0 text-center px-4 z-[110] pointer-events-none">
                    <span className="bg-black/60 text-white px-4 py-2 rounded-lg backdrop-blur-md inline-block shadow-black drop-shadow-lg text-[15px]">
                      {activeStory.userStatus.updates[activeStory.currentUpdateIndex].caption}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
