import { CustomTable } from "@/components/common/custom-table/CustomTable";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import useDisclosureState from "@/components/hooks/useDisclosureState";
import useIsLoading from "@/components/hooks/useIsLoading";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { htmlSanitizer } from "@/components/libs/libs";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { TableRow, TableCell } from "@/components/ui/table";
import { WORKSHEET } from "@/consts/methods.consts";
import { WORKSHEET_TAG } from "@/consts/tag.consts";
import { customeJsonParser } from "@/utils/utils";
import { DialogDescription } from "@radix-ui/react-dialog";
import { ColumnDef } from "@tanstack/react-table";
import { keyInvalidator, useFrappeGetCall, useFrappePostCall } from "frappe-react-hooks";
import { get, size } from "lodash";
import { LoaderIcon, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";


const WorksheetDataTable = ({ shiftDocstatus }: any) => {
    const { id } = useParams()
    const navigate = useNavigate()
    const { showConfirmationDialog } = useConfirmationDialog()
    const { sortHandler, linkHandler, moneyHandler, actionHandler } = useCustomTable()
    const swrKey = useSwrKey(WORKSHEET_TAG.SHIFT_WS_LIST, [id])
    const { isOpen, setIsOpen, onOpen, onClose, state }: any = useDisclosureState()

    const { data: _data, isLoading, isValidating } = useFrappeGetCall(WORKSHEET.GET_SHIFT_WORKSHEETS, { shift: id }, swrKey)
    const { call, loading } = useFrappePostCall(WORKSHEET.REMOVE_ASSIGN_WORKSHEET)

    const data = get(_data, "message", []) || []
    const isPageLoading = useIsLoading(isLoading, isValidating)

    const removeWorksheet = (ws_id: any) => {

        showConfirmationDialog({
            onConfirm: () => {

                toast.promise(call({ id: ws_id }), {
                    loading: 'Updating',
                    error: (error: any) => {
                        const serverMessages = get(error, '_server_messages', {})
                        const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                        const message = customeJsonParser(jsonParsedServerMessage, '')

                        return htmlSanitizer(message?.message || error.message || "An error occurred");
                    },
                    success() {
                        keyInvalidator([WORKSHEET_TAG.LIST, WORKSHEET_TAG.ASSIGN_WORKSHEET_LIST_TABLE, WORKSHEET_TAG.VIEW, WORKSHEET_TAG.SHIFT_WS_LIST])
                        onClose()
                        return "Worksheets removed successfully";
                    },
                });
            },
            title: 'remove worksheets',
            description: "Are you sure you want to remove this worksheets?"
        })

    }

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
                        navigate(`/app/shift-worksheet/${ctx.row.original.name}`)
                    }
                })
            }
        },
        {
            accessorKey: "pumper_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Pumper Name'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/pumpers/${ctx.row.original.pumper}`)
                    }
                })
            }
        },
        {
            accessorKey: "pumped_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Pumped Total'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    accessorKey: 'pumped_total',
                    context: ctx,
                    align: 'end',

                })
            }
        },
        {
            accessorKey: "cash",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Cash Total'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    accessorKey: 'cash',
                    context: ctx,
                    align: 'end',

                })
            }
        },
        {
            accessorKey: "credit",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Credit Total'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    accessorKey: 'credit',
                    context: ctx,
                    align: 'end',

                })
            }
        },
        {
            accessorKey: "bulk",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Bulk Total'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    accessorKey: 'bulk',
                    context: ctx,
                    align: 'end',

                })
            }
        },
        {
            accessorKey: "net_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Net Amount'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    accessorKey: 'net_amount',
                    context: ctx,
                    align: 'end',

                })
            }
        },
        {
            accessorKey: "receivable",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Total Receivable'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    accessorKey: 'receivable',
                    context: ctx,
                    align: 'end',

                })
            }
        }
    ]

    return (
        <>
            {/* <div className={"flex justify-end w-full gap-3 -mt-7"}>
                <Button disabled={loading || shiftDocstatus} size={"sm"} className={"flex gap-2 pl-2"} variant="outline"
                    onClick={() => { onOpen() }}>
                    <Plus className="h-4" /> Assign Worksheet
                </Button>
            </div> */}
            <CustomTable
                showColumnFilters={false}
                searchable={false}
                summaryRow={<SummaryLine tableData={data} />}
                isLoading={isPageLoading || loading}
                columns={columns}
                data={data || []} />
            {/* <AssignWorksheetsModal assigedWorkSheets={data} isOpen={isOpen} onOpen={onOpen} onClose={onClose} /> */}
        </>
    )
}

export default WorksheetDataTable


const AssignWorksheetsModal = ({ assignedWorkSheets = [], isOpen, onOpen, onClose }: any) => {

    const { id } = useParams()
    const navigate = useNavigate()
    const [selectedRows, setSelectedRows]: any = useState([])
    const { showConfirmationDialog } = useConfirmationDialog()
    const { sortHandler, linkHandler, moneyHandler, cellHandler, actionHandler } = useCustomTable()

    const swrKey = useSwrKey(WORKSHEET_TAG.ASSIGN_WORKSHEET_LIST_TABLE, [isOpen])

    const { data: _data, isLoading, isValidating } = useFrappeGetCall(WORKSHEET.GET_WORKSHEETS_FOR_ASSIGN, { shift: id }, swrKey, { revalidateIfStale: true })
    const { call, loading: creating }: any = useFrappePostCall(WORKSHEET.BULK_ASSIGN_WORKSHEET)

    const data = get(_data, 'message', [])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: "start",
                    text: 'ID',
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    align: "start",
                    accessorKey: 'name'
                })
            }
        },
        {
            accessorKey: "pumper_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: "start",
                    text: 'Pumper Name'
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    align: "start",
                    accessorKey: 'pumper_name'
                })
            }
        },
        {
            accessorKey: "posting_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: "end",
                    text: 'Posting Date'
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    align: "end",
                    accessorKey: 'posting_date'
                })
            }
        }

    ]


    const onSelectionHandler = (items: any) => {
        setSelectedRows(items)
    }

    const onSubmitHandler = () => {
        if (size(selectedRows) <= 0) {
            toast.warning('Please select at least one pumper')
        }

        showConfirmationDialog({
            onConfirm: () => {
                const modifiedValues: any = selectedRows.map((item: any) => item.original.name)

                toast.promise(call({ lines: modifiedValues, shift: id }), {
                    loading: 'Processing',
                    error: (error: any) => {
                        const serverMessages = get(error, '_server_messages', {})
                        const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                        const message = customeJsonParser(jsonParsedServerMessage, '')

                        return htmlSanitizer(message?.message || error.message || "An error occurred");
                    },
                    success() {
                        keyInvalidator([WORKSHEET_TAG.LIST, WORKSHEET_TAG.ASSIGN_WORKSHEET_LIST_TABLE, WORKSHEET_TAG.VIEW, WORKSHEET_TAG.SHIFT_WS_LIST])
                        onClose()
                        return "Worksheets assigned successfully";
                    },
                });
            },
            title: 'Assign worksheets',
            description: "Are you sure you want to assign selected worksheets?"
        })


    }

    return (
        <Dialog open={isOpen} onOpenChange={onOpen}>
            <DialogContent className="max-w-[600px] ">
                <DialogHeader>
                    <DialogTitle>Assign Worksheets</DialogTitle>
                    <DialogDescription>
                        Assign worksheets to the current Shift
                    </DialogDescription>
                </DialogHeader>

                <div className="max-h-[500px] overflow-y-auto">
                    <CustomTable
                        showColumnFilters={false}
                        selection
                        setSelectedRows={onSelectionHandler}
                        searchable={false}
                        isLoading={isLoading || isValidating}
                        columns={columns}
                        data={data || []} />
                </div>

                <DialogFooter className="gap-1">
                    <Button onClick={onClose} variant={'secondary'}
                        type="submit">Cancel</Button>
                    <Button onClick={onSubmitHandler} className="flex gap-2" type="submit">
                        {creating && <LoaderIcon className="animate-spin" />}
                        Assign
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

const SummaryLine = ({ tableData = [] }: any) => {
    const [lineSummary, setLineSummary]: any = useState(
        {
            "pumpedTotal": 0,
            "cash": 0,
            "credit": 0,
            "bulk": 0,
            "netAmountTotal": 0,
            "receivableTotal": 0
        }
    )

    const moneyFormatter = (amount: any) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "LKR",
        }).format(amount)
    }

    useEffect(() => {

        let pumpedTotal = 0
        let cash = 0
        let credit = 0
        let bulk = 0
        let netAmountTotal = 0
        let receivableTotal = 0


        tableData.forEach((item: any) => {
            cash += item.cash
            credit += item.credit
            bulk += item.bulk
            pumpedTotal += item.pumped_total
            netAmountTotal += item.net_amount
            receivableTotal += item.receivable
        });

        let cashTotal: any = parseFloat(`${cash}`)
        let creditTotal: any = parseFloat(`${credit}`)
        let bulkTotal: any = parseFloat(`${bulk}`)
        let _pumpedTotal: any = parseFloat(`${pumpedTotal}`)
        let _netAmountTotal: any = parseFloat(`${netAmountTotal}`)
        let _receivableTotal: any = parseFloat(`${receivableTotal}`)

        cashTotal = moneyFormatter(cashTotal)
        creditTotal = moneyFormatter(creditTotal)
        bulkTotal = moneyFormatter(bulkTotal)
        _pumpedTotal = moneyFormatter(_pumpedTotal)
        _netAmountTotal = moneyFormatter(_netAmountTotal)
        _receivableTotal = moneyFormatter(_receivableTotal)

        setLineSummary({
            "cash_total": cashTotal,
            "credit_total": creditTotal,
            "bulk_total": bulkTotal,
            "pumped_total": _pumpedTotal,
            "net_amount_total": _netAmountTotal,
            "receivable_total": _receivableTotal

        })

    }, [JSON.stringify(tableData)])

    return (<TableRow>
        <TableCell colSpan={2} key={"12jnj"}>
            <p className="font-bold"> Total</p>
        </TableCell>
        <TableCell key={"434323"}>
            <p className={`font-bold text-right`}>{get(lineSummary, 'pumped_total', 0)}</p>
        </TableCell>
        <TableCell key={"434323"}>
            <p className={`font-bold text-right`}>{get(lineSummary, 'cash_total', 0)}</p>
        </TableCell>
        <TableCell key={"434323"}>
            <p className={`font-bold text-right`}>{get(lineSummary, 'credit_total', 0)}</p>
        </TableCell>
        <TableCell key={"434323"}>
            <p className={`font-bold text-right`}>{get(lineSummary, 'bulk_total', 0)}</p>
        </TableCell>
        <TableCell key={"434323"}>
            <p className={`font-bold text-right`}>{get(lineSummary, 'net_amount_total', 0)}</p>
        </TableCell>
        <TableCell key={"434323"}>
            <p className={`font-bold text-right`}>{get(lineSummary, 'receivable_total', 0)}</p>
        </TableCell>
    </TableRow>)
}