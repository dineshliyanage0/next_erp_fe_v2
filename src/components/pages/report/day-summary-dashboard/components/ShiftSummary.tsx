import { CustomTable } from '@/components/common/custom-table/CustomTable'
import { Panel } from '@/components/common/panel/Panel'
import { useCustomTable } from '@/components/hooks/useCustomTable'
import { useSwrKey } from '@/components/hooks/useSwrKey'
import { REPORTS } from '@/consts/methods.consts'
import { REPORT_TAGS } from '@/consts/tag.consts'
import { ColumnDef } from '@tanstack/react-table'
import { useFrappeGetCall } from 'frappe-react-hooks'
import { get } from 'lodash'
import { ArrowRightCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const ShiftSummary = ({ date }: any) => {
    const { sortHandler, linkHandler, moneyHandler, numberHandler } = useCustomTable()
    const navigate = useNavigate();

    const swrKey = useSwrKey(REPORT_TAGS.GET_SHIFT_SUMMARY_FOR_DSD, date)

    const { data, isLoading } = useFrappeGetCall(
        REPORTS.GET_SHIFT_SUMMARY_FOR_DSD,
        { date: date },
        swrKey,
        { revalidateIfStale: true }
    )

    const shiftData = get(data, 'message', [])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "pumper_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Pumper'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/pumpers/${get(ctx.row.original, 'pumper')}`)
                    }
                })
            }

        },
        {
            accessorKey: "pump_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Pump'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/pump/${get(ctx.row.original, 'pump')}`)
                    }
                })
            }
        },
        {
            accessorKey: "in_reading",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'In Reading',
                    align: 'end'
                })
            },
            cell(ctx) {
                return numberHandler({
                    context: ctx,
                    accessorKey: 'in_reading',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "out_reading",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Out Reading',
                    align: 'end'
                })
            },
            cell(ctx) {
                return numberHandler({
                    context: ctx,
                    accessorKey: 'out_reading',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "tested_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Tested Total',
                    align: 'end'
                })
            },
            cell(ctx) {
                return numberHandler({
                    context: ctx,
                    accessorKey: 'tested_total',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "invoiced_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Invoiced Total',
                })
            },
            cell(ctx) {
                return numberHandler({
                    context: ctx,
                    accessorKey: 'invoiced_total',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "cash_receivable",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Cash Receivable',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'cash_receivable',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "cash_paid",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Cash Paid',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'cash_paid',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "sales_invoice",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Sales Invoice',
                    align: 'end'
                })
            },
            cell(ctx) {
                const hasInvoice = !!ctx.row.original?.sales_invoice

                if (!hasInvoice) {
                    return (
                        <div className="flex justify-end">
                            N/A
                        </div>
                    )
                }

                return (
                    <div className="flex justify-end">
                        { }
                        {linkHandler({
                            context: ctx,
                            onClick: () => {
                                navigate(`/app/invoice/${get(ctx.row.original, 'sales_invoice')}`)
                            }
                        })}
                    </div>
                )
            }
        }
    ]

    return (
        <>
            <Panel title='Shifts for the day'>
                <div className='flex flex-col gap-3'>
                    {shiftData.length > 0 &&
                        shiftData?.map((line: any, index: any) => {
                            const tableData = get(line, 'shift_lines', [])

                            return (
                                <Panel>
                                    <div onClick={() => navigate(`/app/shift/${line?.name}`)}
                                        className='text-sm font-bold flex items-center mb-3 cursor-pointer'>
                                        <ArrowRightCircle className="h-4 min-w-4 text-orange-500" />
                                       {line?.name} ({line?.shift_period})
                                    </div>
                                    <CustomTable
                                        key={index}
                                        disableExport
                                        isLoading={isLoading}
                                        columns={columns}
                                        data={tableData} />
                                </Panel>
                            )
                        })
                    }

                    {shiftData.length == 0 &&
                        <Panel>
                            <CustomTable
                                disableExport
                                isLoading={isLoading}
                                columns={columns}
                                data={[]} />
                        </Panel>
                    }
                </div>
            </Panel>
        </>
    )
}

export default ShiftSummary