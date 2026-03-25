import { CustomTable } from "@/components/common/custom-table/CustomTable";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader";
import { Panel } from "@/components/common/panel/Panel";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import useDisclosureState from "@/components/hooks/useDisclosureState";
import useIsLoading from "@/components/hooks/useIsLoading";
import { SUPPLIER_GROUP } from "@/consts/methods.consts";
import { SUPPLIER_GROUP_TAGS } from "@/consts/tag.consts";
import { frappeErrorHandlerV2 } from "@/utils/utils";
import { ColumnDef } from "@tanstack/react-table";
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { toast } from "sonner";
import NewSupplierGroupModal from "./components/NewSupplierGroupModal";

const SupplierGroupListPage = () => {
    const { sortHandler, cellHandler, actionHandler } = useCustomTable()
    const { showConfirmationDialog } = useConfirmationDialog()
    const disclosure = useDisclosureState()

    const { data: _data, isLoading, isValidating } = useFrappeGetCall(
        SUPPLIER_GROUP.GET_LIST,
        {},
        SUPPLIER_GROUP_TAGS.LIST)

    const { deleteDoc, loading: deleting } = useFrappeDeleteDoc()

    const loading: boolean = isLoading || isValidating
    const data = get(_data, 'message', []) || []

    const pageActions: PageHeaderActions = [
        {
            text: "Add Group",
            onClick: () => {
                disclosure.onOpen()
            },
            buttonVariant: "default",
        }
    ]

    const onDeleteLineHandler = (id: string) => {
        showConfirmationDialog({
            onConfirm: () => {
                toast.promise(deleteDoc("Supplier Group", id), {
                    loading: "Deleting...",
                    error: (error: any) => {
                        return frappeErrorHandlerV2(error)
                    },
                    success(_response) {
                        keyInvalidator([SUPPLIER_GROUP_TAGS.LIST, SUPPLIER_GROUP_TAGS.LIST])
                        return 'Supplier group has been deleted';
                    },
                })
            },
            description: <p>Are you sure, You want to delete this group?</p>
        })
    }

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Name',
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: 'name'
                })
            }
        },
        {
            accessorKey: "_",
            header(ctx: any) {
                return sortHandler({
                    context: ctx,
                    text: 'Actions',
                    align: 'end'
                })
            },
            cell(ctx: any) {
                return (
                    <div className="float-end">
                        {actionHandler([
                            {
                                text: "Delete",
                                className: "text-red-500",
                                isDisabled: deleting,
                                onClick: () => {
                                    const id = get(ctx, 'row.original.name')
                                    onDeleteLineHandler(id)
                                }
                            }
                        ])}
                    </div>
                )
            },
        }

    ]

    return (
        <>
            <PageHeader title="Supplier Groups" subtitle="Purchasing" actions={pageActions} />
            <Panel>
                <CustomTable
                    containerClassName="overflow-y-auto max-h-[calc(100vh-255px)]"
                    virtualized
                    isLoading={loading} columns={columns} pagination={false} data={data}
                />
            </Panel>
            <NewSupplierGroupModal disclosure={disclosure} />
        </>
    )
}

export default SupplierGroupListPage;
