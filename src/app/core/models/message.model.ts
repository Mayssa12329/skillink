export interface ChatMessage {
  id?: any;
  conversationId: any;
  senderId: any;
  receiverId: any;
  senderName: string;
  receiverName: string;
  content: string;
  timestamp: Date;
  isRead: boolean;
  fileUrl?: string;
  fileName?: string;
  fileType?: string;
}

export interface Conversation {
  id?: any;
  participantIds: any[];
  participantNames: { [id: string]: string };
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: { [userId: string]: number };
}

export interface ConversationView {
  conversationId: string;
  otherUserId: string;
  otherUserName: string;
  lastMessage: string;
  lastMessageTime: Date;
  unreadCount: number;
}