const nodemailer = require("nodemailer");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const { email, message, file, company } = req.body || {};
  if (company) return res.status(200).json({ ok: true }); // spam trap
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email || "") || !String(message || "").trim())
    return res.status(400).json({ error: "Enter a valid email and a message." });

  const attachments = [];
  if (file) {
    const name = String(file.name || "");
    const content = Buffer.from(String(file.data || ""), "base64");
    if (!/\.(pdf|docx?)$/i.test(name) || content.length > 3 * 1024 * 1024)
      return res.status(400).json({ error: "Attach a PDF or Word file under 3 MB." });
    attachments.push({ filename: name, content });
  }

  try {
    const mailer = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
    });
    await mailer.sendMail({
      from: process.env.GMAIL_USER,
      to: process.env.GMAIL_USER,
      replyTo: email,
      subject: "New message from your portfolio",
      text: `From: ${email}\n\n${String(message).slice(0, 5000)}`,
      attachments,
    });
    res.status(200).json({ ok: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "The message could not be sent. Please email me directly." });
  }
};
