import crypto from "crypto";

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const RESEND_COOLDOWN_MS = 45 * 1000; // 45 seconds
const MAX_ATTEMPTS = 5;

const otpStore = new Map();

const pruneExpired = () => {
  const now = Date.now();
  for (const [key, entry] of otpStore.entries()) {
    if (!entry || entry.expiresAt <= now) {
      otpStore.delete(key);
    }
  }
};

const hashOtp = (purpose, email, otp) => {
  const secret = process.env.JWT_SECRET || "divinekarts-otp-secret";
  return crypto
    .createHmac("sha256", secret)
    .update(`${purpose}:${email.toLowerCase().trim()}:${String(otp).trim()}`)
    .digest("hex");
};

const safeHexEqual = (hexA, hexB) => {
  if (typeof hexA !== "string" || typeof hexB !== "string") return false;
  const bufA = Buffer.from(hexA, "hex");
  const bufB = Buffer.from(hexB, "hex");
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

const storeKey = (purpose, email) =>
  `${purpose}:${String(email || "").toLowerCase().trim()}`;

export const createOtp = (purpose, email, meta = null) => {
  pruneExpired();
  const normalized = String(email || "").toLowerCase().trim();
  const key = storeKey(purpose, normalized);
  const existing = otpStore.get(key);
  const now = Date.now();

  if (existing && existing.resendAfter > now) {
    const waitSeconds = Math.ceil((existing.resendAfter - now) / 1000);
    return { ok: false, cooldown: true, waitSeconds };
  }

  const otp = crypto.randomInt(100000, 1000000).toString();
  otpStore.set(key, {
    hash: hashOtp(purpose, normalized, otp),
    expiresAt: now + OTP_TTL_MS,
    resendAfter: now + RESEND_COOLDOWN_MS,
    attempts: 0,
    meta: meta ?? existing?.meta ?? null,
  });

  return {
    ok: true,
    otp,
    expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
    meta: meta ?? existing?.meta ?? null,
  };
};

export const getPendingOtpMeta = (purpose, email) => {
  const entry = otpStore.get(storeKey(purpose, email));
  if (!entry || Date.now() > entry.expiresAt) return null;
  return entry.meta || null;
};

export const clearOtp = (purpose, email) => {
  otpStore.delete(storeKey(purpose, email));
};

export const verifyOtpCode = (purpose, email, candidateOtp) => {
  const normalized = String(email || "").toLowerCase().trim();
  const key = storeKey(purpose, normalized);
  const entry = otpStore.get(key);
  if (!entry) {
    return {
      valid: false,
      message: "Verification code expired or not requested. Please start again.",
    };
  }

  if (Date.now() > entry.expiresAt) {
    otpStore.delete(key);
    return {
      valid: false,
      message: "Verification code has expired. Please request a new code.",
    };
  }

  const candidateHash = hashOtp(purpose, normalized, candidateOtp);
  if (!safeHexEqual(entry.hash, candidateHash)) {
    entry.attempts += 1;
    if (entry.attempts >= MAX_ATTEMPTS) {
      otpStore.delete(key);
      return {
        valid: false,
        message: "Too many incorrect codes. Please request a fresh verification code.",
      };
    }
    return {
      valid: false,
      message: `Invalid verification code. ${MAX_ATTEMPTS - entry.attempts} attempts remaining.`,
    };
  }

  const meta = entry.meta || null;
  otpStore.delete(key);
  return { valid: true, meta };
};

export const createLoginOtp = (email) => createOtp("login", email);
export const clearLoginOtp = (email) => clearOtp("login", email);
export const verifyLoginOtpCode = (email, candidateOtp) =>
  verifyOtpCode("login", email, candidateOtp);

export const sendBrevoOtpEmail = async ({ email, name, otp }) => {
  const apiKey = (process.env.BREVO_API_KEY || "").trim();
  const senderEmail = (process.env.BREVO_SENDER_EMAIL || "").trim();
  const senderName = (process.env.BREVO_SENDER_NAME || "DivineKarts").trim();

  if (
    !apiKey ||
    !senderEmail ||
    apiKey.includes("your_brevo") ||
    senderEmail.includes("your_")
  ) {
    return {
      ok: false,
      configured: false,
      message:
        "Email OTP service is not configured yet. Please add BREVO_API_KEY and BREVO_SENDER_EMAIL in backend/.env.",
    };
  }

  const safeName = String(name || "Patron").replace(/[<>]/g, "");
  const htmlContent = `
    <div style="background:#F5F0E5;padding:28px 18px;font-family:Georgia,serif;color:#211A15;">
      <div style="max-width:520px;margin:0 auto;background:#FFFFFF;border:2px solid #8A6A3A;border-radius:10px;overflow:hidden;">
        <div style="background:#38251B;padding:18px 24px;text-align:center;border-bottom:2px solid #AD8A50;">
          <div style="color:#E7D0A0;font-size:20px;letter-spacing:3px;font-weight:bold;">DIVINEKARTS</div>
          <div style="color:#C8B394;font-size:11px;letter-spacing:2px;margin-top:4px;font-family:Arial,sans-serif;">SIGN-IN VERIFICATION</div>
        </div>
        <div style="padding:26px 24px;">
          <p style="margin:0 0 12px;font-size:15px;">Namaste ${safeName},</p>
          <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#4B392C;font-family:Arial,sans-serif;">
            Use the 6-digit verification code below to complete your DivineKarts sign-in. This code expires in 5 minutes.
          </p>
          <div style="background:#F5F0E5;border:1px solid #C8B394;border-radius:8px;padding:16px;text-align:center;margin:18px 0;">
            <span style="font-size:30px;font-weight:bold;letter-spacing:8px;color:#38251B;font-family:monospace;">${otp}</span>
          </div>
          <p style="margin:16px 0 0;font-size:12px;color:#6E5A4B;font-family:Arial,sans-serif;">
            If you did not request this code, please ignore this email or change your password.
          </p>
        </div>
      </div>
    </div>
  `;

  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email, name: safeName }],
        subject: `${otp} is your DivineKarts verification code`,
        textContent: `Namaste ${safeName}, your DivineKarts verification code is ${otp}. It expires in 5 minutes.`,
        htmlContent,
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => "");
      console.error("Brevo OTP send failed:", response.status, errBody);

      let parsedMsg = "";
      try {
        parsedMsg = JSON.parse(errBody)?.message || "";
      } catch {
        parsedMsg = errBody;
      }

      if (
        response.status === 401 &&
        (errBody.includes("authorised_ips") || errBody.includes("unrecognised IP"))
      ) {
        return {
          ok: false,
          configured: true,
          message:
            "Brevo blocked this server IP address. Open Brevo Security -> Authorised IPs (https://app.brevo.com/security/authorised_ips) and authorize this IP or disable IP restriction.",
        };
      }

      if (response.status === 401) {
        return {
          ok: false,
          configured: true,
          message: "Brevo API key was rejected (401). Please check BREVO_API_KEY in backend/.env.",
        };
      }

      return {
        ok: false,
        configured: true,
        message: parsedMsg
          ? `Brevo could not send OTP: ${parsedMsg}`
          : "Failed to send verification code email. Please try again.",
      };
    }

    return { ok: true, configured: true };
  } catch (err) {
    console.error("Brevo OTP network error:", err?.message || err);
    return {
      ok: false,
      configured: true,
      message: "Email verification service temporarily unreachable.",
    };
  }
};
