import nodemailer from "nodemailer";

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "method-not-allowed" });
  }

  const user = process.env.GMAIL_USER;
  const pass = String(process.env.GMAIL_APP_PASSWORD || "").replace(/\s/g, "");
  const to = process.env.MAIL_TO || user;

  if (!user || !pass || !to) {
    return res.status(500).json({ ok: false, error: "mail-not-configured" });
  }

  const body = req.body || {};
  const payload = {
    name: String(body.name || "").trim(),
    phone: String(body.phone || "").trim(),
    email: String(body.email || "").trim(),
    age: String(body.age || "").trim(),
    profession: String(body.profession || "").trim(),
    course: String(body.course || "").trim(),
    instructor: String(body.instructor || "").trim(),
    location: String(body.location || "").trim(),
  };

  const missing = Object.entries(payload).find(([, value]) => !value);
  if (missing) {
    return res.status(400).json({ ok: false, error: "missing-fields" });
  }

  if (!isValidEmail(payload.email)) {
    return res.status(400).json({ ok: false, error: "invalid-email" });
  }

  const rows = [
    ["Name / الاسم", payload.name],
    ["Phone / الهاتف", payload.phone],
    ["Email / البريد الإلكتروني", payload.email],
    ["Age / السن", payload.age],
    ["Profession / المهنة", payload.profession],
    ["Workshop / الورشة", payload.course],
    ["Instructor / المحاضر", payload.instructor],
    ["Location / الموقع", payload.location],
  ];

  const text = rows.map(([label, value]) => `${label}: ${value}`).join("\n");
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#111">
      <h2>New AG Academy registration</h2>
      <table style="border-collapse:collapse;width:100%;max-width:640px">
        ${rows
          .map(
            ([label, value]) => `
              <tr>
                <td style="padding:8px 10px;border:1px solid #ddd;background:#f7f7f2;font-weight:700;width:40%">${escapeHtml(label)}</td>
                <td style="padding:8px 10px;border:1px solid #ddd">${escapeHtml(value)}</td>
              </tr>`
          )
          .join("")}
      </table>
    </div>
  `;

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: `"AG Academy" <${user}>`,
      to,
      replyTo: payload.email,
      subject: `New course interest: ${payload.name}`,
      text,
      html,
    });

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("Mail send failed:", error);
    return res.status(500).json({ ok: false, error: "send-failed" });
  }
}
