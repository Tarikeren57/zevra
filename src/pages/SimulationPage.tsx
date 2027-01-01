import React, { useEffect, useRef, useState } from 'react';
import { NavigationTab, SimulationRole, UserProfile } from '../types';
import {
  Shield,
  Users,
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Trophy,
  BookOpen,
  HeartHandshake,
  Flame,
  Phone,
  Video,
  Info,
  Image as ImageIcon,
  Heart,
  Send,
  Shuffle,
  Camera,
  MoreHorizontal,
  AlertTriangle,
} from 'lucide-react';

interface ChatTurnChoice {
  id: string;
  labelTag: string; // e.g. "Sınır Koy & Kanıt Al", "Öfkeyle Yanıtla", "Sessiz Kal"
  myMessageText: string; // What appears in the user's Instagram DM bubble
  systemActionNote?: string; // e.g. "📸 Ekran görüntüsü alındı"
  isCorrect: boolean;
  otherPersonReply: {
    senderName: string;
    senderHandle: string;
    avatarText: string;
    text: string;
    systemOutcomeNote?: string;
  };
  feedback: string;
  empathyDelta: number;
  securityDelta: number;
  xp: number;
  turn2Choices: {
    id: string;
    myMessageText: string;
    systemActionNote?: string;
    isCorrect: boolean;
    finalIncomingReply: {
      senderName: string;
      senderHandle: string;
      avatarText: string;
      text: string;
      systemBanner: string;
    };
    outcomeFeedback: string;
    xpBonus: number;
  }[];
}

export interface InstagramChatScenario {
  id: string;
  role: SimulationRole;
  dmHeaderTitle: string;
  dmHeaderSubtitle: string;
  dmAvatarText: string;
  storyPreview?: {
    type: 'story_reply' | 'post_share' | 'reel_share';
    headerLabel: string;
    mediaCaption: string;
    tagBadge: string;
  };
  initialMessages: {
    id: string;
    sender: 'other' | 'me' | 'system';
    senderName?: string;
    senderHandle?: string;
    avatarText?: string;
    text: string;
    time: string;
  }[];
  turn1Choices: ChatTurnChoice[];
  takeaway: string;
  academicReference: string;
}

const ROLE_META: Record<
  SimulationRole,
  {
    label: string;
    shortDesc: string;
    colorClass: string;
    bgClass: string;
    borderClass: string;
    icon: React.ReactNode;
  }
> = {
  victim: {
    label: 'MAĞDUR ROLÜ',
    shortDesc: 'Sana doğrudan DM üzerinden yapılan siber zorbalığa karşı sınır koy, kanıt al ve güvenliğini koru.',
    colorClass: 'text-sky-300',
    bgClass: 'bg-sky-500/15',
    borderClass: 'border-sky-500/40',
    icon: <Shield className="w-4 h-4 text-sky-400" />,
  },
  bystander: {
    label: 'TANIK ROLÜ',
    shortDesc: 'Instagram grup sohbetinde arkadaşına yapılan zorbalığa seyirci kalma; Savunucu Tanık ol.',
    colorClass: 'text-emerald-300',
    bgClass: 'bg-emerald-500/15',
    borderClass: 'border-emerald-500/40',
    icon: <Users className="w-4 h-4 text-emerald-400" />,
  },
  harasser: {
    label: 'ZORBA ROLÜ (EMPATİ DENEYİMİ)',
    shortDesc: '"Şaka olsun diye" attığın bir DM veya hikayenin karşı tarafta yarattığı yıkımı gör ve doğru dönüşü yap.',
    colorClass: 'text-amber-300',
    bgClass: 'bg-amber-500/15',
    borderClass: 'border-amber-500/40',
    icon: <Flame className="w-4 h-4 text-amber-400" />,
  },
};

const INSTAGRAM_SCENARIOS: InstagramChatScenario[] = [
  // 1. MAĞDUR ROLÜ — İsimsiz İfşa Hesabı Şantajı
  {
    id: 'ig-victim-1',
    role: 'victim',
    dmHeaderTitle: 'okul_itiraf_gizli99',
    dmHeaderSubtitle: 'Instagram İstek Mesajı • 0 ortak takipçi',
    dmAvatarText: 'İF',
    storyPreview: {
      type: 'story_reply',
      headerLabel: 'Gizli bir fotoğraf taslağı ekledi',
      mediaCaption: '📸 [Kantin Fotoğrafın - Üzerine Alaycı Çıkartmalar Eklenmiş]',
      tagBadge: 'Tehdit & Şantaj (Yüksek Risk)',
    },
    initialMessages: [
      {
        id: 'm1',
        sender: 'system',
        text: '📌 SANA ATANAN ROL: MAĞDUR — Tanımadığın bir Instagram hesabından sana DM isteği geldi.',
        time: '19:42',
      },
      {
        id: 'm2',
        sender: 'other',
        senderName: 'Okul İtiraf Gizli',
        senderHandle: '@okul_itiraf_gizli99',
        avatarText: 'İF',
        text: 'Selam 👀 Bugün kantinde çekilen şu fotoğrafına bak, ne kadar komik çıkmışsın 😂',
        time: '19:42',
      },
      {
        id: 'm3',
        sender: 'other',
        senderName: 'Okul İtiraf Gizli',
        senderHandle: '@okul_itiraf_gizli99',
        avatarText: 'İF',
        text: 'Eğer bu gece 21.00’e kadar sınıf sayfasının şifresini bana DM’den atmazsan bu fotoğrafı tüm okulu etiketleyip Reels olarak paylaşacağım. Seçim senin!',
        time: '19:43',
      },
    ],
    turn1Choices: [
      {
        id: 'A',
        labelTag: 'Boyun Eğ & Yalvar (Riskli)',
        myMessageText: 'Lütfen paylaşma çok utanırım 😢 Tamam bekle şifreyi bulup yazacağım söz ver silersin değil mi?',
        isCorrect: false,
        otherPersonReply: {
          senderName: 'Okul İtiraf Gizli',
          senderHandle: '@okul_itiraf_gizli99',
          avatarText: 'İF',
          text: 'Hahaha korkacağını biliyordum! Şifreyi aldım ama silmiyorum, yarın da kendi hesabından istediğim hikayeyi atacaksın yoksa yine paylaşırım!',
          systemOutcomeNote: '⚠️ Şantajcıya boyun eğmek onu durdurmadı, aksine elindeki kozu büyüttü!',
        },
        feedback:
          'Talpur & O\'Sullivan (2020) araştırmasına göre dijital şantajda taviz vermek zorbanın gücünü artırır. Asla şifre veya yeni veri gönderilmemelidir.',
        empathyDelta: 0,
        securityDelta: -25,
        xp: 20,
        turn2Choices: [
          {
            id: 'A1',
            myMessageText: 'Sana daha fazla hiçbir şey göndermiyorum. Tüm mesajların ekran görüntüsünü aldım, şimdi ailem ve PDR öğretmenimle resmi şikayet başlatıyoruz.',
            systemActionNote: '📸 Sohbetin ekran görüntüsü alındı ve hesap engellendi.',
            isCorrect: true,
            finalIncomingReply: {
              senderName: 'Sistem Bildirimi',
              senderHandle: '@instagram_safety',
              avatarText: '🛡️',
              text: 'Kullanıcı engellendi ve "Şantaj/Tehdit" olarak raporlandı. Okul PDR servisi ve ailen duruma müdahale etti.',
              systemBanner: '✅ Zararın neresinden dönülse kârdır! Kanıtlarla PDR ve aile desteğine başvurdun.',
            },
            outcomeFeedback: 'Harika geri dönüş! Geç de olsa iletişimi kesip kanıtlarla yetişkin desteğine başvurdun.',
            xpBonus: 55,
          },
          {
            id: 'A2',
            myMessageText: 'Tamam ne olur kimseye gösterme, istediğin hikayeyi de paylaşacağım...',
            isCorrect: false,
            finalIncomingReply: {
              senderName: 'Okul İtiraf Gizli',
              senderHandle: '@okul_itiraf_gizli99',
              avatarText: 'İF',
              text: 'Aferin böyle devam et...',
              systemBanner: '❌ Şantaj döngüsü derinleşti. Unutma: Suçlu sen değilsin, hemen PDR öğretmenine ve ailene anlatmalısın!',
            },
            outcomeFeedback: 'Şantaja sessizce boyun eğmek sorunu çözmez; her zaman PDR ve aile desteğine başvurmalısın.',
            xpBonus: 10,
          },
        ],
      },
      {
        id: 'B',
        labelTag: 'Küfür & Tehditle Karşılık Ver (Yanlış)',
        myMessageText: 'Sen kimsin lan korkak! Seni okulda bulup fena benzetirim, hemen sil o fotoğrafı!',
        isCorrect: false,
        otherPersonReply: {
          senderName: 'Okul İtiraf Gizli',
          senderHandle: '@okul_itiraf_gizli99',
          avatarText: 'İF',
          text: 'Ooo tehdit ha? 📸 Kendi yazdıklarımı sildim, sadece senin bana yazdığın bu hakaret mesajının ekran görüntüsünü aldım! Bakalım okul idaresi kime ceza verecek!',
          systemOutcomeNote: '⚠️ Zorba kendi mesajını geri çekip senin öfkeli mesajını kanıt olarak kaydetti!',
        },
        feedback:
          'Bilgin & Bekar (2025) çalışmasında vurgulandığı gibi saldırgan dille misilleme yapmak seni haklıyken haksız duruma düşürür.',
        empathyDelta: -10,
        securityDelta: -15,
        xp: 25,
        turn2Choices: [
          {
            id: 'B1',
            myMessageText: '[Yanıt vermeyi bırakır, ilk şantaj bildiriminin ekran kaydını alıp Okul PDR Servisine gider]',
            systemActionNote: '🛑 Tartışma kesildi, kanıtlar PDR öğretmenine iletildi.',
            isCorrect: true,
            finalIncomingReply: {
              senderName: 'PDR Rehberlik Servisi',
              senderHandle: '@zevra_pdr',
              avatarText: 'PDR',
              text: 'Olayın ilk şantaj mesajı incelendi, kışkırtmaya maruz kaldığın anlaşıldı ve koruma süreci başlatıldı.',
              systemBanner: '✅ Öfkeyi durdurup PDR servisine başvurarak süreci doğru raya oturttun.',
            },
            outcomeFeedback: 'Misillemeyi bırakıp resmi kanala başvurmak seni daha büyük bir hatadan korudu.',
            xpBonus: 55,
          },
          {
            id: 'B2',
            myMessageText: 'Arkadaşlarımı topladım, şimdi hesabını yorum yağmuruna tutup seni rezil edeceğiz!',
            isCorrect: false,
            finalIncomingReply: {
              senderName: 'Instagram Güvenlik',
              senderHandle: '@instagram',
              avatarText: '⚠️',
              text: 'Toplu taciz ve hakaret nedeniyle senin hesabına da kısıtlama getirildi.',
              systemBanner: '❌ Linç girişimi siber zorbalığı iki taraflı büyüttü.',
            },
            outcomeFeedback: 'Zorbalığa toplu zorbalıkla karşılık vermek herkesi suçlu duruma düşürür.',
            xpBonus: 10,
          },
        ],
      },
      {
        id: 'C',
        labelTag: 'Ekran Görüntüsü Al, Cevap Verme & Bildir (Doğru)',
        myMessageText: '[Mesaja cevap yazmaz; profil URL’si ve mesajların ekran görüntüsünü alıp hesabı "Şantaj/Zorbalık" olarak şikayet eder ve engeller]',
        systemActionNote: '📸 Kanıt kaydedildi • 🚫 @okul_itiraf_gizli99 engellendi ve raporlandı',
        isCorrect: true,
        otherPersonReply: {
          senderName: 'ZEVRA Güvenlik Asistanı',
          senderHandle: '@zevra_kalkan',
          avatarText: '🛡️',
          text: 'Harika! Zorba senden hiçbir yanıt alamadığı için paniğe kapıldı ve mesaj göndermesi engellendi. Kanıtların güvende!',
          systemOutcomeNote: '✅ ProTect (2024) Proaktif Koruma: Cevap vermeyip kanıt alarak zorbanın gücünü sıfırladın.',
        },
        feedback:
          'Kusursuz hamle! Cevap vermemek, ekran görüntüsü almak ve engellemek siber şantaj karşısındaki en etkili savunmadır.',
        empathyDelta: 20,
        securityDelta: 30,
        xp: 120,
        turn2Choices: [
          {
            id: 'C1',
            myMessageText: '[Aldığım ekran görüntülerini hemen aileme ve Okul PDR öğretmenime gösterip İki Faktörlü Doğrulamayı (2FA) açarım]',
            systemActionNote: '🤝 Aile ve Okul PDR Servisi bilgilendirildi • 🔐 2FA Aktif',
            isCorrect: true,
            finalIncomingReply: {
              senderName: 'PDR Uzm. Selin Aydın',
              senderHandle: '@pdr_rehberlik',
              avatarText: 'PDR',
              text: 'Kanıtları bizimle hemen paylaştığın için teşekkürler! Sahte hesap kapatıldı ve okul içinde gerekli önlemler alındı.',
              systemBanner: '🏆 Tam Puan! Mağdur rolünde soğukkanlılıkla kanıt topladın ve PDR desteğiyle krizi çözdün.',
            },
            outcomeFeedback: '10/10 Dijital Güvenlik! Hem kanıt aldın hem de yetişkin/PDR desteğini devreye soktun.',
            xpBonus: 65,
          },
          {
            id: 'C2',
            myMessageText: '[Engelledim ama kimseye anlatmayayım, kanıtları da telefonumdan sileyim gitsin]',
            isCorrect: false,
            finalIncomingReply: {
              senderName: 'ZEVRA Rehber',
              senderHandle: '@zevra',
              avatarText: 'ℹ️',
              text: 'Engellemek doğruydu ancak kanıtları silmek ve yetişkinlere haber vermemek, zorbanın yeni bir hesap açması durumunda seni kanıtsız bırakabilir.',
              systemBanner: '⚠️ Kanıtları asla silme ve yüksek riskli şantaj durumlarını mutlaka PDR/ailenle paylaş.',
            },
            outcomeFeedback: 'Şantaj vakalarında kanıtları saklamak ve bir yetişkine bildirmek şarttır.',
            xpBonus: 20,
          },
        ],
      },
    ],
    takeaway:
      'Instagram DM üzerinden gelen tehdit veya şantaj mesajlarına asla yanıt verme: Ekran görüntüsü al, hesabı şikayet/engelle ve hemen PDR öğretmenine/ailene anlat.',
    academicReference: 'Talpur & O\'Sullivan (2020) & ProTect (2024) — Yüksek Riskli Siber Şantaj Savunması',
  },

  // 2. TANIK ROLÜ — Instagram Sınıf Grubunda Alay ve Dışlama
  {
    id: 'ig-bystander-1',
    role: 'bystander',
    dmHeaderTitle: '10-B Tayfa Sohbet 🔥',
    dmHeaderSubtitle: 'Instagram Grup Sohbeti • 18 Üye Aktif',
    dmAvatarText: '10B',
    storyPreview: {
      type: 'reel_share',
      headerLabel: '@kaan_x gruba bir hikaye ekran kaydı gönderdi',
      mediaCaption: '🎥 [Yeni nakil gelen Elif’in derste heyecanlanıp konuşamadığı anın videosu]',
      tagBadge: 'Grup Dışlaması & Alay (Orta Risk)',
    },
    initialMessages: [
      {
        id: 'b1',
        sender: 'system',
        text: '📌 SANA ATANAN ROL: TANIK — Sınıfın Instagram DM grubundasın ve yeni arkadaşın Elif hakkında yazılanları görüyorsun.',
        time: '20:15',
      },
      {
        id: 'b2',
        sender: 'other',
        senderName: 'Kaan',
        senderHandle: '@kaan_x',
        avatarText: 'KA',
        text: 'Şu yeni gelen Elif’in sunumdaki haline bakın hahaha 😂 Daha iki kelimeyi bir araya getiremiyor!',
        time: '20:15',
      },
      {
        id: 'b3',
        sender: 'other',
        senderName: 'Melis',
        senderHandle: '@melis.su',
        avatarText: 'ME',
        text: 'Cidden çok tuhaf biri ya, cuma günkü sinema buluşmasına sakın çağırmayalım, gruptan da çıkaralım bence 🤭',
        time: '20:16',
      },
    ],
    turn1Choices: [
      {
        id: 'A',
        labelTag: 'Gruba Uyup Gül (Zorba-Yardımcısı)',
        myMessageText: 'Hahaha cidden çok komik video olmuş 😂🔥 Bence de çağırmayalım!',
        isCorrect: false,
        otherPersonReply: {
          senderName: 'Elif',
          senderHandle: '@elif_ylmz',
          avatarText: 'EL',
          text: 'Arkadaşlar ben de bu gruptayım ve yazdıklarınızı görüyorum... Neden böyle yapıyorsunuz? (Elif konuşmadan ayrıldı)',
          systemOutcomeNote: '💔 Attığın gülme mesajı zorbalığı büyüttü ve Elif ağlayarak gruptan çıktı.',
        },
        feedback:
          'Van Hee ve ark. (2018) araştırmasına göre zorbalığa gülerek katılan tanıklar "Bystander-Assistant" (Zorba-Yardımcısı) rolüne geçer ve mağdurun travmasını katlar.',
        empathyDelta: -25,
        securityDelta: -10,
        xp: 15,
        turn2Choices: [
          {
            id: 'A1',
            myMessageText: 'Arkadaşlar yaptığımız çok yanlıştı, Kaan videoyu sil lütfen! (Elif’e özelden DM atar: "Elif çok özür dilerim, yanındayım")',
            systemActionNote: '💬 Elif’e özelden özür ve destek DM’i gönderildi, PDR bilgilendirildi.',
            isCorrect: true,
            finalIncomingReply: {
              senderName: 'Elif',
              senderHandle: '@elif_ylmz',
              avatarText: 'EL',
              text: 'Özür dilemen ve hatanı fark etmen benim için önemliydi, teşekkür ederim...',
              systemBanner: '✅ Hatanı fark edip telafi ettin ve zorbalık zincirinden çıktın.',
            },
            outcomeFeedback: 'Yanlıştan dönüp mağdura destek olmak empatiyi yeniden inşa eder.',
            xpBonus: 55,
          },
          {
            id: 'A2',
            myMessageText: 'Aman çok alınganmış o da, şaka yaptık altı üstü!',
            isCorrect: false,
            finalIncomingReply: {
              senderName: 'Okul PDR Servisi',
              senderHandle: '@zevra_pdr',
              avatarText: 'PDR',
              text: 'Grup içi siber dışlama nedeniyle disiplin ve rehberlik görüşmesi başlatıldı.',
              systemBanner: '❌ "Şaka yaptık" bahanesi siber zorbalığın sorumluluğunu ortadan kaldırmaz.',
            },
            outcomeFeedback: 'Zorbalığı küçümsemek empatiyi yok eder.',
            xpBonus: 10,
          },
        ],
      },
      {
        id: 'B',
        labelTag: 'Görüldü At & Sessiz Kal (Pasif Tanık)',
        myMessageText: '[Mesajları okur ama popüler grupla ters düşmemek için hiçbir şey yazmadan ekranı kapatır]',
        systemActionNote: '👁️ "Görüldü" bırakıldı, müdahale edilmedi.',
        isCorrect: false,
        otherPersonReply: {
          senderName: 'Kaan',
          senderHandle: '@kaan_x',
          avatarText: 'KA',
          text: 'Kimse bir şey demediğine göre herkes hemfikir 😎 Şimdi bu videoyu okulun genel sayfasına da atıyorum!',
          systemOutcomeNote: '⚠️ Sessizliğin zorbalara "onay" gibi göründü ve video tüm okula yayılmaya başladı!',
        },
        feedback:
          'Muhammad Arif (2021) çalışmasında belirtildiği gibi tanıkların sessizliği zorbayı cesaretlendirir ve kartopu etkisini hızlandırır.',
        empathyDelta: -10,
        securityDelta: -5,
        xp: 25,
        turn2Choices: [
          {
            id: 'B1',
            myMessageText: 'Kaan dur, bu kadarı çok fazla! Videoyu hemen sil. [Ekran görüntüsü alıp PDR öğretmenine bildirir ve Elif’e destek mesajı yazar]',
            systemActionNote: '🛡️ Sessizlik bozuldu • PDR Servisine kanıt iletildi',
            isCorrect: true,
            finalIncomingReply: {
              senderName: 'Melis',
              senderHandle: '@melis.su',
              avatarText: 'ME',
              text: 'Haklısın galiba biraz abarttık, Kaan sil bence de başımız derde girmesin.',
              systemBanner: '✅ Sessizliği bozduğun an gruptaki hava değişti ve yayılım durduruldu!',
            },
            outcomeFeedback: 'Geç de olsa Savunucu Tanık olarak ses çıkarmak zorbalığı durdurur.',
            xpBonus: 55,
          },
          {
            id: 'B2',
            myMessageText: '[Yine karışmam, beni ilgilendirmez]',
            isCorrect: false,
            finalIncomingReply: {
              senderName: 'ZEVRA Analiz',
              senderHandle: '@zevra',
              avatarText: 'ℹ️',
              text: 'Video tüm okulda yayıldı ve Elif okul değiştirmek istediğini söyledi.',
              systemBanner: '❌ Tanıkların sessizliği siber zorbalığın en büyük yakıtıdır.',
            },
            outcomeFeedback: 'ZEVRA (Zero Exclusion) ilkesi, dışlamaya karşı ses çıkarmayı gerektirir.',
            xpBonus: 10,
          },
        ],
      },
      {
        id: 'C',
        labelTag: 'Savunucu Tanık Ol & Sınır Koy (Doğru)',
        myMessageText: 'Arkadaşlar bu yaptığınız hiç doğru değil. Hepimiz sunumda heyecanlanabiliriz, Kaan lütfen o videoyu hemen sil. Elif de cuma günü bizimle gelecek!',
        systemActionNote: '🛡️ Savunucu Tanık (Bystander-Defender) müdahalesi yapıldı',
        isCorrect: true,
        otherPersonReply: {
          senderName: 'Kaan',
          senderHandle: '@kaan_x',
          avatarText: 'KA',
          text: 'Şey... Ben öylesine atmıştım ya, tamam sildim videoyu büyütmeyin.',
          systemOutcomeNote: '✨ Tek bir net ve sakin cümlenle gruptaki zorbalık zincirini anında kırdın!',
        },
        feedback:
          'Mükemmel! Van Hee ve ark. (2018) literatüründe "Bystander-Defender" (Savunucu Tanık) olarak adlandırılan bu duruş, siber zorbalığı %70 oranında anında durdurur.',
        empathyDelta: 30,
        securityDelta: 25,
        xp: 120,
        turn2Choices: [
          {
            id: 'C1',
            myMessageText: '[Elif’e özelden DM atar: "Elif canını hiç sıkma, video silindi ve biz senin yanındayız. Yarın okulda birlikte oturalım mı? 💙"]',
            systemActionNote: '💙 Mağdura birebir duygusal destek verildi',
            isCorrect: true,
            finalIncomingReply: {
              senderName: 'Elif',
              senderHandle: '@elif_ylmz',
              avatarText: 'EL',
              text: 'Çok teşekkür ederim! Sen grupta öyle yazmasaydın kendimi çok yalnız hissedecektim, yarın görüşürüz! 🌿',
              systemBanner: '🏆 Örnek Savunucu Tanık! Hem grupta sınırı koydun hem de arkadaşının yalnızlığını sildin.',
            },
            outcomeFeedback: 'Zero Exclusion, Voice, Respect & Awareness (ZEVRA) ruhunu tam anlamıyla yaşattın!',
            xpBonus: 65,
          },
          {
            id: 'C2',
            myMessageText: 'Şimdi de Kaan’ın komik bir fotoğrafını bulup grupta paylaşayım da gününü görsün!',
            isCorrect: false,
            finalIncomingReply: {
              senderName: 'ZEVRA Rehber',
              senderHandle: '@zevra',
              avatarText: '⚠️',
              text: 'Arkadaşını savunman harikaydı ama zorbaya karşı zorbalık yapmak yeni bir döngü başlatır.',
              systemBanner: '⚠️ Savunucu Tanık kurallar içinde kalır, intikam peşinde koşmaz.',
            },
            outcomeFeedback: 'Doğru duruşu koruyup intikam tuzağına düşmemek gerekir.',
            xpBonus: 15,
          },
        ],
      },
    ],
    takeaway:
      'Bir Instagram grubunda dışlama veya alaya tanık olduğunda sessiz kalma: Savunucu Tanık olarak kuracağın tek bir cümle bile zorbayı durdurmaya yeter.',
    academicReference: 'Van Hee et al. (2018) & Muhammad Arif (2021) — Savunucu Tanık (Bystander-Defender) Etkisi',
  },

  // 3. ZORBA ROLÜ (EMPATİ & FARKINDALIK) — "Sadece Şakaydı" Hikaye Paylaşımı
  {
    id: 'ig-harasser-1',
    role: 'harasser',
    dmHeaderTitle: 'mert_demir09',
    dmHeaderSubtitle: 'Instagram DM • Sıra Arkadaşın',
    dmAvatarText: 'MD',
    storyPreview: {
      type: 'story_reply',
      headerLabel: 'Mert senin Instagram Hikayene yanıt verdi',
      mediaCaption: '📱 Senin Hikayen: [Mert’in derste uyuklarken ağzı açık fotoğrafı + "Yılın öğrencisi 😂💤" yazısı — 184 Görüntüleme]',
      tagBadge: 'Zorba Rolü Empati Simülasyonu • İfşa & Kartopu Etkisi',
    },
    initialMessages: [
      {
        id: 'h1',
        sender: 'system',
        text: '📌 SANA ATANAN ROL: ZORBA (EMPATİ FARKINDALIK ROLÜ) — "Eğlence/şaka olsun" diye sıra arkadaşın Mert’ten izinsiz çektiğin fotoğrafı Instagram hikayende paylaştın. Mert sana DM attı.',
        time: '21:05',
      },
      {
        id: 'h2',
        sender: 'other',
        senderName: 'Mert Demir',
        senderHandle: '@mert_demir09',
        avatarText: 'MD',
        text: 'Ya neden benden habersiz fotoğrafımı çekip hikayene attın?! Başka sınıflardan insanlar ekran görüntüsü alıp bana DM’den dalga geçiyorlar 😔',
        time: '21:05',
      },
      {
        id: 'h3',
        sender: 'other',
        senderName: 'Mert Demir',
        senderHandle: '@mert_demir09',
        avatarText: 'MD',
        text: 'Lütfen hemen siler misin hikayeni, kendimi çok kötü hissediyorum yarın okula bile gelmek istemiyorum...',
        time: '21:06',
      },
    ],
    turn1Choices: [
      {
        id: 'A',
        labelTag: '"Şakadan Anlamıyorsun" De & Silme (Zorbalıkta Israr)',
        myMessageText: 'Ya amma abarttın Mert! Altı üstü şaka yaptık, hem 200 kişi gördü bile çok komik etkileşim geliyor silemem 😂',
        isCorrect: false,
        otherPersonReply: {
          senderName: 'Mert Demir',
          senderHandle: '@mert_demir09',
          avatarText: 'MD',
          text: 'Senin "eğlencen" yüzünden herkes benimle alay ediyor! Seni gerçek arkadaşım sanmıştım. Ekran görüntüsünü aldım, aileme ve PDR öğretmenine gidiyorum.',
          systemOutcomeNote: '💥 "Sadece şakaydı" dediğin paylaşım arkadaşında derin bir yara açtı ve disiplin süreci başladı.',
        },
        feedback:
          'Van Hee ve ark. (2018) çalışmasında gösterildiği gibi "sadece şaka yapıyordum" savunması, mağdurun yaşadığı utancı ve kartopu etkisini ortadan kaldırmaz.',
        empathyDelta: -30,
        securityDelta: -25,
        xp: 15,
        turn2Choices: [
          {
            id: 'A1',
            myMessageText: 'Mert çok haklısın, beğeni uğruna seni ne kadar kırdığımı şimdi anladım. Hikayeyi hemen sildim, çok özür dilerim. Paylaşanlara da sildireceğim.',
            systemActionNote: '🗑️ Hikaye silindi • Özür ve telafi mesajı gönderildi',
            isCorrect: true,
            finalIncomingReply: {
              senderName: 'Mert Demir',
              senderHandle: '@mert_demir09',
              avatarText: 'MD',
              text: 'Keşke en başta silseydin ama hatanı anlayıp kaldırman yine de önemli...',
              systemBanner: '✅ Empati kurarak hatadan döndün ve zararın büyümesini durdurdun.',
            },
            outcomeFeedback: 'Zorba konumuna düştüğünü fark ettiğin an durup telafi etmek değişimin ilk adımıdır.',
            xpBonus: 55,
          },
          {
            id: 'A2',
            myMessageText: 'Kime şikayet edersen et, kendi profilim istediğimi paylaşırım!',
            isCorrect: false,
            finalIncomingReply: {
              senderName: 'Okul Disiplin & PDR Kurulu',
              senderHandle: '@zevra_pdr',
              avatarText: '⚖️',
              text: 'Kişisel verilerin izinsiz paylaşımı ve siber zorbalık nedeniyle resmi işlem başlatıldı.',
              systemBanner: '❌ Başkasının fotoğrafını rızası olmadan paylaşmak kişisel hak ihlalidir.',
            },
            outcomeFeedback: 'Ekranın arkasında duyguları olan gerçek bir insan olduğunu asla unutma.',
            xpBonus: 5,
          },
        ],
      },
      {
        id: 'B',
        labelTag: 'Bahane Bulup Geçişmeye Çalış (Yetersiz)',
        myMessageText: 'Tamam kızma ya, yakın arkadaşlar (Close Friends) listesine çekiyorum hikayeyi, sadece bizim sınıf görsün.',
        isCorrect: false,
        otherPersonReply: {
          senderName: 'Mert Demir',
          senderHandle: '@mert_demir09',
          avatarText: 'MD',
          text: 'Yakın arkadaşlarda olması neyi değiştirir ki?! Ben o fotoğrafın hiçbir yerde durmasını istemiyorum, rızam yok!',
          systemOutcomeNote: '⚠️ İzinsiz bir görüntüyü kapalı grupta tutmak da mahremiyet ihlalidir.',
        },
        feedback:
          'Bir kişinin rızası olmayan görüntüyü "sadece yakın arkadaşlara" açmak siber zorbalığı meşrulaştırmaz.',
        empathyDelta: -15,
        securityDelta: -10,
        xp: 25,
        turn2Choices: [
          {
            id: 'B1',
            myMessageText: 'Çok özür dilerim Mert, haklısın rızan olmadan hiç atmamalıydım. Şimdi hikayeyi tamamen sildim, telefonumdan da sildim.',
            systemActionNote: '🗑️ Hikaye tamamen kaldırıldı',
            isCorrect: true,
            finalIncomingReply: {
              senderName: 'Mert Demir',
              senderHandle: '@mert_demir09',
              avatarText: 'MD',
              text: 'Tamamen sildiğin için sağ ol, lütfen bir daha sormadan çekme.',
              systemBanner: '✅ Arkadaşının sınırına ve rızasına saygı göstererek doğru kararı verdin.',
            },
            outcomeFeedback: 'Dijital dünyada "açık rıza" (izin almak) en temel saygı kuralıdır.',
            xpBonus: 55,
          },
          {
            id: 'B2',
            myMessageText: 'İyi tamam 24 saat dolunca kendiliğinden silinecek zaten, bekle işte.',
            isCorrect: false,
            finalIncomingReply: {
              senderName: 'Mert Demir',
              senderHandle: '@mert_demir09',
              avatarText: 'MD',
              text: '(Mert seni engelledi ve durumu rehber öğretmene bildirdi)',
              systemBanner: '❌ 24 saat beklemek yayılımı durdurmaz; arkadaşlığını kaybettin.',
            },
            outcomeFeedback: 'Karşı taraf rahatsız olduğunu belirttiği saniye içerik kaldırılmalıdır.',
            xpBonus: 10,
          },
        ],
      },
      {
        id: 'C',
        labelTag: 'Empati Kur, Hemen Sil & İçten Özür Dile (Doğru)',
        myMessageText: 'Mert çok özür dilerim, paylaşırken seni bu kadar üzeceğini ve başkalarının dalga geçeceğini hiç düşünmemiştim. Hikayeyi şu an sildim! 🙏',
        systemActionNote: '🗑️ Hikaye anında silindi • 💙 Empati ve sorumluluk alındı',
        isCorrect: true,
        otherPersonReply: {
          senderName: 'Mert Demir',
          senderHandle: '@mert_demir09',
          avatarText: 'MD',
          text: 'Hemen silmene ve beni anlamana çok sevindim... Ama Kaan ekran görüntüsü almıştı, sınıfta yaymasından korkuyorum.',
          systemOutcomeNote: '✨ Empatin sayesinde Mert rahatladı; şimdi kartopu etkisini tamamen durdurma zamanı!',
        },
        feedback:
          'Üstün empati! Zorba rolü simülasyonunun amacı tam olarak budur: "Eğlence" niyetiyle yapılan bir paylaşımın karşı taraftaki etkisini görüp anında durmak.',
        empathyDelta: 30,
        securityDelta: 25,
        xp: 120,
        turn2Choices: [
          {
            id: 'C1',
            myMessageText: 'Hiç merak etme, şimdi hikayeme "Mert’ten izinsiz attığım fotoğraf yanlıştı, ekran görüntüsü alan herkes hemen silsin" yazıyorum ve Kaan’la da konuşuyorum!',
            systemActionNote: '🛡️ Kartopu etkisi durduruldu • Açık düzeltme yayınlandı',
            isCorrect: true,
            finalIncomingReply: {
              senderName: 'Mert Demir',
              senderHandle: '@mert_demir09',
              avatarText: 'MD',
              text: 'Gerçekten çok teşekkür ederim dostum, böyle arkamda durman her şeyi düzeltti! Yarın okulda görüşürüz 💙',
              systemBanner: '🏆 Tam Empati & Sorumluluk! Hatayı hem sildin hem de yayılımını aktif olarak engelledin.',
            },
            outcomeFeedback: 'ZEVRA — "Respect Beyond the Screen" (Ekranın ötesinde saygı) ilkesini mükemmel uyguladın!',
            xpBonus: 65,
          },
          {
            id: 'C2',
            myMessageText: 'Ben kendi hikayemi sildim, Kaan ne yaparsa yapsın ona karışamam.',
            isCorrect: false,
            finalIncomingReply: {
              senderName: 'ZEVRA Rehber',
              senderHandle: '@zevra',
              avatarText: 'ℹ️',
              text: 'İlk paylaşımı sen başlattığın için yayılımı durdurmak da senin sorumluluğundur.',
              systemBanner: '⚠️ Başlattığın bir paylaşımın yayılımını durdurmak için aktif çaba göstermelisin.',
            },
            outcomeFeedback: 'Sorumluluk, başlattığın kartopu etkisini tamamen durdurmayı gerektirir.',
            xpBonus: 20,
          },
        ],
      },
    ],
    takeaway:
      'Zorba rolü deneyimi gösterir ki: "Sadece şakaydı" diyerek izinsiz paylaştığın bir hikaye bile ekranın arkasındaki arkadaşını derinden yaralayabilir. Paylaşmadan önce izin al ve empati kur!',
    academicReference: 'Van Hee et al. (2018) & Bilgin & Bekar (2025) — Zorba Perspektifi ve Kartopu Etkisinin Önlenmesi',
  },
];

interface LiveChatMessage {
  id: string;
  sender: 'other' | 'me' | 'system';
  senderName?: string;
  senderHandle?: string;
  avatarText?: string;
  text: string;
  systemNote?: string;
  time: string;
}

interface SimulationPageProps {
  user: UserProfile;
  onNavigate: (tab: NavigationTab) => void;
  onUpdateXp: (xp: number) => void;
}

export const SimulationPage: React.FC<SimulationPageProps> = ({
  user,
  onNavigate,
  onUpdateXp,
}) => {
  // Start with a random scenario index so the student gets a random role right away!
  const [scenarioPool, setScenarioPool] = useState<InstagramChatScenario[]>(INSTAGRAM_SCENARIOS);
  const [currentIndex, setCurrentIndex] = useState<number>(() =>
    Math.floor(Math.random() * INSTAGRAM_SCENARIOS.length)
  );
  const [chatMessages, setChatMessages] = useState<LiveChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [pickedTurn1, setPickedTurn1] = useState<ChatTurnChoice | null>(null);
  const [pickedTurn2, setPickedTurn2] = useState<ChatTurnChoice['turn2Choices'][0] | null>(null);
  const [empathyScore, setEmpathyScore] = useState(82);
  const [securityScore, setSecurityScore] = useState(82);
  const [completedCount, setCompletedCount] = useState(0);
  const [loadingAi, setLoadingAi] = useState(false);
  const [usedScenarioIds, setUsedScenarioIds] = useState<string[]>([]);
  const [customDmInput, setCustomDmInput] = useState('');

  const chatContainerRef = useRef<HTMLDivElement | null>(null);

  const activeScenario = scenarioPool[currentIndex % scenarioPool.length];
  const roleInfo = ROLE_META[activeScenario.role];

  // Initialize chat messages whenever activeScenario changes
  useEffect(() => {
    setPickedTurn1(null);
    setPickedTurn2(null);
    setIsTyping(false);
    setChatMessages(
      activeScenario.initialMessages.map((m) => ({
        ...m,
      }))
    );
  }, [activeScenario.id]);

  // Auto-scroll Instagram DM chat window to bottom when new messages arrive
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages, isTyping]);

  // Assign a new random role & scenario (never repeating the current one!)
  const handleRandomRoleScenario = () => {
    const otherIndices = scenarioPool
      .map((_, i) => i)
      .filter((i) => i !== currentIndex % scenarioPool.length);
    const nextIdx =
      otherIndices[Math.floor(Math.random() * otherIndices.length)] ??
      (currentIndex + 1) % scenarioPool.length;
    setCurrentIndex(nextIdx);
  };

  // Generate a brand-new dynamic AI scenario with a randomly selected role and convert it to Instagram DM chat
  const handleGenerateRandomAiScenario = async () => {
    setLoadingAi(true);
    const roles: SimulationRole[] = ['victim', 'bystander', 'harasser'];
    const otherRoles = roles.filter((r) => r !== activeScenario.role);
    const randomRole = otherRoles[Math.floor(Math.random() * otherRoles.length)] || 'victim';

    const randomTopics: Record<SimulationRole, string[]> = {
      victim: [
        'Instagram hikayemde paylaştığım çizimle sahte bir hesaptan alay edilmesi ve tehdit DM’i',
        'Oyun turnuvası sonrası Instagram DM üzerinden hesap şifresi şantajı',
      ],
      bystander: [
        'Lise sınıfının Instagram DM grubunda bir arkadaşın dış görünüşüyle ilgili montaj fotoğraf paylaşılması',
        'Okul itiraf sayfasında sınıf arkadaşın hakkında yalan dedikodu DM zinciri',
      ],
      harasser: [
        'Sıra arkadaşının derste yanlış cevap verdiği ses kaydını komik olsun diye Instagram DM grubuna atmak',
        'Takım arkadaşına kızıp Instagram hikayesinde onu hedef gösteren paylaşım yapmak',
      ],
    };

    const topicList = randomTopics[randomRole];
    const chosenTopic = topicList[Math.floor(Math.random() * topicList.length)];

    try {
      const res = await fetch('/api/gemini/scenario-generator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: randomRole,
          topic: chosenTopic,
          excludeIds: usedScenarioIds,
        }),
      });
      const data = await res.json();
      if (data?.scenario && Array.isArray(data.scenario.options)) {
        const s = data.scenario;
        if (s.id) {
          setUsedScenarioIds((prev) => [...prev, s.id]);
        }
        const charName = s.character || 'Okul Arkadaşı';
        const handle = `@${charName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_ig`;

        const converted: InstagramChatScenario = {
          id: `ai-ig-${Date.now()}`,
          role: randomRole,
          dmHeaderTitle: handle.slice(1),
          dmHeaderSubtitle: `Instagram DM Simülasyonu • ${s.contextTag || 'Dinamik Senaryo'}`,
          dmAvatarText: charName.slice(0, 2).toUpperCase(),
          storyPreview: {
            type: 'story_reply',
            headerLabel: 'Instagram Hikaye / DM Etkileşimi',
            mediaCaption: `📱 ${s.title}`,
            tagBadge: s.contextTag || 'Canlı Senaryo',
          },
          initialMessages: [
            {
              id: 'init-sys',
              sender: 'system',
              text: `📌 RASTGELE ATANAN ROL: ${ROLE_META[randomRole].label} — ${s.situation}`,
              time: '20:30',
            },
            {
              id: 'init-1',
              sender: 'other',
              senderName: charName,
              senderHandle: handle,
              avatarText: charName.slice(0, 2).toUpperCase(),
              text:
                randomRole === 'harasser'
                  ? 'Ya neden böyle bir şeyi paylaşıp beni herkesin önünde zor durumda bıraktın? Lütfen hemen sil şunu!'
                  : randomRole === 'bystander'
                  ? 'Gruptaki mesajları gördün mü? Herkes yükleniyor, sen ne diyorsun bu duruma?'
                  : 'Bu paylaşımı ve mesajları görüyorsun değil mi? Şimdi ne yapacaksın bakalım!',
              time: '20:31',
            },
          ],
          turn1Choices: s.options.map((opt: any, idx: number) => ({
            id: opt.id || ['A', 'B', 'C'][idx] || String(idx + 1),
            labelTag: opt.isCorrect ? 'Güvenli & Empatik Hamle' : `Seçenek ${opt.id || idx + 1}`,
            myMessageText: opt.text,
            isCorrect: Boolean(opt.isCorrect),
            otherPersonReply: {
              senderName: charName,
              senderHandle: handle,
              avatarText: charName.slice(0, 2).toUpperCase(),
              text:
                opt.consequence ||
                (opt.isCorrect
                  ? 'Bu net ve bilinçli tavrın karşısında geri adım atıldı.'
                  : 'Bu tepkin durumu daha da gerginleştirdi!'),
              systemOutcomeNote: opt.feedback,
            },
            feedback: opt.feedback || '',
            empathyDelta: typeof opt.empathyDelta === 'number' ? opt.empathyDelta : opt.isCorrect ? 25 : -15,
            securityDelta:
              typeof opt.securityDelta === 'number' ? opt.securityDelta : opt.isCorrect ? 25 : -15,
            xp: typeof opt.xp === 'number' ? opt.xp : opt.isCorrect ? 110 : 25,
            turn2Choices:
              Array.isArray(opt.followUpOptions) && opt.followUpOptions.length >= 2
                ? opt.followUpOptions.map((fo: any) => ({
                    id: fo.id || 'F1',
                    myMessageText: fo.text,
                    isCorrect: Boolean(fo.isCorrect),
                    finalIncomingReply: {
                      senderName: 'ZEVRA Güvenlik & PDR',
                      senderHandle: '@zevra_pdr',
                      avatarText: '🛡️',
                      text: fo.outcome || 'Süreç tamamlandı.',
                      systemBanner: fo.outcome || 'Simülasyon tamamlandı.',
                    },
                    outcomeFeedback: fo.outcome || '',
                    xpBonus: typeof fo.xpBonus === 'number' ? fo.xpBonus : fo.isCorrect ? 60 : 15,
                  }))
                : [
                    {
                      id: 'F1',
                      myMessageText:
                        'Ekran görüntülerini saklayıp durumu Okul PDR Rehberlik Servisi ve ailemle paylaşıyorum.',
                      isCorrect: true,
                      finalIncomingReply: {
                        senderName: 'ZEVRA PDR',
                        senderHandle: '@zevra_pdr',
                        avatarText: '🛡️',
                        text: 'Kanıtların alındı ve güvenli destek süreci başlatıldı.',
                        systemBanner: '✅ Doğru son hamle ile süreci güvenle tamamladın!',
                      },
                      outcomeFeedback: 'Harika tamamlama!',
                      xpBonus: 60,
                    },
                    {
                      id: 'F2',
                      myMessageText: 'Kimseye söylemeden olayı kendi başıma kapatıyorum.',
                      isCorrect: false,
                      finalIncomingReply: {
                        senderName: 'ZEVRA Rehber',
                        senderHandle: '@zevra',
                        avatarText: '⚠️',
                        text: 'Yalnız kalmak yerine her zaman PDR ve aile desteğine başvurmalısın.',
                        systemBanner: '⚠️ Destek kanallarını kullanmayı ihmal etme.',
                      },
                      outcomeFeedback: 'Her zaman güvendiğin bir yetişkine danışmalısın.',
                      xpBonus: 15,
                    },
                  ],
          })),
          takeaway: s.takeaway || 'Ekranın ötesinde saygı (ZEVRA) her mesajda senin seçiminle başlar.',
          academicReference:
            s.academicReference || 'Van Hee et al. (2018) & Talpur & O\'Sullivan (2020)',
        };

        setScenarioPool((prev) => [...prev, converted]);
        setCurrentIndex(scenarioPool.length);
      } else {
        handleRandomRoleScenario();
      }
    } catch {
      handleRandomRoleScenario();
    } finally {
      setLoadingAi(false);
    }
  };

  // Handle Turn 1 message send inside the Instagram DM chat
  const handleSendTurn1 = (choice: ChatTurnChoice) => {
    if (pickedTurn1 || isTyping) return;
    setPickedTurn1(choice);

    const nowTime = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

    // Append user's sent DM message
    setChatMessages((prev) => [
      ...prev,
      {
        id: `me-1-${Date.now()}`,
        sender: 'me',
        text: choice.myMessageText,
        systemNote: choice.systemActionNote,
        time: nowTime,
      },
    ]);

    setEmpathyScore((prev) => Math.max(10, Math.min(100, prev + choice.empathyDelta)));
    setSecurityScore((prev) => Math.max(10, Math.min(100, prev + choice.securityDelta)));
    onUpdateXp(choice.xp);

    // Simulate realistic Instagram "yazıyor..." delay before other person replies
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setChatMessages((prev) => [
        ...prev,
        {
          id: `other-1-${Date.now()}`,
          sender: 'other',
          senderName: choice.otherPersonReply.senderName,
          senderHandle: choice.otherPersonReply.senderHandle,
          avatarText: choice.otherPersonReply.avatarText,
          text: choice.otherPersonReply.text,
          systemNote: choice.otherPersonReply.systemOutcomeNote,
          time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }, 950);
  };

  // Handle Turn 2 follow-up message send inside the Instagram DM chat
  const handleSendTurn2 = (choice2: ChatTurnChoice['turn2Choices'][0]) => {
    if (pickedTurn2 || isTyping) return;
    setPickedTurn2(choice2);

    const nowTime = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

    setChatMessages((prev) => [
      ...prev,
      {
        id: `me-2-${Date.now()}`,
        sender: 'me',
        text: choice2.myMessageText,
        systemNote: choice2.systemActionNote,
        time: nowTime,
      },
    ]);

    onUpdateXp(choice2.xpBonus);
    setCompletedCount((prev) => prev + 1);

    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setChatMessages((prev) => [
        ...prev,
        {
          id: `other-2-${Date.now()}`,
          sender: 'other',
          senderName: choice2.finalIncomingReply.senderName,
          senderHandle: choice2.finalIncomingReply.senderHandle,
          avatarText: choice2.finalIncomingReply.avatarText,
          text: choice2.finalIncomingReply.text,
          systemNote: choice2.finalIncomingReply.systemBanner,
          time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }, 900);
  };

  // Handle free-form DM message typed by the student using ZEVRA Local Simulation AI (/api/zevra/dm-turn)
  const handleSendCustomDm = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = customDmInput.trim();
    if (!text || isTyping || pickedTurn2) return;
    setCustomDmInput('');

    const nowTime = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    const turnNum = pickedTurn1 ? 2 : 1;

    setChatMessages((prev) => [
      ...prev,
      {
        id: `me-custom-${Date.now()}`,
        sender: 'me',
        text,
        time: nowTime,
      },
    ]);

    setIsTyping(true);
    try {
      const saidReplies = chatMessages.filter((m) => m.sender === 'other').map((m) => m.text);
      const res = await fetch('/api/zevra/dm-turn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: activeScenario.role,
          character: activeScenario.dmHeaderTitle,
          title: activeScenario.storyPreview?.mediaCaption || activeScenario.dmHeaderSubtitle,
          message: text,
          turn: turnNum,
          said: saidReplies,
        }),
      });
      const data = await res.json();
      setIsTyping(false);

      const senderName = data.senderName || activeScenario.dmHeaderTitle;
      const senderHandle = `@${activeScenario.dmHeaderTitle}`;
      const replyText = data.replyText || 'Mesajını gördüm...';
      const isOk = Boolean(data.isCorrect);
      const fb = data.feedback || '';
      const empDelta = typeof data.empathyDelta === 'number' ? data.empathyDelta : 10;
      const secDelta = typeof data.securityDelta === 'number' ? data.securityDelta : 10;
      const xpVal = typeof data.xp === 'number' ? data.xp : 60;

      setEmpathyScore((prev) => Math.max(10, Math.min(100, prev + empDelta)));
      setSecurityScore((prev) => Math.max(10, Math.min(100, prev + secDelta)));
      onUpdateXp(xpVal);

      setChatMessages((prev) => [
        ...prev,
        {
          id: `other-custom-${Date.now()}`,
          sender: 'other',
          senderName,
          senderHandle,
          avatarText: activeScenario.dmAvatarText,
          text: replyText,
          systemNote: `[${data.model || 'zevra-simulasyon-gpt-26m'}] ${fb}`,
          time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);

      if (!pickedTurn1) {
        const defaultFollowUps = activeScenario.turn1Choices.find((c) => c.isCorrect === isOk)?.turn2Choices ||
          activeScenario.turn1Choices[0]?.turn2Choices || [];
        setPickedTurn1({
          id: 'CUSTOM-1',
          labelTag: 'Kendi Yazdığın DM Mesajı (ZEVRA Yerel AI)',
          myMessageText: text,
          isCorrect: isOk,
          otherPersonReply: {
            senderName,
            senderHandle,
            avatarText: activeScenario.dmAvatarText,
            text: replyText,
            systemOutcomeNote: fb,
          },
          feedback: fb,
          empathyDelta: empDelta,
          securityDelta: secDelta,
          xp: xpVal,
          turn2Choices: defaultFollowUps,
        });
      } else {
        setCompletedCount((prev) => prev + 1);
        setPickedTurn2({
          id: 'CUSTOM-2',
          myMessageText: text,
          isCorrect: isOk,
          finalIncomingReply: {
            senderName,
            senderHandle,
            avatarText: activeScenario.dmAvatarText,
            text: replyText,
            systemBanner: fb,
          },
          outcomeFeedback: fb,
          xpBonus: xpVal,
        });
      }
    } catch {
      setIsTyping(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <button
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Ana Sayfaya Dön
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-bold text-slate-300">
            <HeartHandshake className="w-3.5 h-3.5 text-emerald-400" />
            Empati: <span className="text-emerald-400 font-black">{empathyScore}/100</span>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-bold text-slate-300">
            <Shield className="w-3.5 h-3.5 text-sky-400" />
            Güvenlik: <span className="text-sky-400 font-black">{securityScore}/100</span>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-xs font-black text-amber-300">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            {user.xp} XP • {completedCount} Sohbet Tamamlandı
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT / CENTER 7 COLUMNS: REALISTIC INSTAGRAM DM CHAT SIMULATOR */}
        <div className="lg:col-span-7">
          <div className="bg-[#000000] border-2 border-[#262626] rounded-[32px] overflow-hidden shadow-2xl flex flex-col">
            {/* Instagram Direct Top Header */}
            <div className="px-4 py-3.5 bg-[#0a0a0a] border-b border-[#262626] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={handleRandomRoleScenario}
                  title="Yeni Rastgele Sohbete Geç"
                  className="text-white hover:text-slate-300 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>

                {/* Instagram Gradient Story Ring Avatar */}
                <div className="p-[2px] rounded-full bg-gradient-to-tr from-amber-400 via-fuchsia-500 to-purple-600">
                  <div className="w-9 h-9 rounded-full bg-[#121212] border-2 border-black flex items-center justify-center text-white font-black text-xs">
                    {activeScenario.dmAvatarText}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-white tracking-tight">
                      {activeScenario.dmHeaderTitle}
                    </span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400" title="Aktif" />
                  </div>
                  <span className="text-[11px] text-neutral-400 block">
                    {activeScenario.dmHeaderSubtitle}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4 text-white">
                <Phone className="w-5 h-5 opacity-80" />
                <Video className="w-5 h-5 opacity-80" />
                <Info className="w-5 h-5 opacity-80" />
              </div>
            </div>

            {/* Randomly Assigned Role Banner inside Instagram Top Bar */}
            <div
              className={`px-4 py-2 border-b border-[#262626] flex items-center justify-between text-xs ${roleInfo.bgClass}`}
            >
              <div className="flex items-center gap-2 font-black">
                {roleInfo.icon}
                <span className={roleInfo.colorClass}>
                  🎲 RASTGELE ATANAN ROLÜN: {roleInfo.label}
                </span>
              </div>
              <button
                onClick={handleRandomRoleScenario}
                className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Shuffle className="w-3 h-3" />
                Rastgele Rol Değiştir
              </button>
            </div>

            {/* Instagram DM Scrollable Message Thread */}
            <div
              ref={chatContainerRef}
              className="p-4 space-y-4 h-[430px] overflow-y-auto bg-[#000000]"
            >
              {/* Instagram Story / Post Context Card at Top of Thread */}
              {activeScenario.storyPreview && (
                <div className="mx-auto max-w-md bg-[#121212] border border-[#262626] rounded-2xl p-3.5 text-xs space-y-2">
                  <div className="flex items-center justify-between text-neutral-400 text-[11px]">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <Camera className="w-3.5 h-3.5 text-pink-500" />
                      {activeScenario.storyPreview.headerLabel}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-pink-500/15 text-pink-300 font-bold text-[10px]">
                      {activeScenario.storyPreview.tagBadge}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#1c1c1c] border border-[#2e2e2e] text-neutral-200 font-semibold leading-relaxed">
                    {activeScenario.storyPreview.mediaCaption}
                  </div>
                </div>
              )}

              {/* Chat Bubbles */}
              {chatMessages.map((msg) => {
                if (msg.sender === 'system') {
                  return (
                    <div
                      key={msg.id}
                      className="mx-auto max-w-md text-center px-3.5 py-2 rounded-xl bg-neutral-900/90 border border-neutral-800 text-[11px] text-neutral-300 font-semibold"
                    >
                      {msg.text}
                    </div>
                  );
                }

                const isMe = msg.sender === 'me';

                return (
                  <div key={msg.id} className="space-y-1.5 animate-fade-in">
                    <div
                      className={`flex items-end gap-2.5 ${
                        isMe ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      {!isMe && (
                        <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 p-[1.5px] shrink-0">
                          <div className="w-full h-full rounded-full bg-neutral-900 flex items-center justify-center text-[10px] font-black text-white">
                            {msg.avatarText || 'IG'}
                          </div>
                        </div>
                      )}

                      <div className={`max-w-[78%] space-y-1`}>
                        {!isMe && msg.senderName && (
                          <div className="text-[10px] text-neutral-400 font-semibold pl-1">
                            {msg.senderName}{' '}
                            <span className="text-neutral-500">{msg.senderHandle}</span>
                          </div>
                        )}
                        <div
                          className={`px-4 py-2.5 text-xs sm:text-sm leading-relaxed font-medium ${
                            isMe
                              ? 'bg-gradient-to-r from-[#6366f1] via-[#8b5cf6] to-[#ec4899] text-white rounded-2xl rounded-br-xs shadow-md'
                              : 'bg-[#262626] text-neutral-100 rounded-2xl rounded-bl-xs'
                          }`}
                        >
                          {msg.text}
                        </div>
                        <div
                          className={`text-[10px] text-neutral-500 px-1 ${
                            isMe ? 'text-right' : 'text-left'
                          }`}
                        >
                          {msg.time} {isMe && '• Gönderildi'}
                        </div>
                      </div>
                    </div>

                    {msg.systemNote && (
                      <div className="mx-auto max-w-md px-3 py-1.5 rounded-lg bg-indigo-950/50 border border-indigo-500/30 text-[11px] text-indigo-200 font-semibold text-center">
                        {msg.systemNote}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Realistic Instagram Typing Indicator ("yazıyor...") */}
              {isTyping && (
                <div className="flex items-center gap-2.5 justify-start animate-fade-in">
                  <div className="w-7 h-7 rounded-full bg-neutral-800 flex items-center justify-center text-[10px] font-bold text-white">
                    {activeScenario.dmAvatarText}
                  </div>
                  <div className="px-4 py-2.5 rounded-2xl bg-[#262626] text-neutral-300 text-xs font-semibold flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-bounce [animation-delay:150ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-bounce [animation-delay:300ms]" />
                    <span className="ml-1 text-[11px] text-neutral-400">yazıyor...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Instagram DM Bottom Interactive Reply Composer */}
            <div className="p-3.5 bg-[#0a0a0a] border-t border-[#262626] space-y-2.5">
              {/* Stage 1 Reply Bubbles */}
              {!pickedTurn1 && !isTyping && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[11px] font-black uppercase tracking-wider text-pink-400">
                      1. Sohbet Hamlen: Instagram DM’den Nasıl Yanıt Verirsin?
                    </span>
                  </div>
                  <div className="space-y-2">
                    {activeScenario.turn1Choices.map((choice) => (
                      <button
                        key={choice.id}
                        onClick={() => handleSendTurn1(choice)}
                        className="w-full text-left p-3 rounded-2xl bg-[#161616] hover:bg-[#222222] border border-[#2e2e2e] hover:border-pink-500/50 transition-all flex items-center justify-between gap-3 group cursor-pointer"
                      >
                        <div className="space-y-0.5 flex-1">
                          <span className="text-[10px] font-black uppercase tracking-wider text-purple-400 block">
                            {choice.labelTag}
                          </span>
                          <p className="text-xs text-neutral-100 font-medium leading-snug">
                            &ldquo;{choice.myMessageText}&rdquo;
                          </p>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-indigo-500 to-pink-500 flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-transform">
                          <Send className="w-3.5 h-3.5" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Stage 2 Follow-up Reply Bubbles */}
              {pickedTurn1 && !pickedTurn2 && !isTyping && (
                <div className="space-y-2 animate-fade-in">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[11px] font-black uppercase tracking-wider text-sky-400">
                      2. Sohbet Hamlen: Karşı Tarafın Tepkisine Son Yanıtın Ne Olur?
                    </span>
                  </div>
                  <div className="space-y-2">
                    {pickedTurn1.turn2Choices.map((choice2) => (
                      <button
                        key={choice2.id}
                        onClick={() => handleSendTurn2(choice2)}
                        className="w-full text-left p-3 rounded-2xl bg-[#161616] hover:bg-[#222222] border border-[#2e2e2e] hover:border-sky-500/50 transition-all flex items-center justify-between gap-3 group cursor-pointer"
                      >
                        <p className="text-xs text-neutral-100 font-medium leading-snug flex-1">
                          &ldquo;{choice2.myMessageText}&rdquo;
                        </p>
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-sky-500 to-indigo-500 flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-transform">
                          <Send className="w-3.5 h-3.5" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Completed Conversation Bar */}
              {pickedTurn2 && !isTyping && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Instagram DM Simülasyonu Tamamlandı!
                  </span>
                  <button
                    onClick={handleRandomRoleScenario}
                    className="px-4 py-2 rounded-full bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 text-white font-black text-xs flex items-center gap-1.5 shadow-lg hover:opacity-95 transition-all cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    Yeni Rastgele Rol & Sohbete Geç →
                  </button>
                </div>
              )}

              {/* Interactive Instagram Message Input Bar (Powered by ZEVRA Local Simulation GPT) */}
              <form
                onSubmit={handleSendCustomDm}
                className="flex items-center gap-2.5 px-3 py-2 rounded-full bg-[#121212] border border-[#2e2e2e] focus-within:border-pink-500/60 text-xs transition-colors"
              >
                <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-white shrink-0">
                  <Camera className="w-3.5 h-3.5" />
                </div>
                <input
                  type="text"
                  value={customDmInput}
                  onChange={(e) => setCustomDmInput(e.target.value)}
                  disabled={Boolean(pickedTurn2) || isTyping}
                  placeholder={
                    pickedTurn2
                      ? 'Sohbet tamamlandı — yeni rastgele role geçebilirsin...'
                      : 'Kendi Instagram DM mesajını yaz (veya üstteki balonlardan seç)...'
                  }
                  className="flex-1 bg-transparent text-white placeholder-neutral-500 focus:outline-none text-xs"
                />
                {customDmInput.trim() && !pickedTurn2 ? (
                  <button
                    type="submit"
                    className="px-3 py-1 rounded-full bg-gradient-to-r from-indigo-500 to-pink-500 text-white font-black text-[11px] cursor-pointer"
                  >
                    Gönder
                  </button>
                ) : (
                  <>
                    <ImageIcon className="w-4 h-4 text-neutral-500" />
                    <Heart className="w-4 h-4 text-neutral-500" />
                  </>
                )}
              </form>
            </div>
          </div>
        </div>

        {/* RIGHT 5 COLUMNS: RANDOM ROLE INFO, LIVE FEEDBACK & AI GENERATOR */}
        <div className="lg:col-span-5 space-y-5">
          {/* Random Role Assignment Card */}
          <div className="synkra-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-pink-400 flex items-center gap-1.5">
                <Shuffle className="w-4 h-4" />
                Rastgele Rol Dağıtım Sistemi
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-black border ${roleInfo.bgClass} ${roleInfo.borderClass} ${roleInfo.colorClass}`}
              >
                {roleInfo.label}
              </span>
            </div>

            <h2 className="text-xl font-black text-white">
              Instagram DM Gerçek Zamanlı Sohbet Simülasyonu
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {roleInfo.shortDesc}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <button
                onClick={handleRandomRoleScenario}
                className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-black text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Shuffle className="w-4 h-4 text-pink-400" />
                🎲 Rastgele Yeni Rol Ver
              </button>
              <button
                onClick={handleGenerateRandomAiScenario}
                disabled={loadingAi}
                className="py-3 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg transition-all disabled:opacity-50 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                {loadingAi ? 'AI Sohbet Üretiyor...' : 'AI ile Yeni DM Senaryosu'}
              </button>
            </div>
          </div>

          {/* Live Pedagogical Analysis of the User's Chat Decisions */}
          {pickedTurn1 && (
            <div className="synkra-card rounded-3xl p-6 space-y-4 animate-fade-in">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-sky-400">
                {pickedTurn1.isCorrect ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400" />
                )}
                <span>1. Mesaj Analizi ({pickedTurn1.xp} XP)</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {pickedTurn1.feedback}
              </p>

              {pickedTurn2 && (
                <div className="pt-3 border-t border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-400">
                    <Sparkles className="w-4 h-4" />
                    <span>Nihai Sonuç (+{pickedTurn2.xpBonus} Bonus XP)</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {pickedTurn2.outcomeFeedback}
                  </p>
                  <div className="p-3.5 rounded-2xl bg-[#0b1120] border border-slate-800 text-xs text-slate-300 space-y-1">
                    <strong className="text-white block">Ana Çıkarım:</strong>
                    <p>{activeScenario.takeaway}</p>
                    <p className="text-[11px] text-purple-300 pt-1 flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5" />
                      {activeScenario.academicReference}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3 Roles Legend */}
          <div className="synkra-card rounded-3xl p-6 space-y-3">
            <h3 className="text-sm font-black text-white uppercase tracking-wider">
              Simülasyonda Karşına Çıkabilecek 3 Rol
            </h3>
            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl bg-[#0b1120] border border-slate-800 flex items-start gap-2.5">
                <Shield className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-sky-300">Mağdur:</strong> DM üzerinden şantaj veya alaya
                  maruz kaldığında cevap vermeden ekran görüntüsü alıp PDR’ye başvurma.
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#0b1120] border border-slate-800 flex items-start gap-2.5">
                <Users className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-emerald-300">Tanık:</strong> Grup sohbetinde dışlanan
                  arkadaşına Savunucu Tanık olarak destek çıkma.
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#0b1120] border border-slate-800 flex items-start gap-2.5">
                <Flame className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-amber-300">Zorba (Empati):</strong> "Şaka olsun diye"
                  attığın hikayenin arkadaşında yarattığı yıkımı görüp silerek özür dileme.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
