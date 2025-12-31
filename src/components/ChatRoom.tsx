import { useEffect, useState, useRef } from "react";
import { ArrowLeft, Send, Loader2, Image, Video, Music, AlertCircle, Paperclip } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fetchMessages, sendMessage, uploadMedia, getMediaUrl, Message, Room } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface ChatRoomProps {
  room: Room;
  nickname: string;
  onBack: () => void;
}

export function ChatRoom({ room, nickname, onBack }: ChatRoomProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const loadMessages = async () => {
    try {
      const data = await fetchMessages(room.id);
      setMessages(data);
      setError("");
    } catch (err) {
      setError("Erro ao carregar mensagens");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
    
    const interval = setInterval(loadMessages, 5000);
    
    return () => clearInterval(interval);
  }, [room.id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = newMessage.trim();
    
    if (!content) return;
    
    setSending(true);
    try {
      await sendMessage(room.id, nickname, "text", content);
      setNewMessage("");
      await loadMessages();
      toast({
        title: "Mensagem enviada",
        description: "Sua mensagem foi publicada com sucesso.",
      });
    } catch (err) {
      toast({
        title: "Erro ao enviar",
        description: "Não foi possível enviar a mensagem. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  };

  const getMediaType = (file: File): "image" | "video" | "audio" | null => {
    if (file.type.startsWith("image/")) return "image";
    if (file.type.startsWith("video/")) return "video";
    if (file.type.startsWith("audio/")) return "audio";
    return null;
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const mediaType = getMediaType(file);
    if (!mediaType) {
      toast({
        title: "Tipo de arquivo inválido",
        description: "Envie apenas imagens, vídeos ou áudios.",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    try {
      // 1. Upload media to get URL
      const mediaResponse = await uploadMedia(file);
      
      // 2. Send message with media URL
      await sendMessage(room.id, nickname, mediaType, mediaResponse.url);
      await loadMessages();
      
      toast({
        title: "Mídia enviada",
        description: `${mediaType === "image" ? "Imagem" : mediaType === "video" ? "Vídeo" : "Áudio"} publicado com sucesso.`,
      });
    } catch (err) {
      toast({
        title: "Erro ao enviar mídia",
        description: "Não foi possível enviar o arquivo. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const renderMessageContent = (message: Message) => {
    switch (message.type) {
      case "image":
        return (
          <img
            src={getMediaUrl(message.content)}
            alt="Imagem"
            className="max-w-full max-h-64 rounded-lg mt-2"
            loading="lazy"
          />
        );
      case "video":
        return (
          <video
            src={getMediaUrl(message.content)}
            controls
            className="max-w-full max-h-64 rounded-lg mt-2"
          />
        );
      case "audio":
        return (
          <audio
            src={getMediaUrl(message.content)}
            controls
            className="w-full mt-2"
          />
        );
      default:
        return <p className="text-foreground break-words">{message.content}</p>;
    }
  };

  const getMessageTypeIcon = (type: Message["type"]) => {
    switch (type) {
      case "image":
        return <Image className="w-4 h-4 text-primary" />;
      case "video":
        return <Video className="w-4 h-4 text-primary" />;
      case "audio":
        return <Music className="w-4 h-4 text-primary" />;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Carregando mensagens...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card/95 backdrop-blur border-b border-border p-4">
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="hover:bg-secondary"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1 min-w-0">
            <h1 className="font-semibold text-foreground truncate">{room.name}</h1>
            <p className="text-sm text-muted-foreground">
              Conectado como <span className="text-primary font-mono">{nickname}</span>
            </p>
          </div>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
        <div className="max-w-3xl mx-auto space-y-4">
          {error && (
            <div className="flex items-center gap-2 text-destructive bg-destructive/10 p-3 rounded-lg">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          )}
          
          {messages.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground animate-fade-in">
              <p>Nenhuma mensagem ainda.</p>
              <p className="text-sm">Seja o primeiro a enviar!</p>
            </div>
          ) : (
            messages.map((message, index) => {
              const isOwn = message.nickname === nickname;
              return (
                <div
                  key={message.id}
                  className={`flex ${isOwn ? "justify-end" : "justify-start"} animate-fade-in`}
                  style={{ animationDelay: `${Math.min(index * 20, 200)}ms` }}
                >
                  <div
                    className={`max-w-[80%] md:max-w-[60%] ${
                      isOwn
                        ? "bg-primary/20 border-primary/30"
                        : "bg-card border-border"
                    } border rounded-lg p-3`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`text-sm font-mono font-semibold ${
                          isOwn ? "text-primary" : "text-muted-foreground"
                        }`}
                      >
                        {message.nickname}
                      </span>
                      {getMessageTypeIcon(message.type)}
                      <span className="text-xs text-muted-foreground/60">
                        {new Date(message.created_at).toLocaleTimeString("pt-BR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    {renderMessageContent(message)}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="sticky bottom-0 bg-card/95 backdrop-blur border-t border-border p-4">
        <form onSubmit={handleSend} className="max-w-3xl mx-auto flex gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*,audio/*"
            onChange={handleFileSelect}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading || sending}
            className="h-12 w-12 border-border hover:bg-secondary hover:border-primary transition-all"
            title="Enviar mídia"
          >
            {uploading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Paperclip className="w-5 h-5" />
            )}
          </Button>
          <Input
            type="text"
            placeholder="Digite sua mensagem..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            disabled={sending || uploading}
            className="flex-1 h-12 bg-secondary border-border focus:border-primary font-mono"
            maxLength={1000}
          />
          <Button
            type="submit"
            disabled={!newMessage.trim() || sending || uploading}
            className="h-12 px-6 bg-primary text-primary-foreground hover:bg-primary/90 glow-primary transition-all"
          >
            {sending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
