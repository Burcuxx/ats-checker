import type { Messages } from "./en";

export const tr: Messages = {
  brand: "ATS Kontrol",
  meta: {
    title: "Ücretsiz ATS CV Kontrolü ve Özgeçmiş Tarayıcı | CV'nizi Online Kontrol Edin",
    description:
      "Ücretsiz ATS CV kontrol aracı. CV'nizi yükleyin; ATS puanı, öncelikli düzeltme listesi, güçlendirilecek maddeler ve iş ilanıyla anahtar kelime eşleşmesi alın. Dosyanız tarayıcınızdan çıkmaz.",
  },
  header: {
    privacy: "Dosyanız cihazınızdan çıkmaz",
    preferences: "Tercihler",
    theme: "Tema",
    themes: { system: "Sistem", light: "Açık", dark: "Koyu" },
    language: "Dil",
    languageWarning: "Dili değiştirirseniz eklediğiniz CV ve metinler silinir.",
  },
  hero: {
    eyebrow: "Ücretsiz · Kayıt gerektirmez · Dosyanız cihazınızdan çıkmaz",
    titleStart: "CV'niz",
    titleHighlight: "ATS'den geçer mi?",
    description:
      "CV'nizi ve isterseniz iş ilanını bırakın. Birkaç saniye içinde işe alım yazılımının CV'nizi nasıl okuduğunu, nerede takıldığını ve hangi anahtar kelimelerin eksik olduğunu görün.",
  },
  form: {
    cvLabel: "CV'niz",
    sourceLabel: "CV'nizi ekleme yöntemi",
    uploadFile: "Dosya yükle",
    pasteText: "Metin yapıştır",
    dropTitle: "Dosyayı sürükleyin veya seçin",
    dropHint: "PDF, DOCX veya TXT",
    changeFile: "Değiştir",
    cvPlaceholder: "CV metninizi buraya yapıştırın...",
    jobAdLabel: "İş ilanı",
    optional: "isteğe bağlı",
    jobAdPlaceholder: "İlan metnini buraya yapıştırın...",
    jobAdHint: "İlan eklerseniz beceri eşleşmesi ve gereksinim karşılaştırması da yapılır.",
    submit: "CV'mi tara",
    submitting: "Taranıyor",
    cvMissingHint: "Önce CV'nizi ekleyin.",
    submitHint: "Birkaç saniye sürer.",
    errors: {
      unsupportedType: "Bu dosya türü desteklenmiyor. PDF, DOCX veya TXT kullanın (.doc dosyasını .docx olarak kaydedin).",
      readerUnavailable: "Dosya okuyucu yüklenemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.",
      unreadable: "Bu dosya okunamadı. PDF veya DOCX olarak yeniden kaydedin ya da metni yapıştırın.",
      unexpected: "Tarama sırasında bir sorun oluştu. Tekrar deneyin ya da metni yapıştırın.",
    },
  },
};
