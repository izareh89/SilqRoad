// Set the Supabase project URL and public publishable key after enabling phone auth and SMS.
const projectUrl = "";
const publishableKey = "";
const form = document.querySelector("form");
const fields = form.querySelector("fieldset");
const phone = document.querySelector("#phone");
const email = document.querySelector("#email");
const code = document.querySelector("#code");
const verification = document.querySelector("#verification");
const submit = document.querySelector("#submit");
const message = document.querySelector("#message");
let verifiedSession = null;

function digits(value) {
  return value.replace(/[۰-۹]/g, c => String(c.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 1632));
}

async function auth(path, method, body, session) {
  const headers = { apikey: publishableKey, "Content-Type": "application/json" };
  if (session) headers.Authorization = "Bearer " + session;
  const response = await fetch(projectUrl + "/auth/v1/" + path, {
    method, headers, body: JSON.stringify(body)
  });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

document.querySelector("#edit").onclick = () => {
  verification.hidden = true;
  phone.readOnly = email.readOnly = false;
  code.required = false;
  code.value = "";
  submit.textContent = "دریافت کد تأیید";
  message.textContent = "";
  phone.focus();
};

form.onsubmit = async event => {
  event.preventDefault();
  const number = digits(phone.value).replace(/[\s()-]/g, "").replace(/^09/, "+989");
  if (!/^\+[1-9]\d{7,14}$/.test(number)) {
    message.textContent = "شماره را با ۰۹ یا با کد بین‌المللی کشور وارد کنید.";
    phone.focus();
    return;
  }
  fields.disabled = true;
  try {
    if (verification.hidden) {
      await auth("otp", "POST", { phone: number, create_user: true, channel: "sms" });
      phone.readOnly = email.readOnly = true;
      verification.hidden = false;
      code.required = true;
      submit.textContent = "تأیید و ثبت‌نام";
      message.textContent = "کد پیامک‌شده را وارد کنید.";
      fields.disabled = false;
      code.focus();
      return;
    }
    if (!verifiedSession) {
      const result = await auth("verify", "POST", { phone: number, token: digits(code.value.trim()), type: "sms" });
      if (!result.access_token) throw new Error("verification");
      verifiedSession = result.access_token;
      code.readOnly = true;
      document.querySelector("#edit").hidden = true;
    }
    await auth("user", "PUT", { data: { contact_email: email.value.trim() } }, verifiedSession);
    verifiedSession = null;
    form.hidden = true;
    message.textContent = "شمارهٔ موبایل تأیید شد و ایمیل تماس شما ثبت شد.";
  } catch (error) {
    if (error.message === "401" && verifiedSession) {
      verifiedSession = null;
      code.readOnly = false;
      document.querySelector("#edit").hidden = false;
      document.querySelector("#edit").click();
    }
    message.textContent = error.message === "429" ? "کمی صبر کنید و دوباره تلاش کنید."
      : verifiedSession ? "ذخیرهٔ ایمیل انجام نشد. دوباره تلاش کنید."
      : verification.hidden ? "ارسال کد انجام نشد. دوباره تلاش کنید."
      : "تأیید انجام نشد. کد و اتصال اینترنت را بررسی کنید.";
  } finally {
    fields.disabled = false;
  }
};

if (projectUrl && publishableKey) submit.disabled = false;
else message.textContent = "ثبت‌نام پس از اتصال سرویس پیامک فعال می‌شود.";
