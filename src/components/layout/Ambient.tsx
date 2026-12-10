/** Site-wide backdrop: drifting glows, star dust and grain behind every page. Pure CSS, no JS. */
export function Ambient() {
  return (
    <div aria-hidden className="ambient pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="ambient-blob ambient-a" />
      <div className="ambient-blob ambient-b" />
      <div className="ambient-blob ambient-c" />
      <div className="ambient-stars absolute inset-0" />
      <div className="noise absolute inset-0" />
    </div>
  );
}
