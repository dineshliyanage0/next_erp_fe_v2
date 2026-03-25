import { CustomTable } from "@/components/common/custom-table/CustomTable"
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog"
import { useCustomTable } from "@/components/hooks/useCustomTable"
import { WORKSHEET_TAG } from "@/consts/tag.consts"
import { currencyFormatter, customeJsonParser, stringIsEmpty } from "@/utils/utils"
import { ColumnDef } from "@tanstack/react-table"
import { keyInvalidator, useFrappeUpdateDoc } from "frappe-react-hooks"
import { cloneDeep, get } from "lodash"
import { toast } from "sonner"
import EditWorksheetLineModal from "./EditWorksheetLineModal"
import useDisclosureState from "@/components/hooks/useDisclosureState"
import { TableRow, TableCell } from "@/components/ui/table"
import { useState, useEffect } from "react"

const WorksheetLinesTable = ({ lines, docstatus, id, swrKey }: any) => {
    const { actionHandler, sortHandler } = useCustomTable()
    const { showConfirmationDialog } = useConfirmationDialog();
    const { updateDoc, loading: updating } = useFrappeUpdateDoc()
    const editLineDisclosure = useDisclosureState()

    const onDeleteHandler = (lines: any) => {
        toast.promise(updateDoc('Shift Worksheet', id, { shift_worksheet_lines: lines }), {
            loading: 'Updating...',
            error: (error: any) => {
                const serverMessages = get(error, '_server_messages', {})
                const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                const message = customeJsonParser(jsonParsedServerMessage[0], '')
                return message?.message || error.message || "An error occurred";
            },
            success(response) {
                keyInvalidator([swrKey, WORKSHEET_TAG.SHIFT_WS_LIST])
                return "Worksheet line has been removed successfully.";
            },
            finally() {
                return
            },
        });
    }

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Mode of Payments',
                })
            },
        },
        {
            accessorKey: "customer_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Customer',
                })
            },
        },
        {
            accessorKey: "remarks",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Remark',
                })
            },
            cell(ctx: any) {
                return (
                    stringIsEmpty(ctx.getValue())
                )
            }
        },
        {
            accessorKey: "total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: "end",
                    text: 'Total',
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
                isLoading={updating}
                searchable={false}
                showColumnFilters={false}
                columns={columns}
                data={lines}
                pagination={false}
            />
            <EditWorksheetLineModal disclosure={editLineDisclosure} id={id} swrKey={swrKey} />
        </>
    )
}
export default WorksheetLinesTable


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
            total += +item.total
        });

        let _total: any = parseFloat(`${total}`)

        _total = moneyFormatter(_total)

        setLineSummary({
            "total": _total,
        })

    }, [JSON.stringify(tableData)])

    return (
        <TableRow>
            <TableCell colSpan={3} key={"12jnj"}>
                <p className="font-bold"> Total</p>
            </TableCell>
            <TableCell key={"323hgh"}>
                <p className="font-bold text-green-700 text-right">{get(lineSummary, 'total', 0)}</p>
            </TableCell>
        </TableRow>)
}