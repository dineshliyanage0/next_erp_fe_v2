import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormInput from "@/components/common/form-components/FormInput";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useRequestData } from "@/components/hooks/useRequestData";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { ITEM_MASTER } from "@/consts/methods.consts.ts";
import { yesNoColorSchema, yesNoColorSchemaV2, yesNoColorSchemaV3 } from "@/consts/schema.consts";
import { ITEM_MASTER_TAGS } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall, useFrappeGetDocList } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate } from "react-router-dom";

const initialArgs = {
    limit: 15,
    orderBy: {
        field: 'name',
        order: 'desc',
    },
}

const ItemMasterListDataTable = () => {
    const { sortHandler, linkHandler, badgeHandler, cellHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();
    const navigate = useNavigate();

    const {
        data: _data,
        isLoading,
        isValidating,
    } = useFrappeGetCall<any>(ITEM_MASTER.GET_LIST, { filters: payload.args }, payload.swrKey)

    const data = get(_data, 'message', []) || []
    const loading: boolean = useIsLoading(isLoading, isValidating)

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'ID'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        const id: string = ctx.row.getValue("name")
                        navigate(id)
                    }
                })
            }
        },
        {
            accessorKey: "item_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Name'
                })
            }
        },
        {
            accessorKey: "item_group",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Group'
                })
            }
        },
        {
            accessorKey: "is_fixed_asset_title",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Fixed Asset'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: yesNoColorSchema,
                    accessorKey: "is_fixed_asset_title"
                }
                )
            }
        },
        {
            accessorKey: "is_stock_item_title",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Stock Item'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: yesNoColorSchema,
                    accessorKey: "is_stock_item_title"
                }
                )
            }
        },
        {
            accessorKey: "disabled",
            header(ctx) {
                return (
                    <div className="float-end">
                        {sortHandler({
                            context: ctx,
                            text: 'Disabled'
                        })}
                    </div>
                )
            },
            cell(ctx) {
                return (
                    <div className="float-end">
                        {
                            badgeHandler({
                                context: ctx,
                                accessorKey: "disabled",
                                colorSchema: {
                                    1: "red",
                                    0: "green"
                                },
                                mapper: {
                                    1: "Yes",
                                    0: "No"
                                }
                            })
                        }
                    </div>
                )
            },
        }
    ]

    const formik = useFormik({
        initialValues: {
            item_group: null,
            name: null
        },
        onSubmit: () => { },
    })

    const tableFilters: CustomTableFilterType[] = [
        {
            label: "ID",
            fieldName: "name",
            filterCondition: ["name", "like"],
            element: <FormInput placeholder="ID" formik={formik} name="name" />
        },
        {
            label: "Item Name",
            fieldName: "item_name",
            filterCondition: ["description", "like"],
            element: <FormInput placeholder="Item Name" formik={formik} name="item_name"
            />
        },
        {
            label: "Item Group",
            fieldName: "item_group",
            filterCondition: ["item_group", "="],
            element: <FormDropDown placeholder="Item Group" formik={formik} name="item_group"
                method={ITEM_MASTER.GET_ITEM_GROUP_LIST} />
        },
        {
            label: "Disabled",
            fieldName: "disabled",
            filterCondition: ["disabled", "="],
            element: <FormDropDown placeholder="Disabled" formik={formik} name="disabled"
                options={[{ label: "Yes", value: 1 }, { label: "No", value: 0 }]} />
        }
    ]

    return (
        <Panel>
            <CustomTable
                containerClassName="overflow-y-auto max-h-[calc(100vh-255px)]"
                virtualized
                filterConfig={{
                    initialArgs,
                    filterFormik: formik,
                    filters: tableFilters,
                    swrKeyPrefix: ITEM_MASTER_TAGS.ITEM_MASTER_LIST,
                    setRequestData
                }}
                searchable={true}
                isLoading={loading}
                columns={columns}
                data={data} />
        </Panel>
    )
}

export default ItemMasterListDataTable