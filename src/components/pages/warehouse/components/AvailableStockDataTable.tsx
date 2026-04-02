import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { WAREHOUSE } from "@/consts/methods.consts";
import { WAREHOUSE_TAG } from "@/consts/tag.consts.ts";
import { ColumnDef } from "@tanstack/react-table";
import { useFrappeGetCall } from "frappe-react-hooks";
import _ from "lodash";
import { useNavigate, useParams } from "react-router-dom";

const AvailableStockDataTable = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const { sortHandler, linkHandler } = useCustomTable()
    const swrKey = id ? useSwrKey(WAREHOUSE_TAG.AVAILABLE_STOCK_LIST, id) : null

    const { data: _data, isLoading, } = useFrappeGetCall(
        WAREHOUSE.GET_AVAILABLE_WAREHOUSES,
        {
            warehouse: id
        },
        swrKey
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