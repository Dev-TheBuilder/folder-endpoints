type InvitationEmailParams = {
  to_email: string;
  inviter_name: string;
  workspace_name: string;
  role: "EDITOR" | "VIEWER";
  token: string;
};

export async function sendInvitationEmail(
  templateParams: InvitationEmailParams
): Promise<void> {
  const serviceId = process.env.EMAILJS_SERVICE_ID;
  const templateId = process.env.EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.EMAILJS_PUBLIC_KEY;
  const privateKey = process.env.EMAILJS_PRIVATE_KEY;

  if (!serviceId || !templateId || !publicKey || !privateKey) {
    throw new Error("EmailJS settings are missing from .env");
  }

  const response = await fetch(
    "https://api.emailjs.com/api/v1.0/email/send",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        accessToken: privateKey,
        template_params: templateParams,
      }),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`EmailJS failed (${response.status}): ${errorText}`);
  }
}