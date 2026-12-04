import { useRef, useState, type FC } from "react";
import { Download, Loader2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ApiError } from "@/lib/auth/api";
import { downloadBackup } from "@/lib/progress/backupFile";
import { useProgress } from "@/lib/progress/useProgress";

type Note = { tone: "ok" | "bad"; text: string } | null;

/**
 * Exports and imports the whole progress as one JSON file, and, next to it,
 * throws it all away. Both belong together: the export is what makes the reset
 * safe, and it is the safety net for a browser that clears site data.
 */
export const BackupSection: FC = () => {
  const { exportBackup, importBackup, reset } = useProgress();
  const fileInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<"export" | "import" | null>(null);
  const [note, setNote] = useState<Note>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const doExport = async () => {
    setBusy("export");
    setNote(null);
    try {
      const backup = await exportBackup();
      downloadBackup(backup);
      const { xp } = backup.data.stats;
      const puzzles = backup.data.puzzleAttempts.length;
      const games = backup.data.games.length;
      setNote({ tone: "ok", text: `Arquivo salvo com ${xp} XP, ${puzzles} ${puzzles === 1 ? "desafio" : "desafios"} e ${games} ${games === 1 ? "partida" : "partidas"}.` });
    } catch {
      setNote({ tone: "bad", text: "Não deu para montar o arquivo." });
    } finally {
      setBusy(null);
    }
  };

  const doImport = async (file: File) => {
    setBusy("import");
    setNote(null);
    try {
      await importBackup(JSON.parse(await file.text()));
      setNote({ tone: "ok", text: "Progresso importado." });
    } catch (failure) {
      const text =
        failure instanceof ApiError ? failure.message : failure instanceof SyntaxError ? "Esse arquivo não é um JSON válido." : "Não deu para importar.";
      setNote({ tone: "bad", text });
    } finally {
      setBusy(null);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  return (
    <>
      <Separator />
      <div className="flex flex-col gap-2">
        <Label className="text-[15px]">Cópia do progresso</Label>
        <p className="text-xs text-muted-foreground">
          Um arquivo com o seu XP, as lições, os recordes e os históricos de desafios e partidas. Importar substitui o que está aqui.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" className="gap-2" disabled={busy !== null} onClick={doExport}>
            {busy === "export" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Download className="h-4 w-4" aria-hidden />}
            Exportar
          </Button>
          <Button variant="outline" className="gap-2" disabled={busy !== null} onClick={() => fileInput.current?.click()}>
            {busy === "import" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Upload className="h-4 w-4" aria-hidden />}
            Importar
          </Button>
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void doImport(file);
          }}
        />
        {note && (
          <p role="status" className={note.tone === "ok" ? "text-xs text-muted-foreground" : "text-xs font-medium text-destructive"}>
            {note.text}
          </p>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="self-start px-0 text-muted-foreground hover:bg-transparent hover:text-danger"
          onClick={() => setConfirmReset(true)}
        >
          Zerar progresso
        </Button>
      </div>

      <Dialog open={confirmReset} onOpenChange={setConfirmReset}>
        <DialogContent className="max-w-[22rem] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">Zerar todo o progresso?</DialogTitle>
            <DialogDescription>XP, estrelas, lições, desafios e partidas voltam a zero. Não dá para desfazer.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <Button variant="ghost" className="h-11 w-full rounded-xl" onClick={() => setConfirmReset(false)}>
              Cancelar
            </Button>
            <Button
              className="h-11 w-full rounded-xl bg-danger font-bold text-destructive-foreground hover:bg-danger/90"
              onClick={() => {
                setConfirmReset(false);
                reset().catch(() => setNote({ tone: "bad", text: "Não deu para zerar. Confira a conexão." }));
              }}
            >
              Zerar progresso
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
