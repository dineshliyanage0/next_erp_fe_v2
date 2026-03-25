import { CustomTable } from '@/components/common/custom-table/CustomTable'
import { Panel } from '@/components/common/panel/Panel'
import { useCustomTable } from '@/components/hooks/useCustomTable'
import { useSwrKey } from '@/components/hooks/useSwrKey'
import { TableCell, TableRow } from '@/components/ui/table'
import { REPORTS } from '@/consts/methods.consts'
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusMapper } from '@/consts/schema.consts'
import { REPORT_TAGS } from '@/consts/tag.consts'
import { ColumnDef } from '@tanstack/react-table'
import { useFrappeGetCall } from 'frappe-react-hooks'
import { get } from 'lodash'
import { useNavigate } from 'react-router-dom'

const ServicesInvoicesSummary = ({ date }: any) => {
    const { sortHandler, linkHandler, moneyHandler, badgeHandler } = useCustomTable()
    const navigate = useNavigate();

    const swrKey = useSwrKey(REPORT_TAGS.GET_SERVICE_INVOICES_SUMMARY_FOR_DSD, date)

    const { data, isLoading } = useFrappeGetCall(
        REPORTS.GET_SERVICE_INVOICES_SUMMARY_FOR_DSD,
        { date: date },
        swrKey,
        { revalidateIfStale: true }
    )

    const tableData = get(data, 'message.data', [])
    const totalOfInvoices = get(data, 'message.total_of_invoices', '')
    const totalOfOutStandings = get(data, 'message.total_of_outstandings', '')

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
                        navigate(`/app/invoice/${ctx.getValue()}`)
                    }
                })
            }
        },
        {
            accessorKey: "customer",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Customer'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/customer/${ctx.getValue()}`)
                    }
                })
            }
        },
        {
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Doc Status'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: docStatusColorSchema,
                    mapper: docStatusMapper,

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
                    colorSchema: docStatusColorSchemaV2,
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
            accessorKey: "customer_reference",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Customer Ref'
                })
            }
        },
        {
            accessorKey: "outstanding_amount",
            header(ctx) {
                return sortHandler({
                    align: "end",
                    context: ctx,
                    text: 'Outstanding'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    align: "end",
                    context: ctx,
                    accessorKey: 'outstanding_amount'
                })
            }
        },
        {
            accessorKey: "rounded_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Grand Total',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'rounded_total',
                    align: 'end'
                })
            }
        }
    ]

    return (
        <>
            <Panel title='Invoices for the day'>
                <CustomTable
                    disableExport
                    isLoading={isLoading}
                    summaryRow={<SummaryLine data={totalOfInvoices} totalOfOutStandings={totalOfOutStandings}/>}
                    columns={columns}
                    data={tableData} />
            </Panel>
        </>
    )
}

export default ServicesInvoicesSummary

const SummaryLine = ({ data, totalOfOutStandings }: any) => {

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
                    <p className={`font-bold text-right text-red-500`}>
                        {moneyFormatter(totalOfOutStandings)}
                    </p>
                </TableCell>
                <TableCell key={"434323"}>
                    <p className={`font-bold text-right text-green-700`}>
                        {moneyFormatter(data)}
                    </p>
                </TableCell>
            </TableRow>
        </>
    )
}