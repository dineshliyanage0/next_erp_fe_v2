
import { get } from "lodash";
import { Panel } from "@/components/common/panel/Panel";
import { ColumnDef } from "@tanstack/react-table";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { CustomTable } from "@/components/common/custom-table/CustomTable";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import { useFrappeGetCall } from "frappe-react-hooks";
import { useNavigate, useParams } from "react-router-dom";
import { docStatusColorSchema, docStatusMapper } from "@/consts/schema.consts";
import { EMPLOYEE_TAGS } from "@/consts/tag.consts";
import { EMPLOYEE } from "@/consts/methods.consts";

const SalarySlipTable = () => {
    const { cellHandler, badgeHandler, moneyHandler, sortHandler, linkHandler } = useCustomTable()
    const navigate = useNavigate()
    const { id } = useParams()
    const swrKey: any = id ? useSwrKey(EMPLOYEE_TAGS.SALARY_SLIPS, [id]) : null

    const { data: _data, isLoading } = useFrappeGetCall(EMPLOYEE.GET_SALARY_SLIPS, { id }, swrKey, { revalidateIfStale: true })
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
                return linkHandler({
                    context: ctx,
                    align: 'start',
                    onClick: () => { navigate(`/app/salary-slip/view?id=${ctx.getValue()}`) }
                })
            }
        },
        {
            accessorKey: "posting_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Posting Date',
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    align: 'start',
                    accessorKey: "posting_date"
                })
            }
        },
        {
            accessorKey: "total_working_days",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Working Days',
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    align: 'end',
                    accessorKey: 'total_working_days'
                })
            },
        },
        {
            accessorKey: "payment_days",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Payment Days',
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    align: 'end',
                    accessorKey: 'payment_days'
                })
            },
        },
        {
            accessorKey: "absent_days",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Absent Days',
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    align: 'end',
                    accessorKey: 'absent_days'
                })
            },
        },
        {
            accessorKey: "rounded_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Rounded Total',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    align: 'end',
                    accessorKey: 'rounded_total'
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
        <div className="">
            <Panel title="Salary Slips">
                <CustomTable disableExport searchable pagination={false} isLoading={isLoading} showColumnFilters={false}
                    columns={columns}
                    data={data} />
            </Panel>
        </div>
    )
}

export default SalarySlipTable
