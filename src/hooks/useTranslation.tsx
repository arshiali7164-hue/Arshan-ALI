import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { GoogleGenAI } from '@google/genai';

const defaultTranslations: Record<string, string> = {
  "search_placeholder": "Search or start new chat",
  "no_chats": "No chats, contacts or messages found.",
  "app_language": "App Language",
  "current": "Current: ",
  "profile": "Profile",
  "your_name": "Your name",
  "name_desc": "This is not your username or pin. This name will be visible to your contacts.",
  "status": "Status",
  "mobile_number": "Mobile Number",
  "region": "Region",
  "type_message": "Type a message",
  "settings": "Settings",
  "change_photo": "Change Profile Photo",
  "add": "Add",
  "chats_tab": "CHATS",
  "status_tab": "STATUS",
  "calls_tab": "CALLS",
  "new_chat": "New chat",
  "contacts": "Contacts"
};

interface TranslationContextType {
  t: (key: keyof typeof defaultTranslations) => string;
  language: string;
  setLanguage: (lang: string) => void;
  isLoading: boolean;
}

const TranslationContext = createContext<TranslationContextType>({
  t: (key) => defaultTranslations[key] || key,
  language: 'English',
  setLanguage: () => {},
  isLoading: false,
});

const cache: Record<string, Record<string, string>> = {
  English: defaultTranslations
};

export function TranslationProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState('English');
  const [translations, setTranslations] = useState(defaultTranslations);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (language === 'English') {
      setTranslations(defaultTranslations);
      return;
    }

    if (cache[language]) {
      setTranslations(cache[language]);
      return;
    }

    const fetchTranslation = async () => {
      setIsLoading(true);
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const prompt = `Translate the following JSON string values into ${language}. Keep the exact same keys. Return ONLY valid JSON, no markdown formatting or backticks: \n\n${JSON.stringify(defaultTranslations, null, 2)}`;
        
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });

        const textRes = response.text?.replace(/```json/g, '').replace(/```/g, '').trim() || '{}';
        const parsed = JSON.parse(textRes);
        
        // Merge with defaults in case some keys are missing
        const newTranslations = { ...defaultTranslations, ...parsed };
        cache[language] = newTranslations;
        setTranslations(newTranslations);
      } catch (error) {
        console.error("Translation failed", error);
        // Fallback to english on error
        setTranslations(defaultTranslations);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTranslation();
  }, [language]);

  const t = (key: keyof typeof defaultTranslations) => {
    return translations[key] || defaultTranslations[key] || key;
  };

  return (
    <TranslationContext.Provider value={{ t, language, setLanguage, isLoading }}>
      {children}
    </TranslationContext.Provider>
  );
}

export function useTranslation() {
  return useContext(TranslationContext);
}
