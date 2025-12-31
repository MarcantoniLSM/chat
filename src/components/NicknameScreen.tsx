import { useState } from "react";
import { User, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface NicknameScreenProps {
  onSubmit: (nickname: string) => void;
}

export function NicknameScreen({ onSubmit }: NicknameScreenProps) {
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nickname.trim();
    
    if (trimmed.length < 2) {
      setError("Nickname deve ter pelo menos 2 caracteres");
      return;
    }
    
    if (trimmed.length > 20) {
      setError("Nickname deve ter no máximo 20 caracteres");
      return;
    }
    
    onSubmit(trimmed);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <p className="text-muted-foreground">
            Entre com um nickname para começar
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Input
              type="text"
              placeholder="Seu nickname..."
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value);
                setError("");
              }}
              className="h-14 text-lg font-mono bg-card border-border focus:border-primary focus:ring-primary/20 placeholder:text-muted-foreground/50"
              maxLength={20}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-mono">
              {nickname.length}/20
            </span>
          </div>
          
          {error && (
            <p className="text-destructive text-sm animate-fade-in">{error}</p>
          )}

          <Button
            type="submit"
            className="w-full h-14 text-lg font-semibold bg-primary text-primary-foreground hover:bg-primary/90 glow-primary transition-all duration-300"
            disabled={nickname.trim().length < 2}
          >
            Entrar
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </form>

        <p className="text-center text-muted-foreground text-sm mt-6">
          Fórum anônimo • Nenhum cadastro necessário
        </p>
      </div>
    </div>
  );
}
