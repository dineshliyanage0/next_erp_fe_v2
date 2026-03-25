import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import useDisclosureState from "@/components/hooks/useDisclosureState";
import { TableCell, TableRow } from "@/components/ui/table";
import { ColumnDef } from "@tanstack/react-table";
import { keyInvalidator, useFrappeUpdateDoc } from "frappe-react-hooks";
import { cloneDeep, get } from "lodash";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import EditOtherSalesLineModal from "./EditOtherSalesLineModal";
import { currencyFormatter, frappeErrorHandler } from "@/utils/utils";
import { WORKSHEET_TAG } from "@/consts/tag.consts";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import { useNavigate } from "react-router-dom";

const OtherSalesLinesTable = ({ parentFormik, id, swrKey }: any) => {
    const { sortHandler, linkHandler, moneyHandler, actionHandler, cellHandler } = useCustomTable()
    const { updateDoc, loading: updating } = useFrappeUpdateDoc()
    const { showConfirmationDialog } = useConfirmationDialog();
    const editLineDisclosure = useDisclosureState()
    const tableData = get(parentFormik, 'values.other_sales', [])
    const docstatus = get(parentFormik, 'values.docstatus', 0)
    const navigate = useNavigate()

    const onDeleteHandler = (lines: any) => {
        toast.promise(updateDoc('Shift Worksheet', id, { other_sales: lines }), {
            loading: 'Updating...',
            error: (error: any) => {
                return frappeErrorHandler(error)
            },
            success(response) {
                keyInvalidator([swrKey, WORKSHEET_TAG.SHIFT_WS_LIST])
                return "Other sales line has been removed successfully.";
            },
            finally() {
                return
            },
        });
    }

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "item_code",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/item-master/${get(ctx,'row.original.item_code')}`)
                    }
                })
            }
        },
        {
            accessorKey: "item_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Name'
                })
            }
        },
        {
            accessorKey: "qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Quantity',
                    align: 'end'
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: 'qty',
                    align: "end"
                })
            }
        },
        {
            accessorKey: "price_list_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Unit Price',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'price_list_rate',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "discount_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Discount',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'discount_amount',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Rate',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'rate',
                    align: 'end'
                })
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
            accessorKey: "_",
            header(ctx: any) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Actions',
                })
            },
            cell(ctx: any) {
                return (<div className="float-end">
                    {actionHandler([
                        {
                            text: "Edit",
                            onClick: () => {
                                let line: any = ctx.row.original
                                const index = ctx.row.index
                                editLineDisclosure.onOpen({ "selectedLine": line, "lines": tableData, index })
                            }
                        },
                        {
                            text: "Delete",
                            className: "text-red-500 ",
                            onClick: () => {
                                let items = cloneDeep(get(parentFormik, 'values.other_sales'))
                                const index = ctx.row.index
                                items.splice(index, 1)
                                showConfirmationDialog({
                                    title: "Remove Other Sales Line",
                                    description: "Are you sure you want to remove this line?",
                                    onConfirm: () => { onDeleteHandler(items) }
                                })
                            }
                        }
                    ])}
                </div>)
            }
        }] : []
    ]


    return (
        <>
            <CustomTable
                disableExport={true}
                summaryRow={<SummaryLine tableData={tableData} />}
                pagination={false} isLoading={updating}
                showColumnFilters={false} searchable={false}
                columns={columns} data={tableData || []} />

            <EditOtherSalesLineModal
                disclosure={editLineDisclosure}
                parentFormik={parentFormik}
                swrKey={swrKey}
                id={id}
            />
        </>
    )
}

export default OtherSalesLinesTable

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
            <TableCell colSpan={6} key={"12jnj"}>
                <p className="font-bold"> Total</p>
            </TableCell>
            <TableCell key={"323hgh"}>
                <p className="font-bold text-green-700 text-right">{get(lineSummary, 'total', 0)}</p>
            </TableCell>
        </TableRow>)
}