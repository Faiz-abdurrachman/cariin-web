import Link from "next/link";
import type { ReactNode } from "react";

import { Icon, PUBLIC_CATEGORY_LABELS } from "@/components/ui";
import {
  PUBLIC_CATEGORIES,
  PUBLIC_LOCATION_TYPES,
} from "@/lib/constants/public-reports";
import {
  buildPublicReportListHref,
  toPublicReportSearchParams,
} from "@/lib/public-data/query-params";
import type { NormalizedPublicReportFilters } from "@/types/public-report";

const LOCATION_LABELS: Record<
  (typeof PUBLIC_LOCATION_TYPES)[number],
  string
> = {
  gedung: "Gedung",
  fakultas: "Fakultas",
  perpustakaan: "Perpustakaan",
  masjid: "Masjid",
  parkiran: "Parkiran",
  lainnya: "Lainnya",
};

const DATE_LABELS = {
  today: "Hari ini",
  "7d": "7 hari terakhir",
  "30d": "30 hari terakhir",
  month: "Bulan ini",
} as const;

const SORT_LABELS = {
  newest: "Terbaru dipublikasikan",
  event_newest: "Tanggal kejadian terbaru",
  event_oldest: "Tanggal kejadian terlama",
  relevance: "Paling relevan",
} as const;

function HiddenFilterFields({
  exclude,
  filters,
}: {
  exclude: string[];
  filters: NormalizedPublicReportFilters;
}) {
  const params = toPublicReportSearchParams(filters);

  return Array.from(params.entries())
    .filter(([name]) => !exclude.includes(name))
    .map(([name, value]) => (
      <input key={name} name={name} type="hidden" value={value} />
    ));
}

export function ReportSearchToolbar({
  filters,
}: {
  filters: NormalizedPublicReportFilters;
}) {
  const quickFilters = [
    {
      active: !filters.type && !filters.date,
      href: buildPublicReportListHref(filters, {
        date: null,
        page: 1,
        type: null,
      }),
      label: "Semua",
    },
    {
      active: filters.type === "lost",
      href: buildPublicReportListHref(filters, {
        date: null,
        page: 1,
        type: "lost",
      }),
      label: "Hilang",
    },
    {
      active: filters.type === "found",
      href: buildPublicReportListHref(filters, {
        date: null,
        page: 1,
        type: "found",
      }),
      label: "Ditemukan",
    },
    {
      active: filters.date === "today",
      href: buildPublicReportListHref(filters, {
        date: "today",
        page: 1,
        type: null,
      }),
      label: "Hari ini",
    },
    {
      active: filters.date === "7d",
      href: buildPublicReportListHref(filters, {
        date: "7d",
        page: 1,
        type: null,
      }),
      label: "Minggu ini",
    },
  ] as const;

  return (
    <form action="/laporan" className="report-search-toolbar" method="get">
      <HiddenFilterFields exclude={["q", "sort", "page"]} filters={filters} />
      <div className="report-search-control">
        <label className="visually-hidden" htmlFor="report-search">
          Cari laporan
        </label>
        <div className="report-search-input-wrap">
          <Icon name="search" />
          <input
            defaultValue={filters.q ?? ""}
            id="report-search"
            maxLength={100}
            minLength={3}
            name="q"
            placeholder="Cari barang, ciri, lokasi, dll."
            type="search"
          />
        </div>
      </div>
      <div className="report-sort-control">
        <label htmlFor="report-sort">Urutkan</label>
        <select defaultValue={filters.sort} id="report-sort" name="sort">
          {Object.entries(SORT_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <button
        aria-label="Terapkan pencarian"
        className="button button-primary report-toolbar-submit"
        type="submit"
      >
        <Icon name="arrow-right" />
        <span className="visually-hidden">Terapkan pencarian</span>
      </button>
      <p className="report-search-privacy">
        <Icon name="shield" />
        Jangan masukkan nama orang, nomor telepon, NIM, atau email.
      </p>
      <div className="report-quick-filters" aria-label="Filter cepat">
        {quickFilters.map((quickFilter) => (
          <Link
            aria-current={quickFilter.active ? "page" : undefined}
            className="report-quick-filter"
            href={quickFilter.href}
            key={quickFilter.label}
          >
            {quickFilter.label}
          </Link>
        ))}
        <a className="report-quick-filter report-quick-filter-action" href="#report-filters">
          Filter
          <Icon name="sliders" />
        </a>
      </div>
    </form>
  );
}

export function ReportFilterPanel({
  filters,
}: {
  filters: NormalizedPublicReportFilters;
}) {
  return (
    <>
      <details className="report-filter-panel report-filter-panel-mobile">
        <summary>
          <span>Filter laporan</span>
          <span className="report-filter-summary-count">
            {countActiveFilters(filters)} aktif
          </span>
        </summary>
        <ReportFilterBody filters={filters} idPrefix="mobile" />
      </details>
      <div className="report-filter-panel report-filter-panel-desktop">
        <ReportFilterBody filters={filters} idPrefix="desktop" />
      </div>
    </>
  );
}

function ReportFilterBody({
  filters,
  idPrefix,
}: {
  filters: NormalizedPublicReportFilters;
  idPrefix: string;
}) {
  const customDate = typeof filters.date === "object" ? filters.date : undefined;

  return (
    <div className="report-filter-body">
      <div className="report-filter-heading">
        <div>
          <p className="eyebrow">Saring hasil</p>
          <h2>Filter</h2>
        </div>
        <Link href="/laporan">Hapus semua</Link>
      </div>
      <form action="/laporan" method="get">
        <HiddenFilterFields
          exclude={[
            "type",
            "category",
            "date",
            "start",
            "end",
            "location_type",
            "status",
            "page",
          ]}
          filters={filters}
        />
        <FilterSelect
          defaultValue={filters.type ?? ""}
          id={`${idPrefix}-filter-type`}
          label="Jenis laporan"
          name="type"
        >
          <option value="">Semua jenis</option>
          <option value="lost">Barang hilang</option>
          <option value="found">Barang ditemukan</option>
        </FilterSelect>
        <FilterSelect
          defaultValue={filters.category ?? ""}
          id={`${idPrefix}-filter-category`}
          label="Kategori"
          name="category"
        >
          <option value="">Semua kategori</option>
          {PUBLIC_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {PUBLIC_CATEGORY_LABELS[category]}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect
          defaultValue={
            typeof filters.date === "string"
              ? filters.date
              : filters.date
                ? "custom"
                : ""
          }
          id={`${idPrefix}-filter-date`}
          label="Tanggal kejadian"
          name="date"
        >
          <option value="">Semua tanggal</option>
          {Object.entries(DATE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
          <option value="custom">Rentang tanggal</option>
        </FilterSelect>
        <div className="report-custom-date-fields">
          <label htmlFor={`${idPrefix}-filter-start`}>
            Dari
            <input
              defaultValue={customDate?.start ?? ""}
              id={`${idPrefix}-filter-start`}
              name="start"
              type="date"
            />
          </label>
          <label htmlFor={`${idPrefix}-filter-end`}>
            Sampai
            <input
              defaultValue={customDate?.end ?? ""}
              id={`${idPrefix}-filter-end`}
              name="end"
              type="date"
            />
          </label>
        </div>
        <FilterSelect
          defaultValue={filters.location_type ?? ""}
          id={`${idPrefix}-filter-location`}
          label="Tipe lokasi"
          name="location_type"
        >
          <option value="">Semua lokasi</option>
          {PUBLIC_LOCATION_TYPES.map((location) => (
            <option key={location} value={location}>
              {LOCATION_LABELS[location]}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect
          defaultValue={filters.status ?? ""}
          id={`${idPrefix}-filter-status`}
          label="Status"
          name="status"
        >
          <option value="">Semua status</option>
          <option value="active">Aktif</option>
          <option value="resolved">Selesai</option>
        </FilterSelect>
        <button className="button button-primary button-full-width" type="submit">
          Terapkan filter
        </button>
      </form>
    </div>
  );
}

function FilterSelect({
  children,
  defaultValue,
  id,
  label,
  name,
}: {
  children: ReactNode;
  defaultValue: string;
  id: string;
  label: string;
  name: string;
}) {
  return (
    <label className="report-filter-field" htmlFor={id}>
      <span>{label}</span>
      <select defaultValue={defaultValue} id={id} name={name}>
        {children}
      </select>
    </label>
  );
}

function countActiveFilters(filters: NormalizedPublicReportFilters): number {
  return [
    filters.type,
    filters.category,
    filters.date,
    filters.location_type,
    filters.status,
  ].filter(Boolean).length;
}

export function ActiveReportFilters({
  filters,
}: {
  filters: NormalizedPublicReportFilters;
}) {
  const chips: Array<{ href: string; label: string }> = [];

  if (filters.q) {
    chips.push({
      href: buildPublicReportListHref(filters, { q: null, page: 1 }),
      label: `Pencarian: ${filters.q}`,
    });
  }
  if (filters.type) {
    chips.push({
      href: buildPublicReportListHref(filters, { type: null, page: 1 }),
      label: filters.type === "lost" ? "Barang hilang" : "Barang ditemukan",
    });
  }
  if (filters.category) {
    chips.push({
      href: buildPublicReportListHref(filters, { category: null, page: 1 }),
      label: PUBLIC_CATEGORY_LABELS[filters.category],
    });
  }
  if (filters.date) {
    chips.push({
      href: buildPublicReportListHref(filters, { date: null, page: 1 }),
      label:
        typeof filters.date === "string"
          ? DATE_LABELS[filters.date]
          : `${filters.date.start} – ${filters.date.end}`,
    });
  }
  if (filters.location_type) {
    chips.push({
      href: buildPublicReportListHref(filters, {
        location_type: null,
        page: 1,
      }),
      label: LOCATION_LABELS[filters.location_type],
    });
  }
  if (filters.status) {
    chips.push({
      href: buildPublicReportListHref(filters, { status: null, page: 1 }),
      label: filters.status === "active" ? "Aktif" : "Selesai",
    });
  }

  if (chips.length === 0) {
    return null;
  }

  return (
    <div className="active-report-filters" aria-label="Filter aktif">
      {chips.map((chip) => (
        <Link href={chip.href} key={chip.label}>
          <Icon name="x" />
          {chip.label}
        </Link>
      ))}
      <Link className="active-report-filters-clear" href="/laporan">
        Hapus semua
      </Link>
    </div>
  );
}

export function ReportPagination({
  filters,
  totalPages,
}: {
  filters: NormalizedPublicReportFilters;
  totalPages: number;
}) {
  if (totalPages <= 1) {
    return null;
  }

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1).filter(
    (page) =>
      page === 1 ||
      page === totalPages ||
      Math.abs(page - filters.page) <= 1,
  );

  return (
    <nav className="report-pagination" aria-label="Paginasi laporan">
      <Link
        aria-disabled={filters.page === 1}
        className={filters.page === 1 ? "pagination-disabled" : ""}
        href={buildPublicReportListHref(filters, {
          page: Math.max(1, filters.page - 1),
        })}
      >
        Sebelumnya
      </Link>
      <div className="report-pagination-pages">
        {pages.map((page, index) => {
          const previousPage = pages[index - 1];
          return (
            <span key={page}>
              {previousPage && page - previousPage > 1 ? (
                <span className="pagination-ellipsis">…</span>
              ) : null}
              <Link
                {...(page === filters.page
                  ? { "aria-current": "page" as const }
                  : {})}
                href={buildPublicReportListHref(filters, { page })}
              >
                {page}
              </Link>
            </span>
          );
        })}
      </div>
      <Link
        aria-disabled={filters.page === totalPages}
        className={filters.page === totalPages ? "pagination-disabled" : ""}
        href={buildPublicReportListHref(filters, {
          page: Math.min(totalPages, filters.page + 1),
        })}
      >
        Berikutnya
      </Link>
    </nav>
  );
}
