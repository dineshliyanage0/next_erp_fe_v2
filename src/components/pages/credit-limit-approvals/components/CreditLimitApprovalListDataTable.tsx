import { CustomTable } from "@/components/common/custom-table/CustomTable"
import { useCustomTable } from "@/components/hooks/useCustomTable"
import { CREDIT_LIMIT_APPROVAL } from "@/consts/methods.consts"
import { CREDIT_LIMIT_APPROVAL_TAG } from "@/consts/tag.consts"
import { dateFormatter } from "@/utils/utils"
import { ColumnDef } from "@tanstack/react-table"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get } from "lodash"
import { useNavigate } from "react-router-dom"


const CreditLimitApprovalListDataTable = () => {
    const { sortHandler, linkHandler, badgeHandler } = useCustomTable()
    const navigate = useNavigate();

    const { data: _data, isLoading } = useFrappeGetCall(CREDIT_LIMIT_APPROVAL.GET_LIST, {}, CREDIT_LIMIT_APPROVAL_TAG.GET_LIST)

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
                    onClick: () => {
                        navigate(`/app/credit-limit-approvals/${ctx.getValue()}`)
                    }
                })
            }
        },
        {
            accessorKey: "creation",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Created Date',
                })
            },
            cell(ctx) {
                const value: any = dateFormatter(ctx.getValue())
                return <div>
                    {value}
                </div>
            }
        },
        {
            accessorKey: "customer",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Customer',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/customer/${ctx.getValue()}`)
                    }
                })
            }
        },
        {
            accessorKey: "status",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Status',
                    align: 'end'
                })
            },
            cell(ctx) {
                return (
                    <div className="float-end">
                        {
                            badgeHandler({
                                context: ctx,
                                accessorKey: "status",
                                colorSchema: {
                                    "Rejected": "red",
                                    "Approved": "green",
                                    "Pending": "yellow"
                                },
                            })
                        }
                    </div>
                )
            },
        },
    ]

    return (
        <CustomTable
            virtualized
            isLoading={isLoading}
            columns={columns}
            data={data} />
    )
}

export default CreditLimitApprovalListDataTable