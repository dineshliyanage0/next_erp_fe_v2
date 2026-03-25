import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import Modal from "@/components/common/modal/Modal";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { COMMON, STOCK_RECONCILIATION } from "@/consts/methods.consts";
import { STOCK_RECONCILIATION_TAG } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappePostCall } from "frappe-react-hooks";
import { cloneDeep, get } from "lodash";
import moment from "moment";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const ItemListDataTable = ({ parentFormik, isLoading, isEditable }: any) => {
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false)
    const { sortHandler, linkHandler, moneyHandler, actionHandler } = useCustomTable()

    const {
        call: afterItemSelectCall,
        loading: afterItemSelectLoading
    } = useFrappePostCall(STOCK_RECONCILIATION.GET_STOCK_BALANCE);

    const tableData = get(parentFormik.values, 'items', [])

    const childFormik = useFormik({
        initialValues: {
        },
        validationSchema: Yup.object({
            item_code: Yup
                .string()
                .required("Item is required"),

            warehouse: Yup
                .string()
                .required("Warehouse is required")
                .typeError('only numbers are allowed'),

            qty: Yup
                .number()
                .required("Quantity is required")
                .typeError('only numbers are allowed'),

            valuation_rate: Yup
                .number()
                .required("Valuation Rate is required")
                .typeError('only numbers are allowed'),

        }),
        onSubmit: (values: any) => {
            if (!get(values, 'item_code')) {
                toast.warning("Please select an item");
                return;
            }

            const itemDropDownLabel = get(values, 'item_code_meta.label');
            const item_name = itemDropDownLabel.includes(',') ? itemDropDownLabel.split(',')[0].trim() : itemDropDownLabel;
            const tableData = get(parentFormik.values, 'items', []);
            const existsItemIndex = tableData.findIndex((item: any, index: number) =>
                item.item_code === values.item_code &&
                item.warehouse === values.warehouse &&
                index !== values.index
            );

            if (existsItemIndex > -1) {
                toast.warning('This item already exists');
                return;
            }

            const newData = [...tableData];

            if (typeof values.index === 'number') {
                newData[values.index] = { ...values, item_name };
            } else {
                newData.push({ ...values, item_name });
            }

            parentFormik.setFieldValue('items', newData);
            childFormik.resetForm();
            setIsOpen(false);
        }
    });

    const selectedItem = get(childFormik.values, 'item_code')
    const selectedWarehouse = get(childFormik.values, 'warehouse')

    useEffect(() => {
        childFormik.setFieldValue('valuation_rate', 0)
        if (selectedWarehouse && selectedWarehouse) afterItemSelectCall({
            item_code: selectedItem,
            warehouse: selectedWarehouse,
            posting_date: new Date(),
            posting_time: moment().format('HH:mm:ss'),
        }).then((response: any) => {
            const stockAndRate = get(response, 'message')
            const rate = get(stockAndRate, 'rate')
            if (rate) childFormik.setFieldValue('valuation_rate', rate)
        })
    }, [selectedItem, selectedWarehouse])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "idx",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'No'
                })
            },
        },
        {
            accessorKey: "item_code",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Code'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/item-master/${ctx.getValue()}`)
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
            accessorKey: "warehouse",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Warehouse'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/warehouse/${ctx.getValue()}`)
                    }
                })
            }
        },
        {
            accessorKey: "qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Quantity',
                })
            }
        },
        {
            accessorKey: "valuation_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Valuation Rate',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'valuation_rate',
                    align: "end"
                })
            }
        },
        ...isEditable ? [{
            accessorKey: "_",
            header() {
                return (
                    <div className="float-end">
                        Actions
                    </div>
                )
            },
            cell(ctx: any) {
                return (
                    <div className="float-end">
                        {actionHandler([
                            {
                                text: "Edit",
                                className: "text-blue-500",
                                onClick: () => {
                                    const values = { ...ctx.row.original, index: ctx.row.index };
                                    childFormik.setValues(values);
                                    setIsOpen(true);
                                }
                            },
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
                        ])}
                    </div>
                )
            },
        }] : []
    ]

    return (
        <>
            <CustomTable showColumnFilters={false} columns={columns} data={tableData} searchable={false} />

            <Modal className={'max-w-[450px]'} modalDialogTrigger={false} label={"Modal loading state"} isOpen={isOpen}
                onOpen={setIsOpen} title={`Edit Line ${get(childFormik, "values.item_code")}`}
                primaryAction={childFormik.submitForm}>

                <div className="grid grid-cols-1 gap-3">
                    <FormSearchableDropdown
                        isDisabled={isLoading}
                        isRequired label="Item"
                        name="item_code"
                        swrKey="new-stock-recon-items"
                        formik={childFormik} method={COMMON.SEARCH} methodBody={{
                            "doctype": "Item",
                            "reference_doctype": "Sales Invoice Item",
                            "query": "erpnext.controllers.queries.item_query",
                            "filters": { "is_sales_item": 1 },
                            "limit": 10

                        }} swrConfig={{ revalidateIfStale: true }}
                    />

                    <FormDropDown
                        isDisabled={isLoading}
                        isRequired
                        label="Warehouse"
                        name="warehouse"
                        formik={childFormik}
                        method={STOCK_RECONCILIATION.GET_WAREHOUSE_LIST}
                        methodBody={{ item_code: childFormik.values.item_code }}
                        swrKey={useSwrKey(STOCK_RECONCILIATION_TAG.WAREHOUSE_LIST_DD, childFormik.values.item_code) as any}
                    />

                    <FormInput
                        isDisabled={isLoading}
                        type="number"
                        min={0}
                        label="Quantity"
                        formik={childFormik}
                        name="qty"
                        isRequired
                    />

                    <FormInput
                        isDisabled={isLoading || afterItemSelectLoading}
                        type="number"
                        min={0}
                        label="Valuation Rate"
                        formik={childFormik}
                        name="valuation_rate"
                        isRequired
                    />
                </div>
            </Modal>
        </>
    )
}

export default ItemListDataTable
