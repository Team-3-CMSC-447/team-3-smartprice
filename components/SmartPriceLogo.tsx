import styles from "./SmartPriceLogo.module.css";

export function SmartPriceLogo({ className }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="SmartPrice"
      className={[styles.brand, className].filter(Boolean).join(" ")}
    >
      SmartPrice
    </span>
  );
}
