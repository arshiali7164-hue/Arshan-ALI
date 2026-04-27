import React, { useRef, useState } from 'react';
import { ArrowLeft, Camera, Edit2, Check } from 'lucide-react';
import { User } from '../types';
import { useTranslation } from '../hooks/useTranslation';

interface ProfileSettingsProps {
  user: User;
  onUpdate: (user: User) => void;
  onClose: () => void;
}

export function ProfileSettings({ user, onUpdate, onClose }: ProfileSettingsProps) {
  const { t } = useTranslation();
  const [editingField, setEditingField] = useState<'name' | 'mobileNumber' | 'region' | 'status' | 'about' | 'gender' | null>(null);
  const [formData, setFormData] = useState({
    name: user.name,
    mobileNumber: user.mobileNumber || '',
    region: user.region || '',
    status: user.status || '',
    about: user.about || '',
    gender: user.gender || ''
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = (field: string) => {
    onUpdate({ ...user, ...formData });
    setEditingField(null);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdate({ ...user, avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const FieldEditor = ({ label, value, field }: { label: string, value: string, field: 'name' | 'mobileNumber' | 'region' | 'status' | 'about' }) => {
    const isEditing = editingField === field;

    return (
      <div className="bg-[#111b21] px-7 py-3.5 mb-2">
        <label className="text-[#00a884] text-[13px] font-medium mb-2 block">{label}</label>
        <div className="flex items-center justify-between">
          {isEditing ? (
            <div className="flex-1 flex items-center border-b-2 border-[#00a884] pb-1">
              <input 
                type="text" 
                value={formData[field]}
                onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                className="bg-transparent text-[16px] text-[#e9edef] w-full outline-none"
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && handleSave(field)}
              />
              <button onClick={() => handleSave(field)} className="ml-2 p-1">
                <Check className="w-5 h-5 text-[#00a884]" />
              </button>
            </div>
          ) : (
            <>
              <span className="text-[16px] text-[#e9edef]">{value || `${t('add')} ${label}`}</span>
              <button onClick={() => setEditingField(field)} className="p-1">
                <Edit2 className="w-5 h-5 text-[#8696a0]" />
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-[#111b21]">
      <div className="h-[108px] bg-[#202c33] flex items-end px-5 pb-4 shrink-0">
        <div className="flex items-center gap-6 text-[#e9edef]">
          <button onClick={onClose} className="hover:bg-white/10 p-1.5 rounded-full transition">
            <ArrowLeft className="w-6 h-6 font-bold" />
          </button>
          <h1 className="text-[19px] font-medium">{t('profile')}</h1>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        <div className="flex justify-center py-7">
          <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            <img 
              src={user.avatar} 
              alt="Profile" 
              className="w-[200px] h-[200px] rounded-full object-cover"
            />
            <div className="absolute inset-0 bg-black/60 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera className="w-7 h-7 text-white mb-2" />
              <span className="text-[12px] text-white uppercase text-center w-24">{t('change_photo')}</span>
            </div>
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              ref={fileInputRef}
              onChange={handleAvatarChange}
            />
          </div>
        </div>

        <FieldEditor label={t('name')} value={user.name} field="name" />
        <div className="px-7 py-4 text-[13px] text-[#8696a0]">
          {t('name_desc')}
        </div>

        <FieldEditor label="Bio" value={user.about || ''} field="about" />
        <FieldEditor label={t('status')} value={user.status || ''} field="status" />
        <FieldEditor label={t('mobile_number')} value={user.mobileNumber || ''} field="mobileNumber" />
        <FieldEditor label={t('region')} value={user.region || ''} field="region" />

        <div className="bg-[#111b21] px-7 py-3.5 mb-2">
          <label className="text-[#00a884] text-[13px] font-medium mb-2 block">Gender</label>
          <div className="flex items-center justify-between">
            {editingField === 'gender' ? (
              <div className="flex-1 flex items-center border-b-2 border-[#00a884] pb-1">
                <select 
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })}
                  className="bg-transparent text-[16px] text-[#e9edef] w-full outline-none"
                >
                  <option value="" className="bg-[#111b21]">Select</option>
                  <option value="male" className="bg-[#111b21]">Male</option>
                  <option value="female" className="bg-[#111b21]">Female</option>
                  <option value="transgender" className="bg-[#111b21]">Transgender</option>
                </select>
                <button onClick={() => handleSave('gender')} className="ml-2 p-1">
                  <Check className="w-5 h-5 text-[#00a884]" />
                </button>
              </div>
            ) : (
              <>
                <span className="text-[16px] text-[#e9edef] capitalize">{user.gender || 'Add Gender'}</span>
                <button onClick={() => setEditingField('gender')} className="p-1">
                  <Edit2 className="w-5 h-5 text-[#8696a0]" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
