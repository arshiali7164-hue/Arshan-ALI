import { useState, useCallback, useEffect } from 'react';
import { Chat, Message } from '../types';
import { MOCK_CHATS, ME } from '../constants';
import { GoogleGenAI } from '@google/genai';

export function useChat() {
  const [chats, setChats] = useState<Chat[]>(MOCK_CHATS);
  const [activeChatId, setActiveChatId] = useState<string | null>(MOCK_CHATS[0].id);
  const [isTyping, setIsTyping] = useState(false);

  const activeChat = chats.find((c) => c.id === activeChatId) || null;

  const sendMessage = useCallback(async (text: string, mediaInfo?: { mediaUrl: string; type: 'image' | 'video' | 'audio' | 'document'; fileName?: string }) => {
    if (!activeChatId || (!text.trim() && !mediaInfo)) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: ME.id,
      text,
      timestamp: new Date(),
      status: 'sent',
      ...mediaInfo
    };

    setChats((prev) =>
      prev.map((chat) => {
        if (chat.id === activeChatId) {
          return {
            ...chat,
            messages: [...chat.messages, newMessage],
          };
        }
        return chat;
      })
    );

    // AI logic if active chat is the bot
    if (activeChat?.participant.id === 'ai-bot' && text.trim()) {
      setIsTyping(true);
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-pro-preview',
          contents: text,
          config: {
            systemInstruction: "You are Mahraj Helpers AI, an intelligent and helpful assistant embedded within Mahraj Messenger. Keep responses relatively brief, friendly, and helpful. You can understand multiple languages.",
          }
        });

        const replyText = response.text || "I'm sorry, I couldn't understand that.";
        
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          senderId: 'ai-bot',
          text: replyText,
          timestamp: new Date(),
          status: 'read',
        };

        setChats((prev) =>
          prev.map((chat) => {
            if (chat.id === activeChatId) {
              return {
                ...chat,
                messages: [...chat.messages, aiMessage],
              };
            }
            return chat;
          })
        );
      } catch (error) {
        console.error('AI Error:', error);
      } finally {
        setIsTyping(false);
      }
    }
  }, [activeChatId, activeChat?.participant.id]);

  const selectChat = (id: string) => {
    setActiveChatId(id);
    setChats((prev) =>
      prev.map((chat) => (chat.id === id ? { ...chat, unreadCount: 0 } : chat))
    );
  };

  const reactToMessage = useCallback((chatId: string, messageId: string, emoji: string) => {
    setChats((prev) => prev.map(chat => {
      if (chat.id !== chatId) return chat;
      
      const newMessages = chat.messages.map(msg => {
        if (msg.id !== messageId) return msg;
        
        const reactions = msg.reactions ? { ...msg.reactions } : {};
        const userReactions = reactions[emoji] || [];
        
        if (userReactions.includes(ME.id)) {
          reactions[emoji] = userReactions.filter(id => id !== ME.id);
          if (reactions[emoji].length === 0) {
            delete reactions[emoji];
          }
        } else {
          // Add reaction
          // remove user from other emojis so they only have one if preferred?
          // WhatsApp allows multiple. We'll allow multiple or maybe toggle it.
          reactions[emoji] = [...userReactions, ME.id];
        }

        return { ...msg, reactions };
      });

      return { ...chat, messages: newMessages };
    }));
  }, []);

  const setChatWallpaper = useCallback((chatId: string, url: string) => {
    setChats((prev) => prev.map(chat => 
      chat.id === chatId ? { ...chat, wallpaper: url } : chat
    ));
  }, []);

  return {
    chats,
    activeChat,
    isTyping,
    sendMessage,
    selectChat,
    reactToMessage,
    setChatWallpaper,
  };
}
