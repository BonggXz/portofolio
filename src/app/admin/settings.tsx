import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, writeBatch, doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { toast } from 'sonner';
import { techStackSeed, projectsSeed, awardsSeed, blogsSeed, siteSettingsSeed } from '@/data/seed';
import { Database, Loader2, Save, Settings as SettingsIcon, Globe, AtSign, UserRound } from 'lucide-react';
import { SiteSettings } from '@/types';
import { TextField, TextAreaField } from '@/components/admin/fields';
import ImageUploadField from '@/components/admin/ImageUploadField';

const DEFAULT_SOCIAL = {
  github: '',
  linkedin: '',
  discord: '',
  twitter: '',
  instagram: '',
  tiktok: '',
  whatsapp: '',
};

export default function AdminSettings() {
  const [seeding, setSeeding] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [focusWordsInput, setFocusWordsInput] = useState('');
  const [aboutTagsInput, setAboutTagsInput] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const snap = await getDoc(doc(db, 'siteSettings', 'main'));
        const base = snap.exists() ? (snap.data() as SiteSettings) : (siteSettingsSeed as SiteSettings);
        const merged: SiteSettings = {
          ...siteSettingsSeed,
          ...base,
          socialLinks: { ...DEFAULT_SOCIAL, ...(base.socialLinks || {}) },
        };
        setSettings(merged);
        if (merged.focusWords) {
          setFocusWordsInput(merged.focusWords.join(', '));
        }
        if (merged.aboutTags) {
          setAboutTagsInput(merged.aboutTags.join(', '));
        }
      } catch (err) {
        toast.error('Gagal memuat settings.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const updateSocial = (key: keyof SiteSettings['socialLinks'], value: string) => {
    if (!settings) return;
    setSettings({
      ...settings,
      socialLinks: { ...DEFAULT_SOCIAL, ...settings.socialLinks, [key]: value },
    });
  };

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      const words = focusWordsInput
        .split(',')
        .map((w) => w.trim())
        .filter((w) => w.length > 0);
      const aboutTags = aboutTagsInput
        .split(',')
        .map((w) => w.trim())
        .filter((w) => w.length > 0);
      const updated = {
        ...settings,
        focusWords: words,
        aboutTags,
        socialLinks: { ...DEFAULT_SOCIAL, ...settings.socialLinks },
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'siteSettings', 'main'), updated, { merge: true });
      toast.success('Settings tersimpan.');
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleSeedData = async () => {
    if (!window.confirm('Ini akan menambahkan seed data ke Firestore. Lanjutkan?')) return;
    setSeeding(true);
    try {
      const batch = writeBatch(db);

      batch.set(doc(db, 'siteSettings', 'main'), {
        ...siteSettingsSeed,
        socialLinks: { ...DEFAULT_SOCIAL, ...siteSettingsSeed.socialLinks },
        updatedAt: serverTimestamp(),
      });

      techStackSeed.forEach((t) => {
        batch.set(doc(collection(db, 'techStacks')), { ...t, createdAt: serverTimestamp() });
      });
      projectsSeed.forEach((p) => {
        batch.set(doc(collection(db, 'projects')), { ...p, createdAt: serverTimestamp() });
      });
      awardsSeed.forEach((a) => {
        batch.set(doc(collection(db, 'awards')), { ...a, createdAt: serverTimestamp() });
      });
      blogsSeed.forEach((b) => {
        batch.set(doc(collection(db, 'blogs')), { ...b, createdAt: serverTimestamp() });
      });

      await batch.commit();
      toast.success('Seed data berhasil di-insert.');
    } catch (err: any) {
      toast.error(err?.message || 'Gagal seed data.');
    } finally {
      setSeeding(false);
    }
  };

  if (loading)
    return (
      <div className="p-10">
        <Loader2 className="w-6 h-6 animate-spin text-cyan-400" />
      </div>
    );

  if (!settings) return null;

  return (
    <div className="grid gap-6 max-w-3xl">
      <h1 className="font-heading text-2xl font-bold flex items-center gap-3">
        <SettingsIcon className="w-6 h-6 text-cyan-400" /> Settings
      </h1>

      <section className="p-6 border border-white/10 rounded-3xl bg-white/5 grid gap-5">
        <header className="flex items-center gap-3 border-b border-white/10 pb-3">
          <div className="w-9 h-9 rounded-xl bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center">
            <Globe className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <h2 className="font-bold text-lg">Site Identity</h2>
            <p className="text-xs text-muted-foreground">Tampilan utama portfolio.</p>
          </div>
        </header>

        <TextField
          label="Owner Name"
          value={settings.ownerName || ''}
          onChange={(v) => setSettings({ ...settings, ownerName: v })}
          placeholder="Nama lengkap"
        />

        <TextField
          label="Headline"
          value={settings.headline || ''}
          onChange={(v) => setSettings({ ...settings, headline: v })}
          placeholder="Hi, I'm ..."
        />

        <TextField
          label="Subheadline"
          value={settings.subheadline || ''}
          onChange={(v) => setSettings({ ...settings, subheadline: v })}
          placeholder="Creative Tech Developer"
        />

        <div className="grid gap-2">
          <label className="text-xs font-extrabold text-slate-300">Focus Text (Hero typing animation)</label>
          <input
            className="w-full h-11 px-3 rounded-xl bg-black/30 border border-white/10 outline-none text-sm focus:border-cyan-400/50"
            value={focusWordsInput}
            onChange={(e) => setFocusWordsInput(e.target.value)}
            placeholder="Hybrid Developer, Web Developer, IoT Researcher"
          />
          <span className="text-[11px] text-muted-foreground">Pisahkan dengan koma.</span>
        </div>

        <TextAreaField
          label="Hero Description"
          value={settings.description || ''}
          onChange={(v) => setSettings({ ...settings, description: v })}
          rows={3}
          placeholder="Deskripsi singkat di hero section."
        />

        <TextAreaField
          label="Footer Text"
          value={settings.footerText || ''}
          onChange={(v) => setSettings({ ...settings, footerText: v })}
          rows={2}
          placeholder="Pesan singkat di footer / contact."
        />

        <ImageUploadField
          label="Profile Image"
          value={settings.profileImageUrl || ''}
          onChange={(v) => setSettings({ ...settings, profileImageUrl: v })}
          folder="profile"
          hint="Foto profil (opsional)."
        />
      </section>

      <section className="p-6 border border-white/10 rounded-3xl bg-white/5 grid gap-5">
        <header className="flex items-center gap-3 border-b border-white/10 pb-3">
          <div className="w-9 h-9 rounded-xl bg-purple-400/10 border border-purple-400/20 flex items-center justify-center">
            <UserRound className="w-4 h-4 text-purple-400" />
          </div>
          <div>
            <h2 className="font-bold text-lg">About Me Section</h2>
            <p className="text-xs text-muted-foreground">Isi card About Me di samping foto profil.</p>
          </div>
        </header>

        <TextAreaField
          label="About Description"
          value={settings.aboutDescription || ''}
          onChange={(v) => setSettings({ ...settings, aboutDescription: v })}
          rows={6}
          placeholder="Cerita singkat tentang dirimu. Pisahkan paragraf dengan baris kosong (Enter dua kali)."
          hint="Pisah paragraf dengan baris kosong."
        />

        <div className="grid gap-2">
          <label className="text-xs font-extrabold text-slate-300">About Tags</label>
          <input
            className="w-full h-11 px-3 rounded-xl bg-black/30 border border-white/10 outline-none text-sm focus:border-cyan-400/50"
            value={aboutTagsInput}
            onChange={(e) => setAboutTagsInput(e.target.value)}
            placeholder="Hybrid Developer, IoT Enthusiast, Research Learner, Game Creator"
          />
          <span className="text-[11px] text-muted-foreground">Pisahkan dengan koma. Tampil di bawah deskripsi.</span>
        </div>

        <TextField
          label="Years of Experience"
          value={String(settings.yearsExperience ?? '')}
          onChange={(v) => setSettings({ ...settings, yearsExperience: v })}
          placeholder="3"
          hint="Angka yang ditampilkan di card Years Exp."
        />
      </section>

      <section className="p-6 border border-white/10 rounded-3xl bg-white/5 grid gap-5">
        <header className="flex items-center gap-3 border-b border-white/10 pb-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center">
            <AtSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <h2 className="font-bold text-lg">Contact & Social</h2>
            <p className="text-xs text-muted-foreground">Link kontak dan sosial media yang muncul di footer.</p>
          </div>
        </header>

        <TextField
          label="Email"
          type="email"
          value={settings.email || ''}
          onChange={(v) => setSettings({ ...settings, email: v })}
          placeholder="email@domain.com"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField
            label="GitHub URL"
            value={settings.socialLinks?.github || ''}
            onChange={(v) => updateSocial('github', v)}
            placeholder="https://github.com/username"
          />
          <TextField
            label="LinkedIn URL"
            value={settings.socialLinks?.linkedin || ''}
            onChange={(v) => updateSocial('linkedin', v)}
            placeholder="https://linkedin.com/in/username"
          />
          <TextField
            label="Instagram URL"
            value={settings.socialLinks?.instagram || ''}
            onChange={(v) => updateSocial('instagram', v)}
            placeholder="https://instagram.com/username"
          />
          <TextField
            label="TikTok URL"
            value={settings.socialLinks?.tiktok || ''}
            onChange={(v) => updateSocial('tiktok', v)}
            placeholder="https://tiktok.com/@username"
          />
          <TextField
            label="WhatsApp"
            value={settings.socialLinks?.whatsapp || ''}
            onChange={(v) => updateSocial('whatsapp', v)}
            placeholder="https://wa.me/628xxxx atau +628xxx"
            hint="Boleh nomor telepon atau full URL wa.me."
          />
          <TextField
            label="Discord URL"
            value={settings.socialLinks?.discord || ''}
            onChange={(v) => updateSocial('discord', v)}
            placeholder="https://discord.gg/..."
          />
          <TextField
            label="Twitter / X URL"
            value={settings.socialLinks?.twitter || ''}
            onChange={(v) => updateSocial('twitter', v)}
            placeholder="https://x.com/username"
          />
        </div>

        <div className="flex items-center justify-end pt-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl accent-gradient-bg text-[#02130d] text-sm font-bold hover:opacity-90 disabled:opacity-60 transition-all"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Settings
          </button>
        </div>
      </section>

      <section className="p-6 border border-danger/20 rounded-3xl bg-danger/5">
        <h2 className="font-bold text-lg mb-2 text-danger">Danger Zone</h2>
        <p className="text-sm text-slate-300 mb-6">
          Tombol di bawah akan menambahkan data bawaan (tech stacks, projects, awards, blogs, dan site settings) ke
          Firestore. Pakai hanya saat database masih kosong, supaya tidak duplikat.
        </p>
        <button
          onClick={handleSeedData}
          disabled={seeding}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-danger text-danger font-bold text-sm hover:bg-danger hover:text-white disabled:opacity-50 transition-all"
        >
          {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
          Run Seed Script
        </button>
      </section>
    </div>
  );
}
