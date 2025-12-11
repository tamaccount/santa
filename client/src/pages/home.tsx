import { useEffect } from "react";
import SantaChat from "@/components/SantaChat";
import workshopBg from "@assets/generated_images/cozy_santa_workshop_background.png";

export default function Home() {
  
  // Create snowflakes
  useEffect(() => {
    const container = document.createElement('div');
    container.className = 'snow-container';
    document.body.appendChild(container);

    const createSnowflake = () => {
      const snowflake = document.createElement('div');
      snowflake.className = 'snowflake';
      snowflake.innerHTML = '❄';
      snowflake.style.left = Math.random() * 100 + 'vw';
      snowflake.style.animationDuration = Math.random() * 3 + 2 + 's';
      snowflake.style.opacity = Math.random().toString();
      snowflake.style.fontSize = Math.random() * 10 + 10 + 'px';
      
      container.appendChild(snowflake);
      
      setTimeout(() => {
        snowflake.remove();
      }, 5000);
    };

    const interval = setInterval(createSnowflake, 100);

    return () => {
      clearInterval(interval);
      container.remove();
    };
  }, []);

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex items-center justify-center bg-black">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat transition-transform duration-[20s] hover:scale-105"
        style={{ backgroundImage: `url(${workshopBg})` }}
      />
      <div className="absolute inset-0 z-0 bg-black/40 backdrop-blur-[2px]" />
      
      {/* Content */}
      <div className="relative z-10 w-full">
        <SantaChat />
      </div>
      
      {/* Footer */}
      <div className="absolute bottom-4 left-0 right-0 text-center text-white/60 text-sm z-10">
        <p>Made with ❤️ at the North Pole • Powered by ElevenLabs</p>
      </div>
    </div>
  );
}
