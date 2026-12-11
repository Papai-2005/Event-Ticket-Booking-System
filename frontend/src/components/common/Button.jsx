export default function Button({
  variant = "primary",
  className = "",
  type = "button",
  disabled = false,
  children,
  ...props
}) {
  const variants = {
    primary: "btn-primary",
    outline: "btn-outline",
    danger: "btn-danger",
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${variants[variant] || variants.primary} disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}