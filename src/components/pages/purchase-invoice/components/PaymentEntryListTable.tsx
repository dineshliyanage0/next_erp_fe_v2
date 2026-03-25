import { CustomTable } from "@/components/common/custom-table/CustomTable"
import { useCustomTable } from "@/components/hooks/useCustomTable"
import { SALES_INVOICE } from "@/consts/methods.consts"
import { docStatusColorSchema, docStatusMapper } from "@/consts/schema.consts"
import { PURCHASE_INVOICE_TAGS } from "@/consts/tag.consts"
import { ColumnDef } from "@tanstack/react-table"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get } from "lodash"
import { useNavigate, useParams } from "react-router-dom"

const PaymentEntryListTable = ()=>{
    const { sortHandler, linkHandler, moneyHandler, badgeHandler } = useCustomTable()
    const navigate = useNavigate()
    const { id }: any = useParams()
    const swrKey = PURCHASE_INVOICE_TAGS.PAYMENTS + id

    const { data: _data, isLoading } = useFrappeGetCall(
        SALES_INVOICE.GET_PAYMENT_ENTRY,
        {
            _id: id
        },
        id ? swrKey : null,
        { revalidateIfStale: true }

    )

    const tableData = get(_data, 'message', [])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Payment Entry'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/payment-entry/${ctx.getValue()}`)
                    }
                })
            }
        },
        {
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Doc. Status'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: docStatusColorSchema,
                    mapper:docStatusMapper
                })
            },
        },
        {
            accessorKey: "payment_type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Payment Type',
                })
            }
        },
        {
            accessorKey: "posting_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Posting Date'
                })
            }
        },
        {
            accessorKey: "received_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Paid Amount',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'received_amount',
                    align: "end"
                })
            }
        },
        {
            accessorKey: "allocated_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Allocated Amount',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'allocated_amount',
                    align: "end"
                })
            }
        }
    ]


    return (
        <>
            <CustomTable isLoading={isLoading} searchable={false} showColumnFilters={false} pagination={false}
                columns={columns} data={tableData} />
        </>
    )
}

export default PaymentEntryListTable
