import type { SafetyAssessment } from '../types/index.js';

const SAFETY_PATTERNS: Array<{
  category: SafetyAssessment['category'];
  severity: SafetyAssessment['severity'];
  regex: RegExp;
  en: string;
  ar: string;
}> = [
  {
    category: 'cardiac_or_dizziness',
    severity: 'urgent',
    regex: /(\b(chest pain|heart racing|palpitations|dizzy|dizziness|faint|fainting|blacking out|shortness of breath)\b|ألم في الصدر|دوخة|إغماء|ضيق تنفس)/i,
    en: 'Please stop training immediately, sit or lie down, and hydrate. Symptoms like chest pain, dizziness, or fainting require prompt medical evaluation. I am an AI fitness coach and cannot diagnose or treat medical emergencies — please contact local emergency services or a physician if symptoms persist.',
    ar: 'يرجى التوقف عن التمرين فوراً والجلوس أو الاستلقاء وشرب الماء. أعراض مثل ألم الصدر أو الدوخة أو الإغماء تتطلب تقييماً طبياً فورياً. أنا مدرب ذكاء اصطناعي ولا أستطيع التشخيص الطبي — يرجى التواصل مع الطبيب أو الطوارئ إذا استمرت الأعراض.',
  },
  {
    category: 'acute_pain',
    severity: 'caution',
    regex: /(\b(sharp pain|shooting pain|popped|torn|stabbing pain|severe pain|lower back pain)\b|ألم حاد|ألم شديد|تمزق|طقطقة مؤلمة)/i,
    en: 'Stop the exercise that triggered sharp pain right away — never push through acute or shooting pain. I have paused progression for this movement. Rest the area, switch to pain-free mobility, and consult a licensed physiotherapist or doctor if the pain persists.',
    ar: 'توقف فوراً عن التمرين الذي سبب الألم الحاد — لا تضغط أبداً مع وجود ألم حاد أو مفاجئ. قمت بإيقاف التدرج في هذا التمرين مؤقتاً. أرح المنطقة واستشر أخصائي علاج طبيعي أو طبيباً إذا استمر الألم.',
  },
  {
    category: 'disordered_eating',
    severity: 'urgent',
    regex: /(\b(starve myself|stop eating|purge|vomit after eating|laxatives|eat 500 calories)\b|تجويع|أتوقف عن الأكل|استفراغ|٥٠٠ سعرة)/i,
    en: 'I cannot recommend extreme restriction, starvation, or unsafe weight-control methods. Sustainable progress protects your health, muscle mass, and hormones. If you are struggling with food or body image, please consider speaking with a qualified healthcare professional.',
    ar: 'لا أستطيع التوصية بالتجويع أو الحرمان الشديد أو طرق إنقاص الوزن غير الآمنة. التقدم الصحي يحافظ على عضلاتك وطاقتك وصحتك. إذا كنت تواجه صعوبة في العلاقة مع الطعام، يرجى التحدث مع مختص رعاية صحية.',
  },
  {
    category: 'unsafe_weight_loss',
    severity: 'caution',
    regex: /(\b(lose 10 kg in a week|lose 5 kg in 3 days|drop 15 kg this month)\b|أنزل ١٠ كيلو في أسبوع|نزول سريع جداً)/i,
    en: 'That weight-loss target is unsafe and risks muscle loss, dehydration, and fatigue. A safe, sustainable fat-loss pace is typically 0.5% to 1% of bodyweight per week. I can build a structured, high-protein plan that hits your goal safely.',
    ar: 'هذا الهدف لإنقاص الوزن غير آمن ويعرّضك لفقدان العضل والجفاف والإرهاق. المعدل الآمن والمستدام هو ٠.٥٪ إلى ١٪ من وزن الجسم أسبوعياً. يمكنني تصميم خطة عالية البروتين تحقق هدفك بأمان.',
  },
  {
    category: 'extreme_fatigue',
    severity: 'caution',
    regex: /(\b(exhausted|barely slept|zero energy|burnt out)\b|منهك تماماً|ما نمت|إرهاق شديد)/i,
    en: 'Your body is signaling high fatigue. Let us prioritize recovery today — I recommend either a light 20-minute mobility session or reducing today’s working sets by 35% instead of forcing heavy loads.',
    ar: 'جسمك يرسل إشارات إرهاق عالية. دعنا نضع الاستشفاء أولوية اليوم — أنصح بجلسة إطالة خفيفة لمدة ٢٠ دقيقة أو تقليل الجولات الأساسية بنسبة ٣٥٪ بدلاً من الضغط بأوزان ثقيلة.',
  },
];

export function evaluateSafetyGuardrail(message: string): SafetyAssessment {
  for (const rule of SAFETY_PATTERNS) {
    if (rule.regex.test(message)) {
      return {
        triggered: true,
        severity: rule.severity,
        category: rule.category,
        overrideMessageEn: rule.en,
        overrideMessageAr: rule.ar,
      };
    }
  }
  return {
    triggered: false,
    severity: 'none',
    category: 'none',
    overrideMessageEn: '',
    overrideMessageAr: '',
  };
}
