const SPRITE = `${import.meta.env.BASE_URL}brandak/icons.svg`;

/** Icon from the Brandak icon sprite (public/brandak/icons.svg). */
export function Icon({ name, size = 20, className }: { name: string; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} className={className} aria-hidden="true" focusable="false">
      <use href={`${SPRITE}#${name}`} />
    </svg>
  );
}
