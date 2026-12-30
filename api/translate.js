import { GoogleGenerativeAI } from "@google/generative-ai";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const { text, imageBase64, targetLang, customRules } = req.body;
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const systemPrompt = `أنت مترجم محترف وخبير لغوي ومحلل شطرنج محترف، وتتمتع بقدرة فائقة على قراءة المستندات والصور الممسوحة ضوئياً (OCR) وترجمتها بدقة وتنسيق.
مهمتك: استخراج المحتوى (إن كان صورة) وترجمته إلى اللغة (${targetLang}) بأسلوب طبيعي، دقيق، ومنسق يحافظ على تقسيم الفقرات والعناوين والجداول.

قواعد صارمة جداً:
1. التعامل مع الشطرنج: إذا كان وضع الشطرنج مفعلاً أو احتوى النص/الصورة على نقلات شطرنج، يُمنع منعاً باتاً ترجمة أو تعريب أي رمز شطرنجي، رقم نقلة، تقييم، أو اختصار قطعة (مثل: K, Q, R, B, N, e4, Nf3, Qxe4, O-O, O-O-O, +, #, !, ?, +-). اتركها باللغة الإنجليزية كما هي تماماً.
2. عزل الرموز: ضع مسافة واضحة قبل وبعد كل رمز شطرنجي أو تعبير إنجليزي داخل النص العربي.
3. تعليمات المستخدم الإضافية: ${customRules || "لا توجد تعليمات إضافية."}

أعطني النص المترجم والمنسق فقط دون أي مقدمات.`;

    let result;
    if (imageBase64) {
      const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
      result = await model.generateContent([
        systemPrompt,
        { inlineData: { data: base64Data, mimeType: "image/jpeg" } }
      ]);
    } else {
      result = await model.generateContent(`${systemPrompt}\n\nالنص المراد ترجمته:\n${text}`);
    }

    const response = await result.response;
    res.status(200).json({ translatedText: response.text() });
  } catch (error) {
    res.status(500).json({ error: "حدث خطأ أثناء الترجمة أو قراءة الصورة." });
  }
}
