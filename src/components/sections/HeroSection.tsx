import Reveal from '@/components/ui/Reveal';
import { Sparkles, FolderKanban, UserRound, Send } from 'lucide-react';
import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

export default function HeroSection() {
  const [typeWords, setTypeWords] = useState(["Hybrid Developer", "IoT Researcher", "Game Developer", "Robotics Enthusiast", "Web Developer"]);
  const [description, setDescription] = useState("Crafting clean, functional, and intuitive tech experiences. From IoT research and web development to interactive games, I build solutions that bring ideas to life.");
  const [headlineName, setHeadlineName] = useState("Rajif Faishal Habibi");
  const [subheadline, setSubheadline] = useState("Creative Tech Developer");

  const [typeText, setTypeText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [loopNum, setLoopNum] = useState(0);
  const [typingSpeed, setTypingSpeed] = useState(72);

  useEffect(() => {
    async function loadSettings() {
      try {
        const snap = await getDoc(doc(db, 'siteSettings', 'main'));
        if (snap.exists()) {
          const data = snap.data();
          if (data.focusWords && data.focusWords.length > 0) {
            setTypeWords(data.focusWords);
          }
          if (data.description) {
            setDescription(data.description);
          }
          if (data.ownerName) {
            setHeadlineName(data.ownerName);
          }
          if (data.subheadline) {
            setSubheadline(data.subheadline);
          }
        }
      } catch (err) {
        console.error("Failed to load hero settings", err);
      }
    }
    loadSettings();
  }, []);

  useEffect(() => {
    let ticker = setTimeout(() => {
      handleTyping();
    }, typingSpeed);

    return () => clearTimeout(ticker);
  }, [typeText, isDeleting, loopNum, typingSpeed, typeWords]);

  const handleTyping = () => {
    if (typeWords.length === 0) return;
    const i = loopNum % typeWords.length;
    const fullText = typeWords[i];

    setTypeText(isDeleting ? fullText.substring(0, typeText.length - 1) : fullText.substring(0, typeText.length + 1));

    setTypingSpeed(isDeleting ? 38 : 72);

    if (!isDeleting && typeText === fullText) {
      setTimeout(() => setIsDeleting(true), 1300);
    } else if (isDeleting && typeText === '') {
      setIsDeleting(false);
      setLoopNum(loopNum + 1);
    }
  };

  return (
    <section className="min-h-[94vh] max-sm:min-h-auto grid items-center pt-[124px] pb-[70px] max-sm:pt-[112px] max-sm:pb-[54px]" id="home">
      <div className="container mx-auto px-5 w-[min(1180px,calc(100%-40px))] max-sm:w-[min(100%-28px,1180px)]">
        <div className="grid grid-cols-1 items-center gap-[60px] max-sm:gap-[30px] max-w-[720px]">
          <Reveal className="max-w-[720px]">
            <h1 className="font-heading text-[clamp(3.2rem,7vw,6.7rem)] max-sm:text-[clamp(2.7rem,3.1rem,3.5rem)] leading-[0.95] tracking-tight">
              Hi, I'm <span className="accent-text-gradient">{headlineName}</span>
            </h1>
            <p className="mt-4 text-foreground font-jakarta text-[clamp(1.35rem,2.6vw,2.3rem)] font-black leading-[1.18]">
              {subheadline}
            </p>
            <div className="flex items-center gap-2 min-h-[35px] mt-[18px] font-heading text-[18px] font-bold">
              <span className="text-muted-foreground">Focus</span>
              <span className="text-cyan-400">{typeText}</span>
              <span className="inline-block w-[2px] h-[1.1em] bg-cyan-400 animate-pulse align-middle" />
            </div>
            <p className="max-w-[660px] mt-[18px] text-muted-foreground text-base">
              {description}
            </p>
            <div className="flex flex-wrap gap-2.5 mt-7 max-sm:[&>a]:w-full max-sm:[&>button]:w-full">
              <a href="#projects" className="inline-flex items-center justify-center gap-[9px] min-h-[44px] px-4 py-[11px] rounded-full border border-emerald-400/45 accent-gradient-bg text-[#02130d] font-jakarta text-[13px] font-extrabold leading-none shadow-[0_16px_40px_rgba(45,212,191,0.22)] transition-all duration-250 hover:-translate-y-[2px]">
                <FolderKanban className="h-[17px] w-[17px]" /> View Projects
              </a>
              <a href="#about" className="inline-flex items-center justify-center gap-[9px] min-h-[44px] px-4 py-[11px] rounded-full border border-border bg-white/5 text-foreground font-jakarta text-[13px] font-extrabold leading-none transition-all duration-250 hover:-translate-y-[2px] hover:border-cyan-400/35 hover:bg-cyan-400/10 hover:shadow-[0_14px_34px_rgba(34,211,238,0.12)]">
                <UserRound className="h-[17px] w-[17px]" /> About Me
              </a>
              <a href="#contact" className="inline-flex items-center justify-center gap-[9px] min-h-[44px] px-4 py-[11px] rounded-full border border-border bg-white/5 text-foreground font-jakarta text-[13px] font-extrabold leading-none transition-all duration-250 hover:-translate-y-[2px] hover:border-cyan-400/35 hover:bg-cyan-400/10 hover:shadow-[0_14px_34px_rgba(34,211,238,0.12)]">
                <Send className="h-[17px] w-[17px]" /> Contact Me
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
