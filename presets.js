const SIM_PRESETS = {
  sim1: new Array(
    { he: "שמיעה תקינה", en: "Normal Hearing", params: { freq: 1000, db: 10, ear: "right" } },
    { he: "ירידה בתדרים גבוהים", en: "High-Freq Drop", params: { freq: 4000, db: 55, ear: "right" } },
    { he: "אובדן חמור ב-2000Hz", en: "Severe 2kHz Loss", params: { freq: 2000, db: 75, ear: "left" } }
  ),
  sim2: new Array(
    { he: "תנועה /i/ (חיריק)", en: "Vowel /i/ (beet)", params: { f1: 280, f2: 2300 } },
    { he: "תנועה /a/ (פתח)", en: "Vowel /a/ (father)", params: { f1: 750, f2: 1200 } },
    { he: "תנועה /u/ (שורוק)", en: "Vowel /u/ (boot)", params: { f1: 310, f2: 870 } }
  ),
  sim3: new Array(
    { he: "קול גברי רגיל", en: "Typical Male", params: { f0: 120, pressure: 6, tension: 50 } },
    { he: "קול נשי רגיל", en: "Typical Female", params: { f0: 215, pressure: 6, tension: 65 } },
    { he: "קול לחוץ / צרוד", en: "Pressed Voice", params: { f0: 180, pressure: 12, tension: 90 } }
  ),
  sim4: new Array(
    { he: "דיבור טבעי (ללא השהיה)", en: "Natural (0ms)", params: { delay: 0, rate: 150, metro: "off" } },
    { he: "DAF 100ms להאטת קצב", en: "DAF 100ms Pacing", params: { delay: 100, rate: 115, metro: "on" } },
    { he: "DAF 180ms איטי ומבוקר", en: "DAF 180ms Slow", params: { delay: 180, rate: 90, metro: "on" } }
  ),
  sim5: new Array(
    { he: "עיצור /בּ/ (דו-שפתי קולי)", en: "Stop /b/ (Bilabial)", params: { place: "bilabial", manner: "stop", voicing: "voiced" } },
    { he: "עיצור /ש/ (חכי אטום)", en: "Fricative /ʃ/ (Palatal)", params: { place: "palatal", manner: "fricative", voicing: "voiceless" } },
    { he: "עיצור /נ/ (מכתשי אפי)", en: "Nasal /n/ (Alveolar)", params: { place: "alveolar", manner: "nasal", voicing: "voiced" } }
  ),
  sim6: new Array(
    { he: "קולי מוקדם (-30ms)", en: "Pre-voiced (-30ms)", params: { vot: -30, burst: 60 } },
    { he: "קולי /בּ/ (+10ms)", en: "Voiced /b/ (+10ms)", params: { vot: 10, burst: 70 } },
    { he: "אטום /פּ/ (+65ms)", en: "Voiceless /p/ (+65ms)", params: { vot: 65, burst: 85 } }
  ),
  sim7: new Array(
    { he: "גיל שנה (מילים ראשונות)", en: "12 Months (First Words)", params: { age: 12, richness: 70 } },
    { he: "גיל שנתיים (צירופים)", en: "24 Months (2-Word)", params: { age: 24, richness: 75 } },
    { he: "גיל 4 (משפטים מורכבים)", en: "48 Months (Complex)", params: { age: 48, richness: 80 } }
  ),
  sim8: new Array(
    { he: "שמיעה תקינה", en: "Normal Hearing", params: { profile: "normal", freq: 3000 } },
    { he: "ירידה בגיל מבוגר", en: "Presbycusis (High-Freq)", params: { profile: "highfreq", freq: 4000 } },
    { he: "ירידה בצורת עוגייה", en: "Cookie-Bite (Mid-Freq)", params: { profile: "cookie", freq: 1500 } }
  ),
  sim9: new Array(
    { he: "שתיית מים (נוזל דליל)", en: "Thin Liquid (Water)", params: { viscosity: "thin", speed: 1.0 } },
    { he: "נקטר סמיך", en: "Nectar Thick", params: { viscosity: "nectar", speed: 0.75 } },
    { he: "מחית (מרקם אחיד)", en: "Puree Consistency", params: { viscosity: "puree", speed: 0.55 } }
  ),
  sim10: new Array(
    { he: "חדר טיפולים שקט (+20 dB)", en: "Quiet Clinic (+20 dB)", params: { speech: 65, noise: 45, audio: "off" } },
    { he: "כיתה רגילה (+5 dB)", en: "Average Classroom (+5 dB)", params: { speech: 65, noise: 60, audio: "off" } },
    { he: "הפסקה / קפיטריה (-5 dB)", en: "Noisy Cafeteria (-5 dB)", params: { speech: 65, noise: 70, audio: "off" } }
  )
};
