import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { htmlSanitizer } from "@/components/libs/libs";
import { Button } from "@/components/ui/button.tsx";
import { TableCell, TableRow } from "@/components/ui/table";
import { COMMON, PURCHASE_ORDER, PURCHASE_RECEIPT, STOCK_TRANSFER } from "@/consts/methods.consts.ts";
import { UOM } from "@/consts/schema.consts";
import { PURCHASE_RECEIPT_TAGS } from "@/consts/tag.consts";
import { customeJsonParser, getNumber } from "@/utils/utils.ts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappePostCall } from "frappe-react-hooks";
import { get } from "lodash";
import { Plus } from "lucide-react";
import React, { useEffect } from "react";
import { toast } from "sonner";
import * as Yup from "yup";
interface IProps {
    parentFormik: any
}

const NewItemListDataTable: React.FC<IProps> = ({ parentFormik }) => {
    const { actionHandler, moneyHandler, sortHandler, cellHandler } = useCustomTable()
    const { call, loading } = useFrappePostCall(PURCHASE_ORDER.GET_ITEM_LINE_DETAILS)

    const tableData = get(parentFormik.values, 'items', [])
    const onSubmitHandler = (values: any) => {
        call(values).then((res: any) => {
            const lineDetails = get(res, 'message', {})
            parentFormik.setFieldValue('items', [{
                price_list_rate: get(formik.values, 'price_list_rate') ? get(formik.values, 'price_list_rate') : get(lineDetails, 'price_list_rate'),
                description: lineDetails?.description,
                item_name: lineDetails?.item_name,
                item_code: lineDetails?.item_code,
                schedule_date: lineDetails?.schedule_date,
                net_rate: lineDetails?.net_rate,
                rate: lineDetails?.rate,
                tax_amount: lineDetails?.tax_amount,
                discount_amount: lineDetails?.discount_amount,
                qty: lineDetails?.qty,
                uom: lineDetails?.uom,
                tax_rate: lineDetails?.tax_rate,
                line_total: lineDetails?.line_total,
                custom_discount_percentage_p: get(formik.values, 'custom_discount_percentage_p') || 0,
                custom_discount_amount_q: get(formik.values, 'custom_discount_amount_q') || 0,
                warehouse: get(formik.values, 'warehouse') || '',
            }, ...tableData])
            formik.resetForm()

        }).catch((error: any) => {
            const serverMessages = get(error, '_server_messages', {})
            const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
            const message = customeJsonParser(jsonParsedServerMessage[0], '')
            toast.error(htmlSanitizer(message?.message || error.message || "An error occurred"));
        })
    }

    const formik = useFormik({
        initialValues: {
            item_code: "",
            qty: "",
            price_list_rate: "",
            uom: 'Nos',
            warehouse: "",
        },
        validationSchema: Yup.object({
            item_code: Yup
                .string()
                .required("Item code is required"),

            qty: Yup.number()
                .typeError('Quantity must be a number')
                .positive('Quantity cannot be negative')
                .test('is-valid-transfer', 'This field is required and only numbers can be entered', function (value: any) {
                    return this.parent.qty > 0
                }),

            custom_discount_amount_q: Yup.number()
                .typeError('Discount must be a number')
                .min(0, 'Discount cannot be negative')
                .nullable(),
            custom_discount_amount_p: Yup.number()
                .typeError('Discount must be a number')
                .min(0, 'Discount cannot be negative')
                .nullable(),

        }),
        onSubmit: onSubmitHandler
    });

    useEffect(() => {
        if (get(formik.values, 'item_code')) {
            call({
                'item_code': get(formik.values, 'item_code'),
                qty: 1,
                transaction_date: get(parentFormik.values, 'posting_date')
            })
                .then((res: any) => {
                    formik.setFieldValue("price_list_rate", get(res, 'message.price_list_rate'))
                })
        }
    }, [JSON.stringify(get(formik.values, 'item_code'))])

    const moneyFormatter = (amount: any) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "LKR",
        }).format(amount)
    }

    useEffect(() => {
        let total = 0;
        let order_discount_amount = get(parentFormik.values, 'discount_amount', 0) || 0

        const tableData = get(parentFormik.values, 'items', [])
        tableData.forEach((item: any) => {
            total += item.line_total
        });

        const amount = getNumber(total)
        const orderDiscountAmount = getNumber(order_discount_amount)
        const totalAfterOrderDiscount = amount - orderDiscountAmount

        const localTaxTotal = totalAfterOrderDiscount * 0.18
        const isTaxIncludedInBasicRate = get(parentFormik, "values.custom_tax_included_in_basic_rate", 1)

        const formattedTotal = moneyFormatter(amount)
        const formattedTotalAfterOrderDiscount = moneyFormatter(isTaxIncludedInBasicRate ? totalAfterOrderDiscount : localTaxTotal + totalAfterOrderDiscount)

        parentFormik.setFieldValue('total', formattedTotal)
        parentFormik.setFieldValue('total_after_order_discount', formattedTotalAfterOrderDiscount)

    }, [get(parentFormik.values, 'items', []), get(parentFormik, "values.custom_tax_included_in_basic_rate", 1),
    get(parentFormik.values, 'discount_amount', '')])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "item_code",
            header(ctx) {
                return sortHandler({
                    align: "start",
                    context: ctx,
                    text: 'Item Code',
                })
            },
        },
        {
            accessorKey: "description",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Name',
                })
            },
        },
        {
            accessorKey: "qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'QTY',
                    align: "end"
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
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'price_list_rate',
                    align: "end"
                })
            }
        },
        {
            accessorKey: "discount_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Discount',
                    align: "end"
                })
            },
            cell(ctx) {
                return (
                    <div className="!float-end">
                        {moneyHandler({
                            context: ctx,
                            accessorKey: 'discount_amount',
                            align: "end"
                        })}
                    </div>
                )
            }
        },
        {
            accessorKey: "rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Rate',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'rate',
                    align: "end"
                })
            }
        },
        {
            accessorKey: "tax_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Tax (%)',
                    align: "end"
                })
            },
            cell(ctx) {
                if (!get(parentFormik, "values.custom_is_tax_invoice")) {
                    return (
                        <div className=" float-end">
                            0%
                        </div>
                    )
                }

                return (
                    <div className=" float-end">
                        {ctx.getValue() as any}%
                    </div>
                )
            }
        },
        {
            accessorKey: "line_total",
            header(ctx) {
                return (
                    <div className="float-end">
                        {sortHandler({
                            context: ctx,
                            text: 'Line Total',
                            align: "end"
                        })}
                    </div>
                )
            },
            cell(ctx) {
                return (
                    <div className="!float-end">
                        {moneyHandler({
                            context: ctx,
                            accessorKey: 'line_total',
                            align: "end"
                        })}
                    </div>
                )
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
                                    let items = structuredClone(get(parentFormik.values, 'items'))
                                    const index = ctx.row.index
                                    items.splice(index, 1);
                                    parentFormik.setFieldValue('items', items)
                                }
                            }
                        ])}
                    </div>
                )
            }
        }
    ]

    const summaryLine = (
        <>
            <TableRow>
                <TableCell colSpan={8} key={"11"}>
                    <p className="font-bold"> Total</p>
                </TableCell>
                <TableCell key={"1"}>
                    <p className="font-bold float-end text-green-700">{get(parentFormik.values, 'total', 0)}</p>
                </TableCell>
            </TableRow>
            <TableRow>
                <TableCell colSpan={8} key={"22"}>
                    <p className="font-bold"> Discount Amount</p>
                </TableCell>

                <TableCell key={"2"} className="float-end">
                    <FormInput type="number" className="w-[140px] h-[30px] text-end" label="" name="discount_amount" formik={parentFormik} />
                </TableCell>
            </TableRow>
            <TableRow>
                <TableCell colSpan={8} key={"33"}>
                    <p className="font-bold">Total After Discount</p>
                </TableCell>

                <TableCell key={"3"} className="float-end">
                    {get(parentFormik.values, 'total_after_order_discount', 0)}
                </TableCell>
            </TableRow>
        </>
    )

    return (
        <>
            <Panel title="Items">
                <div className="grid grid-cols-4 gap-3">
                    <FormSearchableDropdown
                        isDisabled={loading}
                        isRequired
                        label="Item"
                        name="item_code"
                        formik={formik}
                        method={COMMON.GET_ITEM_LIST_FOR_PURCHASE_DD}
                        swrConfig={{ revalidateIfStale: true }}
                        methodBody={{}}
                        swrKey={PURCHASE_RECEIPT_TAGS.PURCHASE_RECEIPT_ITEM_DD} />

                    <FormDropDown
                        options={UOM}
                        label="UOM"
                        formik={formik}
                        name="uom"
                    />

                    <FormInput
                        type="number"
                        label="Quantity"
                        formik={formik}
                        name="qty"
                        isRequired
                    />

                    <FormInput
                        type="number"
                        label="Unit Price"
                        formik={formik}
                        name="price_list_rate"
                    />
                    <FormDropDown
                        method={PURCHASE_RECEIPT.GET_WAREHOUSE_LIST_DD}
                        methodBody={{ "item_code": get(formik, 'values.item_code') }}
                        swrConfig={{ revalidateIfStale: true }}
                        swrKey={"item-warehouse-list-dd-pi-new-" + get(formik, 'values.item_code')}
                        label="Warehouse" name="warehouse"
                        formik={formik}
                    />

                    <FormInput type="number" label="Discount Amount (Q)" formik={formik} name="custom_discount_amount_q" />
                    <FormInput type="number" label="Discount Percentage (P)" formik={formik} name="custom_discount_percentage_p" />
                </div>

                <div className="flex justify-end w-full gap-3 mt-3">
                    <Button size={"sm"} className="flex gap-2 pl-2" variant="outline"
                        onClick={formik.submitForm}>
                        <Plus className="h-4" /> Add Line
                    </Button>
                </div>

                <CustomTable disableExport summaryRow={summaryLine} isLoading={loading} searchable={false} pagination={false} showColumnFilters={false}
                    columns={columns}
                    data={tableData} />
            </Panel>
        </>
    )
}

export default NewItemListDataTable
