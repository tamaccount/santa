import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { Phone, MicOff, Settings, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import santaAvatar from "@assets/generated_images/friendly_animated_santa_avatar.png";

export default function SantaChat() {
  const [isConnected, setIsConnected] = useState(false);
  const [agentId, setAgentId] = useState("");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [status, setStatus] = useState("Checking Naughty List...");
  
  // Random Santa statuses
  useEffect(() => {
    const statuses = [
      "Feeding the Reindeer...",
      "Polishing the Sleigh...",
      "Checking the Naughty List...",
      "Drinking Hot Cocoa...",
      "Wraping Presents...",
      "Reading Letters...",
    ];
    const interval = setInterval(() => {
      setStatus(statuses[Math.floor(Math.random() * statuses.length)]);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleCall = () => {
    if (!agentId) {
      setIsSettingsOpen(true);
      return;
    }

    // Trigger confetti
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#D42426', '#165B33', '#F8B229', '#ffffff']
    });

    setIsConnected(true);
  };

  const handleEndCall = () => {
    setIsConnected(false);
  };

  return (
    <div className="relative z-10 flex flex-col items-center justify-center min-h-[60vh] w-full max-w-md mx-auto p-4">
      {/* Santa Avatar */}
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="relative mb-8"
      >
        <div className="relative w-48 h-48 md:w-64 md:h-64 rounded-full border-4 border-white shadow-2xl overflow-hidden bg-white">
          <img 
            src={santaAvatar} 
            alt="Santa Claus" 
            className="w-full h-full object-cover"
          />
        </div>
        
        {/* Status Badge */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur text-foreground px-4 py-1.5 rounded-full text-sm font-bold shadow-lg whitespace-nowrap flex items-center gap-2 border border-accent/20"
        >
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          {isConnected ? "On Call" : status}
        </motion.div>
      </motion.div>

      {/* Main Interaction Area */}
      <Card className="w-full bg-white/80 backdrop-blur-md border-white/20 shadow-xl p-6 rounded-3xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl text-primary mb-2 drop-shadow-sm">
            North Pole Hotline
          </h1>
          <p className="text-muted-foreground font-sans">
            Talk directly to Santa Claus!
          </p>
        </div>

        <div className="flex justify-center">
          {!isConnected ? (
            <Button 
              size="lg"
              className="w-full max-w-[200px] h-16 text-xl rounded-full bg-primary hover:bg-primary/90 shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 group"
              onClick={handleCall}
            >
              <Phone className="mr-2 h-6 w-6 group-hover:animate-bounce" />
              Call Santa
            </Button>
          ) : (
             <div className="flex flex-col items-center gap-4 w-full">
               <div className="text-center p-4 bg-green-50/50 rounded-xl border border-green-100 w-full">
                 <p className="text-green-800 font-bold animate-pulse">
                   Connecting to the North Pole...
                 </p>
                 <p className="text-xs text-green-600 mt-1">
                   (Make sure your microphone is on!)
                 </p>
               </div>
               
               {/* Actual ElevenLabs Widget - we mount it when connected */}
               {agentId && (
                 <div className="w-full h-[100px] flex items-center justify-center">
                   {/* @ts-ignore */}
                   <elevenlabs-convai agent-id={agentId}></elevenlabs-convai>
                 </div>
               )}

               <Button 
                 variant="destructive"
                 size="lg"
                 className="w-full rounded-full h-12 mt-2"
                 onClick={handleEndCall}
               >
                 <MicOff className="mr-2 h-4 w-4" />
                 End Call
               </Button>
             </div>
          )}
        </div>
      </Card>

      {/* Settings Dialog */}
      <div className="absolute top-4 right-4">
        <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" className="text-white/80 hover:text-white hover:bg-white/10">
              <Settings className="h-6 w-6" />
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md bg-white">
            <DialogHeader>
              <DialogTitle className="text-primary font-display text-2xl">Elf Settings</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="agent-id">ElevenLabs Agent ID</Label>
                <Input 
                  id="agent-id" 
                  placeholder="Enter your Agent ID" 
                  value={agentId}
                  onChange={(e) => setAgentId(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  You can find this in your ElevenLabs dashboard under "Conversational AI".
                </p>
              </div>
              <Button onClick={() => setIsSettingsOpen(false)} className="w-full">
                Save & Close
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Decorative Sparkles */}
      <motion.div 
        animate={{ rotate: 360, scale: [1, 1.2, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        className="absolute top-10 left-4 text-accent/80"
      >
        <Sparkles className="w-8 h-8" />
      </motion.div>
      <motion.div 
        animate={{ rotate: -360, scale: [1, 1.5, 1] }}
        transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
        className="absolute bottom-20 right-4 text-accent/80"
      >
        <Sparkles className="w-6 h-6" />
      </motion.div>
    </div>
  );
}
