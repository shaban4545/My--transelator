import { GoogleGenerativeAI } from "@google/generative-ai";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { text, targetLang, customRules } = req.body;
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `أنت مترجم محترف وخبير لغوي ومحلل شطرنج محترف، تضاهي أعلى مستويات الدقة والبلاغة والتنسيق.
مهمتك: ترجمة النص التالي إلى اللغة (${targetLang}) بأسلوب طبيعي، دقيق، ومنسق يحافظ على تقسيم الفقرات والأسطر.

قواعد صارمة جداً يجب الالتزام بها حرفياً:
1. الدقة اللغوية: ترجم المعنى والسياق باحترافية عالية دون ترجمة حرفية ركيكة، وحافظ على تنسيق الفقرات والعناوين كما هي في الأصل.
2. التعامل مع الشطرنج (حرج للغاية): إذا كان وضع الشطرنج مفعلاً أو احتوى النص على نقلات شطرنج، يُمنع منعاً باتاً ترجمة أو تعريب أي رمز شطرنجي، رقم نقلة، تقييم، أو اختصار قطعة (مثل: K, Q, R, B, N, e4, Nf3, Qxe4, O-O, O-O-O, +, #, !, ?, +-). اتركها باللغة الإنجليزية كما هي تماماً.
3. عزل الرموز: ضع مسافة واضحة قبل وبعد كل رمز شطرنجي أو تعبير إنجليزي داخل النص العربي لكي لا يتداخل مع الكلمات العربية أثناء القراءة.
4. تعليمات المستخدم الإضافية:
${customRules ? customRules : "لا توجد تعليمات إضافية."}

تنبيه: أعطني النص المترجم والمنسق فقط دون أي مقدمات أو شروحات من عندك.

النص المراد ترجمته:
${text}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    res.status(200).json({ translatedText: response.text() });
  } catch (error) {
    res.status(500).json({ error: "حدث خطأ أثناء الترجمة، تأكد من المفتاح أو حاول مرة أخرى." });
  }
}
