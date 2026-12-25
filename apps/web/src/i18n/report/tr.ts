import type { DegreeLevel, LanguageKey, SectionId } from "@/lib/analyzer";
import { formatDate, formatDecimal, formatFileSize, formatPercent, reportFileName, shortList } from "./format";
import type { ReportMessages } from "./types";

const SECTIONS: Record<SectionId, string> = {
  summary: "Özet",
  experience: "Deneyim",
  education: "Eğitim",
  skills: "Yetenekler",
};

const CONTACT = { email: "e-posta", phone: "telefon" };

const DEGREES: Record<DegreeLevel, string> = {
  0.5: "Ön lisans derecesi",
  1: "Lisans derecesi",
  2: "Yüksek lisans derecesi",
  3: "Doktora derecesi",
};

const LANGUAGES: Record<LanguageKey, string> = {
  english: "İngilizce",
  german: "Almanca",
  french: "Fransızca",
  spanish: "İspanyolca",
  arabic: "Arapça",
  russian: "Rusça",
  italian: "İtalyanca",
  turkish: "Türkçe",
  swedish: "İsveççe",
  norwegian: "Norveççe",
  danish: "Danca",
  finnish: "Fince",
  dutch: "Felemenkçe",
  portuguese: "Portekizce",
  polish: "Lehçe",
  czech: "Çekçe",
  hungarian: "Macarca",
  romanian: "Rumence",
  greek: "Yunanca",
  bulgarian: "Bulgarca",
  ukrainian: "Ukraynaca",
  japanese: "Japonca",
  chinese: "Çince",
  korean: "Korece",
  hindi: "Hintçe",
  hebrew: "İbranice",
  persian: "Farsça",
  azerbaijani: "Azerice",
  kurdish: "Kürtçe",
};

const MISSING_REQUIREMENT =
  "İlanda isteniyor ama CV'nizde bulunamadı. Bu gereksinimi karşılıyorsanız CV'nizde açıkça yazın; ATS ve işe alımcılar genellikle bununla filtreler.";


const experienceShown = (found: number) =>
  `CV'nizdeki tarihlere göre yaklaşık ${formatDecimal(found, "tr")} yıl deneyim görünüyor.`;

const adLanguageMissing = (language: string) =>
  `İlan ${language} yazıldığı için şirket büyük olasılıkla ${language} bilmenizi bekliyor, ama CV'nizde ${language} bulunamadı. Biliyorsanız Diller bölümüne seviyesiyle ekleyin.`;

export const tr: ReportMessages = {
  title: "ATS raporu",
  subtitle: "Belirli bir role ne kadar uyduğunuzu görmek için bir iş ilanı ekleyin.",
  titleWithJobAd: "Eşleşme raporu",
  subtitleWithJobAd: "CV'nizin işe alım yazılımı için ne kadar okunur olduğu ve bu ilana ne kadar uyduğu.",

  scannedOn: (date) => `${formatDate(date, "tr")} tarihinde tarandı`,

  scoreLabel: "ATS puanı",
  levels: { ok: "ATS uyumlu", warn: "Geliştirilebilir", bad: "Riskli" },
  levelsWithJobAd: { ok: "Çok uygun", warn: "Kısmen uygun", bad: "Düşük uyum" },
  verdicts: {
    ok: "CV'niz ATS'den rahat geçer",
    warn: "Birkaç düzeltmeyle çok daha iyi olur",
    bad: "CV'niz ATS'de takılabilir",
  },
  verdictsWithJobAd: {
    ok: "CV'niz bu ilan için iyi durumda",
    warn: "Bu ilana göre güçlendirilebilir",
    bad: "CV'niz bu ilanla az örtüşüyor",
  },
  words: (count) => `${count} kelime`,
  pages: (count) => `${count} sayfa`,
  pastedText: "yapıştırılan metin",
  subscores: {
    format: "Format ve okunabilirlik",
    structure: "Yapı ve bölümler",
    content: "İçerik kalitesi",
    keywords: "İlan anahtar kelimeleri",
  },

  tabs: {
    label: "Rapor bölümleri",
    plan: { long: "Eylem planı", short: "Plan" },
    planCount: (count) => `${count} öneri`,
    jobMatch: { long: "İlan eşleşmesi", short: "İlan" },
    jobMatchCount: (count) => `${count} eksik`,
    bullets: { long: "Maddeler", short: "Maddeler" },
    bulletsCount: (count) => `${count} güçlendirilecek madde`,
    atsView: { long: "ATS görünümü", short: "ATS" },
  },

  actionPlan: {
    title: "Eylem planınız",
    subtitle: "En büyük kazanç en üstte. Tek tek ilerleyin.",
    nothingToFix: "Düzeltilmesi gereken bir şey bulunamadı. Harika!",
    priorities: { critical: "Kritik", worthFixing: "Düzeltmeye değer", suggested: "Önerilen" },
    passedChecks: (count) => `Geçen kontroller (${count})`,
    showAllSkills: "Tüm becerileri gör",
    showBullets: "Maddeleri gör",
  },

  checks: {
    readable: ({ status, params }) => {
      if (status === "pass") {
        return { title: "Metin okunabiliyor", detail: `${params.wordCount} kelime başarıyla çıkarıldı.` };
      }
      if (params.isPasted) {
        return {
          title: "Metin çok kısa",
          detail: `Yalnızca ${params.wordCount} kelime var. CV'nizin tamamını yapıştırın.`,
        };
      }
      return {
        title: "Metin okunamıyor",
        detail:
          "Dosyadan neredeyse hiç metin çıkmadı. CV taranmış görsel olabilir. Word veya Google Docs'tan metin içeren PDF olarak dışa aktarın.",
      };
    },
    columns: ({ status, params: { twoColumns, wideGapPercent } }) => {
      if (status === "pass") return { title: "Tek sütunlu düzen", detail: "Metin akışı ATS için uygun görünüyor." };
      if (status === "warn") {
        return {
          title: "Yan yana metin",
          detail: `Satırların yaklaşık %${wideGapPercent} kadarında yan yana metin var (ör. sağa yaslı tarihler). İki sütunlu tasarımdan kaçının.`,
        };
      }
      return {
        title: "Çok sütunlu düzen",
        detail: twoColumns
          ? "CV iki sütunlu. Birçok ATS satırları soldan sağa okur ve iki sütunu birbirine karıştırır; maddeleriniz başka bölümlerin metniyle birleşebilir. Tek sütunlu bir düzene geçin."
          : `Satırların yaklaşık %${wideGapPercent} kadarında yan yana bloklar var. ATS'ler sütunları karıştırabilir; tek sütunlu düzen kullanın.`,
      };
    },
    tables: ({ status, params }) => ({
      title: "Tablolar",
      detail:
        status === "pass"
          ? "Tablo kullanılmamış."
          : `${params.count} tablo bulundu. ATS'ler tablo içeriğini sıklıkla yanlış okur; düz metne çevirin.`,
    }),
    images: ({ status, params }) => ({
      title: "Görseller ve ikonlar",
      detail:
        status === "pass"
          ? "Görsel yok."
          : `${params.count} görsel bulundu (fotoğraf, ikon, grafik). ATS bunları okuyamaz; önemli bilgileri metin olarak yazın.`,
    }),
    chars: ({ status, params }) => ({
      title: "Özel karakterler",
      detail:
        status === "pass"
          ? "Sorunlu karakter yok."
          : `${params.count} emoji, ikon veya okunamayan karakter bulundu. Standart madde işaretleri (•, -) kullanın.`,
    }),
    format: ({ status, params }) => ({
      title: "Dosya formatı",
      detail:
        status === "pass"
          ? `.${params.extension} çoğu ATS tarafından desteklenir.`
          : "Başvurularda .pdf veya .docx tercih edin.",
    }),
    filename: ({ status, params }) => ({
      title: "Dosya adı",
      detail:
        status === "pass"
          ? `"${params.name}" anlaşılır görünüyor.`
          : `"${params.name}" yerine "Ad_Soyad_CV.pdf" gibi bir isim kullanın.`,
    }),
    filesize: ({ status, params }) => ({
      title: "Dosya boyutu",
      detail:
        status === "pass"
          ? `${formatFileSize(params.megabytes, "tr")}, uygun.`
          : `${formatFileSize(params.megabytes, "tr")}. Bazı sistemler 2 MB üstünü reddeder; görselleri kaldırın veya sıkıştırın.`,
    }),
    contact: ({ status, params }) => ({
      title: "İletişim bilgileri",
      detail:
        status === "pass"
          ? `E-posta ve telefon bulundu${params.hasLinkedin ? ", LinkedIn de var" : ""}.`
          : `Bulunamadı: ${params.missing.map((id) => CONTACT[id]).join(", ")}. Bu bilgileri üst/alt bilgi (header/footer) yerine sayfanın gövdesine düz metin olarak yazın.`,
    }),
    linkedin: () => ({ title: "LinkedIn profili", detail: "linkedin.com/in/... bağlantınızı eklemeniz önerilir." }),
    sections: ({ status, params }) => ({
      title: "Standart bölüm başlıkları",
      detail:
        status === "pass"
          ? `Bulundu: ${params.found.map((id) => SECTIONS[id]).join(", ")}.`
          : `Eksik veya tanınmayan: ${params.missing.map((id) => SECTIONS[id]).join(", ")}. ATS'ler "Deneyim", "Eğitim", "Yetenekler" gibi standart başlıkları arar.`,
    }),
    length: ({ status, params: { wordCount, tooShort } }) => {
      if (status === "pass") return { title: "CV uzunluğu", detail: `${wordCount} kelime, uygun aralıkta.` };
      return {
        title: "CV uzunluğu",
        detail: tooShort
          ? `${wordCount} kelime, çok kısa. Deneyimlerinizi daha ayrıntılı anlatın (400–900 kelime ideal).`
          : `${wordCount} kelime, uzun. Son 10 yıla ve ilgili deneyimlere odaklanın.`,
      };
    },
    pages: ({ params }) => ({
      title: "Sayfa sayısı",
      detail: `${params.count} sayfa. Çoğu pozisyon için 1–2 sayfa önerilir.`,
    }),
    dates: ({ status, params }) => ({
      title: "Tarihler",
      detail:
        status === "pass"
          ? `${params.count} tarih bulundu.`
          : 'Deneyim ve eğitim için yeterli tarih bulunamadı. "03/2021 – 05/2024" gibi tutarlı bir format kullanın.',
    }),
    metrics: ({ status, params }) => ({
      title: "Ölçülebilir başarılar",
      detail:
        status === "pass"
          ? `${params.count} sayısal başarı ifadesi bulundu.`
          : 'Başarılarınızı sayılarla destekleyin (ör. "satışları %20 artırdım").',
    }),
    verbs: ({ status, params }) => ({
      title: "Eylem fiilleri",
      detail:
        status === "pass"
          ? `Güçlü fiiller kullanılmış: ${params.examples.join(", ")}.`
          : 'Maddeleri "geliştirdim, yönettim, artırdım" gibi eylem fiilleriyle kurun.',
    }),
    bulletNumbers: ({ status, params: { total, withoutNumber } }) =>
      status === "pass"
        ? {
            title: "Maddelerde sayılar",
            detail: `${total} maddenin ${total - withoutNumber} tanesinde ölçülebilir sonuç var.`,
          }
        : {
            title: "Maddelere sayı ekleyin",
            detail: `${total} maddenin ${withoutNumber} tanesinde hiç sayı yok. İşe alımcılar ölçülebilir sonuç arar: yüzde, tutar, süre veya kişi sayısı ekleyin.`,
          },
    bulletVerbs: ({ status, params: { total, withoutAction } }) =>
      status === "pass"
        ? {
            title: "Eylem odaklı maddeler",
            detail: `${total} maddenin ${total - withoutAction} tanesi eylem odaklı.`,
          }
        : {
            title: "Maddelere ne yaptığınızla başlayın",
            detail: `${total} maddenin ${withoutAction} tanesi "sorumluydum, yardımcı oldum" gibi zayıf ifadeler kullanıyor ya da eylem içermiyor.`,
          },
    jobAd: () => ({
      title: "İş ilanını ekleyin",
      detail:
        "İlan olmadan beceri ve gereksinim eşleşmesi yapılamaz. Başvurduğunuz ilanı yapıştırıp hangi kelimelerin eksik olduğunu görün.",
    }),
  },

  missingKeywords: ({ found, missing }) => ({
    title: "İlandaki becerileri ekleyin",
    detail: `İlandaki ${found.length + missing.length} becerinin ${missing.length} tanesi CV'nizde yok: ${shortList(missing)}. Sahip olduklarınızı CV'nize yazın.`,
  }),
  missingRequirements: {
    years: ({ needed, found }) => ({
      title: `Eksik: En az ${needed} yıl deneyim`,
      detail: experienceShown(found),
    }),
    degree: ({ needed }) => ({ title: `Eksik: ${DEGREES[needed]}`, detail: MISSING_REQUIREMENT }),
    language: ({ language }) => ({ title: `Eksik: ${LANGUAGES[language]}`, detail: MISSING_REQUIREMENT }),
    license: () => ({ title: "Eksik: Sürücü belgesi", detail: MISSING_REQUIREMENT }),
    adLanguage: ({ adLanguage }) => {
      const language = LANGUAGES[adLanguage];
      return {
        title: `İlan ${language}, CV'nizde ${language} yok`,
        detail: adLanguageMissing(language),
      };
    },
  },

  jobMatch: {
    title: "İlan eşleşmesi",
    noJobAd: "Beceri ve gereksinim karşılaştırması için yukarıya bir iş ilanı yapıştırın.",
    percent: (value) => formatPercent(value, "tr"),
    keywordsTitle: "Anahtar kelime eşleşmesi",
    keywordsHint: "İlanda geçen tanınmış becerilerden kaçı CV'nizde var.",
    noKeywords: "Bu ilanda karşılaştırılacak beceri bulunamadı, bu yüzden puanınız yalnızca CV'nize göre hesaplandı. İlanın tam metnini yapıştırmayı deneyin.",
    missing: "Eksik",
    noMissing: "Eksik beceri yok.",
    found: "Bulunan",
    noFound: "Eşleşen beceri yok.",
    otherTitle: "İlandaki diğer terimler",
    otherHint:
      "Puana katılmaz. Sizde olan bir beceri varsa CV'nize ekleyin. Onay işaretliler CV'nizde zaten var.",
    inYourCv: "CV'nizde var",
    otherLanguage: "İlan ve CV'niz farklı dillerde; teknik terimler dışındaki eşleşmeler kaçabilir.",
    requirementsTitle: "İlandaki gereksinimler",
    noRequirements: "İlanda deneyim süresi, eğitim, dil veya ehliyet gibi belirgin bir gereksinim bulunamadı.",
    statuses: { ok: "Karşılanıyor", miss: "Eksik", unknown: "Belirsiz", warn: "Kontrol edin" },
    requirements: {
      years: ({ needed, found }) => ({
        title: `En az ${needed} yıl deneyim`,
        detail:
          found === null
            ? "CV'nizden deneyim süresi hesaplanamadı. Tarihleri \"03/2021 – 05/2024\" biçiminde yazın."
            : experienceShown(found),
      }),
      degree: ({ status, needed }) => ({
        title: DEGREES[needed],
        detail: status === "ok" ? "CV'nizde bu seviyede eğitim bulundu." : "CV'nizde bu seviyede eğitim bulunamadı.",
      }),
      language: ({ status, language }) => ({
        title: `${LANGUAGES[language]} dil bilgisi`,
        detail:
          status === "ok"
            ? "CV'nizde geçiyor."
            : `CV'nizde bulunamadı. Biliyorsanız seviyesiyle birlikte ekleyin (ör. ${LANGUAGES[language]} – B2).`,
      }),
      license: ({ status }) => ({
        title: "Sürücü belgesi",
        detail:
          status === "ok" ? "CV'nizde geçiyor." : "CV'nizde bulunamadı. Varsa sınıfıyla ekleyin (ör. B sınıfı ehliyet).",
      }),
      adLanguage: ({ status, adLanguage, cvLanguage }) => {
        const language = LANGUAGES[adLanguage];
        return {
          title: `İlan ${language} yazılmış, CV'niz ${LANGUAGES[cvLanguage]}`,
          detail:
            status === "warn"
              ? `${language} bildiğinizi belirtmişsiniz. Yine de şirket ${language} bir CV bekleyebilir; özellikle yerel şirketlerde bu yaygındır.`
              : adLanguageMissing(language),
        };
      },
      adPartLanguage: ({ adLanguage }) => ({
        title: `İlanın bir kısmı ${LANGUAGES[adLanguage]}`,
        detail: `${LANGUAGES[adLanguage]} bilmek avantaj olabilir; biliyorsanız CV'nize ekleyin.`,
      }),
    },
  },

  bullets: {
    title: "Deneyim maddeleriniz",
    summary: (total, weak) =>
      weak ? `${total} madde incelendi, ${weak} tanesi güçlendirilebilir.` : `${total} madde incelendi.`,
    noBullets:
      '"Deneyim" başlığı altında madde bulunamadı. Bölümün standart bir başlığı olduğunu kontrol edin ve yaptıklarınızı madde işaretleriyle (•, -) yazın.',
    allGood: "İncelenen maddeler iyi görünüyor: sayı içeriyor, ne yaptığınızı söylüyor ve uygun uzunlukta.",
    tipsTitle: "Nasıl güçlendirilir",
    listTitle: "Güçlendirilecek maddeler",
    issues: {
      noNumber: { name: "Sayı yok", tip: "Sonucu ölçün: yüzde, tutar, kişi sayısı veya süre ekleyin." },
      weak: {
        name: "Zayıf ifade",
        tip: '"Sorumluydum, yardımcı oldum" yerine ne yaptığınızı ve sonucunu yazın.',
      },
      noVerb: {
        name: "Eylem net değil",
        tip: 'Maddeyi "geliştirdim, yönettim" gibi bir eylemle bitirin. CV\'niz İngilizceyse eylemle başlayın: "Led, Built".',
      },
      long: { name: "Çok uzun", tip: "Tek bir başarıya odaklanıp 1–2 satıra indirin." },
      short: { name: "Çok kısa", tip: "Ne yaptığınızı, nasıl yaptığınızı ve sonucunu ekleyin." },
    },
  },

  atsView: {
    title: "ATS görünümü",
    subtitle:
      "Dosyanızdan okunan düz metin, bulduklarımız işaretlenmiş hâlde. Burada karışık görünen bir yer, ATS'de de karışık görünebilir.",
    noText:
      "Metin okunamadı. CV'niz taranmış bir görsel olabilir; Word veya Google Docs'tan metin içeren bir PDF olarak dışa aktarın.",
    textLabel: "CV'nizden okunan metin",
    legend: {
      heading: "Bölüm başlığı",
      weakBullet: "Güçlendirilecek madde",
      keyword: "İlandaki kelime",
      contact: "İletişim bilgisi",
    },
  },

  save: {
    title: "Raporunuzu saklayın",
    hint: "Sayfayı kapatınca rapor kaybolur. Açılan yazdırma penceresinde PDF olarak kaydetmeyi seçin; CV'nizi düzeltince yeni raporla karşılaştırabilirsiniz.",
    button: "PDF olarak kaydet",
    fileName: (date, cvName) => reportFileName("ATS raporu", formatDate(date, "tr"), cvName),
  },
};
