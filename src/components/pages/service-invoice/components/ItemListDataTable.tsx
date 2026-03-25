import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import Modal from "@/components/common/modal/Modal";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { SALES_INVOICE } from "@/consts/methods.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { cloneDeep, debounce, get, isEmpty } from "lodash";
import { useEffect, useRef, useState } from "react";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { useFrappeGetDoc, useFrappePostCall } from "frappe-react-hooks";
import TupleCard from "@/components/common/tuple-card/TupleCard";
import TupleCardLine from "@/components/common/tuple-card/TupleCardLine";
import { currencyFormatter } from "@/utils/utils";
import { toast } from "sonner";
import { TableRow, TableCell } from "@/components/ui/table";
import { getNumber } from "@/components/libs/libs";

const ItemListDataTable = ({ isEditable, isLoading, parentFormik, transactionDate, customer, isPricingRuleEnabled }: any) => {
    const navigate = useNavigate()
    const { sortHandler, actionHandler, linkHandler, moneyHandler } = useCustomTable()
    const [isOpen, setIsOpen] = useState(false)

    const { call: itemPriceCall } = useFrappePostCall(SALES_INVOICE.GET_ITEM_PRICE_WITH_PRICE_RULES);

    const tableData = get(parentFormik.values, 'items', [])

    const childFormik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            qty: Yup.number().min(1).required("Quantity is required").typeError('Quantity Should be number')
        }),
        onSubmit: (values: any) => {
            if (get(values, "item_meta.is_stock_item", 0) && get(values, "warehouse", null) == null) {
                toast.warning("Please select a warehouse")
                return
            }

            const { price_list_rate, ...updatedValues } = values;
            const finalValues = isPricingRuleEnabled ? updatedValues : values;

            const lines = cloneDeep(tableData)
            lines[get(values, 'index')] = finalValues
            parentFormik.setFieldValue('items', lines)
            parentFormik.submitForm()
            setIsOpen(false)
        }
    });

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

                if (priceListRate != itemPrice && childFormik.values.amount) {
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
    }, [childFormik.values.qty, childFormik.values.item_code]);

    const setQtyByAmount = (a: any) => {
        const amount = getNumber(a);
        if (get(childFormik.values, 'price_list_rate')) {
            const qty = (amount / +get(childFormik.values, 'price_list_rate'))
            childFormik.setFieldValue('qty', qty <= 0 ? 0 : qty)
        }
    }

    useEffect(() => {
        if (childFormik.values.item_code && (childFormik.values.amount || childFormik.values.amount == 0)) {
            if (!childFormik) {
                toast.error("Quantity calculation based on the amount is not functioning because the item price is unavailable")
                return
            }

            setQtyByAmount(childFormik.values.amount)
        }
    }, [childFormik.values.amount, childFormik.values.price_list_rate])

    const { data: itemData, isLoading: isItemLoading } = useFrappeGetDoc("Item", childFormik.values.item_code, childFormik.values.item_code ? childFormik.values.item_code : null)
    const isStockItem = get(itemData, 'is_stock_item', 0)

    useEffect(() => {
        if (!isEmpty(itemData)) {
            childFormik.setFieldValue("item_meta", itemData)
        }
    }, [itemData])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "idx",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'No'
                })
            },
            cell(props) {
                return props.row.index + 1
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
                const wh = get(ctx.row.original, 'warehouse')

                if (!wh) return 'N/A';

                return (linkHandler({
                    context: ctx,
                    onClick: () => navigate(`/app/warehouse/${ctx.row.getValue("warehouse")}`)
                }))
            }
        },
        {
            accessorKey: "qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Quantity'
                })
            }
        },
        {
            accessorKey: "rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Rate',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'rate'
                })
            }
        },
        {
            accessorKey: "amount",
            header(ctx) {
                if (isEditable) {
                    return sortHandler({
                        context: ctx,
                        text: 'Amount',
                        align: 'end'

                    })
                }
                return sortHandler({
                    context: ctx,
                    text: 'Amount',
                    align: 'end'

                })
            },
            cell(ctx) {
                if (isEditable) {
                    return moneyHandler({
                        context: ctx,
                        accessorKey: 'amount',
                        align: 'end',

                    })
                }
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'amount',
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
                                    const lines = cloneDeep(tableData)
                                    lines.splice(ctx.row.index, 1)
                                    parentFormik.setFieldValue('items', lines)
                                    parentFormik.submitForm()
                                }
                            },
                        ])}
                    </div>
                )
            },
        }] : []
    ]

    return (
        <>
            <CustomTable
                disableExport
                summaryRow={<SummaryLine parentFormik={parentFormik} isEditable={isEditable} />}
                searchable={false}
                showColumnFilters={false}
                pagination={false}
                isLoading={isLoading}
                columns={columns}
                data={tableData} />

            <Modal className={'max-w-[600px]'} modalDialogTrigger={false} label={"Modal loading state"} isOpen={isOpen}
                onOpen={setIsOpen} title={"Edit Line"} disablePrimaryButton={isItemLoading}
                primaryAction={childFormik.submitForm}>

                <div className="grid grid-cols-2 gap-3">
                    <TupleCard>
                        <TupleCardLine valuePosition="end" valueClassName="text-end" title="Item Code" value={get(childFormik.values, 'item_code')} />
                        <TupleCardLine valuePosition="end" valueClassName="text-end" title="Description" value={get(childFormik.values, 'description')} />
                    </TupleCard>

                    <TupleCard>
                        <TupleCardLine valuePosition="end" title="Rate" value={currencyFormatter(get(childFormik.values, 'price_list_rate', 0))} />
                        <TupleCardLine valuePosition="end" title="Amount" value={currencyFormatter(get(childFormik.values, 'amount', 0))} />
                    </TupleCard>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    {isStockItem ? (
                        <FormDropDown isRequired methodBody={{ _id: get(childFormik.values, 'item_code') }}
                            method={SALES_INVOICE.GET_ITEM_AVAILABLE_WAREHOUSES} label="Warehouse"
                            swrConfig={{ revalidateIfStale: true }}
                            name="warehouse" formik={childFormik} />
                    ) : null}

                    <FormInput type="number" min={0} label="Amount" formik={childFormik} name="amount" />
                    <FormInput isRequired type="number" label="Qty" name="qty" formik={childFormik} />
                    <FormInput isDisabled={isPricingRuleEnabled} isRequired type="number" label="Rate" name="price_list_rate" formik={childFormik} />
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
                <TableCell colSpan={6} key={"12jnj"}>
                    <p className="font-bold"> Total</p>
                </TableCell>
                <TableCell key={"434323"}>
                    <p className={`font-bold text-right ${isEditable ? '' : 'text-right'} text-green-700`}>
                        {get(taxAndDiscount, 'total', 0)}
                    </p>
                </TableCell>
            </TableRow>
            <TableRow>
                <TableCell colSpan={6} key={"22"}>
                    <p className="font-bold"> Discount Amount</p>
                </TableCell>

                {isEditable ? (
                    <TableCell key={"222"} className="float-end">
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
                <TableCell colSpan={6} key={"33"}>
                    <p className="font-bold">Total After Discount</p>
                </TableCell>

                <TableCell key={"3333"}>
                    <p className={`font-bold text-end`}>{get(taxAndDiscount, 'total_after_order_discount', 0)}</p>
                </TableCell>
            </TableRow>
        </>
    )
}