import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Chat } from '../types';
import { useTranslation } from '../hooks/useTranslation';

interface ContactsViewProps {
  chats: Chat[];
  onClose: () => void;
  onSelectContact: (chatId: string) => void;
}

export function ContactsView({ chats, onClose, onSelectContact }: ContactsViewProps) {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = React.useState('');

  const filteredChats = chats.filter(chat => 
    chat.participant.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  return (
    <div className="flex flex-col h-full bg-[#111b21]">
      <div className="flex items-center gap-6 bg-[#202c33] text-[#d1d7db] px-5 py-6 shadow-sm">
        <ArrowLeft className="w-6 h-6 cursor-pointer" onClick={onClose} />
        <h1 className="text-xl font-medium">{t('new_chat')}</h1>
      </div>
      
      <div className="px-4 pt-4 pb-2">
        <input
          type="text"
          placeholder={t('search_placeholder')}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-[#202c33] border-none outline-none text-sm text-[#d1d7db] placeholder-[#8696a0] rounded-lg px-4 py-2"
        />
      </div>
      
      <div className="flex-1 text-[#e9edef] overflow-y-auto scrollbar-thin">
         <div className="px-4 py-4 uppercase text-[#00a884] text-xs font-medium tracking-wide">
           {t('contacts')}
         </div>
         {filteredChats.map(chat => (
           <div 
             key={chat.id} 
             onClick={() => { onSelectContact(chat.id); onClose(); }}
             className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-[#202c33] transition-colors"
           >
             <img src={chat.participant.avatar} alt={chat.participant.name} className="w-12 h-12 rounded-full object-cover" />
             <div className="flex-1 border-b border-[#222d34] pb-3 min-w-0">
               <div className="text-[17px] truncate">{chat.participant.name}</div>
               {chat.participant.status && (
                 <div className="text-[#8696a0] text-[14px] truncate">{chat.participant.status}</div>
               )}
             </div>
           </div>
         ))}
      </div>
    </div>
  );
}
