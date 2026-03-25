import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { ColumnDef } from "@tanstack/react-table";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Plus } from "lucide-react";
import { COMMON, SALES_INVOICE, SALES_ORDER } from "@/consts/methods.consts.ts";
import React, { useEffect, useRef, useState } from "react";
import { useFrappeGetCall, useFrappePostCall } from "frappe-react-hooks";
import _, { cloneDeep, debounce, get } from "lodash";
import { toast } from "sonner";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import { getNumber } from "@/utils/utils";
import { TableCell, TableRow } from "@/components/ui/table";

interface IProps {
    parentFormik: any
}

const SalesOrderLines: React.FC<IProps> = ({ parentFormik }) => {
    const { actionHandler, moneyHandler, sortHandler ,cellHandler} = useCustomTable()
    const [isDiscountFocused, setIsDiscountFocused] = useState(false)
    const discountRef = useRef(null)

    const { call, loading } = useFrappePostCall(SALES_ORDER.GET_ITEM_EXTRA_DETAILS, {
        invalidateKeys: ['swrKey']
    });

    const { call: itemPriceCall } = useFrappePostCall(SALES_INVOICE.GET_ITEM_PRICE_WITH_PRICE_RULES);
    const { data: pricingRuleEnabled } = useFrappeGetCall(SALES_INVOICE.ENABLE_PRICE_RULE)
    const isPricingRuleEnabled = get(pricingRuleEnabled, 'message', 0)

    const formik = useFormik({
        initialValues: {} as any,
        validationSchema: Yup.object({
            item_code: Yup.string().required("Item is required"),
            qty: Yup.number().required("Quantity is required").typeError('only numbers are allowed'),
            price_list_rate: Yup.string().required("Rate is required"),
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
                    ...lineDetails
                }, ...tableData
                ])

                formik.resetForm()
            } catch (error: any) {
                toast.error('something went wrong')
                throw error
            }
        }
    });

    const selectedItemPrice = get(formik.values, 'price_list_rate')
    const customer = get(parentFormik.values, 'customer')
    const transactionDate = get(parentFormik.values, 'transaction_date')
    const priceListRate = get(formik.values, 'price_list_rate')

    useEffect(() => {
        const fetchItemPrice = () => {
            itemPriceCall({
                item_code: formik.values.item_code,
                transaction_date: transactionDate,
                qty: formik.values.qty,
                customer: customer
            }).then((data) => {
                const itemPrice = get(data, "message.price_list_rate", null);
                const pricingRule = get(data, "message.pricing_rule")

                if (priceListRate != itemPrice) {
                    formik.setFieldValue('price_list_rate', itemPrice)
                    formik.setFieldValue('pricing_rule', pricingRule)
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
    }, [formik.values.qty, formik.values.item_code, customer]);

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
                    text: 'Qty',
                    align: 'end'
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: 'qty',
                    align: 'end'
                })
            },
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
            accessorKey: "rate_after_discount",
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
                    accessorKey: 'rate_after_discount',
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
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'tax_amount',
                    align: 'end'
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
            header: (_ctx) => {
                return (
                    <div className="flex justify-end">
                        Actions
                    </div>
                )
            },
            cell(ctx) {
                return (
                    <div className="flex justify-end">
                        {
                            actionHandler([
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
                    </div>
                )
            }
        }
    ]

    return (
        <>
            <Panel disabled={loading} title="Sales Order Lines">
                <div className="grid grid-cols-4 gap-3">
                    {/* <FormDropDown label="Item Selection" formik={formik} method={SALES_ORDER.GET_ITEM_LIST}
                                  name="item_code" isRequired/> */}
                    <FormSearchableDropdown
                        isRequired
                        label="Item"
                        name="item_code"
                        formik={formik}
                        swrKey="new-sales-order-items"
                        swrConfig={{ revalidateIfStale: true }}
                        method={COMMON.SEARCH} methodBody={{
                            "doctype": "Item",
                            "reference_doctype": "Sales Order Item",
                            "query": "erpnext.controllers.queries.item_query",
                            "filters": { "is_sales_item": 1, "has_variants": 0 },
                            "page_length": 10

                        }} />
                    <FormInput label="Quantity" formik={formik} name="qty" isRequired />
                    <FormInput isDisabled={isPricingRuleEnabled} type="number" min={0} label="Unit Price" formik={formik} name="price_list_rate" />
                    <FormInput type="number" label="Discount Amount" formik={formik} name="discount_amount" />
                </div>

                <div className="flex justify-end w-full gap-3 mt-3">
                    <Button size={"sm"} className="flex gap-2 pl-2" variant="outline"
                        onClick={formik.submitForm}>
                        <Plus className="h-4" /> Add Line
                    </Button>
                </div>

                <CustomTable
                    isLoading={loading}
                    searchable={false}
                    pagination={false}
                    summaryRow={
                        <SummaryLine
                            parentFormik={parentFormik}
                            discountRef={discountRef}
                            isDiscountFocused={isDiscountFocused}
                            setIsDiscountFocused={setIsDiscountFocused} />
                    }
                    showColumnFilters={false}
                    columns={columns}
                    data={_.get(parentFormik.values, 'items', [])} />
            </Panel>
        </>
    )
}

export default SalesOrderLines


const SummaryLine = ({ parentFormik, setIsDiscountFocused, isDiscountFocused, discountRef }: any) => {
    const [taxAndDiscount, setTaxAndDiscount]: any = useState(({ "total": 0, "total_tax": 0, }))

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


    return (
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
}