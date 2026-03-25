import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { Button } from "@/components/ui/button";
import { COMMON, STOCK_RECONCILIATION } from "@/consts/methods.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall, useFrappePostCall } from "frappe-react-hooks";
import _, { cloneDeep, get } from "lodash";
import { Plus } from "lucide-react";
import moment from "moment";
import { useEffect } from "react";
import { toast } from "sonner";
import * as Yup from "yup";

const ItemListTable = ({ parentFormik, loading }: any) => {
    const { moneyHandler, actionHandler, sortHandler } = useCustomTable()
    const {
        call: afterItemSelectCall,
        loading: afterItemSelectLoading
    } = useFrappePostCall(STOCK_RECONCILIATION.GET_STOCK_BALANCE);

    const childFormik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            item_code: Yup.string().required("Item is required"),
            warehouse: Yup.string().required("Warehouse is required").typeError('only numbers are allowed'),
            qty: Yup.number().required("Quantity is required").typeError('only numbers are allowed'),
            valuation_rate: Yup.number().required("Valuation Rate is required").typeError('only numbers are allowed'),
        }),
        onSubmit: async (values: any) => {
            if (!get(values, 'item_code')) {
                toast.warning("Please select an item")
                return
            }
            const itemDropDownLabel = get(values, 'item_code_meta.label')
            const item_name = itemDropDownLabel.includes(',') ? itemDropDownLabel.split(',')[0].trim() : itemDropDownLabel
            const tableData = get(parentFormik.values, 'items', [])
            const existsItemIndex = tableData.findIndex((item: any) => item.item_code == values.item_code && item.warehouse == values.warehouse)
            if (existsItemIndex > -1) {
                toast.warning('This item is already exists')
                return
            }
            parentFormik.setFieldValue('items', [...tableData, { ...values, item_name: item_name }].reverse())
            childFormik.resetForm()
        }
    });

    const selectedItem = get(childFormik.values, 'item_code')
    const selectedWarehouse = get(childFormik.values, 'warehouse')

    useEffect(() => {
        childFormik.setFieldValue('qty', 0)
        childFormik.setFieldValue('valuation_rate', 0)
        if (selectedWarehouse && selectedWarehouse) afterItemSelectCall({
            item_code: selectedItem,
            warehouse: selectedWarehouse,
            posting_date: new Date(),
            posting_time: moment().format('HH:mm:ss'),
        }).then((response: any) => {
            const stockAndRate = get(response, 'message')
            const qty = get(stockAndRate, 'qty')
            const rate = get(stockAndRate, 'rate')
            if (qty) childFormik.setFieldValue('qty', qty)
            if (rate) childFormik.setFieldValue('valuation_rate', rate)
        })
    }, [selectedItem, selectedWarehouse])

    const { data } = useFrappeGetCall(STOCK_RECONCILIATION.GET_WAREHOUSE_LIST,
        { item_code: childFormik.values.item_code },
        childFormik.values.item_code ? childFormik.values.item_code : null)

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "item_code",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Code',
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
        },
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
            accessorKey: "qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Quantity',
                })
            },
        },
        {
            accessorKey: "valuation_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Valuation Rate',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'valuation_rate',
                })
            }
        },
        {
            accessorKey: "_",
            header: "Actions",
            cell(ctx) {
                return actionHandler([
                    {
                        text: "Delete",
                        className: "text-red-500",
                        onClick: () => {
                            let items = cloneDeep(get(parentFormik.values, 'items'))
                            const index = ctx.row.index
                            items.splice(index, 1);
                            parentFormik.setFieldValue('items', items)
                        }
                    }
                ])
            }
        }
    ]

    return (
        <>
            <Panel disabled={loading} title="Items">
                <div className="grid grid-cols-4 gap-3">

                    <FormSearchableDropdown isDisabled={loading} isRequired label="Item" name="item_code" swrKey="new-stock-recon-items"
                        formik={childFormik} method={COMMON.SEARCH} methodBody={{
                            "doctype": "Item",
                            "reference_doctype": "Sales Invoice Item",
                            "query": "erpnext.controllers.queries.item_query",
                            "filters": { "is_sales_item": 1 },
                            "limit": 10

                        }} swrConfig={{ revalidateIfStale: true }} />

                    <FormDropDown isDisabled={loading} isRequired label="Warehouse" name="warehouse"
                        formik={childFormik} options={_.get(data, "message")} />
                    <FormInput isDisabled={afterItemSelectLoading || loading} type="number" min={0} label="Quantity"
                        formik={childFormik} name="qty" isRequired />
                    <FormInput isDisabled={afterItemSelectLoading || loading} type="number" min={0}
                        label="Valuation Rate" formik={childFormik} name="valuation_rate" isRequired />
                </div>

                <div className="flex justify-end w-full gap-3 mt-3">
                    <Button disabled={loading} size={"sm"} className="flex pl-2" variant={"outline"}
                        onClick={childFormik.submitForm}>
                        <Plus className="h-4" /> Add Line
                    </Button>
                </div>
                <CustomTable isLoading={loading} searchable={false} pagination={false} showColumnFilters={false}
                    columns={columns} data={get(parentFormik.values, 'items', [])} />
            </Panel>
        </>
    )
}

export default ItemListTable