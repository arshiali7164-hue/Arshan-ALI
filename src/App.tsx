// App.tsx
import React, { useState, useEffect } from 'react';
import { useChat } from './hooks/useChat';
import { Sidebar } from './components/Sidebar';
import { ChatView } from './components/ChatView';
import { ProfileSettings } from './components/ProfileSettings';
import { StatusView } from './components/StatusView';
import { SettingsView } from './components/SettingsView';
import { ContactsView } from './components/ContactsView';
import { CallsView } from './components/CallsView';
import { CameraView } from './components/CameraView';
import { ActiveCallView } from './components/ActiveCallView';
import { Onboarding } from './components/Onboarding';
import { ME } from './constants';
import { User } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Globe } from 'lucide-react';
import { cn } from './lib/utils';

export default function App() {
  const { chats, activeChat, isTyping, sendMessage, selectChat, reactToMessage, setChatWallpaper } = useChat();
  const [showChatOnMobile, setShowChatOnMobile] = useState(false);
  const [currentUser, setCurrentUser] = useState<User>(ME);
  const [showProfileSettings, setShowProfileSettings] = useState(false);
  const [showStatusView, setShowStatusView] = useState(false);
  const [showCallsView, setShowCallsView] = useState(false);
  const [showSettingsView, setShowSettingsView] = useState(false);
  const [showContactsView, setShowContactsView] = useState(false);
  const [showSidebarCamera, setShowSidebarCamera] = useState(false);
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);
  const [activeCall, setActiveCall] = useState<{ contact: User; type: 'video' | 'audio' } | null>(null);

  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const handleSelectChat = (id: string) => {
    selectChat(id);
    setShowChatOnMobile(true);
  };

  const handleCompleteOnboarding = (user: User) => {
    setCurrentUser(user);
    setIsOnboardingComplete(true);
  };

  const minSwipeDistance = 50;
  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleSidebarCameraCapture = (mediaUrl: string, type: 'image' | 'video', caption: string) => {
    alert(`Status added: ${caption || 'No caption'}`);
    setShowSidebarCamera(false);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEndEvent = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
       // Swiping left (Chats -> Status -> Calls)
       if (!showStatusView && !showCallsView && !showProfileSettings && !showSettingsView && !showContactsView) {
         setShowStatusView(true);
       } else if (showStatusView) {
         setShowStatusView(false);
         setShowCallsView(true);
       }
    }

    if (isRightSwipe) {
       // Swiping right (Calls -> Status -> Chats)
       if (showCallsView) {
         setShowCallsView(false);
         setShowStatusView(true);
       } else if (showStatusView) {
         setShowStatusView(false);
       } else if (showProfileSettings) {
         setShowProfileSettings(false);
       } else if (showSettingsView) {
         setShowSettingsView(false);
       } else if (showContactsView) {
         setShowContactsView(false);
       }
    }
  };

  if (!isOnboardingComplete) {
    return <Onboarding onComplete={handleCompleteOnboarding} />;
  }

  return (
    <div className="h-screen w-screen bg-[#111b21] flex items-center justify-center overflow-hidden font-sans text-[#e9edef] antialiased select-none">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full h-full md:max-w-[1600px] md:max-h-[900px] flex shadow-2xl bg-[#0b141a] md:m-4 md:rounded-lg overflow-hidden relative"
      >
        {/* Sidebar Space */}
        <div 
          className={cn(
            "w-full md:w-[30%] lg:w-[25%] shrink-0 h-full border-r border-[#222d34] bg-[#111b21] relative overflow-hidden",
            showChatOnMobile ? "hidden md:block" : "block"
          )}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEndEvent}
        >
          {/* Main Sidebar */}
          <div className={cn("absolute inset-0 transition-transform duration-300 z-10", 
            showProfileSettings || showStatusView || showCallsView || showSettingsView || showContactsView ? "-translate-x-full" : "translate-x-0"
          )}>
            <Sidebar 
              chats={chats} 
              activeChatId={activeChat?.id || null} 
              onSelectChat={handleSelectChat} 
              currentUser={currentUser}
              onAvatarClick={() => setShowProfileSettings(true)}
              onStatusClick={() => setShowStatusView(true)}
              onCallsClick={() => setShowCallsView(true)}
              onSettingsClick={() => setShowSettingsView(true)}
              onNewChatClick={() => setShowContactsView(true)}
              onCameraClick={() => setShowSidebarCamera(true)}
            />
          </div>

          {/* Profile Settings Drawer */}
          <div className={cn("absolute inset-0 transition-transform duration-300 z-20", 
            showProfileSettings ? "translate-x-0" : "-translate-x-full"
          )}>
            <ProfileSettings 
              user={currentUser} 
              onUpdate={setCurrentUser} 
              onClose={() => setShowProfileSettings(false)} 
            />
          </div>

          {/* Status View Drawer */}
          <div className={cn("absolute inset-0 transition-transform duration-300 z-30 bg-[#111b21]", 
            showStatusView ? "translate-x-0" : "-translate-x-full"
          )}>
            <StatusView 
              user={currentUser} 
              onClose={() => setShowStatusView(false)} 
            />
          </div>

          {/* Settings View Drawer */}
          <div className={cn("absolute inset-0 transition-transform duration-300 z-40 bg-[#111b21]", 
            showSettingsView ? "translate-x-0" : "-translate-x-full"
          )}>
            <SettingsView 
              onClose={() => setShowSettingsView(false)} 
            />
          </div>

          {/* Calls View Drawer */}
          <div className={cn("absolute inset-0 transition-transform duration-300 z-50 bg-[#111b21]", 
            showCallsView ? "translate-x-0" : "-translate-x-full"
          )}>
            <CallsView 
              chats={chats}
              onClose={() => setShowCallsView(false)} 
              onCall={(chatId, type) => {
                const chat = chats.find(c => c.id === chatId);
                if (chat) setActiveCall({ contact: chat.participant, type });
              }}
            />
          </div>

          {/* Contacts View Drawer */}
          <div className={cn("absolute inset-0 transition-transform duration-300 z-50 bg-[#111b21]", 
            showContactsView ? "translate-x-0" : "-translate-x-full"
          )}>
            <ContactsView 
              chats={chats}
              onClose={() => setShowContactsView(false)}
              onSelectContact={handleSelectChat}
            />
          </div>

          {showSidebarCamera && (
            <div className="absolute inset-0 z-[60]">
              <CameraView 
                onCapture={handleSidebarCameraCapture} 
                onClose={() => setShowSidebarCamera(false)} 
              />
            </div>
          )}
        </div>

        {/* Chat Area */}
        <div className={cn(
          "flex-1 h-full relative",
          showChatOnMobile ? "block" : "hidden md:block"
        )}>
          {showChatOnMobile && (
            <button 
              onClick={() => setShowChatOnMobile(false)}
              className="md:hidden absolute top-[10px] left-2 z-20 p-2 bg-[#202c33]/50 hover:bg-[#202c33] rounded-full transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-[#e9edef]" />
            </button>
          )}
          <ChatView 
            chat={activeChat} 
            sendMessage={sendMessage} 
            isTyping={isTyping} 
            reactToMessage={reactToMessage}
            setChatWallpaper={setChatWallpaper}
            onCall={(contact, type) => setActiveCall({ contact, type })}
          />
        </div>
      </motion.div>

      {/* Active Call Overlay */}
      {activeCall && (
        <ActiveCallView 
          contact={activeCall.contact} 
          type={activeCall.type} 
          onEndCall={() => setActiveCall(null)} 
        />
      )}
    </div>
  );
}
