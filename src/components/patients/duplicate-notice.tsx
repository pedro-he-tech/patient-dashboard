import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { formatBirthDate, fullName, maskSsn } from "@/lib/patients/display";
import type {
  PossibleDuplicateConflict,
  SsnConflict,
} from "@/lib/patients/form";

export function DuplicateNotice({
  conflict,
  pending,
  restoring = false,
  restoreError = null,
  onConfirm,
  onRestore,
}: {
  conflict: SsnConflict | PossibleDuplicateConflict;
  pending: boolean;
  restoring?: boolean;
  restoreError?: string | null;
  onConfirm: () => void;
  onRestore?: (existingId: string) => void;
}) {
  if (conflict.kind === "ssn_duplicate") {
    if (conflict.existingDeleted) {
      return (
        <Alert variant="destructive">
          <AlertTitle>This SSN belongs to a deleted patient</AlertTitle>
          <AlertDescription>
            <p>{conflict.message}</p>
            {restoreError ? (
              <p role="alert" className="mt-2 text-sm text-destructive">
                {restoreError}
              </p>
            ) : null}
            <Button
              type="button"
              variant="outline"
              className="mt-3"
              disabled={restoring || pending}
              onClick={() => onRestore?.(conflict.existingId)}
            >
              {restoring ? "Restoring…" : "Restore existing patient"}
            </Button>
          </AlertDescription>
        </Alert>
      );
    }

    return (
      <Alert variant="destructive">
        <AlertTitle>This SSN is already on file</AlertTitle>
        <AlertDescription>
          <p>{conflict.message}</p>
          <p className="mt-2">
            <Link href={`/patients/${conflict.existingId}`}>
              Open the existing patient
            </Link>
          </p>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Alert>
      <AlertTitle>Possible duplicate</AlertTitle>
      <AlertDescription>
        <p>
          Someone with this name and date of birth is already on the list. Open
          that chart, or create this one anyway if they are different people.
        </p>
        <ul className="mt-2 grid gap-2">
          {conflict.patients.map((patient) => (
            <li key={patient.id}>
              <Link href={`/patients/${patient.id}`}>{fullName(patient)}</Link>
              {" · "}
              {formatBirthDate(patient.date_of_birth)}
              {" · "}
              <span className="font-mono text-xs">
                {maskSsn(patient.ssn_last4)}
              </span>
            </li>
          ))}
        </ul>
        <Button
          type="button"
          className="mt-3"
          disabled={pending}
          onClick={onConfirm}
        >
          {pending ? "Creating…" : "Create anyway"}
        </Button>
      </AlertDescription>
    </Alert>
  );
}
