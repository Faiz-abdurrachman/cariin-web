"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { PUBLIC_REPORT_LIMITS } from "@/lib/constants/public-reports";
import { buildPublicSearchHref } from "@/lib/public-data/search-route";
import { classNames } from "@/lib/utils/class-names";

interface SearchFieldProps {
  className?: string;
  description?: string;
  id: string;
  label?: string;
  placeholder?: string;
  submitLabel?: string;
}

export function SearchField({
  className,
  description = "Cari berdasarkan nama atau ciri barang, bukan data pribadi.",
  id,
  label = "Cari barang",
  placeholder = "Cari dompet, laptop, kunci, atau lokasi…",
  submitLabel = "Cari",
}: SearchFieldProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | undefined>();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = buildPublicSearchHref(query);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    setError(undefined);
    router.push(result.href);
  }

  return (
    <form
      action="/laporan"
      className={classNames("search-field", className)}
      method="get"
      noValidate
      onSubmit={handleSubmit}
    >
      <Input
        autoComplete="off"
        description={description}
        error={error}
        id={id}
        icon={<Icon name="search" />}
        inputMode="search"
        label={label}
        maxLength={PUBLIC_REPORT_LIMITS.maxSearchLength}
        onChange={(event) => {
          setQuery(event.target.value);
          if (error) {
            setError(undefined);
          }
        }}
        placeholder={placeholder}
        type="search"
        value={query}
      />
      <Button type="submit">
        {submitLabel}
      </Button>
    </form>
  );
}
