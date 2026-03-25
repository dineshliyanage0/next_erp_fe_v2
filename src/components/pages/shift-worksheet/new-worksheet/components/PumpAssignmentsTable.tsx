import { CustomTable } from "@/components/common/custom-table/CustomTable"
import { useCustomTable } from "@/components/hooks/useCustomTable"
import useDisclosureState from "@/components/hooks/useDisclosureState"
import { TableCell, TableRow } from "@/components/ui/table"
import { currencyFormatter } from "@/utils/utils"
import { ColumnDef } from "@tanstack/react-table"
import { FormikProps } from "formik"
import { cloneDeep, get } from "lodash"
import { useEffect, useState } from "react"
import EditPumpLineModal from "./EditPumpLineModal"

const PumpAssignmentsTable = ({ parentFormik, postingDate }: { parentFormik: FormikProps<any>, postingDate: any }) => {
    const { actionHandler, sortHandler, numberHandler } = useCustomTable()
    const tableLines: any = get(parentFormik, 'values.worksheet_pump_assignment', [])
    const editLineDisclosure = useDisclosureState()

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "pump",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Pump Code'
                })
            },
        },
        {
            accessorKey: "pump_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Pump Name'
                })
            },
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
            cell(ctx: any) {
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
            cell(ctx: any) {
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
        {
            id: "actions",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Actions'
                })
            },
            cell(ctx) {
                const cell = actionHandler([
                    {
                        text: "Edit",
                        onClick: () => {
                            let line: any = ctx.row.original
                            const index = ctx.row.index
                            editLineDisclosure.onOpen({ "selectedLine": line, "lines": tableLines, index })
                        }
                    },
                    {
                        text: "Delete",
                        onClick: () => {
                            let items = cloneDeep(tableLines)
                            const index = ctx.row.index
                            items.splice(index, 1);
                            parentFormik.setFieldValue('worksheet_pump_assignment', items)
                        }
                    }
                ])
                return (
                    <div className="flex justify-end">
                        {cell}
                    </div>
                )
            }
        },
    ]

    return (
        <>
            <CustomTable
                summaryRow={<SummaryLine tableData={tableLines} />}
                isLoading={false}
                searchable={false}
                showColumnFilters={false}
                columns={columns}
                data={tableLines} pagination={false}
            />
            <EditPumpLineModal disclosure={editLineDisclosure} parentFormik={parentFormik} postingDate={postingDate} />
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