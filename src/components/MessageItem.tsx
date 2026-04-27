import React, { useState } from 'react';
import { cn } from '../lib/utils';
import { format } from 'date-fns';
import { Message } from '../types';
import { ME } from '../constants';
import { Check, CheckCheck, FileText, Play, SmilePlus, ChevronDown, Copy, Forward } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MessageItemProps {
  message: Message;
  onReact: (emoji: string) => void;
}

const EMOJI_OPTIONS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

export const MessageItem: React.FC<MessageItemProps> = ({ message, onReact }) => {
  const isMe = message.senderId === ME.id;
  const [showReactions, setShowReactions] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const hasReactions = message.reactions && Object.keys(message.reactions).length > 0;

  const handleCopy = () => {
    if (message.text) {
      navigator.clipboard.writeText(message.text);
      alert('Message copied!');
    }
    setShowMenu(false);
  };

  const handleForward = () => {
    alert('Forwarding functionality mock...');
    setShowMenu(false);
  };

  return (
    <div
      className={cn(
        'flex w-full mb-2 px-4 animate-in fade-in slide-in-from-bottom-2 duration-300 relative group',
        isMe ? 'justify-end' : 'justify-start'
      )}
      onMouseEnter={() => setShowReactions(true)}
      onMouseLeave={() => {
        setShowReactions(false);
        setShowMenu(false);
      }}
    >
      <div className={cn("flex max-w-[85%] items-start relative", isMe ? "flex-row-reverse" : "flex-row")}>
        
        {/* The Message Bubble */}
        <div
          className={cn(
            'rounded-lg px-3 py-1.5 shadow-sm relative min-w-[80px]',
            isMe ? 'bg-[#005c4b] text-[#e9edef] rounded-tr-none' : 'bg-[#202c33] text-[#e9edef] rounded-tl-none',
            hasReactions ? 'mb-4' : '' // Extra space if reactions overflow bottom
          )}
        >
          {/* Render Media */}
        {message.type === 'image' && message.mediaUrl && (
          <img src={message.mediaUrl} alt="Attached image" className="max-w-xs rounded-lg mb-1 object-contain" />
        )}
        {message.type === 'video' && message.mediaUrl && (
          <video controls src={message.mediaUrl} className="max-w-xs rounded-lg mb-1" />
        )}
        {message.type === 'audio' && (
          <div className="flex items-center gap-3 bg-black/20 p-2 rounded-lg mb-1 w-48">
            <button className="p-1.5 bg-[#00a884] rounded-full text-[#111b21]"><Play className="w-4 h-4" /></button>
            <div className="h-1 bg-white/20 flex-1 rounded-full"><span className="block w-1/3 h-full bg-[#00a884] rounded-full"></span></div>
          </div>
        )}
        {message.type === 'document' && (
          <div className="flex items-center gap-2 bg-black/20 p-2 rounded-lg mb-1 overflow-hidden">
            <FileText className="w-6 h-6 text-[#8696a0] shrink-0" />
            <span className="truncate text-sm opacity-90">{message.fileName || "Document"}</span>
          </div>
        )}

        {message.text && <p className="text-[14.2px] break-words pr-12 pb-2 leading-snug">{message.text}</p>}
        {!message.text && message.type && <div className="h-4 pr-12"></div> /* Spacer if no text */}

        <div className="flex items-center gap-1 absolute bottom-1 right-2">
          <span className="text-[11px] text-[#8696a0] whitespace-nowrap">
            {format(message.timestamp, 'HH:mm')}
          </span>
          {isMe && (
            <span className={cn("inline-flex ml-0.5", message.status === 'read' ? 'text-[#53bdeb]' : 'text-[#8696a0]')}>
              {message.status === 'read' ? (
                <CheckCheck className="w-[14px] h-[14px]" />
              ) : (
                <Check className="w-[14px] h-[14px]" />
              )}
            </span>
          )}
        </div>

        {/* Dropdown Button on hover */}
        <button 
          onClick={() => setShowMenu(!showMenu)}
          className="absolute top-1 right-1 p-0.5 bg-black/20 rounded-full opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md text-white/80 hover:text-white"
        >
          <ChevronDown className="w-4 h-4" />
        </button>

        {showMenu && (
          <div className="absolute top-8 right-2 bg-[#233138] border border-[#2a3942] rounded-lg py-2 shadow-xl z-50 min-w-[120px] animate-in zoom-in-95 duration-100">
            {message.text && (
              <button 
                onClick={handleCopy}
                className="w-full text-left px-4 py-2 text-sm text-[#e9edef] hover:bg-[#111b21] transition-colors flex items-center gap-2"
              >
                <Copy className="w-4 h-4 text-[#8696a0]" /> Copy
              </button>
            )}
            <button 
              onClick={handleForward}
              className="w-full text-left px-4 py-2 text-sm text-[#e9edef] hover:bg-[#111b21] transition-colors flex items-center gap-2"
            >
              <Forward className="w-4 h-4 text-[#8696a0]" /> Forward
            </button>
          </div>
        )}

        {/* Display Reactions */}
        {hasReactions && (
          <div className={cn(
            "absolute -bottom-3.5 flex gap-1 bg-[#202c33] border border-[#2a3942] rounded-full px-1.5 py-0.5 z-10 text-[11px]",
            isMe ? "right-1" : "left-1"
          )}>
            {Object.entries(message.reactions || {}).map(([emoji, usersArr]) => {
              const users = usersArr as string[];
              return (
              <button 
                key={emoji} 
                onClick={() => onReact(emoji)}
                className={cn(
                  "flex items-center gap-1 hover:scale-110 transition-transform",
                  users.includes(ME.id) ? "bg-white/10 rounded-full px-1" : ""
                )}
              >
                <span>{emoji}</span>
                {users.length > 1 && <span className="text-white/70">{users.length}</span>}
              </button>
            )})}
          </div>
        )}
      </div>
      
      {/* Reaction Picker Button */}
      {showReactions && (
        <div className={cn("flex flex-col justify-center px-2", isMe ? "items-end" : "items-start")}>
          <div className="relative group/picker">
            <button className="p-1.5 text-[#8696a0] hover:text-[#e9edef] bg-[#2a3942] rounded-full opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md">
              <SmilePlus className="w-4 h-4" />
            </button>
            
            {/* Popover Emoji Picker */}
            <div className={cn(
              "absolute top-[-44px] hidden group-hover/picker:flex bg-[#233138] border border-[#2a3942] rounded-full px-2 py-1.5 shadow-lg gap-1 z-50 animate-in zoom-in-95 duration-200",
              isMe ? "right-0" : "left-0"
            )}>
              {EMOJI_OPTIONS.map(emoji => (
                <button
                  key={emoji}
                  onClick={() => {
                    onReact(emoji);
                    setShowReactions(false);
                  }}
                  className="hover:scale-125 hover:-translate-y-1 transition-all text-xl cursor-pointer"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      
      </div>
    </div>
  );
};
