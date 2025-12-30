import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { to, inviterName, role, inviteLink } = req.body;

  if (!to) {
    return res.status(400).json({ error: "Recipient email is required" });
  }

  const roleDisplayName = {
    owner: 'Owner',
    admin: 'Administrator',
    manager: 'Manager',
    procurement: 'Procurement Specialist',
    viewer: 'Viewer',
  };

  try {
    const data = await resend.emails.send({
      from: "Gold.Arch <onboarding@resend.dev>",
      to: [to],
      reply_to: "goldarch.notifications@gmail.com",
      subject: `You're invited to join Gold.Arch`,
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
            .button {
              display: inline-block;
              background: #007AFF;
              color: white;
              padding: 12px 24px;
              text-decoration: none;
              border-radius: 8px;
              margin: 20px 0;
            }
            .role-badge {
              display: inline-block;
              background: #E3F2FD;
              color: #1976D2;
              padding: 4px 12px;
              border-radius: 16px;
              font-weight: bold;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>You're Invited!</h1>
              <p>Join Gold.Arch Team</p>
            </div>
            <div class="content">
              <p>Hello,</p>
              <p><strong>${inviterName || 'A team member'}</strong> has invited you to join their organization on Gold.Arch, the construction supplier management platform.</p>

              <p>Your assigned role: <span class="role-badge">${roleDisplayName[role] || 'Team Member'}</span></p>

              <p>With Gold.Arch, you'll be able to:</p>
              <ul>
                <li>Manage supplier relationships</li>
                <li>Track deals and projects</li>
                <li>Handle quotes and inventory</li>
                <li>Collaborate with your team</li>
              </ul>

              ${inviteLink ? `
              <p style="text-align: center;">
                <a href="${inviteLink}" class="button">Accept Invitation</a>
              </p>
              ` : `
              <p>Download the Gold.Arch app to get started:</p>
              <ul>
                <li>iOS: App Store</li>
                <li>Android: Google Play Store</li>
              </ul>
              `}

              <p>If you have any questions, simply reply to this email.</p>
            </div>
            <div class="footer">
              <p>Gold.Arch Supplier Management System</p>
              <p>If you didn't expect this invitation, you can safely ignore this email.</p>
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
