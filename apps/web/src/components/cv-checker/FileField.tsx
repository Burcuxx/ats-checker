import { useState, type DragEvent, type ReactNode } from "react";
import { FileIcon, UploadIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

type FileFieldProps = {
  id: string;
  file: File | null;
  /** File extensions the picker offers, such as ".pdf,.docx". */
  accept: string;
  title: string;
  hint: string;
  changeLabel: string;
  onSelect: (file: File) => void;
  disabled?: boolean;
  /** Drawn on top of the field, such as a progress effect. */
  overlay?: ReactNode;
};

const formatSize = (bytes: number) => `${Math.max(1, Math.round(bytes / 1024))} KB`;

function IconTile({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span
      className={cn("grid size-11 shrink-0 place-items-center rounded-xl bg-surface text-primary shadow-card", className)}
    >
      {children}
    </span>
  );
}

/** File picker that also accepts a dropped file, before and after one is selected. */
export function FileField({
  id,
  file,
  accept,
  title,
  hint,
  changeLabel,
  onSelect,
  disabled = false,
  overlay,
}: FileFieldProps) {
  const [isDraggedOver, setIsDraggedOver] = useState(false);
  const isDropTarget = isDraggedOver && !disabled;

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    // Also fires when moving onto a child, which is still inside the field
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsDraggedOver(false);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    // Always needed: without it the browser would leave the page to open the file
    event.preventDefault();
    setIsDraggedOver(false);
    const dropped = event.dataTransfer.files[0];
    if (dropped && !disabled) onSelect(dropped);
  }

  const frame = cn(
    "flex h-full flex-col items-center justify-center gap-1.5 rounded-xl border-[1.5px] px-4 text-center transition-colors",
    "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary",
  );

  return (
    <div
      className="relative h-full"
      onDragEnter={() => setIsDraggedOver(true)}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        id={id}
        type="file"
        disabled={disabled}
        accept={accept}
        className="peer sr-only"
        aria-describedby={file ? `${id}-name` : undefined}
        // Clearing the value lets the user pick the same file again after editing it
        onClick={(event) => (event.currentTarget.value = "")}
        onChange={(event) => {
          const selected = event.currentTarget.files?.[0];
          if (selected) onSelect(selected);
        }}
      />
      {file ? (
        <div className={cn(frame, "border-primary/25 bg-primary-soft", isDropTarget && "border-primary")}>
          <IconTile>
            <FileIcon width="22" height="22" />
          </IconTile>
          <p id={`${id}-name`} className="max-w-full truncate text-sm font-bold">
            {file.name}
          </p>
          <p className="text-[13px] text-muted">{formatSize(file.size)}</p>
          <label
            htmlFor={id}
            className={cn(
              "mt-2 inline-flex min-h-10 cursor-pointer items-center rounded-[10px] border border-primary/25 bg-surface px-4 text-sm font-semibold text-primary transition-colors hover:border-primary",
              disabled && "pointer-events-none opacity-45",
            )}
          >
            {changeLabel}
          </label>
        </div>
      ) : (
        <label
          htmlFor={id}
          className={cn(
            frame,
            "group cursor-pointer border-dashed border-line bg-sunken hover:border-primary hover:bg-primary-soft",
            isDropTarget && "border-primary bg-primary-soft",
          )}
        >
          <IconTile className="transition-transform duration-250 ease-out-soft group-hover:-translate-y-0.5">
            <UploadIcon width="22" height="22" />
          </IconTile>
          <span className="text-sm font-bold">{title}</span>
          <span className="text-[13px] text-muted">{hint}</span>
        </label>
      )}
      {overlay}
    </div>
  );
}
