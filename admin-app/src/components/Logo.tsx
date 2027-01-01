import React from "react";
import { cn } from "@/lib/utils";

interface LogoProps {
  variant?: "default" | "onDark";
  showTagline?: boolean;
  className?: string;
}

const Logo: React.FC<LogoProps> = ({
  variant = "default",
  showTagline = false,
  className,
}) => {
  const src = variant === "onDark" ? "/dashboard/logo-beyaz.png" : "/dashboard/logo.png";
  return (
    <div className={cn("inline-flex flex-col", className)}>
      <img
        src={src}
        alt="Kardeşler Cam Balkon"
        className="h-10 w-auto object-contain"
      />
      {showTagline && (
        <span
          className={cn(
            "text-[11px] font-medium tracking-wide mt-1.5",
            variant === "onDark" ? "text-slate-400" : "text-slate-600"
          )}
        >
          Adana / Çukurova • Yönetim Paneli
        </span>
      )}
    </div>
  );
};

export default Logo;
