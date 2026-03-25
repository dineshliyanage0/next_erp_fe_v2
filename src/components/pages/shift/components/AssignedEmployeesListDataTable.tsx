import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormInput from "@/components/common/form-components/FormInput";
import Modal from "@/components/common/modal/Modal.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard";
import TupleCardLine from "@/components/common/tuple-card/TupleCardLine";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import useDisclosure from "@/components/hooks/useDisclosure";
import { htmlSanitizer } from "@/components/libs/libs";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { SALES_INVOICE_TAG, SHIFT_TAG } from "@/consts/tag.consts";
import { cn } from "@/lib/utils";
import { currencyFormatter, customeJsonParser, getNumber, truncateToTwoDecimals } from "@/utils/utils";
import { ColumnDef } from "@tanstack/react-table";
import { useCopyToClipboard } from "@uidotdev/usehooks";
import { useFormik } from "formik";
import { keyInvalidator, useFrappePostCall } from "frappe-react-hooks";
import { cloneDeep, get, pullAt } from "lodash";
import { Copy, MoreHorizontal, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import AssignedNewEmployeeDialog from "./AssignedNewEmployeeDialog";
import { Badge } from "@/components/ui/badge";
import { SHIFT } from "@/consts/methods.consts";
import UpdateShiftLinesDialog from "./UpdateShiftLinesDialog";

const AssignedEmployeesListDataTable = ({ isAllowEdit, isLoading, formik, mutate, isAmended, allowedToUpdateShiftAssignments }: any) => {

    const { id }: any = useParams()
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false)
    const [selectedShiftLine, setSelectedShiftLine] = useState<any>(null)
    const [copiedText, copyToClipboard] = useCopyToClipboard();
    const { sortHandler, linkHandler, moneyHandler, numberHandler } = useCustomTable()
    const assignNewEmpDisclosure = useDisclosure()
    const updateShiftLineDisclosure = useDisclosure()
    const { showConfirmationDialog } = useConfirmationDialog()

    const { call }: any = useFrappePostCall('ro_dist.api.shift.generate_sales_invoice_for_shift_line')
    const { call: closePump, loading: isClosingPump } = useFrappePostCall(SHIFT.CLOSE_PUMP)
    const { call: openPump, loading: isOpeningPump } = useFrappePostCall(SHIFT.OPEN_PUMP)

    const tableData = get(formik.values, 'shift_lines', [])

    const childFormik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            "cash_paid": Yup.number().required("Cash Paid is required"),
            "out_reading": Yup.number()
                .test('out_reading', "Out reading must be grater than InReading + InvoicedTotal + TestedTotal", function (value: any) {
                    const inReading = getNumber(this.resolve(Yup.ref('in_reading')));
                    const invoicedTotal = getNumber(this.resolve(Yup.ref('invoiced_total')));
                    const testedTotal = getNumber(this.resolve(Yup.ref('tested_total')));
                    const expectedOutReading = (invoicedTotal || testedTotal) ? (inReading + invoicedTotal + testedTotal) : inReading

                    return getNumber(value) >= truncateToTwoDecimals(expectedOutReading)
                }),
            interim_allocation: Yup.number()
                .test('max', 'Interim Allocation cannot exceed Interim Balance and initially allocated interim allocation', function (value) {
                    const interimBalance = getNumber(this.resolve(Yup.ref('interim_balance')));
                    const originalInterimAllocation = getNumber(this.resolve(Yup.ref('original_interim_allocation')));
                    return getNumber(value) <= (interimBalance + originalInterimAllocation);
                })
        }),
        onSubmit: async (values: any) => {
            let index = get(values, 'index')
            let clonedValues = cloneDeep(get(formik.values, 'shift_lines'))
            clonedValues[index] = values
            formik.setFieldValue('shift_lines', clonedValues)
            childFormik.resetForm()
            formik.submitForm()
            setIsOpen(false)
            keyInvalidator([SHIFT_TAG.GET_PUMP_SUMMARY, SHIFT_TAG.GET_PUMP_WISE_SALES_INVOICES, SHIFT_TAG.GET_PUMP_WISE_TUPLE_CARD_VALUES])
        }
    })

    const inReading = getNumber(get(childFormik.values, 'in_reading'))
    const outReading = getNumber(get(childFormik.values, 'out_reading'))
    const pumpTotal = getNumber(get(childFormik.values, 'pump_total'))
    const testedTotal = getNumber(get(childFormik.values, 'tested_total'))
    const rate = truncateToTwoDecimals(getNumber(get(childFormik.values, 'price_list_rate')))
    const invoicedTotal = getNumber(get(childFormik.values, 'invoiced_total'))

    const interimBalance = getNumber(get(childFormik, "values.interim_balance", 0))
    const interimAllocation = getNumber(get(childFormik, "values.interim_allocation", 0))
    const originalInterimAllocation = getNumber(get(childFormik, "values.original_interim_allocation", 0))

    const cashPayable = getNumber(get(childFormik, "values.cash_payable", 0))
    const cashPaid = getNumber(get(childFormik, "values.cash_paid", 0))

    const cashPayableAndCashPaidDiff = cashPayable - cashPaid;
    const expectedOutReading = truncateToTwoDecimals((invoicedTotal || testedTotal) ? (inReading + invoicedTotal + testedTotal) : inReading)
    const allowGenerateShiftInvoice = outReading && (outReading >= expectedOutReading) && get(childFormik, "values.cash_paid") > 0

    useEffect(() => {
        const pump_total = ((outReading && outReading > inReading ? outReading : inReading) - inReading).toFixed(2)
        childFormik.setFieldValue('pump_total', pump_total)
    }, [inReading, outReading, isOpen])

    useEffect(() => {
        const testingAmount = testedTotal * rate
        childFormik.setFieldValue('testing_amount', testingAmount)
    }, [testedTotal, isOpen])

    useEffect(() => {
        const cashPaid = (((pumpTotal - (testedTotal + invoicedTotal)) * rate) - interimAllocation).toFixed(2)
        childFormik.setFieldValue('cash_payable', cashPaid)
    }, [invoicedTotal, testedTotal, pumpTotal, interimAllocation, isOpen])

    useEffect(() => {
        copyToClipboard("0")
    }, [isOpen])

    useEffect(() => {
        if (isOpen) childFormik.setFieldValue('cash_paid', cashPayable)
    }, [cashPayable])

    const resetCashPaid = () => {
        // childFormik.setFieldValue('cash_paid', "")
    }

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
        },
        ...isAllowEdit ? [{
            id: "actions",
            enableHiding: false,
            header(ctx: any) {
                return (
                    <div className={'float-end'}>
                        Actions
                    </div >
                )
            },
            cell: (ctx: any) => {
                return (
                    <div className="float-end">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-4 w-6 p-0">
                                    <span className="sr-only">Open menu</span>
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>

                                <DropdownMenuItem
                                    disabled={ctx.row.original.sales_invoice}
                                    onClick={async () => {
                                        try {
                                            const res = await mutate()
                                            const data = get(res, 'message', {})

                                            const index = (get(data, "shift_lines", []) as Array<any>).findIndex((line: any) => line.name == ctx.row.original.name)

                                            let values = { ...get(data, ["shift_lines", index]), index, }
                                            childFormik.setValues(values)
                                            setIsOpen(true)
                                        } catch (error) {
                                            toast.error("ERROR: CL-ER")
                                        }
                                    }}
                                >
                                    Edit
                                </DropdownMenuItem>
                                {allowedToUpdateShiftAssignments ? <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        disabled={ctx.row.original.sales_invoice || ctx.row.original.line_status !== 'Open'}
                                        onClick={async () => {
                                            try {
                                                const res = await mutate()
                                                const data = get(res, 'message', {})

                                                const index = (get(data, "shift_lines", []) as Array<any>).findIndex((line: any) => line.name == ctx.row.original.name)

                                                let values = { ...get(data, ["shift_lines", index]), index, }

                                                setSelectedShiftLine(values);
                                                updateShiftLineDisclosure.onOpen();

                                            } catch (error) {
                                                toast.error("ERROR: CL-ER")
                                            }
                                        }}
                                    >
                                        Update Shift Line
                                    </DropdownMenuItem>
                                </> : <></>}
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    disabled={!ctx.row.original.sales_invoice}
                                    onClick={() => {
                                        const row = ctx.row.original
                                        const invoiceNumber = row.sales_invoice
                                        if (invoiceNumber)
                                            navigate(`/app/invoice/${invoiceNumber}`)
                                        else
                                            toast.info('No invoice available')
                                    }}>
                                    View Invoice {ctx.row.original.sales_invoice}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    disabled={ctx.row.original.sales_invoice || isAmended}
                                    onClick={() => {
                                        showConfirmationDialog({
                                            onConfirm: () => {
                                                let clonedValues = cloneDeep(get(formik.values, 'shift_lines'))
                                                const intAllocation = getNumber(get(clonedValues, [ctx.row.index, 'interim_allocation'], 0))

                                                if (intAllocation > 0) {
                                                    toast.error('Cannot delete shift line with interim allocation')
                                                    return
                                                }

                                                if (get(clonedValues, [ctx.row.index, 'interim_payment_id'])) {
                                                    toast.error('Cannot delete shift line associated with interim payment')
                                                    return
                                                }

                                                pullAt(clonedValues, ctx.row.index)
                                                formik.setFieldValue('shift_lines', clonedValues)
                                                formik.submitForm()
                                            },
                                            title: 'Delete Line',
                                            description: "Are you sure you want to delete the line?"
                                        })
                                    }}>
                                    Delete
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                )
            }
        }] : [],
    ]

    const generateShiftInvoice = async () => {
        await childFormik.submitForm()
        if (childFormik.isValid) {
            showConfirmationDialog({
                onConfirm: () => {
                    toast.promise(call({ ...childFormik.values, shift: id }), {
                        loading: 'Generating...',
                        error: (error: any) => {
                            const serverMessages = get(error, '_server_messages', {})
                            const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                            const message = customeJsonParser(jsonParsedServerMessage[0], '')
                            return htmlSanitizer(message?.message || error.message || "An error occurred")
                        },
                        success(_response: any) {
                            keyInvalidator(['shift-sales-invoices' + id, 'shift' + id, SALES_INVOICE_TAG.LIST, SHIFT_TAG.GET_PUMP_SUMMARY, SHIFT_TAG.GET_PUMP_WISE_SALES_INVOICES])
                            setIsOpen(false)
                            return "Shift invoice generated successfully.";
                        },
                    })
                },
                title: 'Generate Sales Invoice',
                description: "Are you sure, You want to generate shift invoice?"
            })
        }
    }

    const onCashPayableCopy = () => {
        copyToClipboard(cashPayable.toString())
        childFormik.setFieldValue('cash_paid', getNumber(cashPayable))
    }

    const payableCopyElement = (
        <div onClick={onCashPayableCopy}>
            <Copy className="!ms-2 !h-4 cursor-pointer text-gray-600" />
        </div>
    )

    const onClosePump = () => {
        showConfirmationDialog({
            title: "Confirmation Required",
            description: "Are you sure, You want to close pump?",
            onConfirm: () => {
                toast.promise(closePump({ "id": childFormik.values["name"] }), {
                    loading: 'Closing pump...',
                    error: (error: any) => {
                        const serverMessages = get(error, '_server_messages', {})
                        const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                        const message = customeJsonParser(jsonParsedServerMessage[0], '')
                        return htmlSanitizer(message?.message || error.message || "An error occurred")
                    },
                    success(_response: any) {
                        keyInvalidator(['shift-sales-invoices' + id, 'shift' + id, SALES_INVOICE_TAG.LIST, SHIFT_TAG.GET_PUMP_SUMMARY, SHIFT_TAG.GET_PUMP_WISE_SALES_INVOICES])
                        setIsOpen(false)
                        return "Pump closed successfully.";
                    },
                })
            }
        })
    }

    const onOpenPump = () => {
        showConfirmationDialog({
            title: "Confirmation Required",
            description: "Are you sure, You want to open this pump?",
            onConfirm: () => {
                toast.promise(openPump({ "id": childFormik.values["name"] }), {
                    loading: 'Opening pump...',
                    error: (error: any) => {
                        const serverMessages = get(error, '_server_messages', {})
                        const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                        const message = customeJsonParser(jsonParsedServerMessage[0], '')
                        return htmlSanitizer(message?.message || error.message || "An error occurred")
                    },
                    success(_response: any) {
                        keyInvalidator(['shift-sales-invoices' + id, 'shift' + id, SALES_INVOICE_TAG.LIST, SHIFT_TAG.GET_PUMP_SUMMARY, SHIFT_TAG.GET_PUMP_WISE_SALES_INVOICES])
                        setIsOpen(false)
                        return "Pump opened successfully.";
                    },
                })
            }
        })
    }

    return (
        <>
            <AssignedNewEmployeeDialog disclosure={assignNewEmpDisclosure} shift={id} />
            <UpdateShiftLinesDialog disclosure={updateShiftLineDisclosure} shiftLine={selectedShiftLine} shift={id} />

            <div>
                <div className={cn("flex justify-end w-full gap-3 -mt-7", !isAllowEdit && "cursor-not-allowed")}>
                    <Button size={"sm"} className={"flex gap-2 pl-2"} variant="outline" disabled={!isAllowEdit || isAmended}
                        onClick={assignNewEmpDisclosure.onOpen}>
                        <Plus className="h-4" /> Add Line
                    </Button>
                </div>
                <CustomTable disableExport isLoading={isLoading} searchable={false} showColumnFilters={false} selection={false}
                    columns={columns} data={tableData} />
            </div>

            <Modal
                className="max-w-[640px]"
                modalDialogTrigger={false}
                isOpen={isOpen}
                onOpen={setIsOpen}
                titleRender={(
                    <div className="flex items-center gap-3">
                        <p>Shift Assignment Line</p>
                        {childFormik.values?.line_status === "Closed" && <Badge variant={"destructive"}>Pump Closed</Badge>}
                    </div>
                )}
                customSecondaryFooter={(
                    <div className="flex items-center gap-3">
                        <Button disabled={!allowGenerateShiftInvoice || isClosingPump || isOpeningPump} onClick={generateShiftInvoice}>Generate Shift Invoice</Button>
                        {(childFormik.values?.line_status != "Closed" && !isAmended && childFormik.values?.cash_paid == 0) && (
                            <Button disabled={isClosingPump || isOpeningPump} variant={"destructive"} onClick={onClosePump}>
                                Close Pump
                            </Button>
                        )}
                        {(childFormik.values?.manually_closed == 1) && (
                            <Button disabled={isClosingPump || isOpeningPump} variant={"outline"} onClick={onOpenPump}>
                                Open Pump
                            </Button>
                        )}
                    </div>
                )}
                primaryAction={childFormik.submitForm}>

                <div>
                    <div className="grid grid-cols-2 gap-3">
                        <TupleCard>
                            <TupleCardLine valueClassName="!text-end" valuePosition="end" title="Pumper" value={childFormik.values.pumper_name} />
                            <TupleCardLine valueClassName="!text-end" valuePosition="end" title="Pump" value={childFormik.values.pump_name} />
                            <TupleCardLine valueClassName="!text-end" valuePosition="end" title="Item Name" value={childFormik.values.item_name} />
                            <TupleCardLine valuePosition="end" title="Rate" value={currencyFormatter(rate)} />
                        </TupleCard>

                        <TupleCard>
                            <TupleCardLine valuePosition="end" title="In Reading" value={`${inReading}`} />
                            <TupleCardLine valuePosition="end" title="Pumped Total" value={`${pumpTotal}L`} />
                            <TupleCardLine valuePosition="end" title="Invoiced Total" value={`${invoicedTotal}L`} />
                            <TupleCardLine valuePosition="end" title="Testing Amount" value={`${testedTotal}L`} />
                        </TupleCard>
                    </div>

                    {(interimBalance > 0 || originalInterimAllocation) ? (
                        <TupleCard>
                            <TupleCardLine valuePosition="end" title="Interim Balance" value={currencyFormatter(interimBalance)} />
                            <TupleCardLine valuePosition="end" title="Interim Allocation" value={currencyFormatter(originalInterimAllocation)} />
                        </TupleCard>
                    ) : null}

                    <TupleCard className="bg-yellow-100">
                        <TupleCardLine suffixRender={cashPayable > 0 ? payableCopyElement : null} valuePosition="end" title="Total Receivable" value={currencyFormatter(cashPayable)} />
                    </TupleCard>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <FormInput
                        onChange={resetCashPaid}
                        type="number"
                        isDisabled={isAmended || childFormik.values.line_status == "Closed" || isClosingPump || isOpeningPump}
                        label="Out Reading"
                        name="out_reading"
                        formik={childFormik}
                        isRequired />
                    <FormInput
                        onChange={resetCashPaid}
                        type="number"
                        isDisabled={isAmended || childFormik.values.line_status == "Closed" || isClosingPump || isOpeningPump}
                        max={pumpTotal}
                        label="Tested Total"
                        name="tested_total"
                        formik={childFormik} />

                    {(interimBalance > 0 || originalInterimAllocation) ? <FormInput type="number" label="Interim Allocation" name="interim_allocation" formik={childFormik} /> : null}

                    <FormInput
                        isDisabled
                        type="number"
                        label="Total Receivable"
                        name="cash_paid"
                        formik={childFormik}
                        isRequired />
                </div>

                {/* Message */}
                {cashPaid ? (
                    cashPayableAndCashPaidDiff > 0 ?
                        (
                            <div className="mb-3 bg-red-100 rounded-md p-2">
                                <span
                                    className="text-sm text-red-600">{`There is a shortfall of Rs ${currencyFormatter(cashPayableAndCashPaidDiff)}`}</span>

                            </div>
                        ) : cashPayableAndCashPaidDiff !== 0 ?
                            (
                                <div className="bg-red-100 rounded-md p-2">
                                    <span
                                        className="-mt-6 text-sm text-red-600">{`Please review the entered values. An additional amount of  ${currencyFormatter(Math.abs(cashPayableAndCashPaidDiff))} has been received compared to the expected amount`}</span>
                                </div>
                            )
                            : <></>
                ) : null
                }
            </Modal>
        </>
    )
}

export default AssignedEmployeesListDataTable