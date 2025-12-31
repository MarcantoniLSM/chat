const FORUM_BASE_URL = "https://cpwtkysdvlbmnrwvmzpd.supabase.co/functions/v1/forum";
const MEDIA_BASE_URL = "https://cpwtkysdvlbmnrwvmzpd.supabase.co/functions/v1/media";
const ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNwd3RreXNkdmxibW5yd3ZtenBkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcxMTAxMjEsImV4cCI6MjA4MjY4NjEyMX0.2F513gTgz4OpT-2tLS25bWHWP23xm5ScTQ2k8wBOmnA";

const defaultHeaders = {
  "Authorization": `Bearer ${ANON_KEY}`,
  "apikey": ANON_KEY,
};

export interface Room {
  id: string;
  name: string;
  created_at: string;
}

export interface Message {
  id: string;
  room_id: string;
  nickname: string;
  type: "text" | "image" | "video" | "audio";
  content: string;
  created_at: string;
}

export interface MediaUploadResponse {
  id: string;
  url: string;
}

export async function fetchRooms(): Promise<Room[]> {
  const response = await fetch(`${FORUM_BASE_URL}/rooms`, {
    method: "GET",
    headers: defaultHeaders,
  });
  if (!response.ok) {
    throw new Error("Failed to fetch rooms");
  }
  return response.json();
}

export async function fetchMessages(roomId: string): Promise<Message[]> {
  const response = await fetch(`${FORUM_BASE_URL}/messages?room_id=${roomId}`, {
    method: "GET",
    headers: defaultHeaders,
  });
  if (!response.ok) {
    throw new Error("Failed to fetch messages");
  }
  return response.json();
}

export async function sendMessage(
  roomId: string,
  nickname: string,
  type: "text" | "image" | "video" | "audio",
  content: string
): Promise<void> {
  const response = await fetch(`${FORUM_BASE_URL}/messages`, {
    method: "POST",
    headers: {
      ...defaultHeaders,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      room_id: roomId,
      nickname,
      type,
      content,
    }),
  });
  if (!response.ok) {
    throw new Error("Failed to send message");
  }
}

export async function uploadMedia(file: File): Promise<MediaUploadResponse> {
  const formData = new FormData();
  formData.append("file", file);
  
  const response = await fetch(`${MEDIA_BASE_URL}`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${ANON_KEY}`,
      "apikey": ANON_KEY,
    },
    body: formData,
  });
  
  if (!response.ok) {
    throw new Error("Failed to upload media");
  }
  return response.json();
}

export function getMediaUrl(idOrUrl: string): string {
  if (idOrUrl.startsWith("http")) {
    return idOrUrl;
  }
  return `${MEDIA_BASE_URL}/${idOrUrl}`;
}
