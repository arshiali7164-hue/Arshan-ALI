import { useState } from 'react';
import { Chat, User } from '../types';
import { cn } from '../lib/utils';
import { format } from 'date-fns';
import { Search, MoreVertical, MessageSquare, Camera } from 'lucide-react';
import { useTranslation } from '../hooks/useTranslation';

interface SidebarProps {
  chats: Chat[];
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  currentUser: User;
  onAvatarClick: () => void;
  onStatusClick: () => void;
  onCallsClick: () => void;
  onSettingsClick: () => void;
  onNewChatClick: () => void;
  onCameraClick: () => void;
}

export function Sidebar({ chats, activeChatId, onSelectChat, currentUser, onAvatarClick, onStatusClick, onCallsClick, onSettingsClick, onNewChatClick, onCameraClick }: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const { t } = useTranslation();

  const filteredChats = chats.filter(chat => {
    if (!searchQuery.trim()) return true;
    
    const query = searchQuery.toLowerCase();
    
    // Check participant name
    if (chat.participant.name.toLowerCase().includes(query)) return true;
    
    // Check message text
    return chat.messages.some(msg => msg.text.toLowerCase().includes(query));
  });

  return (
    <div className="flex flex-col h-full bg-[#111b21] border-r border-[#222d34]">
      {/* Header */}
      <div className="flex items-center justify-between px-4 h-[60px] bg-[#202c33]">
        <div className="flex items-center gap-3 w-1/2 overflow-hidden">
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-10 h-10 rounded-full cursor-pointer hover:opacity-80 transition-opacity object-cover shrink-0"
            onClick={onAvatarClick}
          />
          <div className="flex flex-col min-w-0" onClick={onAvatarClick}>
             <span className="text-[#e9edef] text-sm font-medium truncate cursor-pointer">{currentUser.name}</span>
             {currentUser.status && (
               <span className="text-[#8696a0] text-xs truncate cursor-pointer">{currentUser.status}</span>
             )}
          </div>
        </div>
        <div className="flex items-center gap-6 text-[#aebac1] shrink-0">
          <MessageSquare className="w-5 h-5 cursor-pointer hover:text-[#e9edef] transition-colors" onClick={onNewChatClick} />
          <MoreVertical className="w-5 h-5 cursor-pointer hover:text-[#e9edef] transition-colors" onClick={onSettingsClick} />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center bg-[#202c33] text-[#8696a0] font-medium text-[14px]">
        <button onClick={onCameraClick} className="px-3 py-3 hover:bg-white/5 transition-colors">
          <Camera className="w-5 h-5" />
        </button>
        <button className="flex-1 py-3 border-b-2 border-[#00a884] text-[#00a884] transition-colors">
          {t('chats_tab')}
        </button>
        <button onClick={onStatusClick} className="flex-1 py-3 border-b-2 border-transparent hover:bg-white/5 transition-colors">
          {t('status_tab')}
        </button>
        <button onClick={onCallsClick} className="flex-1 py-3 border-b-2 border-transparent hover:bg-white/5 transition-colors">
          {t('calls_tab')}
        </button>
      </div>

      {/* Search */}
      <div className="p-2 bg-[#111b21] border-b border-[#222d34]">
        <div className="relative flex items-center bg-[#202c33] rounded-lg px-3 py-1.5">
          <Search className="w-4 h-4 text-[#8696a0] mr-3" />
          <input
            type="text"
            placeholder={t('search_placeholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none outline-none text-sm w-full text-[#d1d7db] placeholder-[#8696a0]"
          />
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {filteredChats.length === 0 ? (
           <div className="p-6 text-center text-[#8696a0] text-sm">
             {t('no_chats')}
           </div>
        ) : (
          filteredChats.map((chat) => {
            const lastMessage = chat.messages[chat.messages.length - 1];
            const isActive = chat.id === activeChatId;

            // highlight message if we are searching and there's a match in messages but maybe not name?
            // Actually, just displaying the last message or a matched message could be nice,
            // but for simplicity let's stick to last message or matched text snippet
            
            // Find the most recent message that matches if name doesn't match
            let displayMessage = lastMessage?.text || 'No messages yet';
            const query = searchQuery.toLowerCase();
            if (query && !chat.participant.name.toLowerCase().includes(query)) {
              const matchedMsg = chat.messages.slice().reverse().find(msg => msg.text.toLowerCase().includes(query));
              if (matchedMsg) {
                displayMessage = matchedMsg.text;
              }
            }

            return (
              <div
                key={chat.id}
                onClick={() => onSelectChat(chat.id)}
                className={cn(
                  'flex items-center gap-3 px-3 py-3 cursor-pointer transition-colors border-b border-[#222d34]',
                  isActive ? 'bg-[#2a3942]' : 'hover:bg-[#202c33]'
                )}
              >
                <img
                  src={chat.participant.avatar}
                  alt={chat.participant.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5 overflow-hidden">
                    <div className="flex items-center gap-2 truncate pr-2">
                      <h3 className="text-[16px] font-medium text-[#e9edef] truncate">
                        {chat.participant.name}
                      </h3>
                      {chat.participant.status && (
                        <span className="text-[12px] text-[#8696a0] truncate">
                          ~ {chat.participant.status}
                        </span>
                      )}
                    </div>
                    {lastMessage && (
                      <span className={cn("text-[12px] shrink-0", chat.unreadCount > 0 ? "text-[#00a884]" : "text-[#8696a0]")}>
                        {format(lastMessage.timestamp, 'HH:mm')}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-0.5">
                    <p className="text-[14px] text-[#8696a0] truncate">
                      {displayMessage}
                    </p>
                    {chat.unreadCount > 0 && (
                      <span className="bg-[#00a884] text-[#111b21] text-[12px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                        {chat.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
