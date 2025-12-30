import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { to, supplierName, quoteDetails, quoteNumber, total } = req.body;

  // Validate required fields
  if (!to) {
    return res.status(400).json({ error: "Recipient email is required" });
  }

  try {
    const data = await resend.emails.send({
      from: "Gold.Arch <onboarding@resend.dev>",
      to: [to],
      reply_to: "goldarch.notifications@gmail.com",
      subject: quoteNumber
        ? `Quotation #${quoteNumber} from Gold.Arch`
        : "Quotation from Gold.Arch",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #007AFF; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9f9f9; }
            .footer { padding: 20px; text-align: center; font-size: 12px; color: #666; }
            .quote-details { background: white; padding: 15px; margin: 15px 0; border-radius: 8px; }
            .total { font-size: 18px; font-weight: bold; color: #007AFF; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Gold.Arch</h1>
              <p>Construction Supplier Management</p>
            </div>
            <div class="content">
              <p>Hello ${supplierName || "there"},</p>
              <p>Please find the quotation details from <strong>Gold.Arch</strong>.</p>

              ${quoteDetails ? `
              <div class="quote-details">
                <h3>Quote Details</h3>
                <pre>${quoteDetails}</pre>
              </div>
              ` : ''}

              ${total ? `<p class="total">Total: $${total}</p>` : ''}

              <p>You can reply directly to this email if you have any questions.</p>
              <p>Best regards,<br/><strong>Gold.Arch Team</strong></p>
            </div>
            <div class="footer">
              <p>This email was sent from Gold.Arch Supplier Management System</p>
            </div>
          </div>
        </body>
        </html>
      `,
    });

    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Email send error:", error);
    return res.status(500).json({ error: error.message });
  }
}
