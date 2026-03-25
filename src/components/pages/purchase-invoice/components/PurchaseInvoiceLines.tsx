import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { ExtendedDiscount } from "@/components/common/purchasing/extended-discounts/ExtendedDiscount";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { Button } from "@/components/ui/button.tsx";
import { TableCell, TableRow } from "@/components/ui/table";
import { COMMON, COMMON_METHODS, ITEM_MASTER, PURCHASE_ORDER } from "@/consts/methods.consts.ts";
import { UOM } from "@/consts/schema.consts";
import { PURCHASE_INVOICE_TAGS } from "@/consts/tag.consts";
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

const PurchaseInvoiceLines: React.FC<IProps> = ({ parentFormik }) => {

    const { actionHandler, sortHandler, moneyHandler, cellHandler } = useCustomTable()
    const { call, loading } = useFrappePostCall(PURCHASE_ORDER.GET_ITEM_LINE_DETAILS)

    const tableData = get(parentFormik.values, 'items', [])
    const onSubmitHandler = (values: any) => {

        toast.promise(call(values), {
            loading: 'Saving...',
            error: (error: any) => {
                const serverMessages = get(error, '_server_messages', {})
                const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                const message = customeJsonParser(jsonParsedServerMessage[0], '')
                return message?.message || error.message || "An error occurred";
            },
            success(res: any) {

                try {
                    const lineDetails = get(res, 'message', {})

                    parentFormik.setFieldValue('items', [{
                        price_list_rate: lineDetails?.price_list_rate,
                        description: lineDetails?.description,
                        item_name: lineDetails?.item_name,
                        item_code: lineDetails?.item_code,
                        schedule_date: lineDetails?.schedule_date,
                        qty: lineDetails?.qty,
                        uom: lineDetails?.uom,
                        net_rate: lineDetails?.net_rate,
                        tax_amount: lineDetails?.tax_amount,
                        tax_rate: lineDetails?.tax_rate,
                        line_total: lineDetails?.line_total,
                        is_service_item: get(values, 'is_service_item', ""),
                        expense_account: get(values, 'expense_account', "")
                    }, ...tableData])

                    formik.resetForm()
                } catch (error: any) {
                    toast.error('something went wrong')
                    throw error
                }
                return "Item added"
            }
        });
    }

    const formik = useFormik({
        initialValues: {
            item_code: "",
            qty: "",
            price_list_rate: "",
            uom: "Nos",
            is_service_item: false,
            expense_account: ""
        },
        validationSchema: Yup.object({
            item_code: Yup.string().required("Item code is required"),
            qty: Yup.string().required("Quantity is required"),
            is_service_item: Yup.boolean().notRequired(),
            expense_account: Yup.string()
                .when("is_service_item", {
                    is: true,
                    then: (schema) => schema.required("Expense Account is required"),
                    otherwise: (schema) => schema.notRequired(),
                }),
        }),
        onSubmit: onSubmitHandler
    });


    useEffect(() => {
        if (get(formik.values, 'item_code')) {
            call({
                item_code: get(formik.values, 'item_code'),
                qty: 1,
                transaction_date: get(parentFormik.values, 'posting_date')
            }).then((res: any) => {
                formik.setFieldValue("price_list_rate", get(res, 'message.price_list_rate'))
                formik.setFieldValue("is_service_item", get(res, 'message.is_service_item', false))
                formik.setFieldValue("expense_account", get(res, "message.default_expense_account"))
            })
        }
    }, [JSON.stringify(get(formik.values, 'item_code'))])

    const isServiceItem = get(formik, 'values.is_service_item', false)


    const moneyFormatter = (amount: any) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "LKR",
        }).format(amount)
    }


    useEffect(() => {
        // console.log(parentFormik.values)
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
    }, [get(parentFormik.values, 'items', []), get(parentFormik.values, 'discount_amount', ''), get(parentFormik, "values.custom_tax_included_in_basic_rate", 1)])


    const summaryLine = (
        <>
            <TableRow>
                <TableCell colSpan={6} key={"12jnj"}>
                    <p className="font-bold"> Total</p>
                </TableCell>
                {/* <TableCell key={"323hgh"}>
                    <p className="font-bold text-red-500">{get(parentFormik.values, 'total_tax', 0)}</p>
                </TableCell> */}
                <TableCell key={"434323"}>
                    <p className="font-bold text-green-700 float-end">{get(parentFormik.values, 'total', 0)}</p>
                </TableCell>
            </TableRow>
            <TableRow>
                <TableCell colSpan={6} key={"12jnj"}>
                    <p className="font-bold"> Discount Amount</p>
                </TableCell>

                <TableCell className="float-end" key={"434323"}>
                    <ExtendedDiscount newForm={true} formik={parentFormik} docstatus={0} />
                </TableCell>
            </TableRow>
            <TableRow>
                <TableCell colSpan={6} key={"12jnj"}>
                    <p className="font-bold">Total After Discount</p>
                </TableCell>

                <TableCell className="float-end" key={"434323"}>
                    {get(parentFormik.values, 'total_after_order_discount', 0)}
                </TableCell>
            </TableRow>
        </>
    )

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "item_code",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item',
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
            cell(ctx) {
                const item_name = cellHandler({
                    context: ctx,
                    accessorKey: 'description',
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
            accessorKey: "qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Quantity',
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
        },
        {
            accessorKey: "price_list_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Unit Price',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'price_list_rate',
                })
            }
        },
        {
            accessorKey: "tax_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Tax (%)',
                })
            },
            cell(ctx) {
                if (!get(parentFormik, "values.custom_is_tax_invoice")) {
                    return (
                        <div>
                            0%
                        </div>
                    )
                }

                return (
                    <div>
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
                    align: "end",
                    text: 'Line Total',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    align: "end",
                    accessorKey: 'line_total',
                })
            }
        },
        {
            accessorKey: "_",
            header() {
                return (
                    <div className="float-end">Actions</div>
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
                        method={COMMON.GET_ITEMS_FOR_PURCHASE_INVOICE}
                        swrConfig={{ revalidateIfStale: true }}
                        methodBody={{}}
                        swrKey={PURCHASE_INVOICE_TAGS.PURCHASE_INVOICE_ITEM_DD} />

                    <FormInput label="Quantity" formik={formik} name="qty" isRequired />
                    <FormDropDown method={COMMON_METHODS.GET_UOM_DD} swrConfig={{ revalidateIfStale: true }} label="UOM" formik={formik} name="uom" />
                    <FormInput label="Unit Price" formik={formik} name="price_list_rate" />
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

                <div className="flex justify-end w-full gap-3 mt-3">
                    <Button size={"sm"} className="flex gap-2 pl-2" variant="outline"
                        onClick={formik.submitForm}>
                        <Plus className="h-4" /> Add Line
                    </Button>
                </div>

                <CustomTable disableExport summaryRow={summaryLine} isLoading={loading} searchable={false} pagination={false} showColumnFilters={false}
                    columns={columns} data={tableData} />
            </Panel>
        </>
    )
}

export default PurchaseInvoiceLines

