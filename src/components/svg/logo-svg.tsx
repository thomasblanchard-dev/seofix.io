"use client";

import { useTheme } from "next-themes";
import type { ComponentPropsWithoutRef } from "react";

type LogoSvgProps = ComponentPropsWithoutRef<"svg"> & { size?: number };

export const LogoSvg = ({ size = 32, ...props }: LogoSvgProps) => {
  const { theme } = useTheme();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <rect width="48" height="48" rx="10" fill={theme === "dark" ? "black" : "white"} />
      <rect
        x="8"
        y="32"
        width="8"
        height="10"
        rx="1.5"
        fill={theme === "dark" ? "white" : "black"}
        opacity="0.35"
      />
      <rect
        x="19"
        y="22"
        width="8"
        height="20"
        rx="1.5"
        fill={theme === "dark" ? "white" : "black"}
        opacity="0.6"
      />
      <rect
        x="30"
        y="10"
        width="8"
        height="32"
        rx="1.5"
        fill={theme === "dark" ? "white" : "black"}
        opacity="1"
      />
    </svg>
  );
};
