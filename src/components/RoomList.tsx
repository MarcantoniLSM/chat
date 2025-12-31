import { useEffect, useState } from "react";
import { MessageSquare, Users, Loader2, AlertCircle } from "lucide-react";
import { fetchRooms, Room } from "@/lib/api";

interface RoomListProps {
  nickname: string;
  onSelectRoom: (room: Room) => void;
}

export function RoomList({ nickname, onSelectRoom }: RoomListProps) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadRooms = async () => {
      try {
        const data = await fetchRooms();
        setRooms(data);
      } catch (err) {
        setError("Erro ao carregar salas. Tente novamente.");
      } finally {
        setLoading(false);
      }
    };

    loadRooms();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Carregando salas...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center animate-fade-in">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <p className="text-destructive mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="text-primary hover:underline"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-2xl mx-auto animate-fade-in">
        <header className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">
                Olá, <span className="text-primary font-mono">{nickname}</span>
              </p>
            </div>
          </div>
        </header>

        <h2 className="text-lg font-semibold mb-4 text-foreground">
          Salas disponíveis
        </h2>

        {rooms.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Nenhuma sala disponível no momento</p>
          </div>
        ) : (
          <div className="space-y-3">
            {rooms.map((room, index) => (
              <button
                key={room.id}
                onClick={() => onSelectRoom(room)}
                className="w-full p-4 bg-card border border-border rounded-lg hover:border-primary/50 hover:bg-secondary/50 transition-all duration-300 text-left group animate-slide-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <MessageSquare className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                      {room.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Criada em {new Date(room.created_at).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                  <div className="text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                    →
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
