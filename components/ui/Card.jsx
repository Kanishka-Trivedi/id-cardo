import React from "react";

export default function Card({ children, className = "", ...props }) {
  return (
    <div
      className={`bg-[#FAF6F0] rounded-xl border border-[#E6DACB] shadow-xs transition-shadow ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

Card.Header = function CardHeader({ children, className = "", ...props }) {
  return (
    <div className={`px-6 pt-6 pb-4 border-b border-[#EDE3D6] ${className}`} {...props}>
      {children}
    </div>
  );
};

Card.Title = function CardTitle({ children, className = "", ...props }) {
  return (
    <h3 className={`text-base font-semibold text-slate-900 tracking-tight ${className}`} {...props}>
      {children}
    </h3>
  );
};

Card.Description = function CardDescription({ children, className = "", ...props }) {
  return (
    <p className={`text-xs text-slate-500 mt-1 leading-normal ${className}`} {...props}>
      {children}
    </p>
  );
};

Card.Body = function CardBody({ children, className = "", ...props }) {
  return (
    <div className={`p-6 ${className}`} {...props}>
      {children}
    </div>
  );
};

Card.Footer = function CardFooter({ children, className = "", ...props }) {
  return (
    <div className={`px-6 py-4 border-t border-[#EDE3D6] bg-[#F5EFE6]/70 rounded-b-xl flex items-center justify-between ${className}`} {...props}>
      {children}
    </div>
  );
};
