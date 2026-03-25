
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { CustomTable } from "@/components/common/custom-table/CustomTable";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import useIsLoading from "@/components/hooks/useIsLoading";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { LEDGER } from "@/consts/methods.consts";
import { LEDGER_TAGS } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";

const StockLedgerDialog = ({ disclosure, docType, docName }: any) => {

    const swrKey = useSwrKey(LEDGER_TAGS.GET_STOCK_LEDGER, docType, docName)

    const { sortHandler, cellHandler, moneyHandler } = useCustomTable()

    const { data: response, isLoading, isValidating } = useFrappeGetCall(LEDGER.GET_STOCK_LEDGER,
        { doc_type: docType, doc_name: docName }, swrKey)

    const data = get(response, 'message.result', [])

    const loading: boolean = useIsLoading(isLoading, isValidating)

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Date'
                })
            },
            cell(ctx) {
                return <div className="w-[100px]">
                    {ctx.row.getValue("date")}
                </div>
            }
        },
        {
            accessorKey: "item_code",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item',
                    align: 'start'
                })
            },
            cell(ctx) {
                return <div className="w-[100px]">
                    {ctx.row.getValue("item_code")}
                </div>
            }
        },
        {
            accessorKey: "item_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Name',
                    align: 'start'
                })
            },
            cell(ctx) {
                return <div className="w-[150px]">
                    {ctx.row.getValue("item_name")}
                </div>
            }
        },
        {
            accessorKey: "stock_uom",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Stock UOM',
                    align: 'start'
                })
            },
        },
        {
            accessorKey: "in_qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'In Quantity',
                    align: 'end'
                })
            },
            cell(ctx) {
                return <div className="text-green-600 text-end w-[150px]">{ctx.row.getValue("in_qty")}</div>
            }
        },
        {
            accessorKey: "out_qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Out Quantity',
                    align: 'end'
                })
            },
            cell(ctx) {
                return <div className="text-red-600 text-end  w-[150px]">{ctx.row.getValue("out_qty")}</div>
            }
        },
        {
            accessorKey: "qty_after_transaction",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Balance Quantity',
                    align: 'end'
                })
            },
            cell(ctx) {
                return <div className="text-end  w-[150px]">{ctx.row.getValue("qty_after_transaction")}</div>
            }
        },
        {
            accessorKey: "warehouse",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Warehouse',
                    align: 'start'
                })
            },
            cell(ctx) {
                return <div className="w-[200px]">
                    {ctx.row.getValue("warehouse")}
                </div>
            }
        },
        {
            accessorKey: "item_group",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Group',
                    align: 'start'
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: "item_group",
                    align: "start",
                })
            }
        },
        {
            accessorKey: "description",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Description',
                    align: 'start'
                })
            },
            cell(ctx) {
                return <div className="w-[150px]">
                    {ctx.row.getValue("description")}
                </div>
            }
        },
        {
            accessorKey: "incoming_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Incoming Rate',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'incoming_rate',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "valuation_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Avg Rate (Balance Stock)',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'valuation_rate',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "in_out_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Valuation Rate',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'in_out_rate',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "stock_value",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Balance Value',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'stock_value',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "stock_value_difference",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Value Change',
                    align: 'end'
                })
            },
            cell(ctx) {
                const value = ctx.row.getValue("stock_value_difference");
                return (
                    <div className="w-[150px] text-right">
                        {`LKR ${Number(value).toLocaleString()}`}
                    </div>
                );
            },
        },
        {
            accessorKey: "voucher_type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Voucher Type',
                    align: 'start'
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: "voucher_type",
                    align: "start",
                })
            }
        },
        {
            accessorKey: "voucher_no",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Voucher',
                    align: 'start'
                })
            },
            cell(ctx) {
                return <div className="flex justify-start w-[200px]">
                    {ctx.row.getValue("voucher_no")}
                </div>
            }
        },
        {
            accessorKey: "company",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Company',
                    align: 'end'
                })
            },
            cell(ctx) {
                return <div className="flex justify-end w-[250px]">
                    {ctx.row.getValue("company")}
                </div>
            }
        },
    ]

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[1500px] h-[500px] flex flex-col">
                <DialogHeader>
                    <DialogTitle>
                        Stock Ledger
                    </DialogTitle>
                </DialogHeader>
                <div className="mb-3">
                    <CustomTable
                        virtualized
                        containerClassName="overflow-y-auto h-[420px]"
                        pagination={false}
                        searchable={false}
                        showColumnFilters={false}
                        isLoading={loading}
                        columns={columns}
                        data={data}
                    />

                </div>
            </DialogContent>
        </Dialog>
    );
}

export default StockLedgerDialog