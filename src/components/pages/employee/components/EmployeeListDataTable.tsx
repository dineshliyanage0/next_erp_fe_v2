import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { EMPLOYEE } from "@/consts/methods.consts";
import { EMPLOYEE_TAGS } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate } from "react-router-dom";

const EmployeeListDataTable = () => {
    const { sortHandler, linkHandler, cellHandler, badgeHandler } = useCustomTable()
    const navigate = useNavigate();

    const {
        data: _data,
        isLoading,
        isValidating
    } = useFrappeGetCall<any>(EMPLOYEE.GET_EMPLOYEE_LIST, {}, EMPLOYEE_TAGS.LIST)

    const data = get(_data, 'message', [])
    const loading: boolean = useIsLoading(isLoading, isValidating)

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
                        navigate(ctx.row.getValue("name"))
                    }
                })
            }
        },
        {
            accessorKey: "employee_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Name',
                })
            },
        },
        {
            accessorKey: "designation",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Designation',
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: {
                        "Pumper": "yellow",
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
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: {
                        "Active": "green",
                        "Inactive": "gray",
                        "Suspended": "red",
                        "Left": "orange"
                    }
                })
            }
        },
        {
            accessorKey: "date_of_joining",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Date Joined',
                    align: "end"
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: "date_of_joining",
                    align: "end",
                })
            }
        }
    ]

    return (
        <>
            <CustomTable
                virtualized
                isLoading={loading}
                columns={columns}
                data={data} />
        </>
    )
}

export default EmployeeListDataTable