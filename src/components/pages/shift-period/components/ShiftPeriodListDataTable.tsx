import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { SHIFT_PERIOD } from "@/consts/methods.consts.ts";
import { SHIFT_PERIOD_TAGS } from "@/consts/tag.consts.ts";
import { stringIsEmpty } from "@/utils/utils";
import { ColumnDef } from "@tanstack/react-table";
import { useFrappeGetCall } from "frappe-react-hooks";
import _ from "lodash";
import { useNavigate } from "react-router-dom";

const ShiftPeriodListDataTable = () => {
    const { sortHandler, linkHandler } = useCustomTable()
    const navigate = useNavigate();

    const { data, isLoading, isValidating } = useFrappeGetCall(SHIFT_PERIOD.GET_SHIFT_PERIOD_LIST,
        {},
        SHIFT_PERIOD_TAGS.LIST,
        { revalidateIfStale: true }
    )

    const loading: boolean = useIsLoading(isLoading, isValidating)
    const shiftPeriodList = _.get(data, "message", []) || []

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "code",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Period'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(ctx.row.original?.name)
                    }
                })
            }
        },
        {
            accessorKey: "title",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Title',
                    align: 'end'
                })
            },
            cell(ctx) {
                const value: any = ctx.getValue()
                return <div className="flex justify-end">
                    {stringIsEmpty(value)}
                </div>
            }
        },
    ]

    return (
        <>
            <CustomTable
                virtualized
                isLoading={loading}
                pagination={false}
                searchable={false}
                columns={columns}
                showColumnFilters={false}
                data={shiftPeriodList} />
        </>
    )
}

export default ShiftPeriodListDataTable