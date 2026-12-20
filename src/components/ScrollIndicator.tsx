export function ScrollIndicator({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-4 ${className}`} data-scroll-cue aria-hidden="true">
      <span className="scroll-cue__track" />
      <span className="t-label hidden sm:inline">Scroll to begin</span>
    </div>
  );
}
