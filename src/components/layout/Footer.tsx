import { Mail, Send } from 'lucide-react';
import { FaGithub, FaLinkedinIn, FaInstagram, FaTiktok, FaWhatsapp, FaDiscord, FaXTwitter } from 'react-icons/fa6';
import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

type SocialLinks = {
  github: string;
  linkedin: string;
  twitter: string;
  discord: string;
  instagram: string;
  tiktok: string;
  whatsapp: string;
};

const DEFAULT_SOCIAL: SocialLinks = {
  github: '',
  linkedin: '',
  twitter: '',
  discord: '',
  instagram: '',
  tiktok: '',
  whatsapp: '',
};

function normalizeWhatsapp(raw: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const digits = trimmed.replace(/[^\d]/g, '');
  return digits ? `https://wa.me/${digits}` : '';
}

const iconClass =
  'group flex h-[58px] w-[58px] max-sm:h-[54px] max-sm:w-[54px] items-center justify-center rounded-[20px] border border-white/10 bg-white/5 text-muted-foreground transition-all duration-250 hover:-translate-y-1 hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-400 hover:shadow-[0_16px_38px_rgba(34,211,238,0.12)]';

export default function Footer() {
  const [socialLinks, setSocialLinks] = useState<SocialLinks>(DEFAULT_SOCIAL);
  const [email, setEmail] = useState('rajifhabibi50@gmail.com');
  const [footerText, setFooterText] = useState(
    'Saya terbuka untuk kolaborasi project, riset, web development, IoT, dan game edukasi.'
  );

  useEffect(() => {
    async function loadSettings() {
      try {
        const docRef = doc(db, 'siteSettings', 'main');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.socialLinks) setSocialLinks({ ...DEFAULT_SOCIAL, ...data.socialLinks });
          if (data.email) setEmail(data.email);
          if (data.footerText) setFooterText(data.footerText);
        }
      } catch (err) {
        console.error('Failed to load footer settings:', err);
      }
    }
    loadSettings();
  }, []);

  const whatsappUrl = normalizeWhatsapp(socialLinks.whatsapp);

  return (
    <footer className="pt-[86px] pb-11 max-sm:pt-[72px]" id="contact">
      <div className="container mx-auto px-5 max-w-[1180px]">
        <div className="mx-auto max-w-[820px] text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-2 text-xs font-extrabold tracking-tight text-cyan-400 font-jakarta mx-auto">
            <Send className="h-4 w-4" /> Contact
          </div>

          <h2 className="mt-[18px] font-heading text-[clamp(2.35rem,4.6vw,4.8rem)] font-bold leading-none">
            Let's Build Something Useful
          </h2>

          <p className="mx-auto mt-[18px] max-w-[640px] text-muted-foreground">{footerText}</p>

          <div className="mt-7 flex flex-wrap justify-center gap-2.5">
            <button
              disabled
              className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-black text-muted-foreground transition-all duration-250 opacity-60"
            >
              Source Code
            </button>
            <button
              disabled
              className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-black text-muted-foreground transition-all duration-250 opacity-60"
            >
              Design
            </button>
            <button
              disabled
              className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-black text-muted-foreground transition-all duration-250 opacity-60"
            >
              Statistics
            </button>
          </div>

          {socialLinks.github && (
            <div className="mt-[22px]">
              <a
                href={socialLinks.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-[9px] rounded-full border border-emerald-400/40 bg-gradient-to-br from-emerald-400 to-cyan-400 px-4 py-[11px] font-jakarta text-[13px] font-extrabold leading-none text-[#02130d] shadow-[0_16px_40px_rgba(45,212,191,0.22)] transition-all duration-250 hover:-translate-y-[2px]"
              >
                <FaGithub className="h-[17px] w-[17px]" />
                See my other projects on GitHub
              </a>
            </div>
          )}

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            {email && (
              <a href={`mailto:${email}`} aria-label="Email" className={iconClass}>
                <Mail className="h-6 w-6" />
              </a>
            )}
            {socialLinks.instagram && (
              <a
                href={socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className={iconClass}
              >
                <FaInstagram className="h-[22px] w-[22px]" />
              </a>
            )}
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className={iconClass}
              >
                <FaWhatsapp className="h-[22px] w-[22px]" />
              </a>
            )}
            {socialLinks.linkedin && (
              <a
                href={socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className={iconClass}
              >
                <FaLinkedinIn className="h-[20px] w-[20px]" />
              </a>
            )}
            {socialLinks.tiktok && (
              <a
                href={socialLinks.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className={iconClass}
              >
                <FaTiktok className="h-[20px] w-[20px]" />
              </a>
            )}
            {socialLinks.discord && (
              <a
                href={socialLinks.discord}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Discord"
                className={iconClass}
              >
                <FaDiscord className="h-[22px] w-[22px]" />
              </a>
            )}
            {socialLinks.twitter && (
              <a
                href={socialLinks.twitter}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X / Twitter"
                className={iconClass}
              >
                <FaXTwitter className="h-[20px] w-[20px]" />
              </a>
            )}
            {socialLinks.github && (
              <a
                href={socialLinks.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className={iconClass}
              >
                <FaGithub className="h-[22px] w-[22px]" />
              </a>
            )}
          </div>

          <div className="mt-8 text-[13px] font-extrabold text-muted-foreground">
            &copy; {new Date().getFullYear()} Rajif Faishal Habibi
            <span className="mt-1 block text-slate-400/80">Got any feedback?</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
