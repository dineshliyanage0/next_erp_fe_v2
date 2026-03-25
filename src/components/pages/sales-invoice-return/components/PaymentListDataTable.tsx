import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { SALES_INVOICE } from "@/consts/methods.consts";
import { docStatusColorSchema, docStatusMapper } from "@/consts/schema.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate, useParams } from "react-router-dom";

const PaymentListDataTable = () => {
    const { sortHandler, linkHandler, moneyHandler, badgeHandler } = useCustomTable()
    const navigate = useNavigate()
    const { id }: any = useParams()
    const swrKey = 'sales-invoice-return-payments' + id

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
                    text: 'ID'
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
            accessorKey: "mode_of_payment",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Mode of Payment',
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
                    mapper:docStatusMapper,
                    colorSchema: docStatusColorSchema
                })
            },
        },
        {
            accessorKey: "payment_type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Payment Type',
                })
            },
            cell(ctx) {
                return <div className={"font-medium text-right"}>{ctx.row.original.payment_type}</div>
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
        },
    ]


    return (
        <>
            <CustomTable isLoading={isLoading} searchable={false} showColumnFilters={false} pagination={false}
                columns={columns} data={tableData} />
        </>
    )
}

export default PaymentListDataTable

const docStatusColour = {
    "Submitted": 'green',
    "Draft": 'yellow',
    "Cancelled": "red"
}
