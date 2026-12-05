export default function Grain() {
  // The noise layer is oversized so its jitter animation never shows an edge;
  // the fixed, clipped wrapper keeps it from widening the page on phones.
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      <div className="grain absolute -inset-[50%] opacity-[0.03]" />
    </div>
  )
}
