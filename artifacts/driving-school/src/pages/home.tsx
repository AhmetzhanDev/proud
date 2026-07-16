import { useState, useCallback, useRef, useEffect } from "react";
import { lookupStudent, StudentInfo } from "@/services/api";
import { useToast } from "@/hooks/use-toast";
import { Globe, Loader2, AlertCircle } from "lucide-react";

function PropddLogo({ className = "h-8" }: { className?: string }) {
  return (
    <img
      src="/logo.png"
      alt="PRO PDD.KZ"
      className={`${className} w-auto object-contain object-left`}
      draggable={false}
    />
  );
}

function ClickHandIcon() {
  return (
    <img
      src="/btn-icon.png"
      alt=""
      width={22}
      height={22}
      className="shrink-0"
      draggable={false}
    />
  );
}

function formatIinDisplay(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 12);
  const parts = [digits.slice(0, 4), digits.slice(4, 8), digits.slice(8, 12)].filter(
    Boolean,
  );
  return parts.join(" ");
}

function formatCertDateShort(iso: string | null): string {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return "—";
  return `${d}.${m}.${y.slice(2)}`;
}

const INFO_ITEMS = [
  {
    n: "1",
    q: "Сколько времени действует сертификат?",
    a: (
      <p>
        Сертификат действителен в течение 2 лет с момента его получения
      </p>
    ),
  },
  {
    n: "2",
    q: "Почему мой сертификат не отображается в ЦОНе?",
    a: (
      <div className="space-y-2">
        <p>Сертификат может не отображаться по одной из следующих причин:</p>
        <ol className="list-decimal pl-5 space-y-1.5">
          <li>Произошла техническая ошибка в системе ЦОНа</li>
          <li>
            Вы не внесли полную оплату за обучение в автошколе, поэтому
            итоговые оценки и сертификат еще не были выставлены.
          </li>
        </ol>
      </div>
    ),
  },
  {
    n: "3",
    q: "Кому писать по вопросам сертификата и сопровождения?",
    a: (
      <p>
        По всем вопросам, связанным с сертификатом и сопровождением, вы можете
        написать нашему сопровождающему в WhatsApp по номеру:{" "}
        <a
          href="https://wa.me/77075190205"
          target="_blank"
          rel="noreferrer"
          className="font-bold underline underline-offset-2"
        >
          +7 707 519 0205
        </a>
        .
      </p>
    ),
  },
] as const;

function ResultView({ student }: { student: StudentInfo }) {
  const status = student.certDate ? "Завершено" : "В процессе";

  return (
    <div className="flex-1 flex flex-col px-5 pb-10 animate-in fade-in duration-400 bg-[#f7f7f7]">
      {/* Title — same hierarchy as mockup */}
      <div className="pt-5 pb-6 text-center">
        <p className="text-[15px] font-bold text-[#2b2b2b] tracking-wide">
          ДАТЫ ВЫХОДА
        </p>
        <h1 className="text-[34px] leading-none font-extrabold text-[#1a1a1a] tracking-tight mt-1">
          СЕРТИФИКАТ
        </h1>
      </div>

      {/* Student card */}
      <div className="bg-white border border-[#d0d0d0] rounded-[16px] px-4 pt-5 pb-4">
        <h2 className="text-[18px] font-extrabold text-[#1a1a1a] leading-snug">
          {student.fullName}
        </h2>
        <p className="mt-1 text-[14px] font-medium text-[#1a1a1a]">
          ИИН: {student.iin}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <div className="bg-[#111] rounded-[12px] px-3 pt-3 pb-4 min-h-[88px]">
            <span className="inline-block bg-[#ffce00] text-[#1a1a1a] text-[10px] font-bold px-2.5 py-1 rounded-full leading-none">
              Дата сертификата
            </span>
            <p className="mt-3 text-[22px] font-extrabold text-white tracking-tight">
              {formatCertDateShort(student.certDate)}
            </p>
          </div>

          <div className="bg-[#111] rounded-[12px] px-3 pt-3 pb-4 min-h-[88px]">
            <span className="inline-block bg-[#ffce00] text-[#1a1a1a] text-[10px] font-bold px-2.5 py-1 rounded-full leading-none">
              Статус обучения
            </span>
            <p className="mt-3 text-[20px] font-extrabold text-white tracking-tight leading-tight">
              {status}
            </p>
          </div>
        </div>
      </div>

      {/* FAQ */}
      <div className="mt-7">
        <h3 className="text-[20px] font-extrabold text-[#1a1a1a] mb-4">
          Информация
        </h3>

        <div className="space-y-3">
          {INFO_ITEMS.map((item) => (
            <div
              key={item.n}
              className="bg-white border border-[#d0d0d0] rounded-[14px] px-4 py-4"
            >
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-[7px] bg-[#ffce00] flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-[14px] font-extrabold text-[#1a1a1a] leading-none">
                    {item.n}
                  </span>
                </div>
                <p className="text-[14px] font-extrabold text-[#1a1a1a] leading-snug pt-1">
                  {item.q}
                </p>
              </div>
              <div className="mt-3 text-[13px] font-medium text-[#1a1a1a] leading-relaxed">
                {item.a}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [iin, setIin] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [student, setStudent] = useState<StudentInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!student) inputRef.current?.focus();
  }, [student]);

  const handleContinue = useCallback(
    async (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (!iin) return;
      if (iin.length !== 12 || !/^\d+$/.test(iin)) {
        setError("ИИН должен содержать ровно 12 цифр");
        return;
      }
      setIsLoading(true);
      setError(null);
      try {
        const data = await lookupStudent(iin);
        setStudent(data);
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Студент не найден";
        setError(message);
        toast({
          variant: "destructive",
          title: "Ошибка",
          description: message,
        });
      } finally {
        setIsLoading(false);
      }
    },
    [iin, toast],
  );

  const handleBack = () => {
    setStudent(null);
    setError(null);
    setIin("");
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#f7f7f7]">
      <div
        className={`mx-auto w-full max-w-[430px] min-h-dvh flex flex-col ${
          student
            ? "bg-[#f7f7f7]"
            : "bg-gradient-to-b from-white via-white to-[#f7f7f7]"
        }`}
      >
        {/* Header */}
        <header className="flex items-center justify-between px-5 pt-5 pb-2">
          <button
            type="button"
            onClick={student ? handleBack : undefined}
            className="text-left"
            aria-label={student ? "Назад" : "PRO PDD.KZ"}
          >
            <PropddLogo className="h-7" />
          </button>
          <button
            type="button"
            className="flex items-center gap-1.5 text-[#1a1a1a]"
            aria-label="Язык: Русский"
          >
            <Globe className="w-[18px] h-[18px] stroke-[1.5]" />
            <span className="text-sm font-semibold">RU</span>
          </button>
        </header>

        {student ? (
          <ResultView student={student} />
        ) : (
          <>
            {/* Title */}
            <div className="px-6 pt-6 pb-5 text-center">
              <h1 className="text-[26px] leading-[1.15] font-extrabold text-[#2b2b2b] tracking-tight">
                ДАТЫ ВЫХОДА
                <br />
                СЕРТИФИКАТ
              </h1>
            </div>

            {/* Form */}
            <div className="px-6">
              <form onSubmit={handleContinue}>
                <div className="border-[3px] border-[#ffce00] rounded-[20px] bg-white px-5 pt-4 pb-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-9 h-9 rounded-[10px] bg-[#ffce00] flex items-center justify-center shrink-0">
                      <span className="text-[#1a1a1a] font-black text-lg leading-none">
                        !
                      </span>
                    </div>
                    <span className="text-[15px] font-semibold text-[#1a1a1a]">
                      Напишите ваш ИИН
                    </span>
                  </div>

                  <div className="h-px bg-gray-200 mb-4" />

                  <input
                    ref={inputRef}
                    type="text"
                    value={formatIinDisplay(iin)}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "").slice(0, 12);
                      setIin(val);
                      if (error) setError(null);
                    }}
                    placeholder="0000 0000 0000"
                    className="w-full bg-transparent text-[22px] font-medium tracking-[0.18em] text-[#1a1a1a] placeholder:text-[#c4c4c4] border-0 border-b-2 border-[#1a1a1a] rounded-none pb-2 outline-none focus:border-[#ffce00] transition-colors"
                    inputMode="numeric"
                    autoComplete="off"
                  />
                </div>

                {error && (
                  <div className="mt-3 flex items-center gap-2 text-red-600 text-sm font-semibold px-1">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={iin.length !== 12 || isLoading}
                  className="mt-5 w-full h-[54px] flex items-center justify-center gap-2.5 rounded-full bg-[#ffce00] hover:bg-[#f5c800] text-[#1a1a1a] font-extrabold text-[17px] shadow-[0_6px_20px_rgba(255,206,0,0.45)] disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] transition-all"
                >
                  {isLoading ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <>
                      <ClickHandIcon />
                      Продолжить
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Hero image */}
            <div className="flex-1 flex items-end justify-center mt-4 min-h-[280px] pointer-events-none select-none">
              <img
                src="/hero-woman.png"
                alt="Курсант PRO PDD.KZ с сертификатом"
                className="w-full max-w-[380px] h-auto object-contain object-bottom"
                draggable={false}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
