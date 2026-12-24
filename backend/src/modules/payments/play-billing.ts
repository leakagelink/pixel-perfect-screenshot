import { createSign } from "crypto";

interface ServiceAccount {
  client_email: string;
  private_key: string;
}

interface PlayProductPurchase {
  purchaseState?: number;
  consumptionState?: number;
  orderId?: string;
  acknowledgementState?: number;
}

function parseServiceAccount(raw: string | undefined): ServiceAccount | null {
  if (!raw?.trim()) return null;
  try {
    const parsed = JSON.parse(raw) as ServiceAccount;
    if (!parsed.client_email || !parsed.private_key) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function googleAccessToken(account: ServiceAccount): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString("base64url");
  const claim = Buffer.from(
    JSON.stringify({
      iss: account.client_email,
      scope: "https://www.googleapis.com/auth/androidpublisher",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    }),
  ).toString("base64url");
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${claim}`);
  const assertion = `${header}.${claim}.${signer.sign(account.private_key, "base64url")}`;
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  if (!response.ok) throw new Error("Google Play authentication failed");
  const body = (await response.json()) as { access_token?: string };
  if (!body.access_token) throw new Error("Google Play authentication failed");
  return body.access_token;
}

export async function verifyPlayProductPurchase(input: {
  serviceAccountJson: string | undefined;
  packageName: string;
  productId: string;
  purchaseToken: string;
}): Promise<PlayProductPurchase> {
  const account = parseServiceAccount(input.serviceAccountJson);
  if (!account) throw new Error("Google Play verification is not configured");
  const token = await googleAccessToken(account);
  const url =
    "https://androidpublisher.googleapis.com/androidpublisher/v3/applications/" +
    `${encodeURIComponent(input.packageName)}/purchases/products/` +
    `${encodeURIComponent(input.productId)}/tokens/${encodeURIComponent(input.purchaseToken)}`;
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) throw new Error("Google Play could not verify this purchase");
  return (await response.json()) as PlayProductPurchase;
}

export async function consumePlayProductPurchase(input: {
  serviceAccountJson: string | undefined;
  packageName: string;
  productId: string;
  purchaseToken: string;
}): Promise<void> {
  const account = parseServiceAccount(input.serviceAccountJson);
  if (!account) throw new Error("Google Play verification is not configured");
  const token = await googleAccessToken(account);
  const url =
    "https://androidpublisher.googleapis.com/androidpublisher/v3/applications/" +
    `${encodeURIComponent(input.packageName)}/purchases/products/` +
    `${encodeURIComponent(input.productId)}/tokens/${encodeURIComponent(input.purchaseToken)}:consume`;
  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error("Google Play could not consume this purchase");
}
