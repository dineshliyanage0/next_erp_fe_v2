import { TableFilterType, useTableFilters } from "@/components/hooks/useTableFilters"
import { Panel } from "../panel/Panel"
import { Button } from "@/components/ui/button"

export const FilterHeader = ({ filterConfig }: { filterConfig?: TableFilterType }) => {
    const { onFilterClear } = useTableFilters(filterConfig)
    const { filters, minFilterCount = 4 } = filterConfig || {}

    let _filers = filters || [];
    const maxFilterCondition = (_filers.length > minFilterCount || false);

    return (
        <Panel>
            {(filterConfig && filters && !maxFilterCondition) && (
                <div className="flex items-center gap-3">
                    {_filers.map((filter: any, index: number) => {
                        return <div key={index} className="w-[175px]">{filter.element}</div>
                    })}
                    <div className="w-[175px]">
                        <Button disabled={!filterConfig?.filterFormik.dirty} onClick={onFilterClear as any} variant="outline">Clear</Button>
                    </div>
                </div>
            )}
        </Panel>
    )
}

FilterHeader.displayName = "FilterHeader";
(FilterHeader as any).version = "1.0.0";