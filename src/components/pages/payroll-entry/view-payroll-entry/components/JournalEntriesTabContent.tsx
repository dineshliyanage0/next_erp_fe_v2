import { CustomTable } from "@/components/common/custom-table/CustomTable";
import { Panel } from "@/components/common/panel/Panel";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { SALARY_PAYROLL_ENTRY } from "@/consts/methods.consts";
import { docStatusColorSchema, docStatusMapper } from "@/consts/schema.consts";
import { SALARY_PAYROLL_ENTRY_TAG } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useParams } from "react-router-dom";

const JournalEntriesTabContent = () => {
    const { cellHandler, badgeHandler, moneyHandler, sortHandler } = useCustomTable()
    const { id } = useParams()
    const swrKey: any = id ? useSwrKey(SALARY_PAYROLL_ENTRY_TAG.JOURNAL_ENTRIES, [id]) : null

    const { data: _data, isLoading } = useFrappeGetCall(SALARY_PAYROLL_ENTRY.GET_JOURNAL_ENRIES, { id }, swrKey)
    const data = get(_data, 'message', [])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'ID',
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    align: 'start',
                    accessorKey: 'name'
                })
            }
        },
        {
            accessorKey: "voucher_type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'start',
                    text: 'Entry Type',
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    align: 'start',
                    accessorKey: 'voucher_type'
                })
            },
        },
        {
            accessorKey: "total_debit",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Total Debit',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    align: 'end',
                    accessorKey: 'total_debit'
                })
            },
        },
        {
            accessorKey: "total_credit",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Total Credit',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    align: 'end',
                    accessorKey: 'total_credit'
                })
            },
        },
        {
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Doc. Status',
                    align: 'end'
                })
            },
            cell(ctx) {
                const cell: any = badgeHandler({
                    context: ctx,
                    colorSchema: docStatusColorSchema,
                    mapper: docStatusMapper,

                })
                return (
                    <div className=" float-end">
                        {cell}
                    </div>
                )
            }
        },
    ]


    return (
        <div className="mt-3">
            <Panel title="Journal entries">
                <CustomTable disableExport searchable pagination={false} isLoading={isLoading} showColumnFilters={false}
                    columns={columns}
                    data={data} />
            </Panel>
        </div>
    )
}

export default JournalEntriesTabContent
