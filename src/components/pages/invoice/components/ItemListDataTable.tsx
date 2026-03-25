import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import Modal from "@/components/common/modal/Modal";
import TupleCard from "@/components/common/tuple-card/TupleCard";
import TupleCardLine from "@/components/common/tuple-card/TupleCardLine";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { htmlSanitizer } from "@/components/libs/libs";
import { TableCell, TableRow } from "@/components/ui/table";
import { SALES_INVOICE } from "@/consts/methods.consts";
import { DASHBOARD_TAGS, SALES_INVOICE_TAG, SALES_ORDER_TAGS } from "@/consts/tag.consts";
import { currencyFormatter, getNumber } from "@/utils/utils";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { keyInvalidator, useFrappeGetDoc, useFrappePostCall, useFrappeUpdateDoc } from "frappe-react-hooks";
import { cloneDeep, debounce, get } from "lodash";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const ItemListDataTable = ({ isEditable, isLoading, parentFormik, transactionDate, customer, isPricingRuleEnabled }: any) => {
    const navigate = useNavigate()
    const { id }: any = useParams()
    const swrKey = 'sales-invoice-view' + id

    const { sortHandler, actionHandler, linkHandler, moneyHandler, cellHandler } = useCustomTable()
    const [isOpen, setIsOpen] = useState(false)
    const { call: itemPriceCall } = useFrappePostCall(SALES_INVOICE.GET_ITEM_PRICE_WITH_PRICE_RULES);
    const { updateDoc, loading: updating } = useFrappeUpdateDoc({
        invalidateKeys: [
            SALES_INVOICE_TAG.LIST, SALES_ORDER_TAGS.SALES_ORDER_LIST, SALES_ORDER_TAGS.SALES_ORDER_LIST,
            SALES_ORDER_TAGS.SALES_ORDER_VIEW, DASHBOARD_TAGS.NUMBER_CARD_VALUES,
        ]
    })

    const tableData = get(parentFormik.values, 'items', [])

    const childFormik = useFormik({
        initialValues: {
        },
        validationSchema: Yup.object({
            qty: Yup.number().required("Quantity is required").typeError('Quantity Should be number'),
            warehouse: Yup.string().required("Warehouse is required"),
            price_list_rate: Yup.number().required("Rate is required").min(0.01, "Rate cannot be zero or less"),
        }),
        onSubmit: (values: any) => {
            const lines = cloneDeep(tableData)

            if (isPricingRuleEnabled) {
                lines[get(values, 'index')] = {
                    "qty": get(values, 'qty'),
                    "warehouse": get(values, 'warehouse'),
                    "item_code": get(values, 'item_code'),
                    "custom_pump": get(values, 'custom_pump'),
                    "pricing_rules": get(values, 'pricing_rule'),
                    "sales_order": get(values, 'sales_order'),
                    "so_detail": get(values, 'so_detail'),
                    "discount_amount": +get(values, 'discount_amount') || 0,
                    "delivery_note": get(values, 'delivery_note'),
                    "dn_detail": get(values, 'dn_detail')
                }
            }
            else {
                lines[get(values, 'index')] = {
                    "qty": get(values, 'qty'),
                    "warehouse": get(values, 'warehouse'),
                    "price_list_rate": +get(values, 'price_list_rate'),
                    "item_code": get(values, 'item_code'),
                    "custom_pump": get(values, 'custom_pump'),
                    "pricing_rules": get(values, 'pricing_rule'),
                    "sales_order": get(values, 'sales_order'),
                    "so_detail": get(values, 'so_detail'),
                    "discount_amount": +get(values, 'discount_amount') || 0,
                    "delivery_note": get(values, 'delivery_note'),
                    "dn_detail": get(values, 'dn_detail')
                }
            }

            updateDoc("Sales Invoice", id, { "items": lines }).catch((error: any) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                toast.error(htmlSanitizer(err_msg?.message || "An error occurred"))

            }).then(() => {
                keyInvalidator([swrKey])
            })
            setIsOpen(false)

        }
    });

    const {
        data: itemData,
        isLoading: itemIsLoading
    } = useFrappeGetDoc("Item", childFormik.values.item_code, childFormik.values.item_code ? childFormik.values.item_code : null)

    // const priceListRate = get(childFormik.values, 'price_list_rate')

    // useEffect(() => {
    //     const fetchItemPrice = () => {

    //         itemPriceCall({
    //             item_code: childFormik.values.item_code,
    //             transaction_date: transactionDate,
    //             qty: childFormik.values.qty,
    //             customer: customer
    //         }).then((data) => {
    //             const itemPrice = get(data, "message.price_list_rate", null);
    //             const pricingRule = get(data, "message.pricing_rule")

    //             if (priceListRate != itemPrice && childFormik.values.amount) {
    //                 childFormik.setFieldValue('price_list_rate', itemPrice)
    //                 childFormik.setFieldValue('pricing_rule', pricingRule)
    //             }
    //         }).catch((error) => {
    //             console.error("Error fetching item price:", error);
    //         })
    //     };

    //     const debouncedFetchItemPrice = debounce(fetchItemPrice, 500);

    //     debouncedFetchItemPrice();

    //     return () => {
    //         debouncedFetchItemPrice.cancel();
    //     };
    // }, [childFormik.values.qty, childFormik.values.item_code]);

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
                if (ctx.getValue()) return linkHandler({
                    context: ctx,
                    onClick: () => navigate(`/app/item-master/${ctx.row.getValue("item_code")}`)
                })

                return (<p>N/A</p>)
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
                if (ctx.getValue()) return linkHandler({
                    context: ctx,
                    onClick: () => navigate(`/app/warehouse/${ctx.row.getValue("warehouse")}`)
                })

                return (<p>N/A</p>)
            }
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
                    text: 'Disc. Amount',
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
                let value: any = ctx.getValue()
                value = String(value).replace("-", "")

                const formatted = new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: 'LKR',
                }).format(value)

                return <div className={'float-end'}>{formatted}</div>

            }
        },
        {
            accessorKey: "line_total",
            header(ctx) {
                if (isEditable) {
                    return sortHandler({
                        context: ctx,
                        text: 'Line Total',
                        align: 'end'

                    })
                }
                return sortHandler({
                    context: ctx,
                    text: 'Line Total',
                    align: 'end'

                })
            },
            cell(ctx) {
                if (isEditable) {
                    return moneyHandler({
                        context: ctx,
                        accessorKey: 'line_total',
                        align: 'end'

                    })
                }
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'line_total',
                    align: 'end'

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
                                    let values = { ...ctx.row.original, index: ctx.row.index }
                                    childFormik.setValues(values)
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
                        ])}
                    </div>
                )
            },
        }] : []
    ]

    const deleteItemHandler = (itemIndex: number) => {
        const lines = cloneDeep(tableData)
        lines.splice(itemIndex, 1)
        updateDoc('Sales Invoice', id, { items: lines }).catch((error: any) => {
            const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
            toast.error(htmlSanitizer(err_msg?.message || "An error occurred"))
        }).then(() => {
            keyInvalidator([swrKey])
        })
    }

    return (
        <>
            <CustomTable disableExport summaryRow={<SummaryLine parentFormik={parentFormik} isEditable={isEditable} />} searchable={false} showColumnFilters={false} pagination={false}
                isLoading={isLoading || itemIsLoading || updating}
                columns={columns} data={tableData} />

            <Modal className={'max-w-[450px]'} modalDialogTrigger={false} label={"Modal loading state"} isOpen={isOpen}
                onOpen={setIsOpen} title={`Edit Line ${get(childFormik, "values.item_code")}`}
                primaryAction={childFormik.submitForm}>

                <TupleCard>
                    <TupleCardLine valuePosition="end" title="Item Name" value={get(childFormik, "values.description")} />
                    <TupleCardLine valuePosition="end" title="Item Code" value={get(childFormik, "values.item_code")} />
                    <TupleCardLine valuePosition="end" title="Unit Price" value={currencyFormatter(get(childFormik, "values.price_list_rate"))} />
                    <TupleCardLine valuePosition="end" title="Rate" value={currencyFormatter(get(childFormik, "values.rate"))} />
                </TupleCard>

                <div className="grid grid-cols-2 gap-3">
                    <FormInput isRequired type="number" label="Qty" name="qty" formik={childFormik} />
                    <FormInput isDisabled={isPricingRuleEnabled} isRequired type="number" label="Unit Price" name="price_list_rate" formik={childFormik} />
                    <FormInput type="number" label="Discount Amount" formik={childFormik} name="discount_amount" />
                    <FormDropDown isRequired methodBody={{ _id: get(childFormik.values, 'item_code') }}
                        method={SALES_INVOICE.GET_ITEM_AVAILABLE_WAREHOUSES} label="Warehouse"
                        swrConfig={{ revalidateIfStale: true }}
                        name="warehouse" formik={childFormik} />
                </div>
            </Modal>
        </>
    )
}

export default ItemListDataTable

const SummaryLine = ({ isEditable = false, parentFormik }: any) => {
    const [taxAndDiscount, setTaxAndDiscount]: any = useState(({ "total": 0, "total_tax": 0, "total_after_order_discount": 0 }))
    const [isDiscountFocused, setIsDiscountFocused] = useState(false)
    const discountRef = useRef(null)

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
                <TableCell colSpan={10} key={"12jnj"}>
                    <p className="font-bold"> Total</p>
                </TableCell>
                <TableCell key={"434323"}>
                    <p className={`font-bold text-right ${isEditable ? '' : 'text-right'} text-green-700`}>
                        {get(taxAndDiscount, 'total', 0)}
                    </p>
                </TableCell>
            </TableRow>
            <TableRow>
                <TableCell colSpan={10} key={"22"}>
                    <p className="font-bold"> Discount Amount</p>
                </TableCell>

                {isEditable ? (
                    <TableCell key={"222"} className="flex justify-end">
                        <FormInput
                            disabled
                            ref={discountRef}
                            type="number"
                            onFocus={() => setIsDiscountFocused(true)}
                            onBlur={() => setIsDiscountFocused(false)}
                            className="w-[140px] text-end h-[30px]"
                            label=""
                            name="discount_amount"
                            formik={parentFormik} />
                    </TableCell>) :
                    (<TableCell key={"2222"}>
                        <p className={`font-bold text-end`}>{moneyFormatter(get(parentFormik.values, 'discount_amount', 0))}</p>
                    </TableCell>)
                }
            </TableRow>
            <TableRow>
                <TableCell colSpan={10} key={"33"}>
                    <p className="font-bold">Total After Discount</p>
                </TableCell>

                <TableCell key={"3333"}>
                    <p className={`font-bold text-right ${isEditable ? '' : 'text-right'}`}>{get(taxAndDiscount, 'total_after_order_discount', 0)}</p>
                </TableCell>
            </TableRow>
        </>
    )
}
