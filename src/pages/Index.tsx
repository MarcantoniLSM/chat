import { useState } from "react";
import { NicknameScreen } from "@/components/NicknameScreen";
import { RoomList } from "@/components/RoomList";
import { ChatRoom } from "@/components/ChatRoom";
import { Room } from "@/lib/api";

type Screen = "nickname" | "rooms" | "chat";

const Index = () => {
  const [screen, setScreen] = useState<Screen>("nickname");
  const [nickname, setNickname] = useState("");
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  const handleNicknameSubmit = (nick: string) => {
    setNickname(nick);
    setScreen("rooms");
  };

  const handleSelectRoom = (room: Room) => {
    setSelectedRoom(room);
    setScreen("chat");
  };

  const handleBackToRooms = () => {
    setSelectedRoom(null);
    setScreen("rooms");
  };

  return (
    <div className="min-h-screen bg-background">
      {screen === "nickname" && (
        <NicknameScreen onSubmit={handleNicknameSubmit} />
      )}
      {screen === "rooms" && (
        <RoomList nickname={nickname} onSelectRoom={handleSelectRoom} />
      )}
      {screen === "chat" && selectedRoom && (
        <ChatRoom
          room={selectedRoom}
          nickname={nickname}
          onBack={handleBackToRooms}
        />
      )}
    </div>
  );
};

export default Index;
