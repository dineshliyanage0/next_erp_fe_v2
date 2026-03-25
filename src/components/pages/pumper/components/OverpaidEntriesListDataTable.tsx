import { CustomTable } from "@/components/common/custom-table/CustomTable"
import { useCustomTable } from "@/components/hooks/useCustomTable"
import { useSwrKey } from "@/components/hooks/useSwrKey"
import { TableCell, TableRow } from "@/components/ui/table"
import { PUMPER } from "@/consts/methods.consts"
import { docStatusColorSchemaV2 } from "@/consts/schema.consts"
import { PUMPER_TAGS } from "@/consts/tag.consts"
import { currencyFormatter, stringIsEmpty } from "@/utils/utils"
import { ColumnDef } from "@tanstack/react-table"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get } from "lodash"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"

interface IProps {
    id: string | undefined
}

const OverpaidEntriesListDataTable = ({ id }: IProps) => {

    const navigate = useNavigate()
    const { sortHandler, linkHandler, badgeHandler, moneyHandler } = useCustomTable()

    const swrKey = useSwrKey(PUMPER_TAGS.PUMPER_OVERPAYMENT_LIST, [id])

    const { data, isLoading, isValidating }: any = useFrappeGetCall(PUMPER.GET_PUMPER_OVERPAYMENT_LIST,
        { id }, swrKey, { revalidateIfStale: true });

    const tableData: Array<any> = get(data, "message", [])
    const loading = isLoading || isValidating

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
                    onClick: () => navigate(`/app/payment-entry/${ctx.row.getValue("name")}`)
                })
            }
        },
        {
            accessorKey: "status",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Status'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: docStatusColorSchemaV2
                })
            },
        },
        {
            accessorKey: "payment_type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Payment Type'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: paymentTypeColorSchema
                })
            },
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
            accessorKey: "mode_of_payment",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Mode of Payment',

                })
            },
            cell(ctx) {
                const value: any = ctx.getValue()
                return <div className="flex justify-start">
                    {stringIsEmpty(value)}
                </div>
            }
        },
        {
            accessorKey: "paid_amount",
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
                    align: "end",
                    accessorKey: 'paid_amount'
                })
            }
        },
        {
            accessorKey: "unallocated_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Overpaid Amount',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    align: "end",
                    accessorKey: 'unallocated_amount'
                })
            }
        },
    ]

    return (
        <>
            <CustomTable
                summaryRow={<SummaryLine tableData={tableData} />}
                containerClassName="overflow-y-auto max-h-[calc(100vh-310px)]"
                pagination={false}
                isLoading={loading} columns={columns} data={tableData} />
        </>
    )
}

export default OverpaidEntriesListDataTable

const SummaryLine = ({ tableData = [] }: any) => {
    const [totals, setTotals] = useState({
        totalPayments: 0,
        totalUnallocatedPayments: 0
    })

    useEffect(() => {

        const totalPayments = tableData.reduce((prev: number, curr: any) => {
            return prev + get(curr, 'paid_amount', 0);
        }, 0);

        const totalUnallocatedPayments = tableData.reduce((prev: number, curr: any) => {
            return prev + get(curr, 'unallocated_amount', 0);
        }, 0);

        setTotals({
            totalPayments,
            totalUnallocatedPayments
        })

    }, [JSON.stringify(tableData)])

    return (
        <TableRow className="">
            <TableCell key={"3"}>
                <p className="font-bold text-left">Total</p>
            </TableCell>
            <TableCell colSpan={5} key={"1"}>
                <p className="font-bold text-right text-green-900">{currencyFormatter(get(totals, "totalPayments", 0))}</p>
            </TableCell>
            <TableCell colSpan={6} key={"2"}>
                <p className="font-bold text-right text-red-500">{currencyFormatter(get(totals, "totalUnallocatedPayments", 0))}</p>
            </TableCell>
        </TableRow>
    )
}

export const paymentTypeColorSchema: any = {
    "Receive": "blue",
    "Pay": "green",
    "Internal Transfer": "yellow",
}