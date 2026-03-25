import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { WAREHOUSE } from "@/consts/methods.consts.ts";
import { WAREHOUSE_TAG } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFrappeGetCall } from "frappe-react-hooks";
import _, { get } from "lodash";
import { useNavigate } from "react-router-dom";

const WarehouseListDataTable = () => {
    const { data, isLoading, isValidating } = useFrappeGetCall(
        WAREHOUSE.LIST, {}, WAREHOUSE_TAG.WAREHOUSE_LIST);

    const { sortHandler, linkHandler, badgeHandler } = useCustomTable()
    const navigate = useNavigate();

    const loading: boolean = useIsLoading(isLoading, isValidating)
    const tableData: Array<any> = get(data, "message", []) || []

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "warehouse_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Name',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`${_.get(ctx.row.original, 'name')}`)
                    }
                })
            }
        },
        {
            accessorKey: "is_group",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Is Grouped'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    mapper: Mapper,
                    colorSchema: ColorSchemaGroupField
                })
            }
        },
        {
            accessorKey: "disabled",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Disabled'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    mapper: Mapper,
                    colorSchema: disabledColorSchema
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
                data={tableData} />
        </>
    )
}

export default WarehouseListDataTable

const Mapper = {
    0: "No",
    1: "Yes"
}

const ColorSchemaGroupField = {
    0: "green",
    1: "red"
}

const disabledColorSchema = {
    0: "green",
    1: "red"
}