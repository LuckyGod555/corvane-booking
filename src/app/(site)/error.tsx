"use client";

import { useEffect } from "react";
import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";

interface Props {
  error: unknown;
  retry: () => void;
}

export default function SiteError({ error, retry }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
      <Alert tone="danger" title="Something went wrong">
        The page could not be loaded. Please try again in a moment.
      </Alert>
      <Button className="mt-4" variant="secondary" onClick={retry}>
        Try again
      </Button>
    </div>
  );
}
