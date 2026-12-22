import { useNavigate } from "@tanstack/react-router";
import { Check, ChevronsUpDown } from "lucide-react";
import { useAppState } from "@/app/app-state";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ROLES, roleMeta } from "@/constants/roles";

/** Development preview only: switches which role's interface is shown. Not authorization. */
export function RoleSwitcher() {
  const { role, setRole } = useAppState();
  const navigate = useNavigate();
  const current = roleMeta(role);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="max-w-44 gap-1.5 bg-card" aria-label="Switch role preview">
          <current.icon />
          <span className="truncate">{current.label}</span>
          <ChevronsUpDown className="opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Role preview — not real access control</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {ROLES.map((r) => (
          <DropdownMenuItem key={r.id} onSelect={() => { setRole(r.id); void navigate({ to: r.home }); }}>
            <r.icon />
            <span className="flex-1">{r.label}</span>
            {r.id === role && <Check />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
