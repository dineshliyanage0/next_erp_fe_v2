import { CustomTable } from "@/components/common/custom-table/CustomTable"
import { useCustomTable } from "@/components/hooks/useCustomTable"
import { ColumnDef } from "@tanstack/react-table"
import { useNavigate } from "react-router-dom"

const RawMaterialsTable = ({ tableData = [], loading }: any) => {
    const { sortHandler, linkHandler, moneyHandler } = useCustomTable()
    const navigate = useNavigate()

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "item_code",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'ID'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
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
            },
        },
        {
            accessorKey: "qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Quantity'
                })
            },

        },
        {
            accessorKey: "stock_uom",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'UOM'
                })
            }
        },
        {
            accessorKey: "rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Rate',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    align: "end",
                    accessorKey: 'rate'
                })
            }
        },
        {
            accessorKey: "amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Amount',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    align: "end",
                    accessorKey: 'amount'
                })
            }
        },
    ]

    return (
        <CustomTable searchable={false} showColumnFilters={false}
            isLoading={loading} columns={columns} data={tableData} />

    )
}

export default RawMaterialsTable