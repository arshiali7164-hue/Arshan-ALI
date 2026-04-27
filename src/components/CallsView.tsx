import React, { useState } from 'react';
import { ArrowLeft, Phone, Video, Search, UserPlus } from 'lucide-react';
import { Chat } from '../types';
import { useTranslation } from '../hooks/useTranslation';

interface CallsViewProps {
  chats: Chat[];
  onClose: () => void;
  onCall: (chatId: string, type: 'video' | 'audio') => void;
}

export function CallsView({ chats, onClose, onCall }: CallsViewProps) {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [showContactsConfirmation, setShowContactsConfirmation] = useState(false);

  const filteredContacts = chats.filter(chat =>
    chat.participant.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (chat.participant.mobileNumber && chat.participant.mobileNumber.includes(searchQuery))
  );

  return (
    <div className="flex flex-col h-full bg-[#111b21] z-50">
      <div className="h-[60px] bg-[#202c33] flex items-center px-4 shrink-0 shadow-sm border-b border-[#222d34]">
        <button onClick={onClose} className="hover:bg-white/10 p-1.5 rounded-full transition text-[#e9edef] mr-4">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-[16px] font-medium text-[#e9edef]">Calls</h1>
      </div>
      
      <div className="p-2 border-b border-[#222d34]">
        <div className="relative flex items-center bg-[#202c33] rounded-lg px-3 py-1.5 mx-2 my-1">
          <Search className="w-4 h-4 text-[#8696a0] mr-3" />
          <input
            type="text"
            placeholder="Search mobile contacts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none outline-none text-sm w-full text-[#d1d7db] placeholder-[#8696a0]"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin print-hidden">
        <div 
          className="flex items-center gap-4 px-4 py-4 cursor-pointer hover:bg-[#202c33] transition"
          onClick={() => setShowContactsConfirmation(true)}
        >
          <div className="w-12 h-12 rounded-full bg-[#00a884] flex items-center justify-center text-white shrink-0">
            <UserPlus className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="text-[#e9edef] font-medium text-[16px]">Full Access Mobile Contacts</h3>
            <p className="text-[#8696a0] text-[13px]">Import all contacts from device</p>
          </div>
        </div>

        <div className="px-4 py-3 uppercase text-[#8696a0] text-xs font-medium tracking-wide">
          Recent & Contacts
        </div>

        {filteredContacts.map(chat => (
          <div key={chat.id} className="flex items-center justify-between px-4 py-3 hover:bg-[#202c33] transition cursor-pointer">
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <img 
                src={chat.participant.avatar} 
                alt={chat.participant.name} 
                className="w-12 h-12 rounded-full object-cover shrink-0"
              />
              <div className="flex flex-col flex-1 min-w-0">
                <span className="text-[#e9edef] font-medium text-[16px] truncate">{chat.participant.name}</span>
                <div className="flex items-center text-[#8696a0] text-[13px] gap-1 shrink-0">
                  <Phone className="w-3 h-3 rotate-45 text-[#00a884]" />
                  <span>{chat.participant.mobileNumber || 'Mobile'}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-6 ml-4">
              <button 
                onClick={(e) => { e.stopPropagation(); onCall(chat.id, 'audio'); }}
                className="text-[#00a884] hover:text-[#00c99f] transition p-1"
              >
                <Phone className="w-5 h-5" />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); onCall(chat.id, 'video'); }}
                className="text-[#00a884] hover:text-[#00c99f] transition p-1"
              >
                <Video className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {showContactsConfirmation && (
        <div className="absolute inset-0 bg-black/80 z-[60] flex items-center justify-center p-4">
          <div className="bg-[#202c33] p-6 rounded-xl max-w-sm w-full shadow-2xl">
            <h2 className="text-[#e9edef] text-xl font-medium mb-4">Allow Contact Access?</h2>
            <p className="text-[#8696a0] text-sm mb-6 leading-relaxed">
              To fetch contacts from your device, this app requires full access to your mobile contacts. 
              This information will be used to enhance your experience by finding friends already using the app.
              Do you want to proceed?
            </p>
            <div className="flex justify-end gap-3 font-medium">
              <button 
                className="px-4 py-2 text-[#00a884] hover:bg-white/5 rounded-full transition"
                onClick={() => setShowContactsConfirmation(false)}
              >
                Cancel
              </button>
              <button 
                className="px-4 py-2 bg-[#00a884] text-[#111b21] hover:bg-[#00c99f] rounded-full transition"
                onClick={() => {
                  setShowContactsConfirmation(false);
                  alert('Contacts permission granted. Syncing...');
                }}
              >
                Allow Access
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
