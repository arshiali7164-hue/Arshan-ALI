import React from 'react';
import { ArrowLeft, Globe, Loader2 } from 'lucide-react';
import { useTranslation } from '../hooks/useTranslation';
import { LANGUAGES } from '../constants';

interface SettingsViewProps {
  onClose: () => void;
}

export function SettingsView({ onClose }: SettingsViewProps) {
  const { t, language, setLanguage, isLoading } = useTranslation();

  return (
    <div className="flex flex-col h-full bg-[#111b21]">
      <div className="flex items-center gap-6 bg-[#202c33] text-[#d1d7db] px-5 py-6 mt-10 shadow-sm">
        <ArrowLeft className="w-6 h-6 cursor-pointer" onClick={onClose} />
        <h1 className="text-xl font-medium">{t('settings')}</h1>
      </div>

      <div className="p-6">
        <div className="flex items-center gap-4 py-4 cursor-pointer hover:bg-[#202c33] px-4 rounded-lg relative">
          <Globe className="w-6 h-6 text-[#8696a0]" />
          <div className="flex flex-col flex-1">
             <span className="text-base text-[#e9edef]">{t('app_language')}</span>
             <span className="text-sm text-[#8696a0]">{t('current')}{language}</span>
             
             <select 
               className="bg-[#202c33] border border-[#2a3942] text-sm text-[#d1d7db] outline-none cursor-pointer mt-2 p-2 rounded"
               value={language}
               onChange={(e) => setLanguage(e.target.value)}
               disabled={isLoading}
             >
               {LANGUAGES.map(lang => (
                 <option key={lang} value={lang}>{lang}</option>
               ))}
             </select>
          </div>
          {isLoading && (
            <div className="absolute right-4 top-4">
               <Loader2 className="w-5 h-5 animate-spin text-[#00a884]" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
