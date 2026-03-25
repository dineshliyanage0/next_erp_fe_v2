import { CustomTable } from "@/components/common/custom-table/CustomTable"
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog"
import { useCustomTable } from "@/components/hooks/useCustomTable"
import useDisclosureState from "@/components/hooks/useDisclosureState"
import { TableCell, TableRow } from "@/components/ui/table"
import { WORKSHEET_TAG } from "@/consts/tag.consts"
import { currencyFormatter, frappeErrorHandler } from "@/utils/utils"
import { ColumnDef } from "@tanstack/react-table"
import { keyInvalidator, useFrappeUpdateDoc } from "frappe-react-hooks"
import { cloneDeep, get } from "lodash"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import EditPumpAssignLineModal from "./EditPumpAssignLineModal"

const PumpAssignmentsTable = ({ docstatus, lines, swrKey, id, postingDate }: any) => {
    const { sortHandler, linkHandler, moneyHandler, actionHandler, numberHandler } = useCustomTable()
    const navigate = useNavigate();
    const { showConfirmationDialog } = useConfirmationDialog();
    const { updateDoc, loading: updating } = useFrappeUpdateDoc()
    const editLineDisclosure = useDisclosureState()

    const onDeleteHandler = (lines: any) => {
        toast.promise(updateDoc('Shift Worksheet', id, { worksheet_pump_assignment: lines }), {
            loading: 'Updating...',
            error: (error: any) => {
                return frappeErrorHandler(error)
            },
            success(response) {
                keyInvalidator([swrKey, WORKSHEET_TAG.SHIFT_WS_LIST])
                return "Pump assignment line has been removed successfully.";
            },
            finally() {
                return
            },
        });
    }

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "pump",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Pump Code'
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
            accessorKey: "pump_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Pump Name'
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
            accessorKey: "tested_qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Tested Quantity',
                    align: 'end'
                })
            },
            cell(ctx: any) {
                return numberHandler({
                    context: ctx,
                    accessorKey: 'tested_qty',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "pumped_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Pumped Quantity',
                    align: 'end'
                })
            },
            cell(ctx: any) {
                return numberHandler({
                    context: ctx,
                    accessorKey: 'pumped_total',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "rate_after_tax",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Rate',
                    align: 'end'
                })
            },
            cell(ctx: any) {
                const value = currencyFormatter(ctx.getValue())
                return (
                    <div className="flex justify-end">
                        {value}
                    </div>
                )
            }
        },
        {
            accessorKey: "line_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Line Total',
                    align: 'end'
                })
            },
            cell(ctx: any) {
                const value = currencyFormatter(ctx.getValue())
                return (
                    <div className="flex justify-end">
                        {value}
                    </div>
                )
            }
        },
        ...docstatus == 0 ? [{
            id: "actions",
            header(ctx: any) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Actions'
                })
            },
            cell(ctx: any) {
                const cell = actionHandler([
                    {
                        text: "Edit",
                        onClick: () => {
                            editLineDisclosure.onOpen({
                                lines,
                                selectedLine: ctx.row.original

                            })
                        },
                    },
                    {
                        text: "Delete",
                        onClick: () => {
                            let items = cloneDeep(lines)
                            const index = ctx.row.index
                            items.splice(index, 1)
                            showConfirmationDialog({
                                title: "Remove worksheet line",
                                description: "Are you sure you want to remove this line?",
                                onConfirm: () => { onDeleteHandler(items) }
                            })

                        }
                    },
                ])
                return (
                    <div className="flex justify-end">
                        {cell}
                    </div>
                )
            }
        }] : []
    ]

    return (
        <>
            <CustomTable
                summaryRow={<SummaryLine tableData={lines} />}
                isLoading={false}
                searchable={false}
                showColumnFilters={false}
                columns={columns}
                data={lines}
                pagination={false}
            />
            <EditPumpAssignLineModal disclosure={editLineDisclosure} id={id} swrKey={swrKey} postingDate={postingDate} />
        </>
    )
}
export default PumpAssignmentsTable


const SummaryLine = ({ tableData = [] }: any) => {
    const [lineSummary, setLineSummary]: any = useState({ "total": 0 })
    const moneyFormatter = (amount: any) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "LKR",
        }).format(amount)
    }

    useEffect(() => {
        let total = 0;

        tableData.forEach((item: any) => {
            total += +item.line_total
        });

        let _total: any = parseFloat(`${total}`)

        _total = moneyFormatter(_total)

        setLineSummary({
            "total": _total,
        })

    }, [JSON.stringify(tableData)])

    return (
        <TableRow>
            <TableCell colSpan={7} key={"12jnj"}>
                <p className="font-bold"> Total</p>
            </TableCell>
            <TableCell key={"323hgh"}>
                <p className="font-bold text-green-700 text-right">{get(lineSummary, 'total', 0)}</p>
            </TableCell>
        </TableRow>)
}