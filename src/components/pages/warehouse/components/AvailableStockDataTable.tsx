import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { WAREHOUSE_TAG } from "@/consts/tag.consts.ts";
import { ColumnDef } from "@tanstack/react-table";
import { useFrappeGetCall } from "frappe-react-hooks";
import _ from "lodash";
import { useNavigate, useParams } from "react-router-dom";

const AvailableStockDataTable = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const { sortHandler, linkHandler } = useCustomTable()


    const { data: _data, isLoading, } = useFrappeGetCall(
        'ro_dist.api.warehouse.warehouse_wise_stock',
        {
            warehouse: id
        },
        WAREHOUSE_TAG.AVAILABLE_STOCK_LIST + id
    );

    const data = _.get(_data, 'message', [])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "item_code",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Code'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    accessorKey: "item_code",
                    onClick: () => navigate(`/app/item-master/${ctx.row.getValue("item_code")}`)
                })
            }
        },

        {
            accessorKey: "item_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Name'
                })
            }
        },
        {
            accessorKey: "actual_qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Actual Qty'
                })
            }
        },
    ]


    return (
        <>
            <CustomTable isLoading={isLoading} columns={columns} data={data} />
        </>
    )
}

export default AvailableStockDataTable