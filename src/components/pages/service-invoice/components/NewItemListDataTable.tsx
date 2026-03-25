import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { Button } from "@/components/ui/button";
import { COMMON, SALES_INVOICE, SALES_ORDER } from "@/consts/methods.consts";
import { SERVICE_INVOICE_TAGS } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall, useFrappeGetDoc, useFrappePostCall } from "frappe-react-hooks";
import { cloneDeep, debounce, get } from "lodash";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import * as Yup from "yup";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import { useEffect, useRef, useState } from "react";
import { TableCell, TableRow } from "@/components/ui/table";
import { getNumber, htmlSanitizer } from "@/components/libs/libs";

const NewItemListDataTable = ({ parentFormik, parentLoading }: any) => {
    const { sortHandler, linkHandler, moneyHandler, actionHandler } = useCustomTable()
    const [taxAndDiscount, setTaxAndDiscount]: any = useState(({ "total": 0, "total_tax": 0, "total_after_order_discount": 0 }))
    const [isDiscountFocused, setIsDiscountFocused] = useState(false)
    const discountRef = useRef(null)

    const { call, loading } = useFrappePostCall(SALES_INVOICE.GET_ITEM_EXTRA_DETAILS);
    const { call: itemPriceCall } = useFrappePostCall(SALES_INVOICE.GET_ITEM_PRICE_WITH_PRICE_RULES);
    const { data: pricingRuleEnabled } = useFrappeGetCall(SALES_INVOICE.ENABLE_PRICE_RULE)
    const isPricingRuleEnabled = get(pricingRuleEnabled, 'message', 0)

    const childFormik = useFormik({
        initialValues: {} as any,
        validationSchema: Yup.object({
            item_code: Yup.string().required("Item is required"),
            qty: Yup.number().required("Quantity is required").typeError('only numbers are allowed'),
        }),
        onSubmit: async (values) => {
            if (!get(values, 'item_code')) {
                toast.warning("Please select an item")
                return
            }
            if (!get(parentFormik.values, 'customer')) {
                toast.warning("Please select customer")
                return
            }

            const { price_list_rate, ...updatedValues } = values;
            const finalValues = isPricingRuleEnabled ? updatedValues : values;

            const tableData = get(parentFormik.values, 'items', [])
            try {
                const lineDetailsResponse = await call({
                    ...finalValues,
                    customer: get(parentFormik.values, 'customer')
                })
                const lineDetails = get(lineDetailsResponse, 'message', {})

                if (lineDetails.item_group === "Fuel" && !get(values, 'custom_pump')) {
                    toast.warning("Please select a pump")
                    return
                }

                parentFormik.setFieldValue('items', [{
                    ...lineDetails,
                    custom_pump: childFormik.values?.custom_pump
                }, ...tableData])

                childFormik.resetForm()
            } catch (error: any) {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                toast.error(htmlSanitizer(err_msg?.message || "An error occurred"))
                throw error
            }
        }
    });

    const { data, isLoading } = useFrappeGetDoc("Item", childFormik.values.item_code, childFormik.values.item_code ? childFormik.values.item_code : null)

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "item_code",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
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
            accessorKey: "qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Quantity',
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
        {
            accessorKey: "_",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Actions',
                })
            },
            cell(ctx) {
                return (<div className="float-end">
                    {actionHandler([
                        {
                            text: "Delete",
                            className: "text-red-500 ",
                            onClick: () => {
                                let items = cloneDeep(get(parentFormik.values, 'items'))
                                const index = ctx.row.index
                                items.splice(index, 1);
                                parentFormik.setFieldValue('items', items)
                            }
                        }
                    ])}
                </div>)

            }
        }
    ]

    const transactionDate = get(parentFormik.values, 'posting_date')
    const customer = get(parentFormik.values, 'customer')
    const priceListRate = get(childFormik.values, 'price_list_rate')

    useEffect(() => {
        const fetchItemPrice = () => {
            itemPriceCall({
                item_code: childFormik.values.item_code,
                transaction_date: transactionDate,
                qty: childFormik.values.qty,
                customer: customer
            }).then((data) => {
                const itemPrice = get(data, "message.price_list_rate", null);
                const pricingRule = get(data, "message.pricing_rule")

                if (priceListRate != itemPrice) {
                    childFormik.setFieldValue('price_list_rate', itemPrice)
                    childFormik.setFieldValue('pricing_rule', pricingRule)
                }
            }).catch((error) => {
                console.error("Error fetching item price:", error);
            })
        };

        const debouncedFetchItemPrice = debounce(fetchItemPrice, 500);

        debouncedFetchItemPrice();

        return () => {
            debouncedFetchItemPrice.cancel();
        };
    }, [childFormik.values.qty, childFormik.values.item_code, customer]);

    const selectedItemPrice = get(childFormik.values, 'message', null)
    const hasServiceItemSelected = get(data, 'item_group') === "Service"

    const setQtyByAmount = (a: any) => {
        const amount = getNumber(a);
        if (get(childFormik.values, 'price_list_rate')) {
            const qty = (amount / +get(childFormik.values, 'price_list_rate'))
            childFormik.setFieldValue('qty', qty <= 0 ? 0 : qty)
        }
        else {
            const qty = (amount / selectedItemPrice)
            childFormik.setFieldValue('qty', qty <= 0 ? 0 : qty)
        }
    }

    useEffect(() => {
        childFormik.setFieldValue("custom_pump", "")
    }, [childFormik.values.item_code])

    useEffect(() => {
        if (childFormik.values.item_code && (childFormik.values.amount || childFormik.values.amount == 0)) {
            if (!selectedItemPrice && !get(childFormik, 'values.price_list_rate')) {
                toast.error("Quantity calculation based on the amount is not functioning because the item price is unavailable")
                return
            }

            setQtyByAmount(childFormik.values.amount)
        }
    }, [childFormik.values.amount, childFormik.values.price_list_rate])

    useEffect(() => {
        if (get(childFormik.values, 'item_code')) {
            childFormik.setFieldValue('price_list_rate', selectedItemPrice ? selectedItemPrice : 0)
        }
    }, [JSON.stringify(selectedItemPrice)])

    useEffect(() => {
        let total = 0;
        const tableData = get(parentFormik.values, 'items', [])
        tableData.forEach((item: any) => {
            total += item.line_total
        });

        const amount = parseFloat(`${total}`)

        const formatted = new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "LKR",
        }).format(amount)

        parentFormik.setFieldValue('total', formatted)
    }, [get(parentFormik.values, 'items', [])])


    useEffect(() => {
        if (data?.item_group) {
            const itemGroup = get(data, "item_group", null)

            if (itemGroup == "Service") {
                childFormik.setFieldValue("qty", 1)
            }

        }
    }, [data?.item_group])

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

        setTaxAndDiscount({
            'total': formattedTotal,
            'total_after_order_discount': formattedTotalAfterOrderDiscount
        })
    }, [JSON.stringify(get(parentFormik.values, 'items', [])), JSON.stringify(get(parentFormik.values, 'discount_amount', ''))])

    useEffect(() => {
        if (isDiscountFocused) {
            (discountRef as any)?.current?.select()
        }
    }, [isDiscountFocused])

    const summaryLine = (
        <>
            <TableRow>
                <TableCell colSpan={4} key={"11"}>
                    <p className="font-bold"> Total</p>
                </TableCell>
                <TableCell key={"111"}>
                    <p className={`font-bold text-end text-green-700`}>{get(taxAndDiscount, 'total', 0)}</p>
                </TableCell>
            </TableRow>
            <TableRow>
                <TableCell colSpan={4} key={"22"}>
                    <p className="font-bold"> Discount Amount</p>
                </TableCell>

                <TableCell key={"222"} className="float-end">
                    <FormInput
                        ref={discountRef}
                        disabled
                        min={0}
                        onFocus={() => setIsDiscountFocused(true)}
                        onBlur={() => setIsDiscountFocused(false)}
                        type="number"
                        className="w-[140px] text-end h-[30px]"
                        label=""
                        name="discount_amount"
                        formik={parentFormik} />
                </TableCell>
            </TableRow>
            <TableRow>
                <TableCell colSpan={4} key={"33"}>
                    <p className="font-bold">Total After Discount</p>
                </TableCell>

                <TableCell key={"3333"}>
                    <p className={`font-bold text-end`}>{get(taxAndDiscount, 'total_after_order_discount', 0)}</p>
                </TableCell>
            </TableRow>
        </>
    )

    return (
        <>
            <Panel disabled={parentLoading} title="Items">
                <div className="grid grid-cols-4 gap-3">

                    <FormSearchableDropdown
                        isDisabled={loading}
                        isRequired
                        label="Item"
                        name="item_code"
                        formik={childFormik}
                        method={COMMON.GET_ITEM_LIST_WITHOUT_FUEL_FOR_DD}
                        methodBody={{
                            only_stock_items: false
                        }}
                        swrKey={SERVICE_INVOICE_TAGS.SERVICE_ITEM_LIST_DD} />

                    {!hasServiceItemSelected && <FormInput type="number" min={0} label="Quantity" formik={childFormik} name="qty" isRequired />}
                    <FormInput isDisabled={isPricingRuleEnabled} type="number" min={0} label="Rate" formik={childFormik} name="price_list_rate" />
                    {!hasServiceItemSelected && <FormInput type="number" min={0} label="Amount" formik={childFormik} name="amount" />}

                    {data?.item_group === "Fuel" && (
                        <FormDropDown label="Pump" formik={childFormik} method={SALES_ORDER.GET_PUMP_LIST}
                            methodBody={{ "item_code": get(childFormik, 'values.item_code') }}
                            swrKey={`sales-invoice-create-pump-list-dd-${get(childFormik, 'values.item_code')}`}
                            swrConfig={{
                                revalidateIfStale: true,
                            }}
                            name="custom_pump"
                            isRequired />
                    )}
                </div>

                <div className="flex justify-end w-full gap-3 mt-3">
                    <Button disabled={loading || isLoading} size={"sm"} className="flex pl-2" variant={"outline"}
                        onClick={childFormik.submitForm}>
                        <Plus className="h-4" /> Add Line
                    </Button>
                </div>

                <CustomTable disableExport={true} summaryRow={summaryLine} pagination={false} isLoading={loading || parentLoading}
                    showColumnFilters={false} searchable={false}
                    columns={columns} data={get(parentFormik.values, 'items', [])} />
            </Panel>
        </>
    )
}

export default NewItemListDataTable