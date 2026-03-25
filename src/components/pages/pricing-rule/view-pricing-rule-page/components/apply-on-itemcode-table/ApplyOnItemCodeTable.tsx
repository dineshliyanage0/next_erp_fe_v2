import { CustomTable } from "@/components/common/custom-table/CustomTable";
import { Panel, PanelActionType } from "@/components/common/panel/Panel";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import useDisclosureState from "@/components/hooks/useDisclosureState";
import { ColumnDef } from "@tanstack/react-table";
import { cloneDeep, get } from "lodash";
import AddItemModal from "./AddItemModal";
import { useEffect } from "react";
import { toast } from "sonner";

const ApplyOnItemCodeTable = ({ formik }: any) => {
    const disclosure = useDisclosureState()
    const { sortHandler, badgeHandler, linkHandler, actionHandler, cellHandler } = useCustomTable()

    const data = get(formik.values, "items", [])
    const formikValidationMessage = get(formik, 'errors.items')

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "item_code",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Code'
                })
            },
        },
        {
            accessorKey: "item_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Name'
                })
            },
        },
        {
            accessorKey: "uom",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: "start",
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
                                    formik.setFieldValue('items', items)
                                }
                            }
                        ])}
                    </div>
                )
            }
        }
    ]

    const onContinueHandler = (values: any) => {
        let itemCode = get(values, 'item_code')
        if (data.some((item: any) => item.item_code === itemCode)) {
            toast.warning("Item already added");
            return;
        }
        let itemName = get(values, "item_code_meta.label")
        formik.setFieldValue('items', [...data, { ...values, "item_name": itemName }]);
        disclosure.onClose();
    }

    const pageActions: PanelActionType[] = [
        {
            text: "Add Item",
            onClick: disclosure.onOpen,
            buttonVariant: "default"
        }
    ]

    return (
        <Panel title="Apply Rule On Item Code" actions={pageActions}>
            <CustomTable showColumnFilters={false} searchable={false} columns={columns} data={data} />
            <AddItemModal disclosure={disclosure} onContinueHandler={onContinueHandler} />
            {
                formikValidationMessage && (<p className=" text-red-400 font-light">{formikValidationMessage}</p>)
            }
        </Panel>
    )
}

export default ApplyOnItemCodeTable;