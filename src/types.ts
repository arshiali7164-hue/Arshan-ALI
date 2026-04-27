export interface User {
  id: string;
  name: string;
  avatar: string;
  status?: string;
  isOnline?: boolean;
  lastSeen?: Date | string;
  mobileNumber?: string;
  region?: string;
  about?: string;
  gender?: 'male' | 'female' | 'transgender';
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: Date;
  status: 'sent' | 'delivered' | 'read';
  type?: 'text' | 'image' | 'video' | 'audio' | 'document';
  mediaUrl?: string;
  fileName?: string;
  fileSize?: string;
  reactions?: Record<string, string[]>; // Map of emoji to array of user IDs
}

export interface StatusUpdate {
  id: string;
  mediaUrl: string;
  type: 'image' | 'video';
  caption?: string;
  timestamp: string;
  viewed: boolean;
}

export interface UserStatus {
  user: User;
  updates: StatusUpdate[];
}

export interface Chat {
  id: string;
  participant: User;
  messages: Message[];
  unreadCount: number;
  wallpaper?: string;
}
