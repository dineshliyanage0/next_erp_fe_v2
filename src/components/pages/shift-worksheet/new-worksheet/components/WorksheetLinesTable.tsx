import { CustomTable } from "@/components/common/custom-table/CustomTable"
import { useCustomTable } from "@/components/hooks/useCustomTable"
import useDisclosureState from "@/components/hooks/useDisclosureState"
import { TableCell, TableRow } from "@/components/ui/table"
import { currencyFormatter, stringIsEmpty } from "@/utils/utils"
import { ColumnDef } from "@tanstack/react-table"
import { FormikProps } from "formik"
import { cloneDeep, get } from "lodash"
import { useEffect, useState } from "react"
import EditWorksheetLineModal from "./EditWorksheetLineModal"

const WorksheetLinesTable = ({ parentFormik }: { parentFormik: FormikProps<any>}) => {
    const { actionHandler, sortHandler } = useCustomTable()
    const tableLines: any = get(parentFormik, 'values.shift_worksheet_lines', [])
    const editLineDisclosure = useDisclosureState()

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Mode of Payment'
                })
            },
        },
        {
            accessorKey: "customer_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Customer'
                })
            },
        },
        {
            accessorKey: "remarks",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Remarks'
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
                    align: 'end',
                    text: 'Total'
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
                            parentFormik.setFieldValue('shift_worksheet_lines', items)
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

            <EditWorksheetLineModal disclosure={editLineDisclosure} parentFormik={parentFormik} />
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