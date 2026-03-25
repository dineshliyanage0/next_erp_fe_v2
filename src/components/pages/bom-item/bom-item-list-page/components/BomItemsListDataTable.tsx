import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { BOM_ITEMS_METHODS } from "@/consts/methods.consts";
import { BOM_ITEMS_TAG } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate } from "react-router-dom";


const BomItemsListDataTable = () => {
    const { sortHandler, linkHandler, moneyHandler, badgeHandler } = useCustomTable()
    const navigate = useNavigate();

    const { data: _data, isLoading, isValidating }: any = useFrappeGetCall(BOM_ITEMS_METHODS.GET_LIST, {}, BOM_ITEMS_TAG.LIST);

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
            accessorKey: "item_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Name',
                })
            },
        },
        {
            accessorKey: "item_group",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Group',
                })
            },
        },
        {
            accessorKey: "is_active",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Active',
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: {
                        1: "green",
                        0: "red"
                    },
                    mapper: {
                        1: "Yes",
                        0: "No"
                    }
                })
            }
        },
        {
            accessorKey: "total_cost",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Total Cost',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: "total_cost",
                    align: "end",
                })
            }
        }
    ]

    return (
        <CustomTable
            virtualized
            isLoading={loading} columns={columns} data={data || []} />
    )
}

export default BomItemsListDataTable