import { CustomTable } from "@/components/common/custom-table/CustomTable"
import { useCustomTable } from "@/components/hooks/useCustomTable"
import { docStatusColorSchema, docStatusMapper, workOrderStatusSchema } from "@/consts/schema.consts"
import { timeFormatter } from "@/utils/utils"
import { ColumnDef } from "@tanstack/react-table"
import { get } from "lodash"
import moment from "moment"
import { useNavigate } from "react-router-dom"

const PaymentEntryTable = ({ tableData = [], parentLoading = false }: any) => {
    const { sortHandler, badgeHandler, numberHandler, moneyHandler, linkHandler, cellHandler } = useCustomTable()
    const navigate = useNavigate()


    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "payment_document",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Payment Document'
                })
            },
            cell(ctx) {
                const link = get(linkByDoctype, ctx.getValue() as any)

                if (!link) {
                    return cellHandler({
                        context: ctx,
                        accessorKey: 'payment_document'
                    })
                }
                return linkHandler({
                    context: ctx,
                    onClick: () => { navigate(link) },

                })
            }

        },
        {
            accessorKey: "payment_entry",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Payment Entry'
                })
            },
            cell(ctx) {
                const link = get(linkByDoctype, get(ctx, 'row.original.payment_document'))

                if (!link) {
                    return cellHandler({
                        context: ctx,
                        accessorKey: 'payment_entry'
                    })
                }
                return linkHandler({
                    context: ctx,
                    onClick: () => { navigate(`${link}/${ctx.getValue()}`) },

                })
            }
        },
        {
            accessorKey: "allocated_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Allocated Amount',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'allocated_amount',
                    align: 'end'
                })
            }
        }
    ]

    return (
        <CustomTable
            searchable={false}
            showColumnFilters={false}
            isLoading={parentLoading}
            columns={columns}
            data={tableData} />
    )
}

export default PaymentEntryTable

const linkByDoctype = {
    "Payment Entry": '/app/payment-entry'
}