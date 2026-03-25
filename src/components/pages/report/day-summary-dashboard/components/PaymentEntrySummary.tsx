import { CustomTable } from '@/components/common/custom-table/CustomTable'
import { Panel } from '@/components/common/panel/Panel'
import { useCustomTable } from '@/components/hooks/useCustomTable'
import { useSwrKey } from '@/components/hooks/useSwrKey'
import { TableCell, TableRow } from '@/components/ui/table'
import { REPORTS } from '@/consts/methods.consts'
import { docStatusColorSchema, docStatusMapper } from '@/consts/schema.consts'
import { REPORT_TAGS } from '@/consts/tag.consts'
import { ColumnDef } from '@tanstack/react-table'
import { useFrappeGetCall } from 'frappe-react-hooks'
import { get } from 'lodash'
import { useNavigate } from 'react-router-dom'

const PaymentEntrySummary = ({ date }: any) => {
    const { sortHandler, linkHandler, moneyHandler, badgeHandler } = useCustomTable()
    const navigate = useNavigate();

    const swrKey = useSwrKey(REPORT_TAGS.GET_PAYMENT_ENTRY_SUMMARY_FOR_DSD, date)

    const { data, isLoading } = useFrappeGetCall(
        REPORTS.GET_PAYMENT_ENTRY_SUMMARY_FOR_DSD,
        { date: date },
        swrKey,
        { revalidateIfStale: true }
    )

    const tableData = get(data, 'message.data', [])
    const totalOfPaymentEntries = get(data, 'message.total_of_payment_entries', '')

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'ID',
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
            accessorKey: "party",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Party',
                })
            },
        },
        // {
        //     accessorKey: "mode_of_payment",
        //     header(ctx) {
        //         return sortHandler({
        //             context: ctx,
        //             text: 'Mode of Payment'
        //         })
        //     },
        //     cell(ctx) {
        //         return linkHandler({
        //             context: ctx,
        //             onClick: () => {
        //             }
        //         })
        //     }
        // },
        {
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Doc. Status',
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: docStatusColorSchema,
                    mapper: docStatusMapper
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
                    accessorKey: 'paid_amount',
                    align: "end"
                })
            }
        }
    ]


    return (
        <>
            <Panel title='Payments for the day'>
                <CustomTable
                    disableExport
                    summaryRow={<SummaryLine data={totalOfPaymentEntries} />}
                    isLoading={isLoading}
                    selection={false}
                    columns={columns}
                    data={tableData} />
            </Panel>
        </>
    )
}

export default PaymentEntrySummary


const SummaryLine = ({ data }: any) => {

    const moneyFormatter = (amount: any) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "LKR",
        }).format(amount)
    }

    return (
        <>
            <TableRow>
                <TableCell colSpan={6} key={"12jnj"}>
                    <p className="font-bold"> Total</p>
                </TableCell>
                <TableCell key={"434323"}>
                    <p className={`font-bold text-right`}>
                        {moneyFormatter(data)}
                    </p>
                </TableCell>
            </TableRow>
        </>
    )
}