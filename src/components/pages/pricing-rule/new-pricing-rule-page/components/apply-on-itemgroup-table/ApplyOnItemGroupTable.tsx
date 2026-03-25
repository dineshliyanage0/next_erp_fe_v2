import { CustomTable } from "@/components/common/custom-table/CustomTable";
import { Panel, PanelActionType } from "@/components/common/panel/Panel";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import useDisclosureState from "@/components/hooks/useDisclosureState";
import { ColumnDef } from "@tanstack/react-table";
import { cloneDeep, get } from "lodash";
import AddItemGroupModal from "./AddItemGroupModal";
import { toast } from "sonner";

const ApplyOnItemGroupTable = ({ formik }: any) => {
    const disclosure = useDisclosureState()
    const { sortHandler, badgeHandler, linkHandler, actionHandler, cellHandler } = useCustomTable()

    const data = get(formik.values, "item_groups", [])
    const formikValidationMessage = get(formik, 'errors.item_groups')

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "item_group",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Group'
                })
            },
        },
        {
            accessorKey: "uom",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'UOM',
                })
            },
            cell: (ctx) => {
                return cellHandler({
                    align: "start",
                    context: ctx,
                    accessorKey: "uom"
                })
            }
        },
        {
            accessorKey: "_",
            header() {
                return (
                    <div className="float-end">
                        Actions
                    </div>
                )
            },
            cell(ctx) {
                return (
                    <div className="float-end">
                        {actionHandler([
                            {
                                text: "Delete",
                                className: "text-red-500",
                                onClick: () => {
                                    let items = cloneDeep(data)
                                    const index = ctx.row.index
                                    items.splice(index, 1);
                                    formik.setFieldValue('item_groups', items)
                                }
                            }
                        ])}
                    </div>
                )
            }
        }
    ]

    const pageActions: PanelActionType[] = [
        {
            text: "Add Item Group",
            onClick: disclosure.onOpen,
            buttonVariant: "default"
        }
    ]

    const onContinueHandler = (values: any) => {
        let itemGroup = get(values, 'item_group')
        if (data.some((item: any) => item.item_group === itemGroup)) {
            toast.warning("Item group already added");
            return;
        }
        formik.setFieldValue('item_groups', [...data, { ...values }]);
        disclosure.onClose();
    }

    return (
        <Panel title="Apply Rule On Item Group" actions={pageActions}>
            <CustomTable showColumnFilters={false} searchable={false} columns={columns} data={data} />
            <AddItemGroupModal disclosure={disclosure} onContinueHandler={onContinueHandler} />
            {
                formikValidationMessage && (<p className=" text-red-400 font-light">{formikValidationMessage}</p>)
            }
        </Panel>
    )
}

export default ApplyOnItemGroupTable;