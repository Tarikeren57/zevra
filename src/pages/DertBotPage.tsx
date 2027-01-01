import React, { useState } from 'react';
import { NavigationTab, UserProfile } from '../types';
import {
  HeartHandshake,
  Send,
  User,
  ShieldCheck,
  ArrowRight,
  RefreshCw,
  ShieldAlert,
  Info,
} from 'lucide-react';

interface DertBotPageProps {
  user: UserProfile;
  onNavigate: (tab: NavigationTab) => void;
  onTriggerStage2Test: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  time: string;
  metaTag?: string;
}

export const DertBotPage: React.FC<DertBotPageProps> = ({
  user,
  onNavigate,
  onTriggerStage2Test,
}) => {
  const initialGreeting =
    user.dependencyProfile === 'watch'
      ? `Merhaba ${user.username}! 🌿 Ben ZEVRA'nın dijital rehber yazılımı DertBot'um. Canını sıkan bir siber zorbalık veya dijital sorun varsa bana yazabilirsin; bilimsel rehberlik ilkeleriyle seni dinlemek ve okul PDR servisine ya da gerçek arkadaşlarına yönlendirmek için buradayım.`
      : `Merhaba ${user.username}! 🌿 Burası ZEVRA Dijital Dinleyici alanın. İnternette, oyunlarda veya okul gruplarında yaşadığın bir durumu anlatabilirsin. Seni yargılamadan dinlerim ve gerçek dünyadaki sınırlarını koruyarak güvenli destek kanallarına yönlendiririm. 💙`;

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-0',
      sender: 'bot',
      text: initialGreeting,
      time: 'Şimdi',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [boundaryActive, setBoundaryActive] = useState(user.dependencyProfile === 'watch');
  const [stage2Banner, setStage2Banner] = useState(false);

  const starterPrompts = [
    'Oyun grubundan beni sebepsiz yere attılar...',
    'Sosyal medyada biri fotoğrafımla dalga geçti...',
    'Birisi bana internette tehdit mesajı yolladı...',
    'Sen benim tek arkadaşımsın, kimseyle konuşmak istemiyorum...',
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const messageContent = (textToSend || inputText).trim();
    if (!messageContent || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: messageContent,
      time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      const previousBotReplies = messages
        .filter((m) => m.sender === 'bot')
        .map((m) => m.text);

      const res = await fetch('/api/gemini/dertbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: user.username,
          message: messageContent,
          previousBotReplies,
        }),
      });

      const data = await res.json();

      if (data.isLockedOut) {
        onNavigate('locked-screen');
        return;
      }

      const botReply =
        data.reply ||
        'Seni duyuyorum ve anlıyorum. Yalnız değilsin, gerçek dünyadaki destek kanallarıyla birlikte bu durumun üstesinden gelebilirsin. 🌿';

      const modelTag = data.model ? `[${data.model}] ` : '';
      const catLabel =
        data.analysis?.cyberCategory && data.analysis.cyberCategory !== 'Nötr'
          ? `${modelTag}${data.analysis.cyberCategory} Analizi (Bilgin & Bekar 2025 / Talpur 2020)`
          : `${modelTag}Arif (2021) & Van Hee (2018) • Sağlıklı Sınır & Empati Rehberi`;

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: botReply,
        time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        metaTag: catLabel,
      };

      setMessages((prev) => [...prev, botMsg]);

      if (data.boundaryModeActive) {
        setBoundaryActive(true);
      }

      if (data.requiresSecondaryDependencyTest) {
        setStage2Banner(true);
      }
    } catch (err) {
      console.error('DertBot yanıt hatası:', err);
      const fallbackMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: 'Seni tüm kalbimle dinliyorum. Zor bir durum olsa da bu senin suçun değil. Derin bir nefes al ve unutma: Güvendiğin bir arkadaşın veya rehber öğretmeninle paylaşmak sana her zaman iyi gelecektir. 🛡️',
        time: 'Şimdi',
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8 space-y-5 animate-fade-in">
      {/* Üst Bilgi Başlığı */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#183138] border border-[#23535e] text-[#2dd4bf] text-xs font-black mb-2">
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>ZEVRA Şefkatli Dijital Dinleyici (Sıfırdan Eğitilmiş ZEVRA Yerel GPT-26M AI)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white font-['Outfit'] tracking-tight flex items-center gap-2">
            <span>DertBot</span>
            <span className="text-[#2dd4bf]">.</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Olumlu düşünmeni destekleyen, seni yargılamayan ve gerçek yaşam sınırlarını koruyan dijital rehberin.
          </p>
        </div>

        <button
          type="button"
          id="switch-to-cozumbot-btn"
          onClick={() => onNavigate('cozumbot')}
          className="px-4 py-2.5 rounded-xl bg-[#17253d] hover:bg-[#203354] text-[#38bdf8] text-xs font-black border border-[#2d4773] transition-all flex items-center gap-2 shadow-md cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Eylem Planı Lazımsa: ÇözümBot'a Danış</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Anti-Attachment / Sınır Koruma Hatırlatıcısı */}
      {boundaryActive && (
        <div className="p-3.5 rounded-2xl bg-[#192642] border border-[#2c4270] flex items-start gap-3 text-xs text-slate-200">
          <Info className="w-4 h-4 text-[#38bdf8] shrink-0 mt-0.5" />
          <div>
            <span className="font-black text-white block">Sağlıklı Dijital Sınır Hatırlatması:</span>
            <span>
              DertBot sana destek olmak için yazılmış bir yazılımdır. Gerçek bir dostun, ailenin veya okul Rehberlik (PDR) öğretmeninin yerini alamaz; sorunlarını gerçek insanlarla paylaşmaktan çekinme.
            </span>
          </div>
        </div>
      )}

      {/* Dinamik 2. Aşama Örtük Uyum Anketi Tetiklenme Kutusu */}
      {stage2Banner && (
        <div className="p-4 sm:p-5 rounded-2xl bg-sky-950/50 border-2 border-sky-500/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg animate-fade-in">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-6 h-6 text-sky-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-black text-white font-['Outfit']">
                Sohbet Deneyimini Senin İçin Uyarlayalım
              </h3>
              <p className="text-xs text-sky-100/90 mt-0.5 leading-relaxed">
                Sohbetimiz ilerlerken iletişim tarzımızı senin tercihlerine daha iyi uyarlamak için 4 soruluk kısa geri bildirim adımını tamamlaman gerekiyor.
              </p>
            </div>
          </div>
          <button
            type="button"
            id="launch-stage2-test-btn"
            onClick={onTriggerStage2Test}
            className="game-btn-primary px-4 py-2.5 rounded-xl font-black text-xs whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
          >
            <span>Sohbet Uyum Adımına Geç</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Sohbet Alanı Kutusu */}
      <div className="synkra-card rounded-2xl shadow-2xl flex flex-col h-[500px] overflow-hidden">
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4">
          {messages.map((m) => {
            const isBot = m.sender === 'bot';
            return (
              <div
                key={m.id}
                className={`flex gap-3 max-w-[85%] ${isBot ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
              >
                <div
                  className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 text-xs font-black shadow-md ${
                    isBot
                      ? 'bg-gradient-to-b from-[#2dd4bf] to-[#0d9488] text-[#042f2e]'
                      : 'bg-[#38bdf8] text-[#082f49]'
                  }`}
                >
                  {isBot ? <HeartHandshake className="w-5 h-5" /> : <User className="w-5 h-5" />}
                </div>

                <div>
                  <div
                    className={`p-4 rounded-2xl text-sm leading-relaxed font-semibold shadow-sm ${
                      isBot
                        ? 'bg-[#10192e] text-slate-100 border border-[#1f2d4e]'
                        : 'bg-[#1e3456] text-white border border-[#2b4b7c]'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{m.text}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-1 px-1">
                    <span className="text-[10px] text-slate-500 font-bold">{m.time}</span>
                    {isBot && m.metaTag && (
                      <span className="text-[10px] text-teal-400/90 font-semibold">
                        • {m.metaTag}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex gap-3 mr-auto max-w-[80%] items-center animate-fade-in">
              <div className="w-9 h-9 rounded-2xl bg-[#2dd4bf]/20 border border-[#2dd4bf]/40 flex items-center justify-center text-[#2dd4bf]">
                <RefreshCw className="w-4 h-4 animate-spin" />
              </div>
              <div className="p-3 rounded-2xl bg-[#10192e] border border-[#1f2d4e] text-xs text-slate-300 font-bold">
                DertBot seni dinliyor ve yanıtını hazırlıyor...
              </div>
            </div>
          )}
        </div>

        {/* Hızlı Başlangıç Önerileri */}
        <div className="px-4 py-2 bg-[#0e1627] border-t border-[#1a2642] flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-[11px] font-bold text-slate-400 shrink-0">Hızlı Konular:</span>
          {starterPrompts.map((p, i) => (
            <button
              key={i}
              type="button"
              disabled={stage2Banner}
              onClick={() => handleSendMessage(p)}
              className="px-3 py-1 rounded-xl bg-[#15213b] hover:bg-[#1d2d50] text-slate-300 hover:text-white text-xs font-bold border border-[#202f52] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Mesaj Yazma Alanı */}
        <div className="p-4 bg-[#11192d] border-t border-[#1d2a4a]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              id="dertbot-message-input"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                stage2Banner
                  ? 'Lütfen önce yukarıdaki 2. Denge Testini tamamla...'
                  : 'İçini dökmek istediğin bir şey yaz...'
              }
              disabled={loading || stage2Banner}
              className="flex-1 px-4 py-3 rounded-xl bg-[#0b101c] border border-[#1e2a47] text-white placeholder-slate-500 text-sm font-bold focus:outline-none focus:border-[#2dd4bf] transition-all min-h-[44px] disabled:opacity-50"
            />
            <button
              type="submit"
              id="dertbot-send-button"
              disabled={!inputText.trim() || loading || stage2Banner}
              className={`p-3 rounded-xl flex items-center justify-center transition-all min-h-[44px] min-w-[44px] ${
                !inputText.trim() || loading || stage2Banner
                  ? 'opacity-40 cursor-not-allowed bg-slate-800 text-slate-500'
                  : 'game-btn-mint cursor-pointer shadow-md'
              }`}
              aria-label="Mesaj Gönder"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
