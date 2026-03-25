import { CustomTable } from "@/components/common/custom-table/CustomTable";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import useIsLoading from "@/components/hooks/useIsLoading";
import { EXPENSES } from "@/consts/methods.consts";
import { docStatusColorSchema, docStatusMapper } from "@/consts/schema.consts";
import { EXPENSES_TAGS } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useParams } from "react-router-dom";


const JournalEntriesListTable = ()=>{
    const { sortHandler, moneyHandler,badgeHandler } = useCustomTable()
    const { id } = useParams()

    const { data: _data, isLoading, isValidating }: any = useFrappeGetCall(EXPENSES.GET_JOURNAL_ENTRIES,
        {id }, EXPENSES_TAGS.VIEW + id ,{revalidateIfStale:true});

    const loading: boolean = useIsLoading(isLoading, isValidating)
    const data = get(_data, 'message', [])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header:'ID'
        },
        {
            accessorKey: "voucher_type",
            header: "Voucher Type",
        },
        {
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Doc Status'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    mapper: docStatusMapper,
                    colorSchema: docStatusColorSchema

                })
            }
        },
        {
            accessorKey: "reversed_je",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Reversed'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: {"Yes":'red',"No":'green'}
                })
            }
        },
        {
            accessorKey: "total_credit",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Total Credit',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'total_credit',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "total_debit",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Total Debit',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'total_debit',
                    align: 'end'
                })
            }
        },
    ]

    return (
        <>
            <CustomTable
                isLoading={loading} columns={columns} data={data || []} />
        </>
    )
}

export default JournalEntriesListTable