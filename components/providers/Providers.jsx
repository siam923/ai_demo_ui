"use client";

import { Suspense } from "react";
import { Toaster } from "@/components/ui/sonner";
import TanstackProvider from "./react-query";
import { TooltipProvider } from "../ui/tooltip";
import { ThemeProvider } from "./theme-provider";
import RouteProgress from "./route-progress";

const Providers = ({ children, ...themeProps }) => {
  return (
    <ThemeProvider {...themeProps}>
      <TanstackProvider>
        <TooltipProvider>
          <Suspense fallback={null}>
            <RouteProgress />
          </Suspense>
          <Toaster position="top-center" />
          {children}
        </TooltipProvider>
      </TanstackProvider>
    </ThemeProvider>
  );
};

export default Providers;
