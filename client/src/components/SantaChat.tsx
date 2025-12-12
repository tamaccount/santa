import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Phone, MicOff, Settings, Sparkles, TreePine, Gift, Map } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import santaAvatar from "@assets/generated_images/friendly_animated_santa_avatar.png";
import elfPeppermintAvatar from "@assets/generated_images/elf_parcel_peppermint_avatar.png";
import elfSleighcourseAvatar from "@assets/generated_images/elf_scout_sleighcourse_avatar.png";

type Character = "santa" | "peppermint" | "sleighcourse";

interface CharacterConfig {
  id: Character;
  name: string;
  role: string;
  avatar: string;
  color: string;
  icon: any;
}

const CHARACTERS: Record<Character, CharacterConfig> = {
  santa: {
    id: "santa",
    name: "Santa Claus",
    role: "The Big Man",
    avatar: santaAvatar,
    color: "bg-red-600",
    icon: Gift
  },
  peppermint: {
    id: "peppermint",
    name: "Parcel Peppermint",
    role: "Head Toy Maker",
    avatar: elfPeppermintAvatar,
    color: "bg-green-600",
    icon: Gift
  },
  sleighcourse: {
    id: "sleighcourse",
    name: "Scout Sleighcourse",
    role: "Navigation Specialist",
    avatar: elfSleighcourseAvatar,
    color: "bg-amber-600",
    icon: Map
  }
};

export default function SantaChat() {
  const [activeCaller, setActiveCaller] = useState<Character | null>(null);
  const [isChristmasEveMode, setIsChristmasEveMode] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Agent IDs state
  const [agentIds, setAgentIds] = useState({
    santa: "",
    peppermint: "",
    sleighcourse: ""
  });

  const [santaStatus, setSantaStatus] = useState("Checking Naughty List...");

  // Random Santa statuses
  useEffect(() => {
    const statuses = [
      "Feeding the Reindeer...",
      "Polishing the Sleigh...",
      "Checking the Naughty List...",
      "Drinking Hot Cocoa...",
      "Wrapping Presents...",
      "Reading Letters...",
    ];
    const interval = setInterval(() => {
      setSantaStatus(statuses[Math.floor(Math.random() * statuses.length)]);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Listen for ElevenLabs widget events
  useEffect(() => {
    const handleStatusChange = (event: CustomEvent) => {
      const status = event.detail?.status;

      // When the call ends, reset the active caller
      if (status === 'disconnected' || status === 'ended') {
        setTimeout(() => {
          setActiveCaller(null);
        }, 1000); // Small delay for smooth transition
      }
    };

    // Listen for the conversational AI status changes
    window.addEventListener('elevenlabs:status' as any, handleStatusChange);

    return () => {
      window.removeEventListener('elevenlabs:status' as any, handleStatusChange);
    };
  }, []);

  const handleCall = (character: Character) => {
    if (!agentIds[character]) {
      setIsSettingsOpen(true);
      return;
    }

    // Trigger confetti
    const colors = character === 'santa'
      ? ['#D42426', '#165B33', '#F8B229', '#ffffff']
      : character === 'peppermint'
      ? ['#165B33', '#ffffff', '#F8B229']
      : ['#D97706', '#ffffff', '#F8B229'];

    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors
    });

    setActiveCaller(character);

    // Wait for widget to mount, then programmatically start the call
    setTimeout(() => {
      const widget = document.querySelector('elevenlabs-convai') as any;
      if (widget && widget.startConversation) {
        widget.startConversation();
      }
    }, 100);
  };

  const handleEndCall = () => {
    setActiveCaller(null);
  };

  const CharacterCard = ({ char, size = "normal" }: { char: CharacterConfig, size?: "normal" | "large" }) => {
    const isCalling = activeCaller === char.id;
    const isOtherCalling = activeCaller !== null && activeCaller !== char.id;

    return (
      <motion.div
        layout
        className={cn(
          "relative flex flex-col items-center w-full",
          isOtherCalling ? "opacity-50 blur-sm scale-90 pointer-events-none" : "opacity-100 scale-100"
        )}
      >
        {/* Avatar Container */}
        <div className="relative mb-8">
          <div className={cn(
            "relative rounded-full border-4 border-white shadow-2xl overflow-hidden bg-white transition-all duration-500",
            size === "large" ? "w-48 h-48 md:w-64 md:h-64" : "w-32 h-32 md:w-40 md:h-40",
            isCalling && "ring-4 ring-offset-4 ring-green-500"
          )}>
            <img
              src={char.avatar}
              alt={char.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Status Badge - positioned at bottom of avatar */}
          {!isOtherCalling && (
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur text-foreground px-3 py-1 rounded-full text-xs font-bold shadow-lg whitespace-nowrap flex items-center gap-2 border border-accent/20"
            >
              {isCalling ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  On Call
                </>
              ) : (
                 char.id === 'santa' ? santaStatus : char.role
              )}
            </motion.div>
          )}
        </div>

        {/* Button/Widget Container */}
        <div className="w-full text-center">
          {isCalling ? (
             <div className="flex flex-col items-center w-full gap-4">
               {/* ElevenLabs Widget Container */}
               <div className="w-full flex items-center justify-center">
                 {/* @ts-ignore */}
                 <elevenlabs-convai agent-id={agentIds[char.id]}></elevenlabs-convai>
               </div>

               <Button
                 variant="destructive"
                 size="lg"
                 className="rounded-full w-full max-w-[240px] shadow-lg hover:shadow-xl"
                 onClick={handleEndCall}
               >
                 <MicOff className="mr-2 h-5 w-5" />
                 End Call
               </Button>
             </div>
          ) : (
            <Button
              size={size === "large" ? "lg" : "default"}
              className={cn(
                "w-full max-w-[240px] rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300",
                char.color,
                "text-white hover:opacity-90"
              )}
              onClick={() => handleCall(char.id)}
              disabled={isOtherCalling}
            >
              <Phone className="mr-2 h-4 w-4" />
              {char.id === 'santa' ? 'Call Santa' : 'Report to Santa'}
            </Button>
          )}
        </div>
      </motion.div>
    );
  };

  return (
    <div className="relative z-10 w-full max-w-6xl mx-auto p-4 min-h-[80vh] flex flex-col items-center justify-center">
      
      <AnimatePresence mode="wait">
        {!isChristmasEveMode ? (
          <motion.div 
            key="santa-only"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex justify-center w-full"
          >
            <Card className="bg-white/80 backdrop-blur-md border-white/20 shadow-xl p-8 rounded-3xl w-full max-w-md min-h-[600px] flex flex-col justify-center">
              <div className="text-center mb-6">
                <h1 className="text-3xl md:text-4xl text-primary mb-2 drop-shadow-sm font-display">
                  North Pole Hotline
                </h1>
                <p className="text-muted-foreground font-sans">
                  Talk directly to Santa Claus!
                </p>
              </div>
              <CharacterCard char={CHARACTERS.santa} size="large" />
            </Card>
          </motion.div>
        ) : (
          <motion.div 
            key="christmas-eve"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full items-start"
          >
            {/* Santa Card - Center */}
            <Card className="bg-white/80 backdrop-blur-md border-white/20 shadow-xl p-6 rounded-3xl order-1 md:order-2 md:-mt-8 border-t-8 border-t-red-500 min-h-[560px] flex flex-col">
               <div className="text-center mb-4">
                <h2 className="text-2xl text-primary font-display">Commander</h2>
              </div>
              <div className="flex-1 flex items-center justify-center">
                <CharacterCard char={CHARACTERS.santa} size="large" />
              </div>
            </Card>

            {/* Peppermint Card - Left */}
            <Card className="bg-white/80 backdrop-blur-md border-white/20 shadow-xl p-6 rounded-3xl order-2 md:order-1 border-t-8 border-t-green-600 min-h-[500px] flex flex-col">
              <div className="text-center mb-4">
                <h2 className="text-xl text-secondary font-display">Workshop Ops</h2>
              </div>
              <div className="flex-1 flex items-center justify-center">
                <CharacterCard char={CHARACTERS.peppermint} />
              </div>
            </Card>

            {/* Sleighcourse Card - Right */}
            <Card className="bg-white/80 backdrop-blur-md border-white/20 shadow-xl p-6 rounded-3xl order-3 md:order-3 border-t-8 border-t-amber-600 min-h-[500px] flex flex-col">
              <div className="text-center mb-4">
                <h2 className="text-xl text-amber-700 font-display">Logistics</h2>
              </div>
              <div className="flex-1 flex items-center justify-center">
                <CharacterCard char={CHARACTERS.sleighcourse} />
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controls Footer */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-4 z-50">
         {/* Settings Button */}
        <Button 
          variant="secondary" 
          size="icon" 
          className="rounded-full shadow-lg bg-white/90 hover:bg-white text-slate-700 w-12 h-12"
          onClick={() => setIsSettingsOpen(true)}
        >
          <Settings className="h-6 w-6" />
        </Button>

        {/* Christmas Eve Toggle */}
        <Button 
          size="lg"
          className={cn(
            "rounded-full shadow-xl transition-all duration-500 font-bold",
            isChristmasEveMode 
              ? "bg-gradient-to-r from-red-600 to-green-600 hover:from-red-700 hover:to-green-700 text-white border-2 border-amber-400" 
              : "bg-white text-slate-700 hover:bg-slate-50"
          )}
          onClick={() => setIsChristmasEveMode(!isChristmasEveMode)}
        >
          {isChristmasEveMode ? (
            <>
              <TreePine className="mr-2 h-5 w-5" />
              Christmas Eve Mode: ON
            </>
          ) : (
            <>
              <TreePine className="mr-2 h-5 w-5 text-green-600" />
              Christmas Eve Mode
            </>
          )}
        </Button>
      </div>

      {/* Settings Dialog */}
      <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <DialogContent className="sm:max-w-md bg-white">
          <DialogHeader>
            <DialogTitle className="text-primary font-display text-2xl">Elf Settings</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto px-1">
            <div className="space-y-2">
              <Label className="font-bold text-red-600">Santa Agent ID</Label>
              <Input 
                placeholder="Enter Santa's Agent ID" 
                value={agentIds.santa}
                onChange={(e) => setAgentIds(prev => ({...prev, santa: e.target.value}))}
              />
            </div>
            
            <div className="space-y-2">
              <Label className="font-bold text-green-600">Elf Peppermint Agent ID</Label>
              <Input 
                placeholder="Enter Peppermint's Agent ID" 
                value={agentIds.peppermint}
                onChange={(e) => setAgentIds(prev => ({...prev, peppermint: e.target.value}))}
              />
            </div>

            <div className="space-y-2">
              <Label className="font-bold text-amber-600">Elf Sleighcourse Agent ID</Label>
              <Input 
                placeholder="Enter Sleighcourse's Agent ID" 
                value={agentIds.sleighcourse}
                onChange={(e) => setAgentIds(prev => ({...prev, sleighcourse: e.target.value}))}
              />
            </div>

            <p className="text-xs text-muted-foreground bg-slate-100 p-2 rounded">
              Find these IDs in your ElevenLabs dashboard under "Conversational AI".
            </p>
            
            <Button onClick={() => setIsSettingsOpen(false)} className="w-full">
              Save & Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Decorative Sparkles */}
      <motion.div 
        animate={{ rotate: 360, scale: [1, 1.2, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        className="fixed top-10 left-4 text-accent/80 pointer-events-none"
      >
        <Sparkles className="w-8 h-8" />
      </motion.div>
      <motion.div 
        animate={{ rotate: -360, scale: [1, 1.5, 1] }}
        transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
        className="fixed bottom-20 left-4 text-accent/80 pointer-events-none"
      >
        <Sparkles className="w-6 h-6" />
      </motion.div>
    </div>
  );
}
