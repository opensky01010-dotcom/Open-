import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
  limit,
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { ChatMessage } from '../types';

function cleanParticipantSegment(raw: string, fallback: string): string {
  const cleaned = String(raw || '')
    .replace(/[^a-zA-Z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 64);
  return cleaned.length >= 2 ? cleaned : fallback;
}

export function getChatRoomId(userAId: string, userBId: string, jobId?: string): string {
  const segA = cleanParticipantSegment(userAId, 'usera');
  const segB = cleanParticipantSegment(userBId, 'userb');
  const sorted = [segA, segB].sort();
  if (!jobId) return `${sorted[0]}_${sorted[1]}`;
  const cleanJobId = String(jobId)
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 56);
  return cleanJobId ? `${sorted[0]}_${sorted[1]}_${cleanJobId}`.slice(0, 192) : `${sorted[0]}_${sorted[1]}`;
}

export async function sendChatMessage(params: {
  roomId: string;
  recipientId: string;
  recipientName: string;
  jobTitle: string;
  text: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Sign in required to send chat messages.');

  const cleanRecipientId = cleanParticipantSegment(params.recipientId, '');
  if (!cleanRecipientId) {
    throw new Error('Recipient ID is missing.');
  }
  if (cleanRecipientId === user.uid) {
    throw new Error('Cannot send chat messages to your own account.');
  }

  const cleanText = params.text.trim().slice(0, 1000);
  if (!cleanText) return;

  const msgPayload = {
    roomId: params.roomId.slice(0, 192),
    senderId: user.uid,
    senderName: (user.displayName || user.email || 'User').trim().slice(0, 100),
    receiverId: cleanRecipientId.slice(0, 128),
    jobTitle: params.jobTitle.trim().slice(0, 120),
    text: cleanText,
    createdAt: serverTimestamp(),
  };

  try {
    await addDoc(collection(db, 'chats', params.roomId, 'messages'), msgPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `chats/${params.roomId}/messages`);
  }
}

export function subscribeToChatMessages(
  roomId: string,
  onMessages: (msgs: ChatMessage[]) => void,
  onError?: (err: Error) => void
): () => void {
  try {
    const q = query(
      collection(db, 'chats', roomId, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(100)
    );

    return onSnapshot(
      q,
      (snapshot) => {
        const list: ChatMessage[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          const rawDate = data.createdAt?.toDate ? data.createdAt.toDate() : new Date();
          const timeStr = rawDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const dateStr = rawDate.toLocaleDateString([], { month: 'short', day: 'numeric' });

          list.push({
            id: docSnap.id,
            senderId: data.senderId,
            receiverId: data.receiverId,
            text: data.text,
            timestamp: timeStr,
            date: dateStr,
          });
        });
        onMessages(list);
      },
      (error) => {
        if (onError) onError(error as Error);
      }
    );
  } catch (error) {
    if (onError) onError(error as Error);
    return () => {};
  }
}
