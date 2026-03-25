import { CustomTable } from "@/components/common/custom-table/CustomTable";
import { Panel } from "@/components/common/panel/Panel";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import useDisclosureState from "@/components/hooks/useDisclosureState";
import { CUSTOMER } from "@/consts/methods.consts";
import { CUSTOMER_TAGS } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import clsx from "clsx";
import { keyInvalidator, useFrappeGetCall, useFrappePostCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useParams } from "react-router-dom";
import { AddCreditLimitDialog } from "./AddCreditLimitDialog";
import { toast } from "sonner";
import { customeJsonParser } from "@/utils/utils";
import { htmlSanitizer } from "@/components/libs/libs";

export const CreditLimitTable = () => {
    const { id } = useParams()
    const disclosure = useDisclosureState()
    const { sortHandler, headerHandler, moneyHandler, actionHandler } = useCustomTable()

    const swrKey = CUSTOMER_TAGS.GET_CREDIT_LIMITS + id

    const { data, isLoading, isValidating } = useFrappeGetCall(
        CUSTOMER.GET_CREDIT_LIMITS,
        { id },
        id ? swrKey : null
    )
    const { call: deleteCall, loading: isDeleting } = useFrappePostCall(CUSTOMER.DELETE_CREDIT_LIMIT)

    const isPageLoading = isLoading || isValidating || isDeleting
    const hasLimits = get(data, "message.has_limits", false) || false
    const limits = get(data, "message.limits", []) || []

    const onDelete = (name: any) => {
        toast.promise(deleteCall({
            id: name
        }), {
            loading: "Deleting...",
            error: (error: Error) => {
                const serverMessages: any = get(error, '_server_messages', {})
                const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                const message = customeJsonParser(jsonParsedServerMessage[0], '')
                return htmlSanitizer(message?.message || error.message || "An error occurred");
            },
            success() {
                keyInvalidator([swrKey])
                return "Customer credit limit deleted";
            }
        });
    }

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "company",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Company',
                })
            },

        },
        {
            accessorKey: "modified_by",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Modified By',
                })
            },

        },
        {
            accessorKey: "credit_limit",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Limit',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: "credit_limit",
                    align: "end",
                })
            }
        },
        {
            accessorKey: "--",
            header() {
                return headerHandler("Actions", "end")
            },
            cell(ctx) {
                const isEditable = ctx.row.original?.editable
                const limit = ctx.row.original?.credit_limit

                return (
                    <div className="float-end">
                        {actionHandler([
                            {
                                text: "Delete", onClick() {
                                    onDelete(ctx.row.original.name)
                                },
                                className: clsx(!isEditable && 'pointer-events-none opacity-50')
                            },
                            {
                                text: "Edit", onClick() {
                                    disclosure.onOpen(limit)
                                },
                                className: clsx(!isEditable && 'pointer-events-none opacity-50')
                            },
                        ])}
                    </div>
                )
            }
        }
    ]
    return (
        <div>
            <AddCreditLimitDialog disclosure={disclosure} />
            <Panel title="Credit Limits" actions={(!hasLimits && !isPageLoading) ? [{ text: "Add New", onClick: () => disclosure.onOpen() }] : []}>
                <CustomTable searchable={false} showColumnFilters={false} isLoading={isPageLoading} columns={columns} data={limits} />
            </Panel>
        </div>
    );
};