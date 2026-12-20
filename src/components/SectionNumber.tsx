interface Props {
  number: string;
  label: string;
  className?: string;
}

/** Chapter marker: Didone numeral, gold hairline, small label. */
export function SectionNumber({ number, label, className = '' }: Props) {
  return (
    <p className={`flex items-center gap-3 ${className}`} data-reveal>
      <span className="t-index">{number}</span>
      <span className="rule rule--gold w-8 wide:w-12" aria-hidden="true" />
      <span className="t-label">{label}</span>
    </p>
  );
}
