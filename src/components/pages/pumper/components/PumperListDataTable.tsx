import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { PUMPER } from "@/consts/methods.consts.ts";
import { PUMPER_TAGS } from "@/consts/tag.consts.ts";
import { ColumnDef } from "@tanstack/react-table";
import { useFrappeGetCall } from "frappe-react-hooks";
import _ from "lodash";
import { useNavigate } from "react-router-dom";

const PumperListDataTable = () => {
    const { sortHandler, linkHandler, cellHandler, badgeHandler } = useCustomTable()
    const navigate = useNavigate();

    const { data, isLoading, isValidating } = useFrappeGetCall(PUMPER.GET_PUMPER_LIST, {}, PUMPER_TAGS.PUMPER_LIST)
    const loading: boolean = useIsLoading(isLoading, isValidating)
    const pumperList = _.get(data, "message", []) || []

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "full_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Name'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(ctx.row.original?.name)
                    }
                })
            }
        },
        {
            accessorKey: "nic",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'NIC'
                })
            },
        },
        {
            accessorKey: "date_joined",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Joined Date',
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: "date_joined",
                })
            },
        },
        {
            accessorKey: "status",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Status',
                    align: "end",
                })
            },
            cell(ctx) {
                return (
                    <div className="float-end">
                        {badgeHandler({
                            context: ctx,
                            accessorKey: "status",
                            colorSchema: {
                                "Active": "green",
                                "Inactive": "gray",
                                "Suspended": "red",
                                "Left": "orange"
                            }
                        })}
                    </div>
                )
            },
        }
    ]

    return (
        <>
            <CustomTable
                virtualized
                isLoading={loading}
                pagination={false}
                columns={columns}
                data={pumperList} />
        </>
    )
}

export default PumperListDataTable