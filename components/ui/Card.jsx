import React from "react";

export default function Card({ children, className = "", ...props }) {
  return (
    <div
      className={`bg-[var(--shell-panel)] rounded-[var(--radius-inset)] border border-[var(--shell-line)] transition-colors ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

Card.Header = function CardHeader({ children, className = "", ...props }) {
  return (
    <div className={`px-5 pt-5 pb-2 ${className}`} {...props}>
      {children}
    </div>
  );
};

Card.Title = function CardTitle({ children, className = "", ...props }) {
  return (
    <h3 className={`text-sm sm:text-base font-semibold text-[var(--text-primary)] tracking-tight ${className}`} {...props}>
      {children}
    </h3>
  );
};

Card.Description = function CardDescription({ children, className = "", ...props }) {
  return (
    <p className={`text-xs text-[var(--text-muted)] mt-1 leading-normal ${className}`} {...props}>
      {children}
    </p>
  );
};

Card.Body = function CardBody({ children, className = "", ...props }) {
  return (
    <div className={`p-5 ${className}`} {...props}>
      {children}
    </div>
  );
};

Card.Footer = function CardFooter({ children, className = "", ...props }) {
  return (
    <div
      className={`px-5 py-3.5 border-t border-[var(--border-subtle)]/75 bg-[var(--bg-workspace)]/60 rounded-b-xl flex items-center justify-between ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
