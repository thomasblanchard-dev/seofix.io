"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from "react";

type BreadcrumbLabelsContextType = {
  labels: Record<string, string>;
  setLabel: (segment: string, label: string) => void;
  removeLabel: (segment: string) => void;
};

// eslint-disable-next-line @typescript-eslint/no-empty-function
const noop = () => {};

const BreadcrumbLabelsContext = createContext<BreadcrumbLabelsContextType>({
  labels: {},
  setLabel: noop,
  removeLabel: noop,
});

export function BreadcrumbLabelsProvider({ children }: PropsWithChildren) {
  const [labels, setLabels] = useState<Record<string, string>>({});

  const setLabel = useCallback((segment: string, label: string) => {
    setLabels((prev) => ({ ...prev, [segment]: label }));
  }, []);

  const removeLabel = useCallback((segment: string) => {
    setLabels((prev) => {
      const { [segment]: _, ...rest } = prev;
      return rest;
    });
  }, []);

  return (
    <BreadcrumbLabelsContext.Provider value={{ labels, setLabel, removeLabel }}>
      {children}
    </BreadcrumbLabelsContext.Provider>
  );
}

export function useBreadcrumbLabels() {
  return useContext(BreadcrumbLabelsContext);
}

/**
 * Register a breadcrumb label for a URL segment (e.g., a UUID).
 * Automatically cleans up on unmount.
 */
export function BreadcrumbLabel({
  segment,
  label,
}: {
  segment: string;
  label: string;
}) {
  const { setLabel, removeLabel } = useBreadcrumbLabels();

  useEffect(() => {
    setLabel(segment, label);
    return () => removeLabel(segment);
  }, [segment, label, setLabel, removeLabel]);

  return null;
}
