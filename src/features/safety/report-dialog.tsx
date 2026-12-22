import { Flag } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAction } from "@/hooks/use-action";
import { services } from "@/services";
import type { SafetyReport } from "@/types";

const TYPES: SafetyReport["type"][] = ["Fake job", "Suspicious employer", "Payment demand", "Other"];

/** Report a listing or employer. Used on job pages and the safety centre. */
export function ReportDialog({ subject, triggerLabel = "Report", variant = "ghost" }: { subject: string; triggerLabel?: string; variant?: "ghost" | "outline" | "default" }) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<SafetyReport["type"]>("Fake job");
  const [details, setDetails] = useState("");
  const submit = useAction(services.safety.submitReport, { invalidate: ["safety"], success: "Report submitted", onDone: () => { setOpen(false); setDetails(""); } });
  const tooShort = details.trim().length < 10;
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant={variant}><Flag />{triggerLabel}</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Report a problem</DialogTitle>
          <DialogDescription>About: {subject}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="report-type">What is wrong?</Label>
            <Select value={type} onValueChange={(v) => setType(v as SafetyReport["type"])}>
              <SelectTrigger id="report-type"><SelectValue /></SelectTrigger>
              <SelectContent>{TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="report-details">Details</Label>
            <Textarea id="report-details" rows={4} placeholder="Tell us what happened (at least 10 characters)" value={details} onChange={(e) => setDetails(e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button disabled={tooShort || submit.isPending} onClick={() => submit.mutate({ type, subject: `${subject} — ${details.trim()}` })}>Submit report</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
