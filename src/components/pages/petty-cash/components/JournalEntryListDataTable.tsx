import {CustomTable} from "@/components/common/custom-table/CustomTable.tsx";
import {useCustomTable} from "@/components/hooks/useCustomTable.tsx";
import {useParams} from "react-router-dom";
import {ColumnDef} from "@tanstack/react-table";
import {get} from "lodash";
import {useFrappeGetCall} from "frappe-react-hooks";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import {docStatusColorSchemaV2, docStatusMapper} from "@/consts/schema.consts.ts";
import {PETTY_CASH} from "@/consts/methods.consts.ts";
import {Panel} from "@/components/common/panel/Panel.tsx";
import {PETTY_CASH_TAGS} from "@/consts/tag.consts.ts";

const JournalEntryListDataTable = () => {
    const {id} = useParams();
    const {sortHandler, badgeHandler, moneyHandler, cellHandler} = useCustomTable()

    const {data, isLoading, isValidating}: any = useFrappeGetCall(PETTY_CASH.GET_JOURNAL_ENTRY,
        {id}, PETTY_CASH_TAGS.JOURNAL_ENTRY_LIST);

    const loading: boolean = useIsLoading(isLoading, isValidating)
    const tableData = get(data, "message", [])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'ID',
                })
            },
            // cell(ctx) {
            //     return linkHandler({
            //         context: ctx,
            //         onClick: () => {
            //             navigate(`/app/invoice/${ctx.getValue()}`)
            //         }
            //     })
            // }
        },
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
            accessorKey: "voucher_type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Entry Type'
                })
            }
        },
        {
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Status'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: docStatusColorSchemaV2,
                    mapper: docStatusMapper,

                })
            }
        },
        {
            accessorKey: "account",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Account',
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: 'account'
                })
            }
        },
        {
            accessorKey: "credit_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Credit',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'credit_amount',
                    align: "end"
                })
            }
        },
        {
            accessorKey: "debit_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Debit',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'debit_amount',
                    align: 'end'
                })
            }
        }
    ]

    return (
        <>
            <Panel title="Journal Entries">
                <CustomTable searchable={false} isLoading={loading} pagination={false} columns={columns}
                             showColumnFilters={false} data={tableData}/>
            </Panel>
        </>
    )
}


export default JournalEntryListDataTable

