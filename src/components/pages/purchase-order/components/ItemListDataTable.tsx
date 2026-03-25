import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import Modal from "@/components/common/modal/Modal.tsx";
import { ExtendedDiscount } from "@/components/common/purchasing/extended-discounts/ExtendedDiscount";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { htmlSanitizer } from "@/components/libs/libs";
import { TableCell, TableRow } from "@/components/ui/table";
import { COMMON_METHODS } from "@/consts/methods.consts";
import { UOM } from "@/consts/schema.consts";
import { PURCHASE_ORDER_TAGS } from "@/consts/tag.consts";
import { currencyFormatter } from "@/utils/utils";
import { ColumnDef } from "@tanstack/react-table";
import clsx from "clsx";
import { useFormik } from "formik";
import { keyInvalidator, useFrappeUpdateDoc } from "frappe-react-hooks";
import { cloneDeep, get } from "lodash";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

interface IProps {
    parentFormik: any,
    isEditable: boolean,
    docstatus?: number,
    onSave: any
}

const ItemListDataTable: React.FC<IProps> = ({ parentFormik, isEditable, docstatus, onSave }) => {
    const navigate = useNavigate()
    const [isOpen, setIsOpen] = useState(false)
    const { sortHandler, linkHandler, moneyHandler, actionHandler, cellHandler } = useCustomTable()

    const swrKey = PURCHASE_ORDER_TAGS.VIEW + get(parentFormik.values, 'name')
    const { updateDoc } = useFrappeUpdateDoc({ invalidateKeys: [PURCHASE_ORDER_TAGS.LIST, swrKey] })

    const tableData: Array<any> = get(parentFormik.values, 'items', [])

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            qty: Yup.number().required("Quantity is required").typeError('Quantity Should be number'),
            discount_amount: Yup.number()
                .typeError('Discount must be a number')
                .min(0, 'Discount cannot be negative')
                .nullable(),
            custom_discount_amount_q: Yup.number()
                .typeError('Discount must be a number')
                .min(0, 'Discount cannot be negative')
                .nullable(),
            custom_discount_percentage_p: Yup.number()
                .typeError('Discount must be a number')
                .min(0, 'Discount cannot be negative')
                .nullable(),

        }),
        onSubmit: (values: any) => {
            const lines = cloneDeep(tableData)
            lines[get(values, 'index')] = {
                "name": get(values, "name"),
                "idx": get(values, "idx"),
                "item_code": get(values, "item_code"),
                "qty": get(values, "qty"),
                "price_list_rate": get(values, "price_list_rate"),
                "uom": get(values, "uom"),
                "custom_discount_percentage_p": get(values, "custom_discount_percentage_p"),
                "custom_discount_amount_q": get(values, "custom_discount_amount_q"),
            }
            toast.promise(updateDoc("Purchase Order", get(parentFormik.values, 'name'), { items: lines }), {
                loading: "Saving...",
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success() {
                    keyInvalidator([swrKey])
                    return 'Purchase order has been updated';
                }
            });
            setIsOpen(false)
        }
    });

    const onDeleteHandler = (items: any) => {
        toast.promise(updateDoc("Purchase Order", get(parentFormik.values, 'name'), { items: items }), {
            loading: "Saving...",
            error: (error: any) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success() {
                keyInvalidator([swrKey])
                return 'Purchase order has been updated';
            }
        });
    }

    const qty = get(formik.values, 'qty')

    useEffect(() => {
        const amount = (qty * get(formik.values, 'rate')).toFixed(2)
        formik.setFieldValue('amount', amount)

    }, [qty])

    const summaryLine = (
        <>
            <TableRow>
                <TableCell colSpan={9} key={"1"}>
                    <p className="font-bold">Total</p>
                </TableCell>
                <TableCell key={"111"}>
                    <p className={`font-bold text-end text-green-700`}>{currencyFormatter(get(parentFormik.values, "total") || 0)}</p>
                </TableCell>
            </TableRow>

            <TableRow>
                <TableCell colSpan={9} key={"22"}>
                    <p className="font-bold"> Discount Amount</p>
                </TableCell>

                <TableCell key={"2222"} className="float-end">
                    <ExtendedDiscount onDocSave={onSave} formik={parentFormik} docstatus={docstatus || 0} />
                </TableCell>
            </TableRow>

            <TableRow>
                <TableCell colSpan={9} key={"11"}>
                    <p className="font-bold"> Net Total</p>
                </TableCell>
                <TableCell key={"111"}>
                    <p className={`font-bold text-end text-green-700`}>{currencyFormatter(get(parentFormik.values, "net_total") || 0)}</p>
                </TableCell>
            </TableRow>

            <TableRow>
                <TableCell colSpan={9} key={"2"}>
                    <p className="font-bold">Total Taxes and Charges</p>
                </TableCell>

                <TableCell key={"44"}>
                    <p className={`font-bold text-end`}>{currencyFormatter(get(parentFormik.values, "total_taxes_and_charges") || 0)}</p>
                </TableCell>
            </TableRow>

            <TableRow>
                <TableCell colSpan={9} key={"3"}>
                    <p className="font-bold">Grand Total</p>
                </TableCell>

                <TableCell key={"44"}>
                    <p className={`font-bold text-end`}>{currencyFormatter(get(parentFormik.values, 'grand_total', 0))}</p>
                </TableCell>
            </TableRow>
        </>
    )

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
                    onClick: () => navigate(`/app/item-master/${ctx.row.getValue("item_code")}`)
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
                return cellHandler({
                    context: ctx,
                    accessorKey: 'item_name',
                })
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
                    text: 'Discount Amount',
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
                        <div className={clsx("text-end")}>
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
        {
            accessorKey: "line_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Line Total',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'line_total',
                    align: "end"
                })
            }
        },
        ...(isEditable ?
            [{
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
                                            console.log(values, 'values')
                                            formik.setValues(values)
                                            setIsOpen(true)
                                        }
                                    },
                                    {
                                        text: "Delete",
                                        className: "text-blue-500",
                                        onClick: () => {
                                            const lines = cloneDeep(tableData)
                                            lines.splice(ctx.row.index, 1)
                                            onDeleteHandler(lines)
                                        }
                                    },
                                ])
                            }
                        </div>
                    )
                },
            }] : [])
    ]

    return (
        <>
            <CustomTable disableExport summaryRow={summaryLine} searchable={false} showColumnFilters={false} pagination={false} columns={columns} data={tableData} />

            <Modal className={'max-w-[350px]'} modalDialogTrigger={false} label={"Modal loading state"} isOpen={isOpen}
                onOpen={setIsOpen} title={"Edit Line"} primaryAction={formik.submitForm}>

                <div className="grid grid-cols-1 gap-3">
                    <FormInput isRequired type="number" label="Qty" name="qty" formik={formik} />
                    <FormInput type="number" label="Unit Price" formik={formik} name="price_list_rate" />
                    <FormDropDown method={COMMON_METHODS.GET_UOM_DD} swrConfig={{ revalidateIfStale: true }} label="UOM" name="uom" formik={formik} />
                    <FormInput type="number" label="Discount Amount (Q)" formik={formik} name="custom_discount_amount_q" />
                    <FormInput type="number" label="Discount Percentage (P)" formik={formik} name="custom_discount_percentage_p" />
                </div>
            </Modal>
        </>
    )
}

export default ItemListDataTable