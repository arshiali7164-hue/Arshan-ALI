import React, { useState, useRef, useEffect } from 'react';
import { User, Chat } from '../types';
import { MessageItem } from './MessageItem';
import { CameraView } from './CameraView';
import { 
  Search, 
  MoreVertical, 
  Paperclip, 
  Smile, 
  Mic, 
  Send,
  Video,
  Phone,
  Image as ImageIcon,
  Camera,
  FileText
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useTranslation } from '../hooks/useTranslation';
import { EMOJIS } from '../constants';

interface ChatViewProps {
  chat: Chat | null;
  sendMessage: (text: string, mediaInfo?: { mediaUrl: string; type: 'image' | 'video' | 'audio' | 'document'; fileName?: string }) => void;
  isTyping: boolean;
  reactToMessage: (chatId: string, messageId: string, emoji: string) => void;
  setChatWallpaper: (chatId: string, url: string) => void;
  onCall: (contact: User, type: 'video' | 'audio') => void;
}

export function ChatView({ chat, sendMessage, isTyping, reactToMessage, setChatWallpaper, onCall }: ChatViewProps) {
  const { t } = useTranslation();
  const [inputText, setInputText] = useState('');
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showCopyConfirmation, setShowCopyConfirmation] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const wallpaperInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chat?.messages, isTyping]);

  const handleWallpaperUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && chat) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setChatWallpaper(chat.id, reader.result as string);
      };
      reader.readAsDataURL(file);
    }
    setShowMenu(false);
  };

  const executeCopyChat = () => {
    if (!chat) return;
    const textToCopy = chat.messages.map(m => {
      const sender = m.senderId === 'me' ? 'me' : chat.participant.name;
      const content = m.text || (m.mediaUrl ? `[Media: ${m.type}]` : '');
      return `[${new Date(m.timestamp).toLocaleTimeString()}] ${sender}: ${content}`;
    }).join('\n');

    navigator.clipboard.writeText(textToCopy);
    alert('Chat copied to clipboard!');
    setShowCopyConfirmation(false);
  };

  const handleCopyChatRequest = () => {
    setShowMenu(false);
    setShowCopyConfirmation(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim()) {
      sendMessage(inputText);
      setInputText('');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        let type: 'image' | 'video' | 'audio' | 'document' = 'document';
        if (file.type.startsWith('image/')) type = 'image';
        else if (file.type.startsWith('video/')) type = 'video';
        else if (file.type.startsWith('audio/')) type = 'audio';

        sendMessage('', {
          mediaUrl: reader.result as string,
          type,
          fileName: file.name
        });
      };
      reader.readAsDataURL(file);
    }
    setShowAttachMenu(false);
  };

  const toggleRecording = () => {
    if (isRecording) {
      // Send mock voice note
      sendMessage('', {
        mediaUrl: 'mock-audio-url',
        type: 'audio',
        fileName: 'Voice note'
      });
      setIsRecording(false);
    } else {
      setIsRecording(true);
    }
  };

  const handleCallRequest = (type: 'Phone' | 'Video') => {
    if (chat?.participant) {
      onCall(chat.participant, type === 'Phone' ? 'audio' : 'video');
    }
  };

  const handleCameraCapture = (mediaUrl: string, type: 'image' | 'video', caption: string) => {
    sendMessage(caption, { mediaUrl, type });
    setShowCamera(false);
  };

  if (!chat) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-[#222d34] border-b-[6px] border-[#00a884]">
        <div className="text-center max-w-sm px-4">
          <div className="mb-8 flex justify-center">
            <div className="w-64 h-64 bg-[#111b21] rounded-full flex items-center justify-center">
              <span className="text-6xl opacity-50">📱</span>
            </div>
          </div>
          <h2 className="text-3xl font-light text-[#e9edef] mb-4">Mahraj Messenger Web</h2>
          <p className="text-sm text-[#8696a0] leading-relaxed">
            Send and receive messages without keeping your phone online.<br />
            Supports large files up to 10GB.
          </p>
          <p className="mt-12 text-sm text-[#8696a0] flex items-center justify-center gap-2">
            🔒 End-to-end encrypted
          </p>
        </div>
      </div>
    );
  }

  const filteredMessages = chat?.messages.filter(m => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const textMatch = m.text?.toLowerCase().includes(q);
    const timeMatch = new Date(m.timestamp).toLocaleTimeString().toLowerCase().includes(q) || new Date(m.timestamp).toLocaleDateString().toLowerCase().includes(q);
    return textMatch || timeMatch;
  });

  return (
    <div className="flex flex-col h-full bg-[#0b141a] relative overflow-hidden">
      {showCamera && (
        <CameraView onCapture={handleCameraCapture} onClose={() => setShowCamera(false)} />
      )}

      {showCopyConfirmation && (
        <div className="absolute inset-0 bg-black/80 z-[60] flex items-center justify-center p-4">
          <div className="bg-[#202c33] p-6 rounded-xl max-w-sm w-full shadow-2xl">
            <h2 className="text-[#e9edef] text-xl font-medium mb-4">Copy Chat?</h2>
            <p className="text-[#8696a0] text-sm mb-6 leading-relaxed">
              Are you sure you want to copy the entire chat history with {chat.participant.name} to your clipboard?
            </p>
            <div className="flex justify-end gap-3 font-medium">
              <button 
                className="px-4 py-2 text-[#00a884] hover:bg-white/5 rounded-full transition"
                onClick={() => setShowCopyConfirmation(false)}
              >
                Cancel
              </button>
              <button 
                className="px-4 py-2 bg-[#00a884] text-[#111b21] hover:bg-[#00c99f] rounded-full transition"
                onClick={executeCopyChat}
              >
                Copy
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Background Pattern */}
      <div className="absolute inset-0 z-0 bg-cover bg-center" 
           style={{ 
             backgroundImage: chat.wallpaper ? `url(${chat.wallpaper})` : 'radial-gradient(#1c262d 1px, transparent 1px)', 
             backgroundSize: chat.wallpaper ? 'cover' : '20px 20px',
             opacity: chat.wallpaper ? 0.3 : 1
           }} 
      />

      {/* Header */}
      <div className="flex items-center justify-between px-4 h-[60px] bg-[#202c33] z-10 w-full">
        <div className="flex flex-1 items-center gap-3 cursor-pointer min-w-0">
          <img
            src={chat.participant.avatar}
            alt={chat.participant.name}
            className="w-10 h-10 rounded-full object-cover shrink-0"
          />
          <div className="truncate">
            <h3 className="text-[16px] font-medium text-[#e9edef] truncate">{chat.participant.name}</h3>
            <p className="text-[12px] text-[#8696a0] truncate">
              {isTyping ? 'typing...' : chat.participant.isOnline ? 'online' : 'last seen recently'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-6 text-[#aebac1] ml-4 shrink-0">
          <Video className="w-5 h-5 cursor-pointer" onClick={() => handleCallRequest('Video')} />
          <Phone className="w-5 h-5 cursor-pointer" onClick={() => handleCallRequest('Phone')} />
          <Search className="w-5 h-5 cursor-pointer" onClick={() => setShowSearch(!showSearch)} />
          <div className="relative">
            <MoreVertical className="w-5 h-5 cursor-pointer" onClick={() => setShowMenu(!showMenu)} />
            {showMenu && (
              <div className="absolute top-8 right-0 bg-[#233138] border border-[#2a3942] rounded-lg py-2 shadow-xl z-50 w-[180px]">
                <button 
                  onClick={() => wallpaperInputRef.current?.click()}
                  className="w-full text-left px-4 py-2 text-[#e9edef] hover:bg-[#111b21] transition-colors"
                >
                  Set Wallpaper
                </button>
                <input type="file" ref={wallpaperInputRef} onChange={handleWallpaperUpload} className="hidden" accept="image/*" />
                <button 
                  onClick={handleCopyChatRequest}
                  className="w-full text-left px-4 py-2 text-[#e9edef] hover:bg-[#111b21] transition-colors"
                >
                  Copy Chat
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Search Bar */}
      {showSearch && (
        <div className="bg-[#202c33] px-4 py-2 flex items-center z-10 w-full border-b border-[#222d34]">
          <input
            type="text"
            placeholder="Search messages by date, time, or content"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#111b21] text-[#e9edef] rounded-lg px-4 py-2 outline-none text-[14px] placeholder-[#8696a0]"
            autoFocus
          />
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 z-10 scrollbar-thin">
        <div className="flex flex-col">
          {filteredMessages.map((message) => (
            <MessageItem 
              key={message.id} 
              message={message} 
              onReact={(emoji) => reactToMessage(chat.id, message.id, emoji)}
            />
          ))}
          {isTyping && (
             <div className="flex justify-start px-4 mb-2">
               <div className="bg-[#202c33] text-[#e9edef] rounded-tr-lg rounded-br-lg rounded-bl-lg px-3 py-1.5 shadow-sm italic text-xs">
                 typing...
               </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="bg-[#202c33] px-4 h-[62px] z-10 flex items-center gap-4 w-full relative">
        <div className="relative">
          <Smile 
            className={cn("w-[26px] h-[26px] cursor-pointer shrink-0 transition-colors", showEmojiPicker ? "text-[#00a884]" : "text-[#8696a0]")} 
            onClick={() => setShowEmojiPicker(!showEmojiPicker)} 
          />
          {showEmojiPicker && (
            <div className="absolute bottom-[50px] left-0 bg-[#202c33] border border-[#222d34] rounded-lg shadow-xl w-[320px] h-[300px] flex flex-col z-50">
              <div className="p-3 border-b border-[#222d34] bg-[#111b21] rounded-t-lg">
                <span className="text-[#e9edef] font-medium text-sm">Emojis</span>
              </div>
              <div className="flex-1 overflow-y-auto p-2 grid grid-cols-8 gap-1 scrollbar-thin">
                {EMOJIS.map((emoji, index) => (
                  <button 
                    key={index}
                    className="hover:bg-[#2a3942] rounded h-8 text-xl flex items-center justify-center transition-colors"
                    onClick={() => {
                      setInputText(prev => prev + emoji);
                    }}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        
        <div className="relative">
          <Paperclip 
            className="w-[26px] h-[26px] text-[#8696a0] cursor-pointer shrink-0" 
            onClick={() => setShowAttachMenu(!showAttachMenu)}
          />
          
          {showAttachMenu && (
            <div className="absolute bottom-12 left-0 bg-[#233138] rounded-xl shadow-xl p-2 flex flex-col gap-2 w-[180px] border border-[#222d34]">
              <button 
                className="flex items-center gap-3 px-3 py-2 hover:bg-[#182229] rounded-lg text-[#e9edef] text-sm text-left transition"
                onClick={() => { fileInputRef.current?.click(); }}
              >
                <div className="bg-[#bf59cf] p-2 rounded-full"><ImageIcon className="w-4 h-4 text-white" /></div>
                Gallery
              </button>
              <button 
                className="flex items-center gap-3 px-3 py-2 hover:bg-[#182229] rounded-lg text-[#e9edef] text-sm text-left transition"
                onClick={() => { setShowCamera(true); setShowAttachMenu(false); }}
                type="button"
              >
                <div className="bg-[#ec407a] p-2 rounded-full"><Camera className="w-4 h-4 text-white" /></div>
                Camera
              </button>
              <button 
                className="flex items-center gap-3 px-3 py-2 hover:bg-[#182229] rounded-lg text-[#e9edef] text-sm text-left transition"
                onClick={() => { fileInputRef.current?.click(); }}
              >
                <div className="bg-[#7f66ff] p-2 rounded-full"><FileText className="w-4 h-4 text-white" /></div>
                Document<br/>(Up to 10GB)
              </button>
            </div>
          )}
        </div>
        
        <input 
          type="file" 
          className="hidden" 
          ref={fileInputRef} 
          onChange={handleFileUpload} 
        />
        
        {isRecording ? (
          <div className="flex-1 text-[#00a884] animate-pulse px-2 font-medium">Recording voice message...</div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 min-w-0">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={t('type_message')}
              className="w-full bg-[#2a3942] rounded-lg px-4 py-2.5 text-[15px] outline-none text-[#d1d7db] placeholder-[#8696a0]"
            />
          </form>
        )}

        {inputText.trim() ? (
          <button onClick={handleSubmit} className="p-1 shrink-0">
            <Send className="w-6 h-6 text-[#8696a0] hover:text-[#e9edef] transition-colors" />
          </button>
        ) : (
          <button onClick={toggleRecording} className="p-1 shrink-0">
             <Mic className={cn("w-6 h-6 transition-colors", isRecording ? "text-red-500" : "text-[#8696a0]")} />
          </button>
        )}
      </div>
    </div>
  );
}
