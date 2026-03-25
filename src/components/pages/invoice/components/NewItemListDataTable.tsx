import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { htmlSanitizer } from "@/components/libs/libs";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { COMMON, SALES_INVOICE } from "@/consts/methods.consts";
import { SALES_INVOICE_TAG } from "@/consts/tag.consts";
import { getNumber } from "@/utils/utils";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall, useFrappeGetDoc, useFrappePostCall } from "frappe-react-hooks";
import { cloneDeep, debounce, get } from "lodash";
import { Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import * as Yup from "yup";

const NewItemListDataTable = ({ parentFormik, parentLoading }: any) => {
    const { sortHandler, linkHandler, moneyHandler, actionHandler ,cellHandler } = useCustomTable()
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
            qty: Yup.number().min(0.01).required("Quantity is required").typeError('only numbers are allowed'),
            discount_amount: Yup.number().typeError('only numbers are allowed').min(0, 'Discount amount cannot be negative'),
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

            const tableData = get(parentFormik.values, 'items', [])

            const { price_list_rate, ...updatedValues } = values;
            const finalValues = isPricingRuleEnabled ? updatedValues : values;

            try {
                const lineDetailsResponse = await call({
                    ...finalValues,
                    customer: get(parentFormik.values, 'customer')
                })

                const lineDetails = get(lineDetailsResponse, 'message', {})

                parentFormik.setFieldValue('items', [{
                    ...lineDetails,
                }, ...tableData])
                childFormik.resetForm()
            } catch (error: any) {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                toast.error(htmlSanitizer(err_msg?.message || "An error occurred"))
                throw error
            }
        }
    });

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

    const selectedItemPrice = get(childFormik.values, 'price_list_rate')


    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "item_code",
            header(ctx) {
                return sortHandler({
                    align: "start",
                    context: ctx,
                    text: 'Item',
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
                    text: 'Qty',
                    align: "end"
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: 'qty',
                    align: "end"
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
                    text: 'Discount Amount',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'discount_amount',
                    align: "end"
                })
            }
        },
        {
            accessorKey: "rate_after_discount",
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
                    accessorKey: 'rate_after_discount',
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

                return (
                    <div className=" float-end">
                        {ctx.getValue() as any}%
                    </div>
                )
            }
        },
        {
            accessorKey: "tax_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Tax',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'tax_amount',
                    align: "end"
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
                                    let items = cloneDeep(get(parentFormik.values, 'items'))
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

    const moneyFormatter = (amount: any) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "LKR",
        }).format(amount)
    }

    useEffect(() => {
        if (get(childFormik.values, 'item_code')) {
            childFormik.setFieldValue('price_list_rate', selectedItemPrice ? selectedItemPrice : 0)
        }
    }, [JSON.stringify(selectedItemPrice)])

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
                <TableCell colSpan={8} key={"11"}>
                    <p className="font-bold"> Total</p>
                </TableCell>
                <TableCell key={"111"}>
                    <p className={`font-bold text-right text-green-700`}>{get(taxAndDiscount, 'total', 0)}</p>
                </TableCell>
            </TableRow>
            <TableRow>
                <TableCell colSpan={8} key={"22"}>
                    <p className="font-bold"> Discount Amount</p>
                </TableCell>

                <TableCell key={"222"} className="flex justify-end">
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
                <TableCell colSpan={8} key={"33"}>
                    <p className="font-bold">Total After Discount</p>
                </TableCell>

                <TableCell key={"3333"}>
                    <p className={`font-bold text-right`}>{get(taxAndDiscount, 'total_after_order_discount', 0)}</p>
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
                        method={COMMON.GET_ITEM_LIST_FOR_DD}
                        swrConfig={{ revalidateIfStale: true }}
                        methodBody={{}}
                        swrKey={SALES_INVOICE_TAG.ITEMS_DD} />
                    <FormInput type="number" min={0} label="Quantity" formik={childFormik} name="qty" isRequired />
                    <FormInput isDisabled={isPricingRuleEnabled} type="number" min={0} label="Unit Price" formik={childFormik} name="price_list_rate" />
                    {/* <FormInput type="number" min={0} label="Amount" formik={childFormik} name="amount" /> */}
                    <FormInput type="number" label="Discount Amount" formik={childFormik} name="discount_amount" />
                </div>

                <div className="flex justify-end w-full gap-3 mt-3">
                    <Button disabled={loading} size={"sm"} className="flex pl-2" variant={"outline"}
                        onClick={childFormik.submitForm}>
                        <Plus className="h-4" /> Add Line
                    </Button>
                </div>

                <CustomTable disableExport summaryRow={summaryLine} pagination={false} isLoading={loading || parentLoading}
                    showColumnFilters={false} searchable={false}
                    columns={columns} data={get(parentFormik.values, 'items', [])} />
            </Panel>
        </>
    )
}

export default NewItemListDataTable