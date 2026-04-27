import React, { useRef, useState, useEffect } from 'react';
import { Camera as CameraIcon, X, Check, RefreshCcw, Image as ImageIcon } from 'lucide-react';
import { cn } from '../lib/utils';

interface CameraViewProps {
  onCapture: (mediaUrl: string, type: 'image' | 'video', caption: string) => void;
  onClose: () => void;
}

export function CameraView({ onCapture, onClose }: CameraViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedMedia, setCapturedMedia] = useState<{ url: string; type: 'image' | 'video' } | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [caption, setCaption] = useState('');
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } else {
      setRecordingTime(0);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const startCamera = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Media devices API not supported');
      }

      // Try with both video and audio first
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err: any) {
        // If audio fails (e.g., no microphone), try just video
        if (err.name === 'NotFoundError' || err.message.includes('device not found')) {
          const videoOnlyStream = await navigator.mediaDevices.getUserMedia({ video: true });
          setStream(videoOnlyStream);
          if (videoRef.current) {
            videoRef.current.srcObject = videoOnlyStream;
          }
        } else {
          throw err;
        }
      }
    } catch (err) {
      console.warn("Error accessing camera, falling back to simulated capture:", err);
      // Fallback for demo if camera fails/blocked (no blocking alert)
      const fakeCanvas = document.createElement('canvas');
      fakeCanvas.width = 640; fakeCanvas.height = 480;
      const ctx = fakeCanvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#0b141a'; ctx.fillRect(0, 0, 640, 480);
        ctx.fillStyle = '#00a884'; ctx.font = '30px Inter';
        ctx.fillText('Simulated Camera Photo', 150, 240);
        setCapturedMedia({ url: fakeCanvas.toDataURL('image/jpeg'), type: 'image' });
      }
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const takePhoto = () => {
    if (!videoRef.current || !stream) return;
    
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setCapturedMedia({ url: dataUrl, type: 'image' });
      stopCamera();
    }
  };

  const startRecording = () => {
    if (!stream) return;
    setIsRecording(true);
    chunksRef.current = [];
    const mediaRecorder = new MediaRecorder(stream);
    mediaRecorderRef.current = mediaRecorder;

    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      setCapturedMedia({ url, type: 'video' });
      stopCamera();
    };

    mediaRecorder.start();
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const isVideo = file.type.startsWith('video/');
      const url = URL.createObjectURL(file);
      setCapturedMedia({ url, type: isVideo ? 'video' : 'image' });
      stopCamera();
    }
  };

  if (capturedMedia) {
    return (
      <div className="absolute inset-0 bg-black z-[100] flex flex-col items-center justify-center">
        {capturedMedia.type === 'image' ? (
          <img src={capturedMedia.url} className="w-full h-full object-contain" alt="Captured" />
        ) : (
          <video src={capturedMedia.url} className="w-full h-full object-contain" controls autoPlay loop />
        )}
        
        <div className="absolute bottom-0 inset-x-0 p-6 flex flex-col justify-between items-center bg-gradient-to-t from-black/80 via-black/40 to-transparent">
          <input 
            type="text"
            placeholder="Add a caption..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="w-full bg-[#202c33]/80 mb-6 rounded-full px-4 py-3 text-white placeholder-white/70 outline-none backdrop-blur-sm"
          />
          <div className="flex justify-between items-center w-full">
            <button 
              className="text-white flex flex-col items-center gap-2 transition"
              onClick={() => { setCapturedMedia(null); setCaption(''); startCamera(); }}
            >
              <div className="bg-white/20 p-4 rounded-full backdrop-blur-md hover:bg-white/30 transition">
                <RefreshCcw className="w-6 h-6" />
              </div>
              <span className="text-sm shadow-black drop-shadow-md">Retake</span>
            </button>
            
            <button 
              className="text-white flex flex-col items-center gap-2 transition"
              onClick={() => { onCapture(capturedMedia.url, capturedMedia.type, caption); onClose(); }}
            >
              <div className="bg-[#00a884] p-4 rounded-full hover:bg-[#00c298] transition shadow-lg">
                <Check className="w-6 h-6" />
              </div>
              <span className="text-sm shadow-black drop-shadow-md">Use Media</span>
            </button>
          </div>
        </div>
        
        <button className="absolute top-6 left-6 text-white p-2 bg-black/50 rounded-full" onClick={onClose}>
          <X className="w-6 h-6" />
        </button>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 bg-black z-[100]">
      <video 
        ref={videoRef} 
        className="w-full h-full object-cover" 
        autoPlay 
        playsInline 
        muted 
      />
      
      <button className="absolute top-6 left-6 text-white p-2 bg-black/50 rounded-full backdrop-blur-md" onClick={onClose}>
        <X className="w-6 h-6" />
      </button>

      {isRecording && (
        <div className="absolute top-6 inset-x-0 flex justify-center">
           <div className="bg-red-500/80 text-white px-3 py-1 rounded-full flex items-center gap-2 text-sm backdrop-blur-md">
             <div className="w-2 h-2 rounded-full bg-white animate-pulse"></div>
             {formatTime(recordingTime)}
           </div>
        </div>
      )}

      <div className="absolute bottom-0 inset-x-0 pb-10 flex justify-center items-end h-32 bg-gradient-to-t from-black/80 to-transparent gap-16">
        <div className="absolute left-8 bottom-12">
          <button 
            className="w-12 h-12 bg-black/40 rounded-full flex items-center justify-center backdrop-blur-md hover:bg-black/60 transition text-white"
            onClick={() => fileInputRef.current?.click()}
          >
            <ImageIcon className="w-6 h-6" />
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleGalleryUpload} 
            className="hidden" 
            accept="image/*,video/*"
          />
        </div>
        <div className="relative flex items-center justify-center">
          <button 
            className={cn(
              "rounded-full border-4 flex items-center justify-center transition-all bg-transparent",
               isRecording ? "border-red-500 w-20 h-20" : "border-white w-20 h-20"
            )}
            onClick={takePhoto}
            onPointerDown={(e) => {
              // start recording on long press? Let's just use two distinct buttons for simplicity or toggle.
              // Actually, a simple tap for photo, long press for video is standard but hard to implement robustly quickly.
              // Let's use a "tap to record" or "tap to snap" toggle.
            }}
          >
           <div className={cn("rounded-full transition-all", isRecording ? "w-8 h-8 bg-red-500 rounded-lg" : "w-16 h-16 bg-white")}></div>
          </button>
        </div>
      </div>
      
      <div className="absolute bottom-4 inset-x-0 flex justify-center gap-8 text-white text-sm">
        <button onClick={takePhoto} className="drop-shadow-md py-1 px-3 rounded-full bg-black/30 backdrop-blur-sm">Photo</button>
        <button className={cn("drop-shadow-md py-1 px-3 rounded-full backdrop-blur-sm transition-colors", isRecording ? "text-red-500 bg-white/20" : "bg-black/30")}
          onClick={isRecording ? stopRecording : startRecording}
        >
          {isRecording ? "Stop Video" : "Video"}
        </button>
      </div>
    </div>
  );
}
