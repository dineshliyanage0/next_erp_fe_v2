import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import Modal from "@/components/common/modal/Modal.tsx";
import { ExtendedDiscount } from "@/components/common/purchasing/extended-discounts/ExtendedDiscount";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import useDisclosureState from "@/components/hooks/useDisclosureState";
import { htmlSanitizer } from "@/components/libs/libs";
import { TableCell, TableRow } from "@/components/ui/table";
import { COMMON, COMMON_METHODS, PURCHASE_RECEIPT, STOCK_TRANSFER } from "@/consts/methods.consts.ts";
import { UOM } from "@/consts/schema.consts";
import { PURCHASE_RECEIPT_TAGS } from "@/consts/tag.consts";
import { currencyFormatter } from "@/utils/utils";
import { ColumnDef } from "@tanstack/react-table";
import clsx from "clsx";
import { useFormik } from "formik";
import { keyInvalidator, useFrappeUpdateDoc } from "frappe-react-hooks";
import { cloneDeep, get } from "lodash";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import ItemAllocationDialog from "./ItemAllocationDialog";

interface IProps {
    parentFormik: any,
    isEditable: boolean,
    docstatus: number,
    onSave: any
}

const ItemListDataTable: React.FC<IProps> = ({ parentFormik, isEditable, docstatus, onSave = () => { } }) => {
    const navigate = useNavigate()
    const disclosure = useDisclosureState()
    const [isOpen, setIsOpen] = useState(false)
    const { sortHandler, linkHandler, cellHandler, moneyHandler, actionHandler } = useCustomTable()

    const swrKey = PURCHASE_RECEIPT_TAGS.VIEW + get(parentFormik.values, 'name')
    const { updateDoc } = useFrappeUpdateDoc({ invalidateKeys: [PURCHASE_RECEIPT_TAGS.LIST, swrKey] })

    const tableData: Array<any> = get(parentFormik.values, 'items', [])

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            qty: Yup.number().required("Quantity is required").typeError('Quantity Should be number'),
            custom_discount_amount_q: Yup.number()
                .typeError('Discount must be a number')
                .min(0, 'Discount cannot be negative')
                .nullable(),
            custom_discount_amount_p: Yup.number()
                .typeError('Discount must be a number')
                .min(0, 'Discount cannot be negative')
                .nullable(),
        }),
        onSubmit: (values: any) => {
            const lines = cloneDeep(tableData)
            lines[get(values, 'index')] = { ...values, "received_qty": get(values, 'qty') }
            toast.promise(updateDoc("Purchase Receipt", get(parentFormik.values, 'name'), { items: lines }), {
                loading: "Saving...",
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success() {
                    keyInvalidator([swrKey])
                    setIsOpen(false)
                    return 'Purchase Receipt has been updated';
                }
            });
        }
    });

    const onDeleteHandler = (lines: any) => {
        toast.promise(updateDoc("Purchase Receipt", get(parentFormik.values, 'name'), { items: lines }), {
            loading: "Saving...",
            error: (error: any) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success() {
                keyInvalidator([swrKey])
                return 'Purchase Receipt has been updated';
            }
        });
    }

    const summaryLine = (
        <>
            <TableRow>
                <TableCell colSpan={10} key={"1"}>
                    <p className="font-bold"> Total</p>
                </TableCell>
                <TableCell key={"111"}>
                    <p className={`font-bold text-end text-green-700`}>{currencyFormatter(get(parentFormik.values, "total") || 0)}</p>
                </TableCell>
            </TableRow>

            <TableRow>
                <TableCell colSpan={10} key={"2"}>
                    <p className="font-bold"> Discount Amount</p>
                </TableCell>

                <TableCell key={"2"} className="float-end">
                    <ExtendedDiscount onDocSave={onSave} formik={parentFormik} docstatus={docstatus} />
                </TableCell>
            </TableRow>

            <TableRow>
                <TableCell colSpan={10} key={"5"}>
                    <p className="font-bold">Net Total</p>
                </TableCell>

                <TableCell key={"5"} className="float-end">
                    <p className={`font-bold text-end text-green-700`}>{currencyFormatter(get(parentFormik.values, "net_total") || 0)}</p>
                </TableCell>
            </TableRow>

            <TableRow>
                <TableCell colSpan={10} key={"23"}>
                    <p className="font-bold">Total Tax and Charges</p>
                </TableCell>

                <TableCell key={"3"} className="float-end">
                    <p className={`font-bold text-end`}>{currencyFormatter(get(parentFormik.values, "total_taxes_and_charges") || 0)}</p>
                </TableCell>
            </TableRow>

            <TableRow>
                <TableCell colSpan={10} key={"34"}>
                    <p className="font-bold">Grand Total</p>
                </TableCell>

                <TableCell key={"4"}>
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
                    text: 'Item Name',
                    align: 'start'
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: 'item_name',
                    align: 'start'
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
                const value = ctx.row.getValue("warehouse")

                if (value) {
                    return linkHandler({
                        context: ctx,
                        onClick: () => navigate(`/app/warehouse/${ctx.row.getValue("warehouse")}`)
                    })
                }

                return (
                    <div>
                        N/A
                    </div>
                )
            }
        },
        {
            accessorKey: "qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'QTY',
                    align: 'end',
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: 'qty',
                    align: 'end',
                })
            }
        },
        {
            accessorKey: "uom",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'UOM',
                    align: 'end',
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: 'uom',
                    align: 'end',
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
                    const isAvailableMW: Boolean = ctx.row.original?.is_available_mw ? ctx.row.original?.is_available_mw : false
                    return (
                        <div className={"flex justify-end"}>
                            {
                                actionHandler([
                                    isAvailableMW
                                        ? {
                                            text: "Allocate",
                                            className: `text-blue-500`,
                                            isDisabled: isEditable,
                                            onClick: () => {
                                                disclosure.onOpen({
                                                    data: ctx.row.original?.moveable_warehouses,
                                                    selectedRow: ctx.row.original
                                                });
                                            },
                                        }
                                        : null,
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
                                        isDisabled: isEditable,
                                        onClick: () => {
                                            const lines = cloneDeep(tableData)
                                            lines.splice(ctx.row.index, 1)
                                            onDeleteHandler(lines)
                                        }
                                    },
                                ].filter(Boolean) as any[]
                                )
                            }
                        </div>
                    )
                },
            }] : [])
    ]

    return (
        <>
            <ItemAllocationDialog disclosure={disclosure} />
            <CustomTable disableExport summaryRow={summaryLine} searchable={false} showColumnFilters={false} columns={columns} data={tableData} />

            <Modal className={'max-w-[600px]'} modalDialogTrigger={false} label={"Modal loading state"} isOpen={isOpen}
                onOpen={setIsOpen} title={"Edit Line"} primaryAction={formik.submitForm}>

                <div className="grid grid-cols-2 gap-3">
                    <FormDropDown label="UOM" formik={formik} name="uom" method={COMMON_METHODS.GET_UOM_DD} swrConfig={{ revalidateIfStale: true }} />
                    <FormInput type="number" label="Qty" name="qty" formik={formik} />
                    <FormDropDown
                        method={PURCHASE_RECEIPT.GET_WAREHOUSE_LIST_DD}
                        methodBody={{ "item_code": get(formik, 'values.item_code') }}
                        swrConfig={{ revalidateIfStale: true }}
                        swrKey={"item-warehouse-list-dd-pi-view-" + get(formik, 'values.item_code')}
                        label="Warehouse"
                        name="warehouse"
                        formik={formik} />

                    <FormInput type="number" label="Discount Amount (Q)" formik={formik} name="custom_discount_amount_q" />
                    <FormInput type="number" label="Discount Percentage (P)" formik={formik} name="custom_discount_percentage_p" />

                </div>
            </Modal>
        </>
    )
}

export default ItemListDataTable