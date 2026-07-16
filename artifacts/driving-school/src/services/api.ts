// ============================================================
// Driving school CRM API adapter
// Endpoint: VITE_CRM_API_URL  (set as env var)
// Key:      VITE_CRM_API_KEY  (set as Replit secret)
// ============================================================

function cleanEnv(value: unknown): string | null {
  if (typeof value !== "string") return null;
  // Headers must be ISO-8859-1; strip accidental non-ASCII (e.g. Cyrillic "р")
  const cleaned = value.trim().replace(/[^\x20-\x7E]/g, "");
  return cleaned.length > 0 ? cleaned : null;
}

const CRM_API_URL = cleanEnv(import.meta.env.VITE_CRM_API_URL);
const CRM_API_KEY = cleanEnv(import.meta.env.VITE_CRM_API_KEY);
const CRM_CERT_DATE_URL = cleanEnv(import.meta.env.VITE_CRM_CERT_DATE_URL);

export interface StudentInfo {
  iin: string;
  fullName: string;
  startDate: string | null;
  certDate: string | null; // "YYYY-MM-DD" or null if not yet issued
}

// API returns either "DD.MM.YYYY" (optionally with time) or a raw
// "DDMMYYYYHHmm" digit string. Normalize both into "YYYY-MM-DD".
function parseCertDate(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.includes(".")) {
    const [day, month, year] = trimmed.split(/[.\s]/);
    if (day && month && year) {
      return `${year.slice(0, 4)}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
    }
    return null;
  }

  if (/^\d{8,12}$/.test(trimmed)) {
    const day = trimmed.slice(0, 2);
    const month = trimmed.slice(2, 4);
    const year = trimmed.slice(4, 8);
    return `${year}-${month}-${day}`;
  }

  return null;
}

// ---------- MOCK DATA (used when API is not configured) ----------
const MOCK_STUDENTS: Record<string, { fullName: string }> = {
  "900101300123": { fullName: "Алиев Ержан Болатович" },
  "950215400456": { fullName: "Иванова Мария Сергеевна" },
  "880330500789": { fullName: "Жуманов Нурлан Кайратович" },
};
// ----------------------------------------------------------------

export async function lookupStudent(iin: string): Promise<StudentInfo> {
  if (!/^\d{12}$/.test(iin)) {
    throw new Error("ИИН должен содержать ровно 12 цифр");
  }

  if (CRM_API_URL && CRM_API_KEY) {
    // --- Real API (POST) ---
    const res = await fetch(CRM_API_URL, {
      method: "POST",
      headers: {
        "x-api-key": CRM_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ iin }),
    });

    if (!res.ok) {
      throw new Error(`Ошибка сервера: ${res.status}`);
    }

    const data = await res.json();

    // API returns { status, exists, hasAccess, ... }
    if (data.status === "error" || !data.exists) {
      throw new Error("Студент не найден. Проверьте ИИН и попробуйте снова.");
    }

    // Extract full name from whichever field the API returns
    const fullName: string =
      data.fio ??
      data.fullName ??
      data.full_name ??
      data.name ??
      data.ФИО ??
      "";

    if (!fullName) {
      throw new Error("Студент не найден");
    }

    // Certificate end date lookup — best effort, doesn't fail the whole search
    let certDate: string | null = null;
    if (CRM_CERT_DATE_URL) {
      try {
        const certRes = await fetch(CRM_CERT_DATE_URL, {
          method: "POST",
          headers: {
            "x-api-key": CRM_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ iin }),
        });
        if (certRes.ok) {
          const certData = await certRes.json();
          if (certData.status === "ok") {
            certDate = parseCertDate(certData.certificateEndDate);
          }
        }
      } catch {
        // ignore — certDate stays null, shown as placeholder in UI
      }
    }

    return {
      iin,
      fullName,
      startDate: null,
      certDate,
    };
  }

  // --- Mock fallback (no API configured) ---
  await new Promise((r) => setTimeout(r, 600));
  const mock = MOCK_STUDENTS[iin];
  if (!mock) {
    throw new Error("Студент не найден. Проверьте ИИН и попробуйте снова.");
  }
  return {
    iin,
    fullName: mock.fullName,
    startDate: null,
    certDate: null,
  };
}
