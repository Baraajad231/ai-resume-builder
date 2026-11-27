import { cva } from "class-variance-authority";

const buttonVariants = cva(
  [
    "inline-flex",
    "items-center",
    "justify-center",
    "gap-2",
    "whitespace-nowrap",
    "font-semibold",
    "cursor-pointer",
    "outline-none",
    "border",
    "transition-all",
    "duration-200",
    "ease-in-out",
    "active:scale-[0.98]",
    "disabled:opacity-40",
    "disabled:cursor-not-allowed",
    "disabled:pointer-events-none",
    "disabled:active:scale-100",
    "text-sm",
  ],
  {
    variants: {
      variant: {
        // 1. الزر الأساسي
        primary: [
          "bg-brand",
          "text-white",
          "border-transparent",
          "hover:bg-brand-hover",
          "hover:shadow-md",
          "shadow-sm",
        ],

        // 2. زر الخلفية النيلية الناعمة
        soft: [
          "bg-brand-soft",
          "text-brand",
          "border-transparent",
          "hover:bg-brand-soft-hover",
        ],

        // 3. زر الحدود الرمادية
        outline: [
          "bg-surface",
          "text-text-main",
          "border-border-subtle",
          "hover:bg-canvas",
          "hover:border-slate-300",
        ],

        // 4. زر ثانوي خفيف
        ghost: [
          "bg-transparent",
          "text-text-muted",
          "border-transparent",
          "hover:bg-slate-100",
          "hover:text-text-main",
        ],
      },
      size: {
        md: ["w-fit", "rounded-xl", "px-5", "py-2.5"],
        sm: ["flex-1", "rounded-lg", "px-4", "py-2", "text-xs"],
        lg: ["w-full", "rounded-xl", "px-6", "py-3.5", "text-base"],
        icon: ["w-fit", "aspect-square", "p-2", "rounded-lg"],
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export const Button = ({
  children,
  variant,
  size,
  className,
  disabled,
  ...props
}) => {
  return (
    <button
      disabled={disabled}
      className={buttonVariants({ variant, size, className })}
      {...props}
    >
      {children}
    </button>
  );
};
