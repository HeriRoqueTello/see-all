import { Search } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Input, PageHeader, Toggle } from "@/design-system";
import { CategoryChips } from "@/shared/components/CategoryChips";
import { FileTable, type FileFilters } from "@/shared/components/file-table";
import { Page } from "@/shared/components/Page";
import { RequireScan } from "@/shared/components/RequireScan";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { useExplorerFilters } from "./explorerStore";

export function ExplorerPage() {
  const { t } = useTranslation("explorer");
  return (
    <Page scroll={false}>
      <PageHeader
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description")}
      />
      <RequireScan>
        <ExplorerContent />
      </RequireScan>
    </Page>
  );
}

function ExplorerContent() {
  const { t } = useTranslation("explorer");
  const { search, categories, includeHidden, setSearch, toggleCategory, setCategories, setIncludeHidden } =
    useExplorerFilters();
  const debouncedSearch = useDebouncedValue(search);

  const filters = useMemo<FileFilters>(
    () => ({ search: debouncedSearch, categories, includeHidden }),
    [debouncedSearch, categories, includeHidden],
  );

  return (
    <>
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-4">
          <Input
            icon={Search}
            placeholder={t("searchPlaceholder")}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="flex-1"
            autoFocus
          />
          <Toggle checked={includeHidden} onChange={setIncludeHidden} label={t("showHidden")} />
        </div>
        <CategoryChips selected={categories} onToggle={toggleCategory} onClear={() => setCategories([])} />
      </div>
      <FileTable filters={filters} defaultSort="size" exportName="see-all-explorar" />
    </>
  );
}
