import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import Modal from "@/components/common/modal/Modal.tsx";
import { ExtendedDiscount } from "@/components/common/purchasing/extended-discounts/ExtendedDiscount";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { htmlSanitizer } from "@/components/libs/libs";
import { TableCell, TableRow } from "@/components/ui/table";
import { COMMON_METHODS, ITEM_MASTER, STOCK_TRANSFER } from "@/consts/methods.consts.ts";
import { UOM } from "@/consts/schema.consts";
import { PURCHASE_INVOICE_TAGS, PURCHASE_RECEIPT_TAGS } from "@/consts/tag.consts";
import { currencyFormatter, frappeErrorHandlerV2 } from "@/utils/utils";
import { ColumnDef } from "@tanstack/react-table";
import clsx from "clsx";
import { useFormik } from "formik";
import { keyInvalidator, useFrappeUpdateDoc } from "frappe-react-hooks";
import { cloneDeep, get } from "lodash";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

interface IProps {
    parentFormik: any,
    isEditable: boolean,
    docstatus: number,
    onSave?: any
}

const ItemListDataTable: React.FC<IProps> = ({ parentFormik, isEditable, docstatus = 0, onSave = () => { } }: any) => {
    const navigate = useNavigate()
    const [isOpen, setIsOpen] = useState(false)
    const { sortHandler, linkHandler, moneyHandler, actionHandler, cellHandler } = useCustomTable()

    const swrKey = PURCHASE_RECEIPT_TAGS.VIEW + get(parentFormik.values, 'name')
    const { updateDoc } = useFrappeUpdateDoc({ invalidateKeys: [PURCHASE_INVOICE_TAGS.LIST, swrKey] })

    const tableData: Array<any> = get(parentFormik.values, 'items', [])

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            qty: Yup.number().required("Quantity is required").typeError('Quantity Should be number'),
        }),
        onSubmit: (values: any) => {
            const lines = cloneDeep(tableData)
            lines[get(values, 'index')] = values
            // parentFormik.setFieldValue('items', lines)
            toast.promise(updateDoc("Purchase Invoice", get(parentFormik.values, 'name'), { items: lines }), {
                loading: "Saving...",
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success() {
                    keyInvalidator([swrKey])
                    return 'Purchase invoice has been updated';
                }
            });
            setIsOpen(false)
        }
    });

    const isServiceItem = get(formik, 'values.is_service_item', false)

    const deleteItemHandler = (itemIndex: number) => {
        const lines = cloneDeep(tableData)
        lines.splice(itemIndex, 1)
        updateDoc('Purchase Invoice', get(parentFormik.values, 'name'), { items: lines }).catch((error: any) => {
            toast.error(frappeErrorHandlerV2(error))
        }).then(() => {
            keyInvalidator([swrKey])
        })
    }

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
                    text: 'Item Code',
                    align: 'start'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => navigate(`/app/item-master/${ctx.row.getValue("item_code")}`),
                    align: 'start'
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
            },
            cell(ctx) {
                const item_name = cellHandler({
                    context: ctx,
                    accessorKey: 'item_name',
                })
                const serviceItem = get(ctx, 'row.original.is_service_item')
                const expense_account = get(ctx, 'row.original.expense_account')

                if (serviceItem) {
                    return (
                        <div>
                            <div>
                                {item_name}
                            </div>
                            <div className=" max-w-[140px] text-xs opacity-50 truncate">
                                {expense_account}
                            </div>
                        </div>
                    )
                }

                return item_name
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
                const value = ctx.getValue()
                if (value) {
                    return linkHandler({
                        context: ctx,
                        onClick: () => navigate(`/app/warehouse/${ctx.row.getValue("warehouse")}`)
                    })
                }

                return <div>
                    N/A
                </div>

            }
        },
        {
            accessorKey: "qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'QTY',
                    align: 'end'
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: 'qty',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "uom",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'UOM',
                    align: 'end'
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: 'uom',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "price_list_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Unit Price',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'price_list_rate',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "discount_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Discount',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'discount_amount',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Rate',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'rate',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "tax_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Tax (%)',
                    align: 'end'
                })
            },
            cell(ctx) {
                if (!get(parentFormik, "values.custom_is_tax_invoice")) {
                    return (
                        <div className={"text-end"}>
                            0%
                        </div>
                    )
                }

                if (!isEditable) {
                    return (
                        <div className="text-end">
                            {ctx.getValue() as any}%
                        </div>
                    )
                }

                return (
                    <div className="text-end">
                        {ctx.getValue() as any}%
                    </div>
                )
            }
        },
        // {
        //     accessorKey: "tax_amount",
        //     header(ctx) {
        //         return sortHandler({
        //             context: ctx,
        //             text: 'Tax',
        //             align: !isEditable ? 'end' : 'start'
        //         })
        //     },
        //     cell(ctx) {
        //         return moneyHandler({
        //             context: ctx,
        //             accessorKey: 'tax_amount',
        //             align: !isEditable ? 'end' : 'start'
        //         })
        //     }
        // },
        {
            accessorKey: "line_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Line Total',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'line_total',
                    align: 'end'
                })
            }
        },
        ...isEditable ? [
            {
                accessorKey: "_",
                header: (_ctx: any) => {
                    return (
                        <div className="flex justify-end">
                            Action
                        </div>
                    )
                },
                cell(ctx: any) {
                    return (
                        <div className={"flex justify-end"}>
                            {
                                actionHandler([
                                    {
                                        text: "Edit",
                                        className: "text-blue-500",
                                        isDisabled: isEditable,
                                        onClick: () => {
                                            let values = { ...ctx.row.original, index: ctx.row.index }
                                            formik.setValues(values)
                                            setIsOpen(true)
                                        }
                                    },
                                    {
                                        text: "Delete",
                                        className: "text-blue-500",
                                        onClick: () => {
                                            deleteItemHandler(ctx.row.index)
                                        }
                                    },
                                ])
                            }
                        </div>
                    )
                },
            }
        ] : []

    ]

    const summaryLine = (
        <>
            <TableRow>
                <TableCell colSpan={10} key={"11"}>
                    <p className="font-bold">Total</p>
                </TableCell>
                <TableCell key={"111"}>
                    <p className={`font-bold text-end text-green-700`}>{currencyFormatter(get(parentFormik.values, "total") || 0)}</p>
                </TableCell>
            </TableRow>

            <TableRow>
                <TableCell colSpan={10} key={"22"}>
                    <p className="font-bold">Discount Amount</p>
                </TableCell>

                <TableCell key={"222"} className="float-end">
                    <ExtendedDiscount onDocSave={onSave} formik={parentFormik} docstatus={docstatus} />
                </TableCell>
            </TableRow>

            <TableRow>
                <TableCell colSpan={10} key={"33"}>
                    <p className="font-bold">Net Amount</p>
                </TableCell>

                <TableCell key={"333"} className="float-end">
                    <p className={`font-bold text-end text-green-700`}>{currencyFormatter(get(parentFormik.values, "net_total") || 0)}</p>
                </TableCell>
            </TableRow>

            <TableRow>
                <TableCell colSpan={10} key={"44"}>
                    <p className="font-bold">Total Taxes and Charges</p>
                </TableCell>

                <TableCell key={"444"} className="float-end">
                    <p className={`font-bold text-end`}>{currencyFormatter(get(parentFormik.values, "total_taxes_and_charges") || 0)}</p>
                </TableCell>
            </TableRow>

            <TableRow>
                <TableCell colSpan={10} key={"55"}>
                    <p className="font-bold">Grand Total</p>
                </TableCell>

                <TableCell key={"555"}>
                    <p className={`font-bold text-end`}>{currencyFormatter(get(parentFormik.values, 'grand_total', 0))}</p>
                </TableCell>
            </TableRow>
        </>
    )

    return (
        <>
            <CustomTable searchable={false} showColumnFilters={false} disableExport summaryRow={summaryLine} columns={columns} data={tableData} />

            <Modal className={'max-w-[600px]'} modalDialogTrigger={false} label={"Modal loading state"} isOpen={isOpen}
                onOpen={setIsOpen} title={"Edit Line"} primaryAction={formik.submitForm}>

                <div className="grid grid-cols-2 gap-3">
                    <FormDropDown method={COMMON_METHODS.GET_UOM_DD} swrConfig={{ revalidateIfStale: true }} label="UOM" formik={formik} name="uom" />
                    <FormInput type="number" label="Qty" name="qty" formik={formik} />
                    {
                        !Boolean(isServiceItem) && <FormDropDown method={STOCK_TRANSFER.GET_WAREHOUSE_LIST} label="Warehouse" name="warehouse"
                            formik={formik} />
                    }
                    {
                        Boolean(isServiceItem) && <FormSearchableDropdown
                            label="Expense Account"
                            name="expense_account"
                            formik={formik}
                            method={ITEM_MASTER.GET_ACCOUNTS_FOR_SERVICE_ITEMS}
                            swrKey={'expense-accounts'}
                            methodBody={{
                            }}
                            isRequired />
                    }
                </div>
            </Modal>
        </>
    )
}

export default ItemListDataTable