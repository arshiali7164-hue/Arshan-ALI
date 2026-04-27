import { Chat, User } from './types';

export const ME: User = {
  id: 'me',
  name: 'Arshi Ali',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Arshi',
  mobileNumber: '+1 234 567 8900',
  region: 'United States',
  about: 'Available',
};

export const MOCK_CHATS: Chat[] = [
  {
    id: 'ai-bot',
    participant: {
      id: 'ai-bot',
      name: 'Mahraj Helpers AI',
      avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Mahraj',
      status: 'Chat with me anytime!',
      isOnline: true,
    },
    messages: [
      {
        id: 'm1',
        senderId: 'ai-bot',
        text: 'Hello! I am Mahraj Helpers AI. How can I help you today?',
        timestamp: new Date(Date.now() - 3600000),
        status: 'read',
      },
    ],
    unreadCount: 0,
  },
  {
    id: '2',
    participant: {
      id: 'u2',
      name: 'John Doe',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
      status: 'Available',
      isOnline: false,
      lastSeen: new Date(Date.now() - 86400000),
    },
    messages: [
      {
        id: 'm2',
        senderId: 'u2',
        text: 'Hey, did you see the update?',
        timestamp: new Date(Date.now() - 7200000),
        status: 'read',
      },
      {
        id: 'm3',
        senderId: 'me',
        text: 'Not yet, what happened?',
        timestamp: new Date(Date.now() - 7100000),
        status: 'read',
      },
    ],
    unreadCount: 2,
  },
  {
    id: '3',
    participant: {
      id: 'u3',
      name: 'Jane Smith',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jane',
      status: 'Busy',
      isOnline: true,
    },
    messages: [
      {
        id: 'm4',
        senderId: 'u3',
        text: 'Lunch later?',
        timestamp: new Date(Date.now() - 1800000),
        status: 'delivered',
      },
    ],
    unreadCount: 1,
  },
];

export const LANGUAGES = [
  "Afrikaans", "Albanian", "Amharic", "Arabic", "Armenian", "Assamese", "Aymara", "Azerbaijani",
  "Bambara", "Basque", "Belarusian", "Bengali", "Bhojpuri", "Bosnian", "Bulgarian", "Catalan",
  "Cebuano", "Chichewa", "Chinese (Simplified)", "Chinese (Traditional)", "Corsican", "Croatian",
  "Czech", "Danish", "Dhivehi", "Dogri", "Dutch", "English", "Esperanto", "Estonian", "Ewe",
  "Filipino", "Finnish", "French", "Frisian", "Galician", "Georgian", "German", "Greek",
  "Guarani", "Gujarati", "Haitian Creole", "Hausa", "Hawaiian", "Hebrew", "Hindi", "Hmong",
  "Hungarian", "Icelandic", "Igbo", "Ilocano", "Indonesian", "Irish", "Italian", "Japanese",
  "Javanese", "Kannada", "Kazakh", "Khmer", "Kinyarwanda", "Konkani", "Korean", "Krio",
  "Kurdish (Kurmanji)", "Kurdish (Sorani)", "Kyrgyz", "Lao", "Latin", "Latvian", "Lingala",
  "Lithuanian", "Luganda", "Luxembourgish", "Macedonian", "Maithili", "Malagasy", "Malay",
  "Malayalam", "Maltese", "Maori", "Marathi", "Meiteilon (Manipuri)", "Mizo", "Mongolian",
  "Myanmar (Burmese)", "Nepali", "Norwegian", "Odia (Oriya)", "Oromo", "Pashto", "Persian",
  "Polish", "Portuguese", "Punjabi", "Quechua", "Romanian", "Russian", "Samoan", "Sanskrit",
  "Scots Gaelic", "Sepedi", "Serbian", "Sesotho", "Shona", "Sindhi", "Sinhala", "Slovak",
  "Slovenian", "Somali", "Spanish", "Sundanese", "Swahili", "Swedish", "Tajik", "Tamil",
  "Tatar", "Telugu", "Thai", "Tigrinya", "Tsonga", "Turkish", "Turkmen", "Twi", "Ukrainian",
  "Urdu", "Uyghur", "Uzbek", "Vietnamese", "Welsh", "Xhosa", "Yiddish", "Yoruba", "Zulu"
];

export const EMOJIS = [
  "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣", "🥲", "☺️", "😊", "😇", "🙂", "🙃", "😉", "😌", "😍", "🥰", "😘", "😗",
  "😙", "😚", "😋", "😛", "😝", "😜", "🤪", "🤨", "🧐", "🤓", "😎", "🥸", "🤩", "🥳", "😏", "😒", "😞", "😔", "😟", "😕",
  "🙁", "☹️", "😣", "😖", "😫", "😩", "🥺", "😢", "😭", "😮‍💨", "😤", "😠", "😡", "🤬", "🤯", "😳", "🥵", "🥶", "😱", "😨",
  "😰", "😥", "😓", "🤫", "🤭", "🥱", "🤗", "🫣", "🤔", "🫡", "🤐", "🤨", "😐", "😑", "😶", "😶‍🌫️", "😏", "😒", "🙄", "😬",
  "😮", "😯", "😲", "🥱", "😴", "🤤", "😪", "😵", "😵‍💫", "🤐", "🥴", "🤢", "🤮", "🤧", "😷", "🤒", "🤕", "🤑", "🤠", "😈",
  "👿", "👹", "👺", "🤡", "💩", "👻", "💀", "☠️", "👽", "👾", "🤖", "🎃", "😺", "😸", "😹", "😻", "😼", "😽", "🙀", "😿"
];
