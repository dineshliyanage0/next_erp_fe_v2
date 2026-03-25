import { CustomTable } from "@/components/common/custom-table/CustomTable";
import FormDatePicker from "@/components/common/form-components/FormDatePicker";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import { useRequestData } from "@/components/hooks/useRequestData";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { COMMON, CUSTOMER, ITEM_PRICE_UPDATE } from "@/consts/methods.consts";
import { docStatusColorSchema, docStatusMapper } from "@/consts/schema.consts";
import { ITEM_PRICE_UPDATE_TAGS } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate } from "react-router-dom";

const initialArgs = {
    limit: 15,
    orderBy: {
        field: 'C.creation',
        order: 'desc',
    }
}

const ItemPriceListPage = () => {
    const navigate = useNavigate();
    const { sortHandler, linkHandler, cellHandler, badgeHandler, moneyHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();
    const {
        data: _data,
        isLoading,
        isValidating
    } = useFrappeGetCall<any>(ITEM_PRICE_UPDATE.GET_LIST, { filters: payload.args }, payload.swrKey)
    const data = get(_data, 'message', [])

    const loading: boolean = isLoading || isValidating

    const pageActions: PageHeaderActions = [
        {
            text: "Add Price Update",
            onClick: () => {
                navigate("new")
            },
            buttonVariant: "default"
        }
    ]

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
            accessorKey: "posting_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Posting Date',
                    align: "start"
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: "posting_date",
                    align: "start",
                })
            }
        },
        {
            accessorKey: "type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Type',
                })
            },
        },
        {
            accessorKey: "item_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Name',
                })
            },
            cell(ctx) {
                const url = `/app/item-master/${ctx.row.original.item}`
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(url)
                    }
                })
            }
        },
        {
            accessorKey: "new_price",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'New Price',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: "new_price",
                    align: "end",
                })
            },
        },
        {
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Doc Status',
                    align: 'end'
                })
            },
            cell(ctx) {
                const _cell = badgeHandler({
                    context: ctx,
                    colorSchema: docStatusColorSchema,
                    mapper: docStatusMapper,


                })

                return <div className="flex justify-end">
                    {_cell}
                </div>
            }
        },


    ]

    const formik = useFormik({
        initialValues: {
            item_group: null,
            name: null
        },
        onSubmit: () => {
        },
    })

    const tableFilters: CustomTableFilterType[] = [
        {
            label: "ID",
            fieldName: "name",
            filterCondition: ["C.name", "like"],
            element: <FormInput placeholder="ID" formik={formik} name="name" />
        },
        {
            label: "Type",
            fieldName: "type",
            filterCondition: ["C.type", "="],
            element: <FormDropDown formik={formik} name="type" options={types} placeholder="Type" />
        },
        {
            label: "Item",
            fieldName: "item",
            filterCondition: ["I.item_name", "like"],
            element: <FormInput placeholder="Item Name" formik={formik} name="item" />
        },
        {
            label: "Posting Date",
            fieldName: "posting_date",
            filterCondition: ["posting_date", "="],
            element: <FormDatePicker formik={formik} name="posting_date"
                placeHolder="Posting Date" />
        },
    ]

    return (
        <>
            <PageHeader title={"Item Price Update"} subtitle="Stock" actions={pageActions} />

            <Panel>
                <CustomTable
                    containerClassName="overflow-y-auto max-h-[calc(100vh-255px)]"
                    virtualized
                    filterConfig={{
                        initialArgs,
                        filterFormik: formik,
                        filters: tableFilters,
                        swrKeyPrefix: ITEM_PRICE_UPDATE_TAGS.LIST,
                        setRequestData
                    }} isLoading={loading} columns={columns} data={data} />
            </Panel>
        </>
    )
}
export default ItemPriceListPage

export const types: Array<any> = [
    { label: "Standard Selling", value: "Standard Selling" },
    { label: "Standard Buying", value: "Standard Buying" }
]