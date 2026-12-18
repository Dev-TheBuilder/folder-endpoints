type IconProps = {
  name: string;
  className?: string;
  filled?: boolean;
};

/** A Material Symbols icon. Decorative: hidden from screen readers. */
export default function Icon({ name, className = "", filled = false }: IconProps) {
  return (
    <span
      aria-hidden="true"
      className={`material-symbols-outlined ${filled ? "icon-filled" : ""} ${className}`}
    >
      {name}
    </span>
  );
}
