import { useState, useCallback, useRef, useEffect } from "react";
import { lookupStudent, StudentInfo } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Search, AlertCircle, User, Calendar, ShieldCheck, Car, Hash, CheckCircle2, Loader2 } from "lucide-react";

export default function Home() {
  const [iin, setIin] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [student, setStudent] = useState<StudentInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus input on load and after search (to allow rapid subsequent searches)
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSearch = useCallback(async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!iin) return;
    if (iin.length !== 12 || !/^\d+$/.test(iin)) {
      setError("ИИН должен содержать ровно 12 цифр");
      setStudent(null);
      return;
    }
    setIsLoading(true);
    setError(null);
    setStudent(null);
    try {
      const data = await lookupStudent(iin);
      setStudent(data);
      // Keep focus on input for the next search
      setTimeout(() => inputRef.current?.select(), 100);
    } catch (err: any) {
      setError(err.message || "Студент не найден");
      toast({
        variant: "destructive",
        title: "Ошибка поиска",
        description: err.message || "Студент не найден",
      });
      setTimeout(() => inputRef.current?.focus(), 100);
    } finally {
      setIsLoading(false);
    }
  }, [iin, toast]);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background font-sans selection:bg-primary selection:text-primary-foreground relative">
      {/* Background accents */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[300px] -right-[200px] w-[800px] h-[800px] rounded-full bg-primary/5 blur-[100px]" />
        <div className="absolute top-[20%] -left-[200px] w-[600px] h-[600px] rounded-full bg-secondary/5 blur-[100px]" />
      </div>

      {/* Header */}
      <header className="h-20 px-6 sm:px-10 flex items-center justify-between border-b border-border/40 bg-card/60 backdrop-blur-xl sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <div className="bg-foreground rounded-lg p-2 shadow-sm">
            <img src="/logo.png" alt="AutoSchool Logo" className="h-6 w-auto brightness-0 invert" />
          </div>
          <div className="h-6 w-px bg-border hidden sm:block" />
          <span className="text-sm font-bold tracking-widest text-muted-foreground uppercase hidden sm:block">
            Реестр курсантов
          </span>
        </div>
        <div className="flex items-center gap-3 bg-secondary/5 px-4 py-2 rounded-full border border-secondary/10">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <span className="text-xs font-bold tracking-wide text-foreground uppercase">База онлайн</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center pt-8 pb-24 px-4 sm:px-6 relative z-10">
        <div className="w-full max-w-2xl relative">
          
          <div className="mb-10 text-center space-y-4">
            <div className="inline-flex items-center justify-center p-3 bg-primary/10 text-primary rounded-2xl mb-2">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-foreground">
              Проверка статуса
            </h1>
            <p className="text-base sm:text-lg font-medium text-muted-foreground max-w-md mx-auto">
              Введите 12-значный ИИН курсанта для получения актуальной информации об обучении
            </p>
          </div>

          {/* Search Box */}
          <div className="bg-secondary text-secondary-foreground p-2 sm:p-2.5 rounded-[2rem] shadow-2xl shadow-secondary/10 transition-all duration-500 focus-within:shadow-3xl focus-within:shadow-primary/15 focus-within:-translate-y-1 border border-secondary-foreground/5">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2 relative">
              <div className="relative flex-1 group">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-secondary-foreground/40 transition-colors duration-300 group-focus-within:text-primary" />
                <Input
                  ref={inputRef}
                  type="text"
                  value={iin}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, "").slice(0, 12);
                    setIin(val);
                    if (error) setError(null);
                  }}
                  placeholder="0000 0000 0000"
                  className="pl-16 pr-16 sm:pr-20 h-16 sm:h-20 text-xl sm:text-3xl tracking-[0.1em] sm:tracking-[0.15em] font-mono font-bold bg-secondary border-0 text-secondary-foreground placeholder:text-secondary-foreground/20 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-secondary rounded-[1.5rem]"
                  maxLength={12}
                  inputMode="numeric"
                />
                {iin.length > 0 && (
                  <div className="absolute right-5 sm:right-6 top-1/2 -translate-y-1/2 text-xs sm:text-sm font-mono font-bold text-secondary-foreground/30 transition-opacity">
                    {iin.length}/12
                  </div>
                )}
              </div>
              <Button
                type="submit"
                disabled={iin.length !== 12 || isLoading}
                className="h-16 sm:h-20 px-8 sm:px-12 text-lg sm:text-xl font-bold bg-primary hover:bg-primary/90 text-primary-foreground border-0 rounded-[1.5rem] shadow-lg shadow-primary/20 transition-all duration-300 disabled:opacity-50 disabled:hover:bg-primary disabled:shadow-none w-full sm:w-auto"
              >
                {isLoading ? <Loader2 className="w-7 h-7 animate-spin" /> : "Найти"}
              </Button>
            </form>
          </div>

          {/* Error Message */}
          <div className={`mt-6 overflow-hidden transition-all duration-300 ease-in-out ${error ? 'max-h-24 opacity-100' : 'max-h-0 opacity-0'}`}>
            <div className="flex items-center gap-3 text-destructive bg-destructive/10 border border-destructive/20 text-sm font-bold p-4 rounded-2xl mx-2">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <div>{error}</div>
            </div>
          </div>

          {/* Results Area */}
          <div className="mt-8 mx-2 sm:mx-0">
            {isLoading && (
              <div className="bg-card border border-card-border rounded-[2rem] p-8 shadow-sm animate-in fade-in duration-300 relative overflow-hidden">
                <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-muted/30 to-transparent" />
                <div className="flex items-center gap-6 mb-8">
                  <div className="w-20 h-20 rounded-[1.5rem] bg-muted/60" />
                  <div className="flex-1 space-y-4">
                    <div className="h-8 bg-muted/60 rounded-xl w-3/4" />
                    <div className="h-5 bg-muted/60 rounded-lg w-1/3" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="h-28 bg-muted/40 rounded-2xl" />
                  <div className="h-28 bg-muted/40 rounded-2xl" />
                </div>
              </div>
            )}

            {student && !isLoading && (
              <div className="bg-card border border-card-border rounded-[2rem] p-6 sm:p-8 shadow-xl shadow-foreground/5 transition-all animate-in slide-in-from-bottom-8 fade-in zoom-in-95 duration-500 relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-2 bg-primary transform origin-left transition-transform duration-700 ease-out" />
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8 mt-2">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-[1.5rem] bg-primary/10 border-2 border-primary/20 flex items-center justify-center flex-shrink-0 text-primary shadow-inner">
                      <User className="w-8 h-8 sm:w-10 sm:h-10" />
                    </div>
                    <div>
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground leading-tight tracking-tight mb-1.5">
                        {student.fullName}
                      </h2>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 w-fit px-3 py-1 rounded-lg">
                        <Hash className="w-4 h-4 text-primary" />
                        <span className="font-mono font-bold tracking-wider">{student.iin}</span>
                      </div>
                    </div>
                  </div>
                  
                  {student.certDate && (
                    <div className="hidden sm:flex items-center justify-center w-12 h-12 rounded-full bg-primary/20 text-primary shadow-sm">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-background rounded-2xl p-5 sm:p-6 border border-border/80 relative overflow-hidden transition-colors hover:border-primary/30">
                    <div className="flex items-center gap-2 mb-4">
                      <Calendar className="w-5 h-5 text-muted-foreground" />
                      <p className="text-xs font-extrabold text-muted-foreground uppercase tracking-widest">
                        Сертификат
                      </p>
                    </div>
                    <div className="flex items-end justify-between relative z-10">
                      <div>
                        {student.certDate ? (
                          <p className="text-2xl font-black text-foreground font-mono tracking-tight">
                            {(() => {
                              const [y, m, d] = student.certDate.split("-");
                              return `${d}.${m}.${y}`;
                            })()}
                          </p>
                        ) : (
                          <p className="text-xl font-bold text-muted-foreground">
                            —
                          </p>
                        )}
                      </div>
                      {student.certDate && (
                        <div className="px-3 py-1.5 bg-foreground text-background text-xs font-bold uppercase tracking-widest rounded-lg">
                          Выдан
                        </div>
                      )}
                    </div>
                    {student.certDate && (
                      <Calendar className="absolute -right-4 -bottom-4 w-24 h-24 text-primary/5 -rotate-12" />
                    )}
                  </div>

                  <div className="bg-background rounded-2xl p-5 sm:p-6 border border-border/80 relative overflow-hidden transition-colors hover:border-primary/30">
                    <div className="flex items-center gap-2 mb-4">
                      <Car className="w-5 h-5 text-muted-foreground" />
                      <p className="text-xs font-extrabold text-muted-foreground uppercase tracking-widest">
                        Статус обучения
                      </p>
                    </div>
                    <div className="flex items-end justify-between relative z-10">
                      <p className={`text-xl font-black tracking-tight ${student.certDate ? 'text-foreground' : 'text-primary'}`}>
                        {student.certDate ? "Завершено" : "В процессе"}
                      </p>
                      <div className={`w-3 h-3 rounded-full shadow-sm ${student.certDate ? 'bg-foreground' : 'bg-primary animate-pulse'}`} />
                    </div>
                    <Car className="absolute -right-4 -bottom-4 w-24 h-24 text-primary/5 -rotate-12" />
                  </div>
                </div>
              </div>
            )}

            {!student && !isLoading && !error && (
              <div className="group flex flex-col items-center justify-center py-16 px-4 text-center opacity-40 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-500">
                <div className="w-20 h-20 mb-6 rounded-3xl bg-secondary/5 flex items-center justify-center border border-secondary/10 rotate-12 group-hover:rotate-0 transition-transform duration-500">
                  <Search className="w-8 h-8 text-foreground/40" />
                </div>
                <p className="text-sm font-bold tracking-wide text-foreground/60 uppercase">
                  Ожидание ввода данных
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 px-6 sm:px-10 border-t border-border/40 bg-card/40 backdrop-blur-sm z-10 relative">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="AutoSchool" className="h-5 w-auto grayscale opacity-70" />
            <div className="h-4 w-px bg-border" />
            <p className="text-xs font-bold text-muted-foreground tracking-widest uppercase">Internal Portal</p>
          </div>
          <p className="text-xs font-semibold text-muted-foreground/60">
            Алматы, Казахстан &copy; {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  );
}
