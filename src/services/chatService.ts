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

export function getChatRoomId(userAId: string, userBId: string, jobId?: string): string {
  const sorted = [userAId, userBId].sort();
  return jobId ? `${sorted[0]}_${sorted[1]}_${jobId}` : `${sorted[0]}_${sorted[1]}`;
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

  const cleanText = params.text.trim().slice(0, 1000);
  if (!cleanText) return;

  const msgPayload = {
    roomId: params.roomId,
    senderId: user.uid,
    senderName: user.displayName || user.email || 'User',
    receiverId: params.recipientId.trim().slice(0, 128),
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
