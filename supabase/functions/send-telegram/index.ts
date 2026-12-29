// Supabase Edge Function: send-telegram
// Gửi thông báo nhắc nhở / yêu cầu đổi Xu / lệnh khóa TV về Telegram của Bố & Mẹ.
// Cần cấu hình 2 secret trên Supabase: TELEGRAM_BOT_TOKEN và TELEGRAM_CHAT_IDS (cách nhau dấu phẩy).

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
    const token = Deno.env.get("TELEGRAM_BOT_TOKEN");
    const chatIdsRaw = Deno.env.get("TELEGRAM_CHAT_IDS") || "";
    const chatIds = chatIdsRaw.split(",").map((s) => s.trim()).filter(Boolean);

    if (!token || !chatIds.length) {
      return new Response(
        JSON.stringify({ ok: false, note: "Chưa cấu hình Telegram secrets." }),
        { headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    const body = await req.json();
    const message = String(body.message || "Thông báo từ Nhiệm Vụ Nhí").slice(0, 1000);

    await Promise.all(
      chatIds.map((chat_id) =>
        fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id, text: message }),
        })
      )
    );

    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: String(err) }),
      { status: 500, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
    );
  }
});
