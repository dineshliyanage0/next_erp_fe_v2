import { CustomTable } from "@/components/common/custom-table/CustomTable";
import { Panel } from "@/components/common/panel/Panel";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import useDisclosureState from "@/components/hooks/useDisclosureState";
import { ITEM_MASTER } from "@/consts/methods.consts";
import { ITEM_MASTER_TAGS } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { keyInvalidator, useFrappeGetCall, useFrappePostCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useLocation, useParams } from "react-router-dom";
import { toast } from "sonner";
import { customeJsonParser } from "@/utils/utils";
import { htmlSanitizer } from "@/components/libs/libs";
import { AddReOrderLevelDialog } from "./AddReOrderLevelDialog";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { EditReorderLevelDialog } from "./EditReorderLevelDialog";

export const ReOrderLevelTable = () => {

    const location = useLocation();
    const id = decodeURIComponent(location.pathname.replace(/^\/app\/item-master\//, ""));

    const disclosure = useDisclosureState()
    const editDisclosure = useDisclosureState()
    const { sortHandler, headerHandler, actionHandler } = useCustomTable()

    const swrKey = useSwrKey(ITEM_MASTER_TAGS.ITEM_REORDER_LEVELS_LIST, [id])

    const { data, isLoading, isValidating } = useFrappeGetCall(
        ITEM_MASTER.ITEM_RE_ORDER_LEVEL_LIST,
        { id },
        id ? swrKey : null
    )

    console.log(id, 'id')

    const { call: deleteCall, loading: isDeleting } = useFrappePostCall(ITEM_MASTER.DELETE_ITEM_RE_ORDER_LEVEL)

    const isPageLoading = isLoading || isValidating || isDeleting

    const hideAddNew = get(data, "message.is_all_item_moveable_warehouses_has_entries", false) || false
    const reOrderLevels = get(data, "message.reorder_levels", []) || []

    const onDelete = (warehouse: any) => {
        toast.promise(deleteCall({
            item_code: id,
            warehouse: warehouse
        }), {
            loading: "Deleting...",
            error: (error: Error) => {
                const serverMessages: any = get(error, '_server_messages', {})
                const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                const message = customeJsonParser(jsonParsedServerMessage[0], '')
                return htmlSanitizer(message?.message || error.message || "An error occurred");
            },
            success() {
                keyInvalidator([swrKey as any])
                return "Re Order level deleted successfully.";
            }
        });
    }

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "warehouse",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Warehouse',
                })
            },
        },
        {
            accessorKey: "warehouse_reorder_level",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Re-Order Level',
                    align: 'end'
                })
            },
            cell(ctx) {
                const value: any = ctx.row.getValue("warehouse_reorder_level")
                return (
                    <div className="flex justify-end">
                        {value}
                    </div>
                )
            }
        },
        {
            accessorKey: "warehouse_reorder_qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Re-Order Quantity',
                    align: "end"
                })
            },
            cell(ctx) {
                const value: any = ctx.row.getValue("warehouse_reorder_qty")
                return (
                    <div className="flex justify-end">
                        {value}
                    </div>
                )
            }
        },
        {
            accessorKey: "--",
            header() {
                return headerHandler("Actions", "end")
            },
            cell(ctx) {

                return (
                    <div className="float-end">
                        {actionHandler([
                            {
                                text: "Delete", onClick() {
                                    onDelete(ctx.row.original.warehouse)
                                },

                            },
                            {
                                text: "Edit", onClick() {
                                    editDisclosure.onOpen(ctx.row.original)
                                },
                            },
                        ])}
                    </div>
                )
            }
        }
    ]
    return (
        <div>
            <AddReOrderLevelDialog disclosure={disclosure} />
            <EditReorderLevelDialog disclosure={editDisclosure} />

            <Panel
                title="Re-Order Levels"
                actions={(!hideAddNew && !isPageLoading) ? [{ text: "Add New", onClick: () => disclosure.onOpen() }] : []}
            >
                <CustomTable
                    searchable={false}
                    showColumnFilters={false}
                    isLoading={isPageLoading}
                    columns={columns}
                    data={reOrderLevels}
                />

            </Panel>
        </div>
    );
};