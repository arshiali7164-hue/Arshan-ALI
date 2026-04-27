import React, { useState, useEffect, useRef } from 'react';
import { Camera } from 'lucide-react';
import { User } from '../types';

interface OnboardingProps {
  onComplete: (user: User) => void;
}

export function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState<'splash' | 'phone' | 'otp' | 'profile'>('splash');
  const [phone, setPhone] = useState('+91 ');
  const [otp, setOtp] = useState('');
  const [profile, setProfile] = useState({ name: '', about: 'Available' });
  const [avatar, setAvatar] = useState('https://api.dicebear.com/7.x/avataaars/svg?seed=Globe');
  const [phoneError, setPhoneError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (step === 'splash') {
      const timer = setTimeout(() => {
        setStep('phone');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [step]);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value;
    if (!val.startsWith('+91 ')) {
      val = '+91 ';
    }
    setPhone(val);
    setPhoneError('');
  };

  const handlePhoneSubmit = () => {
    const numberPart = phone.replace('+91 ', '').trim();
    if (numberPart.length !== 10 || !/^\d+$/.test(numberPart)) {
      setPhoneError('Please enter a valid 10-digit Indian mobile number');
      return;
    }
    setStep('otp');
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleComplete = () => {
    if (profile.name.trim()) {
      onComplete({
        id: 'me',
        name: profile.name,
        about: profile.about,
        mobileNumber: phone,
        avatar: avatar,
      });
    }
  };

  if (step === 'splash') {
    return (
      <div className="h-screen w-screen bg-[#111b21] flex flex-col items-center justify-center font-sans antialiased relative">
        <div className="w-24 h-24 bg-[#00a884] rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-[#00a884]/20">
          <span className="text-4xl text-white">M</span>
        </div>
        <h1 className="text-3xl font-light text-[#e9edef] tracking-wider">Mahraj Messenger</h1>
        
        <div className="absolute bottom-16 flex flex-col items-center gap-2">
          <span className="text-[#8696a0] text-sm tracking-widest uppercase">from</span>
          <span className="text-[#00a884] font-medium tracking-wide">MAHRAJ</span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen bg-[#111b21] flex flex-col items-center py-16 font-sans antialiased text-[#e9edef]">
      <div className="w-full max-w-md px-6">
        
        {step === 'phone' && (
          <div className="flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-2xl mb-8 text-center text-[#e9edef]">Verify your number</h2>
            <p className="text-[#8696a0] text-center mb-8 text-[15px]">
              Mahraj Messenger will send an SMS message to verify your phone number.
            </p>
            
            <div className="w-full flex flex-col gap-4">
              <input 
                type="text" 
                placeholder="Phone number" 
                value={phone}
                onChange={handlePhoneChange}
                className="bg-transparent border-b-2 border-[#00a884] px-2 py-2 text-center text-xl outline-none"
                autoFocus
              />
              {phoneError && <span className="text-red-500 text-sm text-center">{phoneError}</span>}
              <button 
                className="mt-8 bg-[#00a884] text-[#111b21] font-bold py-2.5 px-6 rounded-full hover:bg-[#00c298] transition-colors self-center disabled:opacity-50"
                onClick={handlePhoneSubmit}
                disabled={phone.length < 14}
              >
                Next
              </button>
            </div>
          </div>
        )}

        {step === 'otp' && (
          <div className="flex flex-col items-center animate-in fade-in slide-in-from-right-8 duration-300">
            <h2 className="text-2xl mb-6 text-center text-[#e9edef]">Verify {phone}</h2>
            <p className="text-[#8696a0] text-center mb-8 text-[15px]">
              Waiting to automatically detect an SMS sent to {phone}.
            </p>
            
            <div className="w-full flex flex-col gap-4">
              <input 
                type="text" 
                placeholder="- - - - - -" 
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="bg-transparent border-b-2 border-[#00a884] px-2 py-2 text-center text-2xl tracking-[0.5em] outline-none"
                maxLength={6}
                autoFocus
              />
              <span className="text-[#8696a0] text-sm text-center mt-4">Enter 6-digit code (any code works for demo)</span>
              
              <button 
                className="mt-8 bg-[#00a884] text-[#111b21] font-bold py-2.5 px-6 rounded-full hover:bg-[#00c298] transition-colors self-center disabled:opacity-50"
                onClick={() => setStep('profile')}
                disabled={otp.length !== 6}
              >
                Verify
              </button>
            </div>
          </div>
        )}

        {step === 'profile' && (
          <div className="flex flex-col items-center animate-in fade-in slide-in-from-right-8 duration-300">
            <h2 className="text-2xl mb-8 text-center text-[#e9edef]">Profile info</h2>
            <p className="text-[#8696a0] text-center mb-8 text-[15px]">
              Please provide your name and an optional profile photo.
            </p>
            
            <div className="relative group cursor-pointer mb-10" onClick={() => fileInputRef.current?.click()}>
              <img 
                src={avatar} 
                alt="Profile" 
                className="w-32 h-32 rounded-full object-cover border border-[#222d34]"
              />
              <div className="absolute inset-0 bg-black/60 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-8 h-8 text-white mb-2" />
                <span className="text-[10px] text-white uppercase text-center font-medium">Add Photo</span>
              </div>
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleAvatarChange}
              />
            </div>

            <div className="w-full flex flex-col gap-6">
              <div className="flex flex-col gap-1">
                <label className="text-sm text-[#00a884]">Name</label>
                <input 
                  type="text" 
                  placeholder="Type your name here" 
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="bg-transparent border-b-2 border-[#00a884] px-2 py-2 text-lg outline-none"
                  autoFocus
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm text-[#00a884]">About</label>
                <input 
                  type="text" 
                  placeholder="Available" 
                  value={profile.about}
                  onChange={(e) => setProfile({ ...profile, about: e.target.value })}
                  className="bg-transparent border-b border-[#222d34] focus:border-[#00a884] px-2 py-1 text-md outline-none transition-colors"
                />
              </div>
              
              <button 
                className="mt-8 bg-[#00a884] text-[#111b21] font-bold py-2.5 px-6 rounded-full hover:bg-[#00c298] transition-colors self-center disabled:opacity-50"
                onClick={handleComplete}
                disabled={!profile.name.trim()}
              >
                Next
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
