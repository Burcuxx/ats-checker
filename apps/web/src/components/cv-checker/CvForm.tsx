import { useEffect, useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ScanOverlay } from "@/components/ui/ScanOverlay";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Textarea } from "@/components/ui/Textarea";
import type { Messages } from "@/i18n";
import { ACCEPTED_FILES, isSupportedCvFile, preloadCvReader, type CvReadErrorCode } from "@/lib/read-cv";
import { FileField } from "./FileField";

type CvSource = "file" | "text";

export type ScanErrorCode = CvReadErrorCode | "unexpected";

export type CvSubmission = { cv: File | string; jobAd: string };

type CvFormProps = {
  messages: Messages["form"];
  isScanning: boolean;
  error: ScanErrorCode | null;
  /** Called when another file or source is chosen, not while text is being edited. */
  onCvChange: () => void;
  onError: (code: ScanErrorCode) => void;
  onSubmit: (submission: CvSubmission) => void;
};

const FIELD_HEADER = "mb-2.5 flex h-10 items-center justify-between gap-2.5 text-[15px] font-bold";
const FIELD_HEIGHT = "h-52";

export function CvForm({ messages, isScanning, error, onCvChange, onError, onSubmit }: CvFormProps) {
  const id = useId();
  const [source, setSource] = useState<CvSource>("file");
  const [file, setFile] = useState<File | null>(null);
  const [cvText, setCvText] = useState("");
  const [jobAd, setJobAd] = useState("");

  const cv = source === "file" ? file : cvText.trim() && cvText;
  const hasDraft = Boolean(file || cvText.trim() || jobAd.trim());

  // Lets the header warn that switching language, which loads another page, clears the form
  useEffect(() => {
    document.documentElement.toggleAttribute("data-cv-draft", hasDraft);
    return () => document.documentElement.removeAttribute("data-cv-draft");
  }, [hasDraft]);

  function selectFile(selected: File) {
    if (!isSupportedCvFile(selected.name)) {
      onError("unsupportedType");
      return;
    }
    onCvChange();
    setFile(selected);
    preloadCvReader(selected.name);
  }

  function changeSource(next: CvSource) {
    setSource(next);
    onCvChange();
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (cv && !isScanning) onSubmit({ cv, jobAd });
  }

  const overlay = isScanning && <ScanOverlay />;

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <fieldset disabled={isScanning} className="grid min-w-0 gap-5.5 min-[860px]:grid-cols-2">
          <div role="group" aria-labelledby={`${id}-cv-label`} className="min-w-0">
            <div className={FIELD_HEADER}>
              <span id={`${id}-cv-label`}>{messages.cvLabel}</span>
              <SegmentedControl
                label={messages.sourceLabel}
                value={source}
                onChange={changeSource}
                options={[
                  { value: "file", label: messages.uploadFile },
                  { value: "text", label: messages.pasteText },
                ]}
              />
            </div>
            <div className={FIELD_HEIGHT}>
              {source === "file" ? (
                <FileField
                  id={`${id}-file`}
                  file={file}
                  accept={ACCEPTED_FILES}
                  title={messages.dropTitle}
                  hint={messages.dropHint}
                  changeLabel={messages.changeFile}
                  onSelect={selectFile}
                  disabled={isScanning}
                  overlay={overlay}
                />
              ) : (
                <div className="relative h-full">
                  <Textarea
                    aria-labelledby={`${id}-cv-label`}
                    className="h-full"
                    placeholder={messages.cvPlaceholder}
                    value={cvText}
                    onChange={(event) => setCvText(event.target.value)}
                  />
                  {overlay}
                </div>
              )}
            </div>
            {error && (
              <p role="alert" className="mt-3 rounded-[10px] bg-bad-soft px-3 py-2.5 text-[13px] text-bad">
                {messages.errors[error]}
              </p>
            )}
          </div>

          <div className="min-w-0">
            <div className={FIELD_HEADER}>
              <label htmlFor={`${id}-job-ad`}>{messages.jobAdLabel}</label>
              <span className="text-[13px] font-medium text-faint">{messages.optional}</span>
            </div>
            <Textarea
              id={`${id}-job-ad`}
              aria-describedby={`${id}-job-ad-hint`}
              className={FIELD_HEIGHT}
              placeholder={messages.jobAdPlaceholder}
              value={jobAd}
              onChange={(event) => setJobAd(event.target.value)}
            />
            <p id={`${id}-job-ad-hint`} className="mt-1.5 text-xs text-faint">
              {messages.jobAdHint}
            </p>
          </div>
        </fieldset>

        <div className="mt-5 flex flex-wrap items-center gap-3.5">
          <Button type="submit" disabled={!cv} loading={isScanning} className="max-sm:w-full">
            {isScanning ? messages.submitting : messages.submit}
          </Button>
          <p className="text-sm text-muted">{cv ? messages.submitHint : messages.cvMissingHint}</p>
        </div>
      </form>
    </Card>
  );
}
