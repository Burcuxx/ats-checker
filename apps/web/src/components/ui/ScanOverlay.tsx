/** A line that sweeps over the nearest positioned parent while something is being processed. */
export function ScanOverlay() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl">
      <span className="absolute inset-x-0 -top-[45%] h-[45%] animate-scan border-b-2 border-primary bg-linear-to-b from-transparent to-primary/40" />
    </span>
  );
}
