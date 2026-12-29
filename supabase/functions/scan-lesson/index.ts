// Supabase Edge Function: scan-lesson
// Nhận ảnh chụp báo bài / trang SGK 2026 / file PDF đề cương từ điện thoại bố mẹ,
// gọi Gemini Vision API (key giấu an toàn trên Supabase Secret!) và trả về JSON:
// { title, baoBai: [...], mindMap: { title, center, branches: [...] }, questions: [...] }

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }

  try {
    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "Chưa cấu hình GEMINI_API_KEY trong Supabase Secrets." }),
        { status: 500, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    const body = await req.json();
    const grade = body.grade === "g1" ? "Lớp 1 (6–7 tuổi)" : "Lớp 3 (8–9 tuổi)";
    const subjectMap: Record<string, string> = {
      toan: "Toán",
      tiengviet: "Tiếng Việt",
      tienganh: "Tiếng Anh",
    };
    const subject = subjectMap[body.subject] || "Toán";
    const text = String(body.text || "").trim();
    const files = Array.isArray(body.files) ? body.files.slice(0, 5) : [];

    const prompt = `Bạn là giáo viên tiểu học Việt Nam dạy theo bộ SGK thống nhất 2026 của Bộ GD&ĐT.
Hãy đọc kỹ nội dung báo bài / trang sách giáo khoa / đề cương đính kèm (môn ${subject}, ${grade}).
Nội dung chữ bổ sung từ bố mẹ (nếu có): """${text}"""

Trả về DUY NHẤT một JSON hợp lệ (không thêm markdown \`\`\`json) theo đúng cấu trúc:
{
  "title": "Tên bài ngắn gọn (dưới 45 ký tự)",
  "baoBai": ["Việc 1 cần làm ngắn gọn", "Việc 2", "Việc 3"],
  "mindMap": {
    "title": "Bánh Tư Duy: ...",
    "center": "Từ khóa\\ntrọng tâm",
    "branches": [
      {
        "label": "Nhánh ngắn (2-4 từ)",
        "color": "#0D7A67",
        "summary": "Giải thích cực dễ hiểu cho học sinh ${grade}",
        "example": "Ví dụ minh họa ngắn gọn"
      }
    ]
  },
  "questions": [
    {
      "q": "Câu hỏi kiểm tra lại bám sát nội dung vừa chụp",
      "speak": "Câu đọc bằng giọng nói tự nhiên",
      "opts": ["Đáp án A", "Đáp án B", "Đáp án C", "Đáp án D"],
      "ans": 0,
      "hint": "Gợi ý ngắn giúp con hiểu vì sao đúng"
    }
  ]
}

Yêu cầu:
- mindMap.branches có từ 3 đến 5 nhánh, mỗi nhánh dùng màu khác nhau trong [#0D7A67, #1D6FA5, #D47F06, #C92A2A, #6C5CE7].
- questions có từ 4 đến 6 câu hỏi kiểm tra đúng trọng tâm bài học. ans là chỉ số 0..3.`;

    const parts: Array<Record<string, unknown>> = [{ text: prompt }];
    for (const f of files) {
      if (f?.base64 && f?.mimeType) {
        parts.push({
          inline_data: {
            mime_type: String(f.mimeType),
            data: String(f.base64),
          },
        });
      }
    }

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: {
            temperature: 0.4,
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      return new Response(
        JSON.stringify({ error: "Gemini API lỗi", details: errText.slice(0, 400) }),
        { status: 502, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    const geminiJson = await geminiRes.json();
    const rawText = geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const parsed = JSON.parse(rawText);

    return new Response(JSON.stringify(parsed), {
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: String(err) }),
      { status: 500, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
    );
  }
});
