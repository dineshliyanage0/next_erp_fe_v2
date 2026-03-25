import { CustomTable } from "@/components/common/custom-table/CustomTable";
import { Panel } from "@/components/common/panel/Panel";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import useDisclosureState from "@/components/hooks/useDisclosureState";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { htmlSanitizer } from "@/components/libs/libs";
import { ITEM_MASTER } from "@/consts/methods.consts";
import { ITEM_MASTER_TAGS } from "@/consts/tag.consts";
import { customeJsonParser, stringIsEmpty } from "@/utils/utils";
import { ColumnDef } from "@tanstack/react-table";
import { keyInvalidator, useFrappeGetCall, useFrappePostCall } from "frappe-react-hooks";
import { get } from "lodash";
import { toast } from "sonner";
import { AddItemTaxDialog } from "./AddItemTaxDialog";

export const ItemTaxTable = ({ id }: any) => {

    const disclosure = useDisclosureState()
    const { sortHandler, headerHandler, actionHandler } = useCustomTable()

    const swrKey = useSwrKey(ITEM_MASTER_TAGS.GET_ITEM_TAX_LIST, id)

    const { data, isLoading, isValidating } = useFrappeGetCall(
        ITEM_MASTER.GET_ITEM_TAX_LIST,
        { id },
        id ? swrKey : null
    )

    const { call: deleteCall, loading: isDeleting } = useFrappePostCall(ITEM_MASTER.DELETE_ITEM_TAX)

    const isPageLoading = isLoading || isValidating || isDeleting

    const hideAddNew = get(data, "message.is_all_tax_templates_have_entries", false) || false
    const reOrderLevels = get(data, "message.taxes", []) || []

    const onDelete = (item_tax_template: any) => {
        toast.promise(deleteCall({
            item_code: id,
            item_tax_template: item_tax_template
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
                return "Item Tax deleted successfully.";
            }
        });
    }

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "item_tax_template",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Tax Template',
                })
            },
        },
        {
            accessorKey: "tax_category",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Tax Category',
                })
            },
            cell(ctx) {
                const value: any = ctx.row.getValue("tax_category")
                return (
                    <div className="flex justify-start">
                        {stringIsEmpty(value)}
                    </div>
                )
            }
        },
        {
            accessorKey: "valid_from",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Valid From',
                })
            },
            cell(ctx) {
                const value: any = ctx.row.getValue("valid_from")
                return (
                    <div className="flex justify-start">
                        {stringIsEmpty(value)}
                    </div>
                )
            }
        },
        {
            accessorKey: "minimum_net_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Minimum Net Rate',
                    align: 'end'
                })
            },
            cell(ctx) {
                const value: any = ctx.row.getValue("minimum_net_rate")
                return (
                    <div className="flex justify-end">
                        {stringIsEmpty(value)}
                    </div>
                )
            }
        },
        {
            accessorKey: "maximum_net_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Maximum Net Rate',
                    align: "end"
                })
            },
            cell(ctx) {
                const value: any = ctx.row.getValue("maximum_net_rate")
                return (
                    <div className="flex justify-end">
                        {stringIsEmpty(value)}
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
                                    onDelete(ctx.row.original.item_tax_template)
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
            <AddItemTaxDialog disclosure={disclosure} id={id} />

            <Panel
                title="Item Tax"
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