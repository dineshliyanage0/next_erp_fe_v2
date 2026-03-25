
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

const AccountingLedgerDialog = ({ disclosure, docType, docName }: any) => {

    const swrKey = useSwrKey(LEDGER_TAGS.GET_ACCOUNTING_LEDGER, docType, docName)

    const { sortHandler, cellHandler } = useCustomTable()

    const { data: response, isLoading, isValidating } = useFrappeGetCall(LEDGER.GET_ACCOUNTING_LEDGER,
        { doc_type: docType, doc_name: docName }, swrKey)

    const data = get(response, 'message.result', [])
    const loading: boolean = useIsLoading(isLoading, isValidating)

    const isBoldRow = (account: string) => {
        return account === 'Total' || account === 'Closing (Opening + Total)';
    }

    const columns: ColumnDef<any>[] = [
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
            accessorKey: "account",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Account',
                    align: 'start'
                })
            },
            cell(ctx) {

                const isBold = isBoldRow(ctx.row.getValue("account"));
                return <div className={`w-[200px] ${isBold ? "font-bold" : ""}`}>
                    {ctx.row.getValue("account")}
                </div>
            }
        },
        {
            accessorKey: "debit",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Debit (LKR)',
                    align: 'end'
                })
            },
            cell(ctx) {
                const value = ctx.row.getValue("debit");
                const isBold = isBoldRow(ctx.row.getValue("account"));
                return (
                    <div className={`text-right w-[150px] ${isBold ? "font-bold" : ""}`}>
                        {`LKR ${Number(value).toLocaleString()}`}
                    </div>
                );
            },
        },
        {
            accessorKey: "credit",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Credit (LKR)',
                    align: 'end'
                })
            },
            cell(ctx) {
                const value = ctx.row.getValue("credit");
                const isBold = isBoldRow(ctx.row.getValue("account"));
                return (
                    <div className={`text-right w-[150px] ${isBold ? "font-bold" : ""}`}>
                        {`LKR ${Number(value).toLocaleString()}`}
                    </div>
                );
            },
        },
        {
            accessorKey: "balance",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Balance (LKR)',
                    align: 'end'
                })
            },
            cell(ctx) {
                const value = ctx.row.getValue("balance");
                const isBold = isBoldRow(ctx.row.getValue("account"));
                return (
                    <div className={`text-right w-[150px] ${isBold ? "font-bold" : ""}`}>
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
            accessorKey: "voucher_subtype",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Voucher Subtype',
                    align: 'start'
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: "voucher_subtype",
                    align: "start",
                })
            }
        },
        {
            accessorKey: "voucher_no",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Voucher No',
                    align: 'start'
                })
            },
            cell(ctx) {
                return <div className="w-[200px]">
                    {ctx.row.getValue("voucher_no")}
                </div>
            }
        },
        {
            accessorKey: "against",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Against Account',
                    align: 'start'
                })
            },
            cell(ctx) {
                return <div className="w-[250px]">
                    {ctx.row.getValue("against")}
                </div>
            }
        },
        {
            accessorKey: "party_type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Party Type',
                    align: 'start'
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: "party_type",
                    align: "start",
                })
            }
        },
        {
            accessorKey: "party",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Party',
                    align: 'start'
                })
            },
            cell(ctx) {
                return <div className="w-[250px]">
                    {ctx.row.getValue("party")}
                </div>
            }
        },
        {
            accessorKey: "cost_center",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Cost Center',
                    align: 'start'
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: "cost_center",
                    align: "start",
                })
            }
        },
        {
            accessorKey: "against_voucher_type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Against Voucher Type',
                    align: 'start'
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: "against_voucher_type",
                    align: "start",
                })
            }
        },
        {
            accessorKey: "against_voucher",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Against Voucher',
                    align: 'end'
                })
            },
            cell(ctx) {
                return <div className="flex justify-end w-[200px]">
                    {ctx.row.getValue("against_voucher")}
                </div>
            }
        },
    ]

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[1500px] h-[500px] flex flex-col">
                <DialogHeader >
                    <DialogTitle>Accounting Ledger</DialogTitle>
                </DialogHeader>
                <div className="mb-3">
                    <CustomTable
                        containerClassName="overflow-y-auto h-[420px]"
                        virtualized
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

export default AccountingLedgerDialog