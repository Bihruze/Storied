# STORIED — Master Plan

> Hermes Agent üzerine kurulu, 24 dilde anadil desteğiyle çalışan, edebi karakter rolüyle İngilizce öğretmek için tasarlanmış adaptif interaktif kurgu platformu.

**Doküman sahibi:** Seher
**Çalışma adı:** Storied (placeholder, değişebilir)
**Hackathon hedefi:** Hermes Agent Creative Hackathon (Nous Research × Kimi Moonshot × MiniMax)
**Submission formatı:** Hermes Skill — `agentskills.io` standardı
**Tarih:** 2 Mayıs 2026

---

## 0. TL;DR

Storied, kullanıcının anadiline (24 destekli) duyarlı, CEFR seviyesine göre kendini yeniden yazan interaktif İngilizce romanlardan oluşan bir öğrenme platformudur. Sherlock Holmes, Elizabeth Bennet, Hercule Poirot gibi edebi karakterlerle roleplay yaparak okuma, dinleme ve konuşma pratiği yapılır. Öğretim arka planda; öğrenci hikayenin içindedir.

**Üç ayırt edici özellik:**

1. **L1-aware tutoring** — Türk öğrenciye article hataları için odaklanır, Mandarin öğrencisine fiil çekimi için, Arap öğrencisine `p/b` ayrımı için. 24 anadil için ayrı transfer-error stratejisi.
2. **Adaptive rewriter** — Aynı roman bölümü A2 öğrencisine farklı, B2 öğrencisine farklı dilbilgisiyle render edilir. Hermes'in persistent memory'si seviyeyi oturumlar arası takip eder.
3. **Karakter sesli, prosody-korumalı TTS** — Düz narrator değil, MiniMax expressive TTS ile karakter başına ayrı ses + duygu render. Prosody = grammar cue.

**Neden Hermes:** Skills sistemi, persistent memory (Honcho dialectic user modeling), parallel subagents, built-in TTS/image gen, multi-platform gateway, MCP support. Bu projenin neredeyse her bileşeni Hermes'in mevcut bir özelliğine birebir denk geliyor.

---

## 1. Vision & Pozisyon

### 1.1. Tek cümlede

> *"İngilizce öğrenmek için yapılmamış bir kitap okuyormuş gibi hissetmek — ama her cümle senin için kalibre edilmiş."*

### 1.2. Ne DEĞİL

- ❌ **Duolingo değil** — gamification ağırlıklı drilling tutmuyor uzun vadede; bizim çıkış noktamız hikaye, oyun değil.
- ❌ **Babbel/Rosetta değil** — yapılandırılmış kurs değil; öğrenci akışı kendi içinde keşfediyor.
- ❌ **Düz altyazılı film değil** — pasif izleme değil; her ekranda aktif karar verme var.
- ❌ **AI tutor chatbot değil** — açık bir AI varlığı yok; öğrenci karakterle konuşuyor, tutor arka planda.

### 1.3. Ne EVET

- ✅ **Comprehensible input + extensive reading** odaklı (Krashen, Nation).
- ✅ **Narrative immersion** — hikaye kalitesi ana ürün, dilbilgisi içine gömülü.
- ✅ **Personalized at the sentence level** — her cümlenin zorluğu öğrenciye göre.
- ✅ **L1-aware** — anadil köprü, engel değil.

### 1.4. Konumlandırma matrisi

```
                  Yüksek narrative kalitesi
                            ▲
                            │
                            │   ●  STORIED (biz)
                            │
                            │
              Lingq ●       │
                            │   ● Beelinguapp
   Düşük ◀────────────────────────────────▶ Yüksek personalization
                            │
              Reader Books ●│   ● Speak (AI tutor)
                            │
                            │
                            │   ● Duolingo
                            ▼
                  Düşük narrative kalitesi
```

Hedef sağ üst kadran. Hiç kimse şu an orada değil. LingQ narrative iyi ama statik; Speak adaptive ama hikaye yok.

---

## 2. Hedef Kullanıcı

### 2.1. Persona genel

- **Yaş:** 16–35
- **Dil seviyesi:** A2 (orta-başlangıç) — B1 (orta) ana hedef. A1 ve B2+ ikincil.
- **Profil:** Hikaye, dizi, kitap seven; geleneksel kurs sıkıyor; akıcı konuşmaya doğru itilemeyen "intermediate plateau" kullanıcıları.
- **Cihaz:** Desktop web (öncelik), mobile web (sonra), Telegram/WhatsApp gateway (post-launch).

### 2.2. Pazar başına alt-persona

Her L1 farklı motivasyon ve farklı blocker'a sahip:

| Bölge / L1 | Başlıca motivasyon | Tipik blocker |
|---|---|---|
| TR (Türkçe) | Akademik / iş İngilizcesi, dizi-kitap | Article (a/an/the), word order ezberi |
| ES (İspanyolca) | İş, Avrupa hareketliliği | False friends, phrasal verbs, telaffuz `th` |
| ZH (Mandarin) | Akademik, göç, iş | Verb tense, plural -s, article, `r/l`, `th` |
| AR (Arapça) | Akademik, göç | `p/b` ayrımı, vowel pattern, RTL→LTR adaptation |
| JA (Japonca) | İş, kültürel ilgi | Word order, article, plural, `r/l`, "speak shyness" |
| HI (Hintçe) | İş, akademik (zaten İngilizce'ye yakın eğitim) | Aspect (continuous overuse), prepositions, register |
| PT-BR | İş, göç | False friends, vowel reduction, `th` |
| FR | Profesyonel, akademik | Telaffuz vurgu, false friends ("actually" vs "actuellement") |
| DE | Profesyonel, akademik | Word order farkları, `w/v`, false friends |
| RU | İş, göç | Article (yok), aspect, `th`, `w/v` |
| KO | Akademik, K-pop sonrası global ilgi | Word order, article, `r/l`, "speak shyness" |
| IT | Profesyonel, turizm | False friends, telaffuz, prepositions |
| VI | İş, göç | Tone interference, final consonants, article |
| ID | İş, akademik | Tense, plural, article |
| PL | Göç (UK/IE), iş | Article, tense aspect, `th` |
| FA | Göç, akademik | Telaffuz `th`, `w`, RTL adaptation |
| TH | İş, turizm | Tone interference, final consonants, tense |
| UK | Göç (post-2022), iş | Article, aspect, telaffuz |
| NL | Profesyonel (zaten ileri seviye genelde) | İnce nüanslar, register |
| EL | İş, akademik | Article kullanımı, telaffuz |
| TL | Göç (US), iş | Aspect, prepositions, register |
| BN | Akademik, iş, göç | Aspect, prepositions, `v/w` |
| UR | Göç, iş, akademik | RTL, telaffuz, `v/w` |
| SW | Akademik, iş (East Africa) | Tense aspect, prepositions |

Bu tablo her L1 için **L1-Aware Tutor Module** içeriğinin temelini oluşturur (bkz. §5).

---

## 3. Pedagojik Temel

### 3.1. Dayandığımız kuramsal çerçeve

| Prensip | Kim | Ne diyor | Bizde nereye |
|---|---|---|---|
| Comprehensible Input (i+1) | Krashen | Öğrenci kendi seviyesinin bir tık üstünde girdiyle ilerler; %95-98 anlaşılır olmalı | Adaptive rewriter, gloss-injector |
| Output Hypothesis | Swain | Yalnız input yetmez; üretim (yazma/konuşma) gramer farkındalığı doğurur | Decision points, shadowing, voice memo |
| Noticing Hypothesis | Schmidt | Bir form fark edilmeden öğrenilmez | Gentle gloss highlighting, post-chapter "did you notice X?" |
| Extensive Reading | Nation | Geniş, akıcı okuma kelime hazinesini patlatır | Roman uzunluğu içerik (autonovel) |
| Spaced Repetition | Ebbinghaus, Wozniak | Hafıza eğrisi optimize aralıklarla beslenir | Vocabulary review (SM-2 algoritması) |
| Contrastive Analysis | Lado, Fries | L1 ile L2 farkları transfer hatalarını üretir | L1-aware tutor module |
| Error Analysis | Corder | Hata, öğrenmenin kanıtıdır; düzeltme stratejisi seçici olmalı | Tutor shadow agent: hangi hatayı düzeltir, hangini geçer |
| Affective Filter | Krashen | Stres öğrenmeyi bloklar | Karakter rolü (öğrenci doğrudan değil), nazik düzeltme tonu |
| Translanguaging | García | L1 kaynak, engel değil | Tap-to-translate, smart gloss; full immersion dogma'sını reddeder |

### 3.2. Tasarım kararları (kuramdan türetilmiş)

#### 3.2.1. L1 görünür ama default değil

- Çeviri **sürekli görünmez** (Krashen: koltuk değneği etkisi).
- Çeviri **istek üzerine** açılır (Schmidt: noticing aktif olmalı).
- İdiom/phrasal verb için **otomatik gloss** istisna — bunlar literal çevrildiğinde anlam dağılır.

#### 3.2.2. Düzeltme seçici

Tutor shadow agent her hatayı düzeltmez. Filtreler:

- **Düzelt:** öğrenci seviyesinin altındaki tekrar eden hatalar.
- **Düzelt:** anlam-bozucu hatalar (yanlış zaman → yanlış mesaj).
- **Geçiştir:** yeni öğrenilen yapıda yapılan hatalar (overcorrection demotivasyon doğurur).
- **Geçiştir:** native-speaker bile zaman zaman yapacağı stilistik tercihler.

#### 3.2.3. Affective filter düşürme

- AI'nin "tutor" kimliği görünür değil — öğrenci Sherlock'la konuşur, AI'yle değil.
- Hatalar karakterden çıkmadan düzeltilir: *"Sorry, did you mean..."* — Sherlock'un nezaketi.
- Streak kaybı yok, "you failed" yok. "Watson noticed you've been working harder this week." gibi narrative-içi feedback.

#### 3.2.4. Output zorunlu ama düşük riskli

- Her bölüm sonunda **karar noktası** (low-stakes output: A/B/C seçimi).
- Bölümün ortasında **karakter sorusu** ("Watson, what do you think?") — kullanıcı kendi cümlesini yazar/söyler.
- Shadowing opsiyonel ama teşvik edilir.

---

## 4. 24 Dil Stratejisi

### 4.1. Liste — Tier'lara göre

**Tier 1 (MVP / Day 1, 6 dil — script çeşitliliği test bandı):**

| Kod | Dil | Script | Yazım yönü | Neden Tier 1 |
|---|---|---|---|---|
| `tr` | Türkçe | Latin | LTR | Anadil — kurucu test |
| `es` | Spanish | Latin | LTR | En büyük L2 İngilizce pazarı |
| `zh-CN` | Mandarin Chinese (Simplified) | Hanzi | LTR | En büyük tek pazar; CJK rendering testi |
| `ar` | Arabic (MSA) | Arabic | RTL | RTL UI testi (kritik) |
| `ja` | Japanese | Mixed (Kanji+Hiragana+Katakana) | LTR | Çoklu-script rendering testi |
| `hi` | Hindi | Devanagari | LTR | Devanagari testi, büyük pazar |

**Tier 2 (Hafta 2-4, 12 dil):**

| Kod | Dil | Script | Notlar |
|---|---|---|---|
| `pt-BR` | Portuguese (BR) | Latin | İkinci büyük LATAM |
| `fr` | French | Latin | Avrupa + Afrika |
| `de` | German | Latin | EU profesyonel |
| `ru` | Russian | Cyrillic | Cyrillic rendering testi |
| `ko` | Korean | Hangul | Hangul testi |
| `it` | Italian | Latin | EU |
| `vi` | Vietnamese | Latin (extended diacritics) | SE Asia |
| `id` | Indonesian | Latin | SE Asia |
| `pl` | Polish | Latin (extended) | UK göç pazarı |
| `fa` | Persian/Farsi | Arabic-extended | RTL #2 |
| `th` | Thai | Thai | Thai script testi |
| `uk` | Ukrainian | Cyrillic | Post-2022 göç |

**Tier 3 (Post-launch, 6 dil):**

| Kod | Dil | Script | Notlar |
|---|---|---|---|
| `nl` | Dutch | Latin | Genelde ileri seviye, niş |
| `el` | Greek | Greek | Greek script |
| `tl` | Tagalog/Filipino | Latin | US göç |
| `bn` | Bengali | Bengali | Bengali script, büyük pazar |
| `ur` | Urdu | Arabic-extended | RTL, UK/Körfez göç |
| `sw` | Swahili | Latin | Doğu Afrika |

**Toplam: 24 dil. 6 farklı script. 3 RTL dili.**

### 4.2. Script & rendering öncelikleri

| Script | Font önerisi | Özel durum |
|---|---|---|
| Latin extended | Inter, Source Serif | Diakritik genişliği |
| Cyrillic | Inter Cyrillic, PT Serif | Standart |
| Arabic | Noto Naskh Arabic, IBM Plex Sans Arabic | RTL UI mirroring; harf bağlama |
| Devanagari | Noto Sans Devanagari | Conjunct ligature |
| Bengali | Noto Sans Bengali | Conjunct + matras |
| Hanzi (Simplified) | Noto Sans SC, Source Han Sans SC | Vertical metrics farklı |
| Japanese | Noto Sans JP, Source Han Sans JP | Mixed script bir cümlede |
| Hangul | Noto Sans KR, Pretendard | Final consonant cluster |
| Thai | Noto Sans Thai | Tone marks, no spaces |
| Greek | Inter Greek, GFS Didot | Standart |

**Karar:** Tüm UI fontu olarak **Noto Sans** ailesini kullan — Google'ın 1000+ dili kapsayan üniform metrikli font ailesi. Reading body için ise **Source Serif Pro** + dile özel düşüş (Hindi'de Tiro Devanagari Hindi gibi).

### 4.3. RTL stratejisi

3 RTL dili var: Arabic, Persian, Urdu.

- UI mirroring: tüm sidebar/panel layoutu RTL'de aynalanır
- Sayılar LTR kalır (Latin numerals; Arap-Hint numerals opsiyonel ayarda)
- Karışık yön (English text içinde RTL kullanıcı yorumu, ya da RTL açıklama içinde English kelime): `bidi` algoritması, `<bdi>` etiketi, `dir="auto"`
- İkonlar: yön bağlı olanlar (ileri/geri) mirrorlanır; yön bağsız (kalp, yıldız) mirror edilmez
- Audio waveform: LTR (zaman doğal olarak soldan sağa akar), bu native bile öyle — mirror ETME.

### 4.4. Çeviri pipeline'ı

24 dil için iki tür çeviri ihtiyacı var:

**A. Statik UI string'leri** (~200 string):
- Profesyonel insan çevirisi (toplam ~24 × 200 = 4,800 string ~= $1,200 ucuz pazarlarla)
- ya da: Tier 1'de profesyonel, Tier 2-3'te LLM + native speaker spot-check

**B. Dinamik gloss / cümle çevirisi** (sonsuz, kullanıcı hover ettikçe):
- Hermes'in altında çalışan model (Kimi K2.6, MiniMax, GPT-4 vs.) doğrudan üretir
- Cache: aynı kelime + L1 + bağlam çiftleri Redis'te saklanır → tekrar maliyet yok
- Kalite kontrol: Tier 1 dilleri için human-rated örneklem (haftalık 100 örnek manuel review)

### 4.5. Lokalizasyon stratejisi (translation ≠ localization)

- **Date/time:** kullanıcı locale'i
- **Number formats:** ondalık ayraç, binlik
- **Names/honorifics:** "Mr./Mrs." karşılıkları her L1'de özel (JA: -san, KO: 씨, etc.)
- **Cultural references:** karakter avatar'ları, sahne görselleri Western — bunları **değiştirmiyoruz** (klasik İngiliz edebiyatına immersion zaten amaç). Ama yan örneklerde her L1'in kültürel referansı kullanılır (örn. analoji yaparken).
- **Sansür/uygunluk:** bazı pazarlar (Çin, Suudi Arabistan) bazı sahnelere izin vermez. **L1-bazında content filter** — Sherlock cinayet sahnesi ZH-CN'de daha yumuşak betimlenir. Bu hassas, uzman danışmanlık gerek.

---

## 5. L1-Aware Pedagoji

Bu bölüm projenin **savunma hattı** — rakiplerin yapmadığı, dil uzmanlığı gerektiren kısım.

### 5.1. Transfer error veritabanı

Her L1 için, contrastive analysis'e dayalı 30-50 maddelik transfer error listesi:

```
{
  "l1": "tr",
  "transfer_errors": [
    {
      "id": "tr-art-01",
      "category": "article",
      "pattern": "missing_article_singular_count_noun",
      "example_l1_thinking": "*I bought car* (TR: 'araba aldım' — article yok)",
      "correct": "I bought a car",
      "frequency": 0.78,
      "first_introduced_cefr": "A1",
      "common_until_cefr": "B2",
      "tutor_strategy": "after 3 occurrences, gentle in-character correction"
    },
    {
      "id": "tr-word-order-01",
      "category": "syntax",
      "pattern": "verb_final_in_subordinate",
      "example_l1_thinking": "*The book that I yesterday read* (TR: SOV influence)",
      "correct": "The book that I read yesterday",
      "frequency": 0.42,
      ...
    }
  ]
}
```

### 5.2. Tutor shadow agent davranışı

Tutor agent paralel subagent olarak çalışır:

```
input: kullanıcının her cümlesi (yazılı veya STT'den)
process:
  1. Parse — POS tag, dependency parse
  2. L1-aware check — kullanıcının L1'ine ait transfer-error kataloğunu uygula
  3. Skor — hatanın türü, sıklığı, öğrencinin önceki maruziyeti
  4. Karar:
     - Düzelt: hata X kez yapılmış AND öğrencinin seviyesinin altında
     - Sessiz logla: yeni yapı, ilk hata
     - Geçiştir: tek seferlik tipo, anlam etkilemiyor
output:
  - memory'ye log
  - karar düzeltme ise: karaktere "in-character correction" üret
```

### 5.3. L1 başına ses problemleri (telaffuz odaklı)

Shadowing mod'u L1-aware olmalı. Her L1 için "zor sesler":

```
{
  "tr": ["θ (th)", "ð (th voiced)", "w (often confused with v)"],
  "ja": ["r/l", "θ", "ð", "v", "consonant clusters"],
  "zh-CN": ["r/l (regional)", "θ", "ð", "v", "final consonants"],
  "ar": ["p/b", "v", "ŋ"],
  "es": ["θ-distinction (LatAm)", "v/b merger", "ʃ-ʒ", "h-aspirated"],
  ...
}
```

Shadowing pronunciation feedback bu listeden öncelikli geri besleme verir. Örn. JA kullanıcısının `r/l`'ı vurgulanır, `s/z` üstünde durulmaz (zaten sorun yok).

### 5.4. Kelime hazinesi seçimi — L1 köprüleri

Cognate stratejisi:

- **Latin kökenli L1'ler** (es, fr, it, pt, ro): cognate kelimeler erken seviyede tanıtılır, "%30 İngilizce kelime sana hediye" psikolojik avantajı
- **Non-cognate L1'ler** (zh, ja, ko, ar, tr, vi, th): cognate yok; genel sıklık + öğrenci ilgisi kriteri

Her cognate'in **false friend kontrolü**:
- ES "actual" ≠ EN "actual" (ES = "current"; EN = "real")
- FR "library" yanılgısı (FR "librairie" = bookstore; FR "bibliothèque" = library)

Bu eşleştirmeler L1 başına explicit olarak işaretlenir, gloss'ta uyarı verilir.

---

## 6. Core Features

### 6.1. MVP Feature listesi (priority sıralı)

| # | Feature | Priority | Hackathon MVP? | Açıklama |
|---|---|---|---|---|
| 1 | Adaptive Reading (1 hikaye, 1 bölüm) | P0 | ✅ | Demo'nun yüzü |
| 2 | Hover/click tap-to-translate | P0 | ✅ | USP'nin görünür yeri |
| 3 | Smart gloss (idiom/phrasal verb auto) | P0 | ✅ | Pedagojik fark |
| 4 | TTS character voice (1 karakter) | P0 | ✅ | MiniMax sponsor görünürlük |
| 5 | Level probe (3-mesaj conversational) | P0 | ✅ | Onboarding |
| 6 | Decision points (chapter end) | P0 | ✅ | Output zorunluluğu |
| 7 | Persistent memory (Hermes native) | P0 | ✅ | Hermes USP |
| 8 | L1-aware tutor shadow (1 L1: TR) | P1 | ✅ | Differentiation |
| 9 | Vocabulary review (SM-2) | P1 | ⚠️ basitleştirilmiş | Post-MVP genişletme |
| 10 | Speaking practice / shadowing | P1 | ⚠️ | 1 sahne demo |
| 11 | Multi-character roleplay | P2 | ❌ | Tier 2 |
| 12 | Image generation (sahne) | P2 | ⚠️ opsiyonel | Pretty demo |
| 13 | Cron nudges (günlük kelime) | P2 | ❌ | Post-launch |
| 14 | Progress dashboard | P2 | ⚠️ basit | Demo için statik OK |
| 15 | All 24 languages | P3 | ❌ (3 dil ile demo) | Mimari hazır, içerik aşamalı |
| 16 | Telegram/WhatsApp gateway | P3 | ❌ | Post-launch |

### 6.2. Hackathon MVP scope (≤ 24 saat)

**Demo akışı:**

1. Kullanıcı `/storied` slash komutuyla skill'i çağırır
2. **Onboarding** (3 mesaj): "Tell me about your morning" → CEFR tahmini
3. **Library** ekranı: 1 hikaye var (Sherlock — *The Speckled Band*, ilk bölümü)
4. **Reading screen**: 800-1000 kelimelik bölüm
   - Adaptive: kullanıcının seviyesine göre yeniden yazılmış
   - Hover-to-translate (TR çevirisi)
   - 2-3 idiom/phrasal verb auto-glossed
   - Karakter audio play (MiniMax voice)
5. **Mid-chapter question**: "What do you think Sherlock is hiding?" — kullanıcı yazılı/sesli cevaplar
6. **Tutor shadow**: kullanıcının cevabında article hatası varsa, Sherlock "in-character" düzeltir
7. **Decision point**: A/B/C seçim
8. **Vocabulary save**: tıklanan kelimeler "saved" listesine
9. **Brief progress recap**: "You read X words in Y minutes. New words: Z. Sherlock is impressed."

Bu 9 adım demo videosunda 4-5 dakika sürer, jüriye tüm mimariyi gösterir.

### 6.3. Demo'da göstereceğimiz "wow" anları

1. **Aynı bölüm A2 vs B2** — split screen, aynı paragraf farklı seviyelerde rendered
2. **L1-aware düzeltme** — Türk kullanıcının article hatasını Sherlock fark eder
3. **Karakter sesi** — düz TTS değil, gerçek karakter prosody'si
4. **Memory devamlılığı** — agent kapatılır, açılır; "Welcome back, Watson is still waiting at chapter 1, scene 3" der

---

## 7. Adaptive Roman Üretim Pipeline'ı

Bu projenin teknik çekirdeği. Hermes'in `autonovel` skill'inin üstüne kuruyoruz.

### 7.1. Pipeline aşamaları

```
[Source story / scene]
     │
     ▼
┌─────────────────────────┐
│ STAGE 1: autonovel      │  Mevcut Hermes skill'i
│ Üretir: ham bölüm       │  Standart edebi İngilizce
│ ~2000 kelime            │  CEFR ~B2-C1 doğal seviye
└─────────────────────────┘
     │
     ▼
┌─────────────────────────┐
│ STAGE 2: adaptive-      │  BİZİM SKILL
│ rewriter                │  Kullanıcının CEFR'ına göre
│ Yeniden yazar           │  yeniden yazar
│ Kontrol: cümle uzunluğu,│  
│   tense seti, vocab freq│  
└─────────────────────────┘
     │
     ▼
┌─────────────────────────┐
│ STAGE 3: gloss-injector │  BİZİM SKILL
│ Markup ekler:           │  - <gloss> bilinmeyen kelime
│   <gloss>, <phrasal>,   │  - <phrasal> idiom/PV
│   <pron-hint>           │  - <pron-hint> L1-zor ses
└─────────────────────────┘
     │
     ▼
┌─────────────────────────┐
│ STAGE 4: tts-renderer   │  MiniMax expressive TTS
│ Karakter başına ayrı ses│  Diyaloglar parse edilir,
│ Prosody markup korunur  │  her speaker ayrı render
└─────────────────────────┘
     │
     ▼
[Final: MD + audio + metadata JSON]
```

### 7.2. Stage 2 — Adaptive Rewriter detay

Input: ham metin + öğrenci profili (CEFR + zayıf yapılar listesi).

CEFR-bazlı kontrol parametreleri:

| Seviye | Ortalama cümle uzunluğu | İzin verilen tense'ler | Vocab profili (BNC freq) | Subordination derinliği |
|---|---|---|---|---|
| A1 | 5-7 kelime | Simple Present, Simple Past | İlk 1000 kelime + named entities | 1 |
| A2 | 7-10 | + Future will, going to, Past Continuous | İlk 2000 | 1-2 |
| B1 | 10-13 | + Present Perfect, Past Perfect (sınırlı), Conditionals 1 | İlk 3500 | 2 |
| B2 | 13-18 | + Conditionals 2&3, Reported Speech, Passive | İlk 5000 + alanı | 2-3 |
| C1+ | sınırsız | hepsi | sınırsız | sınırsız |

Rewriter prompt template (Kimi K2.6'ya):

```
You are rewriting English literary text for an L2 learner at CEFR level {level}.
Original text: {original}

Constraints:
- Average sentence length: {min}-{max} words
- Allowed tenses: {tense_list}
- Vocabulary: stay within the top {n} most frequent words 
  except for proper nouns and these whitelisted terms: {topical_whitelist}
- Subordination depth: max {depth}
- Preserve: plot, character voice, atmosphere, named entities
- Reader's L1: {l1_code} — avoid known false friends: {false_friend_list}
- Reader's recent weak spots: {weak_spots} — DO NOT use these structures unless 
  pedagogically intentional

Output: rewritten text only, no commentary.
```

### 7.3. Stage 3 — Gloss Injector detay

Üç tip annotation:

**`<gloss>` — bilinmeyen tek kelime:**
```
The <gloss word="ominous" l1_translation="uğursuz" ipa="/ˈɒmɪnəs/">ominous</gloss> 
silence settled over the moor.
```

UI'da: `ominous` üstüne hover/click → tooltip.

**`<phrasal>` — phrasal verb / idiom:**
```
Watson <phrasal verb="looked around" l1_translation="etrafına bakındı">
looked around</phrasal> the room.
```

UI'da: cümlenin altında küçük gri italik gloss line.

**`<pron-hint>` — L1-spesifik telaffuz uyarısı:**
```
He <pron-hint focus="th" l1="tr">thought</pron-hint> for a moment.
```

UI'da: Türk kullanıcının dilinde `thought`'un `t` ile değil `θ` ile telaffuz edildiğine dair audio play butonunda subtle ipucu.

### 7.4. İçerik kataloğu / sıralama

İlk hikaye: **The Speckled Band** (Sherlock) — kısa, korkutucu, klasik.

Roadmap stories (post-MVP):
- The Adventure of the Blue Carbuncle (Sherlock — Christmas-flavored, neşeli)
- A Christmas Carol (Dickens — mevsimsel, kısa bölümler)
- Pride and Prejudice (Austen — uzun, sosyal İngilizce)
- The Strange Case of Dr Jekyll and Mr Hyde (RLS — gerilim)
- The Picture of Dorian Gray (Wilde — sofistike vocabulary)
- The Great Gatsby (Fitzgerald — 2021'den beri ABD public domain)

Hepsi public domain. Kalite kontrol sebebiyle modern özgün interaktif kurgu Tier 2'de.

---

## 8. Karakter & Roleplay Sistemi

### 8.1. Karakter persona dosyaları

Her karakter için bir persona spec:

```yaml
# characters/sherlock-holmes.yaml
name: Sherlock Holmes
source: Arthur Conan Doyle, public domain
persona_summary: |
  Brilliant consulting detective. Cold logic, occasionally biting wit. 
  Disinterested in social niceties. Surprisingly tender with Watson. 
  Often distracted by violin, tobacco, and cocaine (the latter omitted in 
  age-appropriate adaptations).
voice_profile:
  tts_voice_id: minimax-en-male-baritone-precise
  pace: measured
  tonal_range: medium-narrow (controlled)
  signature_intonation: 
    - falling cadence on declarative deductions
    - rising slight on rhetorical "is it not?"
language_register: Late Victorian formal, with selective modern accessibility
content_age_rating: 12+ (some violence, no explicit content)
in_character_correction_examples:
  - trigger: "missing article on count noun"
    response_template: |
      "Sorry — did you mean *the* {noun}? Precision matters in this profession."
  - trigger: "wrong tense (past simple instead of present perfect)"
    response_template: |
      "Hmm. You say 'I saw it' — but is the seeing complete, or does it linger? 
      Try *I have seen*."
```

### 8.2. Roleplay zincirinde subagentler

```
USER MESSAGE
   │
   ├──▶ Character Subagent (Sherlock)
   │      │ Sadece karakter perspektifi, dialog ve aksiyon
   │      │ Asla AI olduğunu kabul etmez
   │      └──▶ Karakter cevabı
   │
   └──▶ Tutor Shadow Subagent
          │ Kullanıcının cümlesini analiz eder (paralel)
          │ L1-aware error catalog uygular
          │ Memory'ye log atar
          └──▶ Karar: in-character correction tetiklenmeli mi?
                 │
                 ▼
              Eğer evet → Character Subagent'e "düzeltmeyi karaktere göm" 
              talimatı gönder, cevap yeniden render edilir.
              Eğer hayır → Karakter cevabı olduğu gibi gider.
```

### 8.3. Out-of-character "meta moments"

Bazı durumlarda karakterden çıkmak gerekir:

- Kullanıcı cümle yapısını anlamadığını söylerse ("can you explain?")
- Sürekli aynı yerde takılırsa (3+ mesaj boyunca aynı tipoda)
- Kullanıcı manuel olarak "tutor mode" çağırırsa

Meta moment'ta bir küçük "narrator break" — ekran sakin gri arka plana döner, dil uzmanı tonunda kısa açıklama, sonra tekrar hikayeye dönüş.

---

## 9. TTS / Ses Stratejisi

### 9.1. Hangi sesler nereden

| Kullanım | Provider | Neden |
|---|---|---|
| Karakter konuşmaları | MiniMax expressive TTS | Sponsor, prosody/duygu render kalitesi |
| Narrator (tarafsız anlatım) | MiniMax neutral voice | Tutarlılık |
| L1 açıklama (nadiren) | Provider'ın native L1 sesi | Doğallık |
| Kullanıcının kendi sesi (shadowing) | OpenAI Whisper / Hermes voice memo native | Hermes'te zaten var |

### 9.2. Voice catalog yönetimi

24 dil olduğu için L1 explanation seslerinin de yönetilmesi lazım. Dosya:

```yaml
# voices/index.yaml
character_voices:
  sherlock-holmes: minimax-voice-id-001
  watson: minimax-voice-id-002
  ...

l1_explanation_voices:
  tr: minimax-tr-female-warm
  es: minimax-es-female-neutral
  zh-CN: minimax-zh-female-clear
  ...
```

### 9.3. Audio caching

Her TTS render maliyetli. Cache stratejisi:

- **Static narrator**: bölüm yayınlandığında bir kez render edilir, S3'te tutulur
- **Adaptive lines**: kullanıcı seviyesine göre değişebilir; cache key = `(text_hash, voice_id, speed)` 
- **Dynamic in-character corrections**: cache edilemez; on-the-fly render
- Hit rate hedefi: %85+ (statik içerik baskın olmalı)

### 9.4. Shadowing pronunciation feedback

Pipeline:
1. Kullanıcı kaydı → Whisper / native ASR
2. Forced alignment (Montreal Forced Aligner veya benzeri) → kelime düzeyinde zaman damgası
3. Acoustic model karşılaştırma → kelime başına benzerlik skoru
4. L1-aware filter: kullanıcının L1'i için zor olan seslere ekstra hassasiyet
5. UI feedback: kelime başına renk (sage = iyi, amber = orta, terracotta = düzeltme öner)

Detaylı feedback: tek kelimede zayıf sesi izole et ("the *th* in 'thought' — try touching your tongue to your top teeth").

---

## 10. Vocabulary & Spaced Repetition

### 10.1. Word lifecycle

Her kelimenin kullanıcı için bir state machine'i var:

```
[unseen] ─encounter─▶ [seen] ─tap─▶ [glossed]
                       │              │
                       │              ▼
                       │        [in_review_queue]
                       │              │
                       └────seen 5x─▶ [familiar]
                                          │
                                  ─review_pass─▶ [learning]
                                          │
                                  ─review_3x_correct─▶ [mastered]
                                          │
                                  ─miss_2x─▶ [struggling] (back to review)
```

### 10.2. SM-2 algoritması (basitleştirilmiş)

Spaced repetition için SuperMemo 2 algoritması kullanılır. Parametreler:

```python
def next_review_interval(easiness, repetition, last_interval, response_quality):
    # response_quality: 0-5 (0=blackout, 5=perfect recall)
    if response_quality < 3:
        repetition = 0
        interval = 1
    else:
        if repetition == 0:
            interval = 1
        elif repetition == 1:
            interval = 6
        else:
            interval = round(last_interval * easiness)
        repetition += 1
    
    easiness = max(1.3, easiness + 0.1 - (5 - response_quality) * (0.08 + (5 - response_quality) * 0.02))
    return interval, repetition, easiness
```

### 10.3. Kelime kaynakları

- **Story-encountered**: kullanıcının okurken tıkladığı kelimeler
- **Curriculum-pushed**: kullanıcının seviyesinde öğrenmesi beklenen ama henüz görmediği kelimeler (haftalık 5-7 yeni)
- **L1-cognate prep**: cognate olan kelimeler erken tanıtılır (psikolojik kazanç)

### 10.4. Review formatları

- **Recognition**: kelime → 4 anlam seçeneği (kolay)
- **Recall**: anlam → kelime üret (zor)
- **Cloze**: cümlede boşluğu doldur (orta)
- **Pronounce**: kelimeyi mikrofona söyle, ASR doğruluk kontrolü (zor + speaking)
- **Use-in-sentence**: yeni cümle yaz, tutor shadow değerlendirir (en zor)

Her review oturumu dengeli karışım — sadece çoktan seçmeli demotivasyon doğurur, sadece üretim yorucu.

---

## 11. Speaking Practice / Shadowing

### 11.1. Üç mod

**Mod 1: Repeat-after** (en kolay)
- Karakter tek cümle söyler
- Kullanıcı tekrar eder
- ASR + benzerlik skoru

**Mod 2: Shadowing** (orta)
- Karakter konuşurken aynı anda kullanıcı eşlik eder (overlapping)
- Pace eşleşmesi ölçülür
- Akıcılık inşası için kanıtlanmış teknik

**Mod 3: Roleplay live** (zor)
- Karakter kullanıcıya soru sorar
- Kullanıcı kendi cevabını üretir (yazılı veya sesli)
- Tutor shadow değerlendirir

### 11.2. ASR sınırlamaları & gracefully degrade

Kullanıcının native dili ASR doğruluğunu etkiler. Bizim L1-aware ayar:

- Whisper modelinin "expected accent": kullanıcının L1 → English aksanı
- Düşük confidence: feedback yumuşatılır ("Couldn't quite catch that — try again?")
- Çok düşük confidence (gürültü, mikrofon problemi): "Was that a mic issue? Type instead?"

Shadowing zorla edilmez — kullanıcı her zaman "skip speaking" yapabilir.

---

## 12. Memory & Personalization

Hermes'in en güçlü tarafı — burada yumruğumuzu atıyoruz.

### 12.1. Bellek katmanları

| Katman | Hermes mekanizması | İçerik |
|---|---|---|
| Identity | `USER.md` | İsim, L1, hedef, başlangıç tarihi |
| Profile | `MEMORY.md` | CEFR seviye, zayıf yapılar, ilgi alanları |
| Vocabulary | Custom skill data | Word state machine (bkz. §10.1) |
| Session log | FTS5 search'lü session DB | Her oturumun özeti |
| Procedural | Auto-generated skills | Agent'ın öğrendiği "bu kullanıcı için ne işe yarıyor" |
| Honcho dialectic | Hermes built-in | Kullanıcının biliş modeli |

### 12.2. Honcho dialectic user modeling — özel kullanım

Honcho, Hermes'in built-in user modeling sistemi. Bizim için:

- **Theory of mind tracking**: agent kullanıcının "neyi bildiğini sandığını" ayrı tutar
- Örn. öğrenci `present perfect` formülünü bilir (theory) ama practice'te yapamaz (performance) → ikisi farklı state
- Bu Krashen'in *acquisition vs learning* ayrımına teknik karşılık

### 12.3. Auto-generated tutor skills

Hermes oturum ardından kendi kendine skill yazıyor. Biz bunu öğretim için kullanırız:

```
~/.hermes/skills/auto/
└── user-{user_id}-tutor-strategy.md
    # Auto-generated. Updated after each session.
    # Patterns the agent has noticed for this user:
    # - Article confusion peaks in fast typing — slow them down
    # - Responds well to humor in correction tone
    # - Vocabulary retention better when introduced in dialogue, 
    #   weaker when introduced in description
    # - Avoid Past Perfect Continuous for now (3 failed attempts)
```

Bu, **her kullanıcıya özel evrim geçiren öğretmen** — Hermes'in "self-improving agent" pitch'inin doğrudan kullanımı.

### 12.4. Privacy

- Kullanıcı verisi local-first (kendi Hermes instance'ında)
- Self-host opsiyonu (Hermes zaten $5 VPS'te çalışıyor)
- Cloud sürümünde: PII ayrı tutulur, model'e gönderilmez
- Çocuk öğrenciler için (16-18 yaş): COPPA/GDPR-K uyumu (ebeveyn onayı, sınırlı veri toplama)

---

## 13. UI/UX Prensipleri

Detaylı ekran açıklamaları için ayrı dosya: `UI_SPEC.md` (Stitch çıktıları geldikten sonra finalize).

### 13.1. Üst-prensipler

1. **Reading-first**: ekranın merkezinde her zaman metin — chrome minimal
2. **Calm, not noisy**: hiç bildirim animasyonu, flash, popup yok
3. **Keyboard-friendly (desktop)**: ana akış mouse'suz mümkün
4. **Sustained reading comfort**: 17-19px serif, 1.7+ line-height, 680px max column
5. **Cinematic yaklaşım**: karakter avatarları ve sahne görselleri painterly, fotoğraf değil
6. **L1-respectful**: kullanıcının L1'i UI'de ikinci sınıf değil — gloss profesyonel görünür

### 13.2. Renk paleti (referans, Stitch promptundan)

```
Light mode bg:        #FAF6EE  (warm parchment)
Dark mode bg:         #0F1419  (deep midnight)
Primary accent:       #C8893E  (warm amber)
Secondary accent:     #2F5D62  (dusty teal)
Highlight (gloss):    #F7E26B at 40% opacity
Success:              #7BA577  (sage green)
Error/correction:     #C9614A  (muted terracotta)
```

### 13.3. Layout (desktop web)

3-kolonlu reading screen:
- Sol (240px): chapter navigation
- Orta (max 720px): okuma metni
- Sağ (320px): karakter kartı, sahne görseli, kaydedilen kelimeler

Üstte: top nav (56px), altta: persistent audio player bar (72px).

### 13.4. Erişilebilirlik (a11y)

- WCAG AA kontrast oranları sağlanır (parchment + charcoal: 12.6:1)
- Tüm interaktif öğeler keyboard erişilebilir
- Screen reader: ARIA labels her tooltip ve audio kontrolde
- Disleksi modu: opsiyonel `OpenDyslexic` font, daha geniş harf aralığı
- Yaşlı kullanıcılar için ayar: font size +25%, contrast boost

---

## 14. Internationalization (i18n) Spec

### 14.1. Mimari

- **i18next** (web) — endüstri standardı
- Çeviri dosyaları: `locales/{lang_code}/*.json`
- Namespace ayrımı: `common.json`, `reading.json`, `vocab.json`, `progress.json`
- Lazy loading: kullanıcı dilini açtığında o dile ait pack indirilir
- Pluralization: ICU MessageFormat (Slav dilleri 4 form, Arapça 6 form)
- Gender-aware: bazı dillerde verb/adjective gendered (FR, ES) — kullanıcı profiline cinsiyet alanı opsiyonel

### 14.2. RTL desteği

```css
/* Logical properties kullan */
.card {
  padding-inline-start: 24px; /* 'left' yerine */
  border-inline-end: 1px solid; /* 'right' yerine */
}

[dir="rtl"] .audio-player {
  /* sayılar/zaman LTR kalsın */
  direction: ltr;
  unicode-bidi: isolate;
}
```

### 14.3. Karışık-yön içerik

Türk kullanıcının panelinde Arapça açıklama gösterilirse: `<bdi>`, `dir="auto"` kullanılır. Rendering Unicode Bidirectional Algorithm'ına bırakılır.

### 14.4. Sayı, tarih, para birimi

`Intl.NumberFormat`, `Intl.DateTimeFormat` API'leri. Kullanıcı locale'i ile uyumlu.

### 14.5. Çeviri kalite kontrol süreci

| Tier | Süreç |
|---|---|
| Tier 1 (6 dil) | Profesyonel insan çevirmen + native speaker review (UI strings); LLM + human spot-check (dynamic) |
| Tier 2 (12 dil) | LLM + native speaker review (UI strings); LLM (dynamic, %5 örneklem manual) |
| Tier 3 (6 dil) | LLM-only (UI strings); LLM (dynamic) — kullanıcı feedback'i ile iyileştirme |

---

## 15. Content & Licensing

### 15.1. Public domain başlangıç katoloğu

Telif sorunsuz, klasik İngiliz/ABD edebiyatı:
- Sherlock Holmes (Doyle, ölümünden 70+ yıl)
- Jane Austen tüm eserleri
- Charles Dickens
- Edgar Allan Poe
- Mark Twain
- The Great Gatsby (US PD 2021)
- Robert Louis Stevenson
- Oscar Wilde

### 15.2. Adaptasyon hakları

- Public domain eserleri yeniden yazma legal — adaptasyonun kendisi yeni eserdir
- AI-üretimli adaptasyonlar: orijinal eseri direkt kopyalamayan, yeniden yazılmış pasajlar OK
- Karakter isimleri public domain (Sherlock kullanılabilir; ama Disney's Sherlock değil)

### 15.3. Modern original content

- Tier 2'de: özgün interaktif kurgu yazarlardan sipariş veya AI + human-curated
- Yazarlara work-for-hire / royalty modeli (post-launch)

### 15.4. İçerik moderasyonu — pazar başına

Bazı pazarlarda (CN, SA, IR) içerik kısıtlamaları:

| L1 / Pazar | Kısıt | Strateji |
|---|---|---|
| `zh-CN` | LGBTQ+ explicit, anti-state, supernatural sınırlı | Cinayet OK; yapay zeka karakterleri sade |
| `ar` (Suudi) | Cinsel/romantik içerik kısıtlı, religion hassas | Kıyafet/sahne dikkat; alkol referansları yumuşatılır |
| `fa` (İran) | Yukarıdakine benzer | |
| Genel | Reşit-altı kullanıcılar | Şiddet yumuşatılır, dil hafifletilir |

Karar: **2 sürüm her hikaye için — "standard" ve "reserved"**. Kullanıcı pazarına göre default.

---

## 16. Teknik Mimari

### 16.1. Yığın

```
┌────────────────────────────────────────────────────────────┐
│ FRONTEND (Desktop Web — MVP)                               │
│ - Next.js 14 (App Router)                                  │
│ - TypeScript                                               │
│ - Tailwind CSS + custom design tokens (palette)            │
│ - i18next + react-i18next                                  │
│ - WebSocket / SSE for live agent stream                    │
│ - Web Speech API (mic recording)                           │
└────────────────────────────────────────────────────────────┘
                             │
                             ▼ (HTTPS / WSS)
┌────────────────────────────────────────────────────────────┐
│ HERMES GATEWAY                                             │
│ - hermes gateway run                                       │
│ - Web channel adapter (custom — Hermes'te native değil,    │
│   Telegram adapter'ından fork edip yapacağız)              │
└────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌────────────────────────────────────────────────────────────┐
│ HERMES AGENT (kendi VPS'imizde)                            │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ STORIED SKILL (bizim ana skill)                         │ │
│ │ ├── Subagent: character-roleplay                        │ │
│ │ ├── Subagent: tutor-shadow                              │ │
│ │ ├── Subagent: adaptive-rewriter                         │ │
│ │ ├── Subagent: gloss-injector                            │ │
│ │ └── Subagent: progress-tracker                          │ │
│ └─────────────────────────────────────────────────────────┘ │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ EXTERNAL SKILLS (used)                                  │ │
│ │ ├── autonovel (ham metin üretimi)                       │ │
│ │ └── (TBD)                                               │ │
│ └─────────────────────────────────────────────────────────┘ │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ MCP SERVERS                                             │ │
│ │ ├── dictionaryapi.dev (kelime anlamları)                │ │
│ │ ├── Wiktionary MCP (etimoloji)                          │ │
│ │ └── Custom: false-friend-detector                       │ │
│ └─────────────────────────────────────────────────────────┘ │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ MEMORY                                                  │ │
│ │ ├── USER.md / MEMORY.md (Hermes native)                 │ │
│ │ ├── FTS5 session search                                 │ │
│ │ ├── Honcho dialectic store                              │ │
│ │ └── SQLite: vocab state, transfer-error log             │ │
│ └─────────────────────────────────────────────────────────┘ │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ MODELS                                                  │ │
│ │ ├── Kimi K2.6 (sponsor) — primary reasoning, rewriting  │ │
│ │ ├── MiniMax (sponsor) — TTS expressive                  │ │
│ │ ├── Whisper-large-v3 — STT                              │ │
│ │ └── Nous Hermes 4 70B — character roleplay (fallback)   │ │
│ └─────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌────────────────────────────────────────────────────────────┐
│ STORAGE                                                    │
│ - S3-compatible: audio cache, story content                │
│ - Postgres (cloud version): user accounts, billing         │
│ - SQLite (self-hosted): tüm üstteki                        │
└────────────────────────────────────────────────────────────┘
```

### 16.2. Skill paket dosya yapısı

```
storied/
├── SKILL.md                          # Ana manifest
├── references/
│   ├── cefr-grammar-rubric.md        # CEFR'a göre tense/syntax tabloları
│   ├── transfer-errors/
│   │   ├── tr.json                   # Türkçe konuşan için transfer hataları
│   │   ├── es.json                   
│   │   ├── zh-CN.json
│   │   └── ... (24 dosya)
│   ├── pronunciation-difficulties/
│   │   ├── tr.json
│   │   └── ... (24 dosya)
│   ├── false-friends/
│   │   ├── es.json
│   │   ├── fr.json
│   │   └── ... (Latin kökenliler)
│   └── content-rating/
│       ├── zh-CN.md
│       ├── ar.md
│       └── ...
├── templates/
│   ├── character-correction.txt      # In-character correction promptları
│   ├── adaptive-rewrite.txt          # Adaptive rewriter prompt template
│   ├── gloss-injection.txt
│   └── decision-point.txt
├── scripts/
│   ├── cefr_estimator.py             # 3-mesaj level probe
│   ├── transfer_error_detector.py    # Subagent invokes this
│   ├── sm2.py                        # Spaced repetition
│   ├── vocab_state.py
│   └── tts_render.py                 # MiniMax wrapper
├── assets/
│   ├── characters/                   # avatar görselleri, persona yaml'ları
│   ├── stories/                      # ham story metinleri (public domain)
│   └── voices/                       # voice catalog
└── locales/                          # 24 dil için UI string + tutor explanation
    ├── tr/
    ├── es/
    ├── zh-CN/
    └── ...
```

### 16.3. SKILL.md ana manifest

```yaml
---
name: storied
description: |
  Adaptive English learning through interactive literary roleplay. 
  L1-aware tutoring for 24 native languages.
version: 0.1.0
license: MIT
authors:
  - Seher
metadata:
  hermes:
    tags: [education, language, esl, roleplay, creative, interactive-fiction]
    category: education
    requires_toolsets: [tts, vision, web]
    fallback_for_toolsets: []
    config:
      - key: storied.user_l1
        description: "Learner's native language (ISO 639-1 or BCP 47)"
        prompt: "What's your native language?"
      - key: storied.target_cefr_initial
        description: "Initial CEFR estimate (will be refined)"
        default: "auto"
      - key: storied.tts_provider
        description: "TTS provider preference"
        default: "minimax"
      - key: storied.adult_content
        description: "Allow PG-13+ scenes"
        default: "auto"  # market-based default
required_environment_variables:
  - name: MINIMAX_API_KEY
    prompt: "MiniMax API key (for character TTS)"
    help: "Get one from minimax.io"
    required_for: TTS rendering
  - name: KIMI_API_KEY
    prompt: "Kimi/Moonshot API key (primary reasoning)"
    help: "Get one from kimi.com/api"
    required_for: full functionality
platforms: [linux, macos, windows-wsl]
---

# Storied — Adaptive English through Stories

[Markdown body with skill instructions for the Hermes agent...]
```

### 16.4. Veri akışı — bir okuma oturumu

```
1. User: GET /reading/sherlock-speckled-band/chapter-1
2. Frontend → Gateway: { user_id, chapter_id, user_l1, user_cefr }
3. Gateway → Storied skill: invoke chapter-render
4. Skill checks cache:
   - cache key: (chapter_id, user_cefr_bucket, user_l1)
   - HIT? → return cached MD + audio URLs
   - MISS? → continue
5. Skill invokes adaptive-rewriter subagent (Kimi K2.6)
6. Skill invokes gloss-injector subagent (per word, per phrasal verb)
7. Skill invokes tts-renderer (MiniMax) for new audio
8. Cache result
9. Return: rendered chapter MD + audio URLs + meta
10. Frontend renders; user starts reading
11. User hovers word → frontend → skill: lookup-word(word, l1, context)
    - Sub-millisecond cache hit OR LLM lookup ~500ms
12. User submits chapter answer → skill invokes tutor-shadow
13. Tutor logs to memory, optionally triggers in-character correction
14. Decision point recorded → next chapter unlocked
```

---

## 17. Hackathon Submission Stratejisi

### 17.1. Bütçe (24-48 saat)

| Aşama | Süre | Ne |
|---|---|---|
| Setup | 2 saat | Hermes install, Kimi/MiniMax API keys, repo init |
| Core skill iskeleti | 3 saat | SKILL.md, klasör yapısı, başlangıç scriptleri |
| Adaptive rewriter | 4 saat | Prompt template + Kimi entegrasyonu, test |
| Gloss injector | 3 saat | Phrasal verb / idiom detect, 1 dilde (TR) gloss üret |
| TTS pipeline | 3 saat | MiniMax karakter sesi + ses cache |
| Tutor shadow (TR-only) | 4 saat | TR transfer-error catalog (50 madde), detector |
| Frontend (Next.js) | 8 saat | Reading screen + tooltip + audio player + level probe |
| Demo content | 2 saat | The Speckled Band ilk bölümünün hazırlığı |
| Demo video | 3 saat | Senaryo, kayıt, montaj |
| Submission yazısı | 2 saat | README, "neden Hermes", roadmap |

**Toplam: 34 saat**. 24 saatte sıkıştırılırsa frontend ve TR-only tutor'a odaklan, Tier 1 dillerden sadece TR demo'da çalışır.

### 17.2. Submission paketi

1. **GitHub repo**: `github.com/seher/storied` — açık kaynak MIT
2. **Live demo URL**: `storied.demo.example.com` (Vercel veya ngrok tunneled)
3. **Demo videosu** (3-5 dakika):
   - 0:00–0:30 — sorun (intermediate plateau, generic tutoring)
   - 0:30–1:00 — çözüm pitch (interactive literary roleplay + L1-aware)
   - 1:00–3:30 — live demo (level probe → reading → hover translate → speaking → memory recall)
   - 3:30–4:30 — Hermes-spesifik özellikler (skills, memory, subagents)
   - 4:30–5:00 — vision (24 dil, multi-platform, content roadmap)
4. **README**: yukarıdaki vision'ın özeti + setup instructions + screenshot'lar
5. **Skill paketinin Skills Hub'a yüklenmesi**: `agentskills.io` üzerinden discoverable

### 17.3. Jüriye satılacak hikaye (5 cümle)

> *"İngilizce öğrenmek için yapılmış bir uygulama gibi hissetmeyen bir İngilizce öğrenme aracı yaptık. Sherlock Holmes'la vaka çözüyorsun, yan etkisi olarak İngilizce öğreniyorsun. Hermes'in persistent memory'si seni oturumlar arası tanıyor, kendi öğretmenini sana göre yazıyor. 24 anadil için L1-aware düzeltme — Türk öğrenciye article'larda, Mandarin öğrenciye fiil çekiminde odaklanır. Bu Hermes'in skills + memory + parallel subagents + TTS özelliklerinin tek bir tutarlı ürünle birleştiği ilk eğitim aracı."*

### 17.4. Riskler — submission perspektifi

- **Süre kısıtı**: 24 saat'te tüm pipeline çalışır halde olmazsa, frontend mock + 1 hardcoded chapter ile demo et
- **API rate limits**: Kimi/MiniMax ilk gün rate limit yiyebilir → cache şart, fallback OpenAI hazır olsun
- **Hermes skill format değişikliği**: Hermes hızlı evriliyor; v0.12.0 üstüne kuruyoruz, lock et
- **Kategori uyumu**: "Creative" kategorisinde "education" sertçe satmak zor → "interactive media" + "long-form writing" çerçevesini öne çıkar

---

## 18. Tier 1 / Tier 2 / Tier 3 Dil Rollout

### 18.1. Hackathon demo (1 dil)

Sadece **Türkçe** L1 desteği aktif çalışır. Demo videosunda Türk öğrenci.

UI dil seçici 24 dili gösterir, ancak diğerleri "Coming soon — join waitlist" pasif state. Bu, hem 24-dil vizyonunu görünür kılar hem MVP scope'u korur.

### 18.2. Post-hackathon (Hafta 1-4)

Tier 1 (6 dil) tam etkinleştirme:
- Hafta 1: TR (zaten var) + ES + JA
- Hafta 2: ZH-CN + AR + HI
- Bu 6 dil, transfer error catalog'ları + UI çevirisi + L1 explanation sesleri ile tam destekli

### 18.3. Hafta 5-12

Tier 2 (12 dil) eklenir, her hafta 2-3 dil:
- Hafta 5-6: PT-BR, FR, DE
- Hafta 7-8: RU, KO, IT
- Hafta 9-10: VI, ID, PL
- Hafta 11-12: FA, TH, UK

### 18.4. Ay 4+

Tier 3 (6 dil) eklenir + uzun kuyruk dilleri kullanıcı talebine göre.

### 18.5. Dil ekleme süreci (rutin)

Her yeni dil için checklist:

```
□ Native speaker dilbilim danışmanı işe alındı
□ Transfer error catalog (min 30 madde) yazıldı
□ Pronunciation difficulty list yazıldı
□ False friends listesi (varsa cognate ilişkisi)
□ UI string'leri çevrildi (~200 string)
□ MiniMax voice ID atandı (L1 explanation için)
□ Sample 50 cümle gloss'u manual review
□ Content rating policy belirlendi (varsa pazar kısıtı)
□ Beta test: 10 native speaker kullanıcı
□ Production'a alındı
```

---

## 19. Riskler ve Açık Sorular

### 19.1. Pedagojik

- **Q:** Adaptive rewriter klasik metnin "ruhunu" öldürür mü? Sherlock'un Victorian English'i sadeleştirilince hala Sherlock mı?
- **Karar:** Karakter dialogları MİNİMAL adapt edilir; narrator/anlatım katmanı agresif adapt edilir. Karakter sesi korunur, anlatımdaki dilbilgisi seviyeye iner.

- **Q:** L1-aware düzeltme gerçekten daha iyi mi yoksa overengineering mi?
- **Karar:** A/B test post-launch. Hipotez güçlü, ama empirik doğrulama gerekiyor.

- **Q:** Affective filter düşürmek için karakter düzeltmesi — bazı kullanıcılar "ben düzeltme istiyorum" diyebilir.
- **Karar:** Settings'te "Tutor verbosity: Light / Normal / Direct" — kullanıcı seçer.

### 19.2. Teknik

- **Q:** MiniMax TTS rate limit / maliyet — ölçeğe çıkınca?
- **Karar:** Cache hit rate %85+, varsayılan: yeni kullanıcı başına ~$2/ay TTS maliyeti. Hesapla doğrula.

- **Q:** 24 dil için RTL + CJK + Latin tek codebase'te?
- **Karar:** Modern web bunu çözüyor (`logical properties`, `bidi`, Unicode), ama her dilde manual QA gerekiyor.

- **Q:** Hermes skill format breaking change yaparsa?
- **Karar:** Lock to v0.12.x, monitor changelog.

### 19.3. İş

- **Q:** Monetization?
- **Karar:** Freemium. Free: 3 hikaye, 1 dil, basic vocab. Premium: $9.99/ay, tüm hikayeler, tüm 24 dil, advanced features. Self-host: free (open source).

- **Q:** Public domain biterse içerik?
- **Karar:** Original interactive fiction author commissioning (post-launch).

- **Q:** CN/SA pazarları çekmek için sansür değiş-tokuşu — etik?
- **Karar:** Kararsız. İlk launch CN/SA hariç. Sonra düşünülür.

### 19.4. Açık sorular (sen cevaplayacaksın)

1. **Marka adı**: "Storied" mi, başka bir şey mi?
2. **Hedef seviye netleştirme**: A2-B1 mi, geniş tutalım mı?
3. **Hackathon demo dili**: TR-only mi, TR+ES iki dilli mi (daha çok izlenir ama 2x iş)?
4. **Self-host vs cloud öncelik**: Hermes self-host felsefesini kucaklayalım mı, cloud SaaS mı? (İkisi de mümkün ama hangisini ana mesaj yapacağız?)
5. **İçerik üretim modeli**: AI-generated original interactive fiction'a ne kadar yatırım yapacağız?

---

## 20. Sonraki Adımlar (Bugün)

UI Stitch çıktıları gelirken paralel olarak:

1. **Marka adı kararı** — Storied / başka? (5 dakika)
2. **Hedef seviye onayı** — A2-B1 odak (5 dakika)
3. **Demo hikaye seçimi** — Speckled Band onaylandı mı? (5 dakika)
4. **TR transfer error catalog** — ilk 30 madde yaz (2 saat — birlikte yapabiliriz)
5. **Sherlock persona dosyası** — voice profile + correction examples (1 saat)
6. **Hermes setup** — `curl install` + Kimi/MiniMax API keys (30 dakika)
7. **Skill iskeleti** — SKILL.md + klasör yapısı (1 saat)
8. **Adaptive rewriter prototype** — bir paragraf, 3 farklı CEFR'da, manuel test (2 saat)

UI Stitch'ten çıkınca:
9. Frontend repo init, design tokens'i kodda kur
10. Reading screen MVP

---

## Ekler

### Ek A — CEFR Hızlı Referans

(Detayı `references/cefr-grammar-rubric.md`'de.)

| CEFR | Açıklama | Tipik vocab | Tipik tense |
|---|---|---|---|
| A1 | Beginner | 500-1000 | Simple Present, Simple Past (regular) |
| A2 | Elementary | 1000-2000 | + Past, Future, Present Continuous |
| B1 | Intermediate | 2000-3500 | + Present Perfect, Conditionals 0/1 |
| B2 | Upper-Int | 3500-5000 | + Conditionals 2/3, Reported Speech, Passive |
| C1 | Advanced | 5000-8000 | + Subjunctive remnants, complex aspect |
| C2 | Mastery | 8000+ | Native-near |

### Ek B — Hermes Resmi Linkler

- Site: https://hermes-agent.nousresearch.com/
- Docs: https://hermes-agent.nousresearch.com/docs/
- GitHub: https://github.com/NousResearch/hermes-agent
- Skills standardı: https://agentskills.io
- Topluluk: discord.gg/NousResearch
- Ekosistem haritası: https://hermesatlas.com/

### Ek C — Sponsor Modeller Dokümantasyon

- Kimi K2.6: https://www.kimi.com/blog/kimi-k2-6
- MiniMax: https://minimax.io
- Nous Portal: (Hermes setup içinden)

### Ek D — Çağrılan Pedagojik Kaynaklar

- Krashen, S. (1982). *Principles and Practice in Second Language Acquisition*.
- Nation, I.S.P. (2001). *Learning Vocabulary in Another Language*.
- Schmidt, R. (1990). The role of consciousness in second language learning.
- Swain, M. (1985). Communicative competence: Some roles of comprehensible input and comprehensible output.
- Lado, R. (1957). *Linguistics across Cultures*.
- Corder, S.P. (1967). The significance of learners' errors.
- García, O. (2009). *Bilingual Education in the 21st Century*.
- Council of Europe (2020). *CEFR Companion Volume*.
