"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Mic, SendHorizontal } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { StructuredAssistantMessage } from "@/components/ai/structured-assistant-message";
import { useLocale } from "@/hooks/use-locale";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Msg = { role: "user" | "assistant"; content: string };

export function EmergencyChatLauncher() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [streaming, setStreaming] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const { locale } = useLocale();

  useEffect(() => {
    setMessages([{ role: "assistant", content: t("assistant", "intro", locale) }]);
  }, [locale]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming]);

  async function send() {
    const trimmed = input.trim();
    if (!trimmed || streaming) return;
    const nextMessages = [...messages, { role: "user" as const, content: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setStreaming(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error("Chat failed");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let assistantText = "";

      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        assistantText += decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const copy = [...prev];
          copy[copy.length - 1] = { role: "assistant", content: assistantText };
          return copy;
        });
      }
    } catch {
      toast.error(t("assistant", "unreachable", locale));
      const offline =
        locale === "pt"
          ? "SUMMARY:\nNão foi possível contactar o servidor.\n\nWHAT TO DO NOW:\n- Mantenha a calma e siga as autoridades locais.\n- Suba para terreno seguro se a água subir.\n- Use SOS apenas em perigo de vida.\n\nWHEN TO SEEK HELP:\nImediatamente se alguém estiver inconsciente, ferido ou preso."
          : locale === "ch"
            ? "SUMMARY:\nA swi kotekani ku rhumela eka server.\n\nWHAT TO DO NOW:\n- Tshama u hetisele; landzela vathori.\n- Famba emabove loko matsi yi kuela.\n- Tirhisa SOS loko ku na nsingo.\n\nWHEN TO SEEK HELP:\nKu hatlisa loko munhu a gongile kumbe a tshame endzeni."
            : "SUMMARY:\nThe assistant could not reach the server.\n\nWHAT TO DO NOW:\n- Stay calm and follow local voices of authority.\n- Move to higher ground if flooding starts.\n- Use the SOS button only for life-threatening danger.\n\nWHEN TO SEEK HELP:\nImmediately if someone is unconscious, badly hurt, or trapped.";
      setMessages((prev) => [...prev, { role: "assistant", content: offline }]);
    } finally {
      setStreaming(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        onClick={() => setOpen(true)}
        variant="default"
        size="lg"
        className="fixed bottom-6 right-6 z-50 h-12 rounded-full px-5 shadow-lg sm:bottom-8 sm:right-8"
      >
        <Bot className="h-5 w-5" />
        {t("assistant", "fab", locale)}
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="flex h-full flex-col gap-4 sm:max-w-md">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2 text-left text-lg">
              <Bot className="h-5 w-5 text-primary" />
              {t("assistant", "title", locale)}
            </SheetTitle>
            <p className="text-left text-sm text-muted-foreground">{t("assistant", "subtitle", locale)}</p>
          </SheetHeader>

          <ScrollArea className="flex-1 rounded-lg border border-border bg-muted/20 p-4">
            <div className="flex flex-col gap-3 pr-3">
              {messages.map((m, idx) => (
                <div
                  key={`${idx}-${m.role}`}
                  className={cn(
                    "max-w-[95%] rounded-lg border border-border px-3 py-3 text-sm shadow-xs",
                    m.role === "user"
                      ? "ml-auto bg-primary text-primary-foreground"
                      : "mr-auto bg-background",
                  )}
                >
                  {m.role === "assistant" ? (
                    m.content ? (
                      <StructuredAssistantMessage content={m.content} locale={locale} />
                    ) : streaming && idx === messages.length - 1 ? (
                      <span className="text-muted-foreground">…</span>
                    ) : null
                  ) : (
                    <p className="whitespace-pre-wrap text-[13px] leading-relaxed">{m.content}</p>
                  )}
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
          </ScrollArea>

          <div className="space-y-2">
            <Textarea
              rows={3}
              placeholder={t("assistant", "placeholder", locale)}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send();
                }
              }}
              className="min-h-[96px] resize-none"
            />
            <div className="flex items-center gap-2">
              <Button className="flex-1" onClick={() => void send()} disabled={streaming}>
                <SendHorizontal className="h-4 w-4" />
                {t("assistant", "send", locale)}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={t("assistant", "micAria", locale)}
                onClick={() => toast.message(t("assistant", "micToast", locale))}
              >
                <Mic className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
