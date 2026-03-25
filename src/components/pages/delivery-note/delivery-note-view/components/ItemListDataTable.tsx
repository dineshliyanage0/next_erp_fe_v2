import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import Modal from "@/components/common/modal/Modal";
import TupleCard from "@/components/common/tuple-card/TupleCard";
import TupleCardLine from "@/components/common/tuple-card/TupleCardLine";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { getNumber, htmlSanitizer } from "@/components/libs/libs";
import { TableCell, TableRow } from "@/components/ui/table";
import { DELIVERY_NOTE, SALES_INVOICE } from "@/consts/methods.consts";
import { DELIVERY_NOTE_TAGS, SALES_ORDER_TAGS } from "@/consts/tag.consts";
import { currencyFormatter, frappeErrorHandlerV2 } from "@/utils/utils";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { keyInvalidator, useFrappeGetCall, useFrappePostCall, useFrappeUpdateDoc } from "frappe-react-hooks";
import { cloneDeep, get } from "lodash";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";


const ItemListDataTable = ({ parentFormik }: any) => {
    const navigate = useNavigate()
    const { id }: any = useParams()
    const { sortHandler, linkHandler, moneyHandler, actionHandler, numberHandler } = useCustomTable()
    const [openEditItemModal, setOpenEditItemModal] = useState(false)

    const isEditable = !Boolean(get(parentFormik.values, 'docstatus'))
    const tableData: any = get(parentFormik.values, 'items', [])
    const swrKey: any = useSwrKey(DELIVERY_NOTE_TAGS.VIEW, [id])

    const { updateDoc, loading: updating } = useFrappeUpdateDoc({
        invalidateKeys: [
            swrKey,
            DELIVERY_NOTE_TAGS.LIST,
            SALES_ORDER_TAGS.SALES_ORDER_LIST,
            SALES_ORDER_TAGS.SALES_ORDER_VIEW
        ]
    })

    const { data: pricingRuleEnabled } = useFrappeGetCall(SALES_INVOICE.ENABLE_PRICE_RULE)
    const isPricingRuleEnabled = get(pricingRuleEnabled, 'message', 0)

    const childFormik = useFormik({
        initialValues: {
        },
        validationSchema: Yup.object({
            qty: Yup.number().required("Quantity is required").typeError('Quantity Should be number'),
            warehouse: Yup.string().required("Warehouse is required"),
            price_list_rate: Yup.number().required("Rate is required").min(0.01, "Rate cannot be zero or less"),
            discount_amount: Yup.number().typeError('only numbers are allowed').min(0, 'Discount amount cannot be negative'),
        }),
        onSubmit: (values: any) => {
            const lines = cloneDeep(tableData)
            const toastId = toast.loading('Updating item...')

            if (isPricingRuleEnabled) {
                lines[get(values, 'index')] = {
                    "qty": get(values, 'qty'),
                    "warehouse": get(values, 'warehouse'),
                    "item_code": get(values, 'item_code'),
                    "pricing_rules": get(values, 'pricing_rule'),
                    "discount_amount": +get(values, 'discount_amount') || 0,
                    "against_sales_order": get(values, 'against_sales_order'),
                    "so_detail": get(values, 'so_detail'),
                }
            }
            else {
                lines[get(values, 'index')] = {
                    "qty": get(values, 'qty'),
                    "warehouse": get(values, 'warehouse'),
                    "price_list_rate": +get(values, 'price_list_rate'),
                    "item_code": get(values, 'item_code'),
                    "pricing_rules": get(values, 'pricing_rule'),
                    "discount_amount": +get(values, 'discount_amount') || 0,
                    "against_sales_order": get(values, 'against_sales_order'),
                    "so_detail": get(values, 'so_detail'),
                }
            }

            updateDoc("Delivery Note", id, { "items": lines }).then(() => {
                keyInvalidator([
                    swrKey,
                    DELIVERY_NOTE_TAGS.LIST,
                    SALES_ORDER_TAGS.SALES_ORDER_LIST,
                    SALES_ORDER_TAGS.SALES_ORDER_VIEW
                ])
                setOpenEditItemModal(false)
                toast.success('Delivery Note has been updated successfully')

            }).catch((error: any) => {
                console.log(error)
                toast.error(frappeErrorHandlerV2(error))
            }).finally(() => {
                toast.dismiss(toastId)
            })
        }
    });;


    const deleteItemHandler = (itemIndex: number) => {
        const lines = cloneDeep(tableData)
        lines.splice(itemIndex, 1)
        updateDoc('Delivery Note', id, { items: lines }).catch((error: any) => {
            toast.error(frappeErrorHandlerV2(error))
        }).then(() => {
            keyInvalidator([swrKey, SALES_ORDER_TAGS.SALES_ORDER_VIEW, SALES_ORDER_TAGS.SALES_ORDER_LIST, DELIVERY_NOTE_TAGS.LIST])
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
            accessorKey: "item_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Name'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => navigate(`/app/item-master/${ctx.row.original?.item_code}`)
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
                return numberHandler({
                    context: ctx,
                    accessorKey: 'qty',
                    align: 'end'

                })
            }
        },
        // {
        //     accessorKey: "actual_qty",
        //     header(ctx) {
        //         return sortHandler({
        //             context: ctx,
        //             text: 'Available. Qty',
        //             align: 'end'
        //         })
        //     },
        //     cell(ctx) {
        //         return numberHandler({
        //             context: ctx,
        //             accessorKey: 'actual_qty',
        //             align: 'end'

        //         })
        //     }
        // },
        // {
        //     accessorKey: "returned_qty",
        //     header(ctx) {
        //         return sortHandler({
        //             context: ctx,
        //             text: 'Returned. Qty',
        //             align: 'end'
        //         })
        //     },
        //     cell(ctx) {
        //         return numberHandler({
        //             context: ctx,
        //             accessorKey: 'returned_qty',
        //             align: 'end'

        //         })
        //     }
        // },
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
                    <div className=" w-full justify-end flex items-end">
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
                                isDisabled: updating,
                                onClick: () => {
                                    let values = { ...ctx.row.original, index: ctx.row.index }
                                    childFormik.setValues(values)
                                    setOpenEditItemModal(true)
                                }
                            },
                            {
                                text: "Delete",
                                className: "text-blue-500",
                                isDisabled: updating,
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

    return (
        <>
            <CustomTable
                summaryRow={<SummaryLine
                    parentFormik={parentFormik}
                    isEditable={isEditable} />}
                columns={columns} showColumnFilters={false}
                searchable={false}
                data={tableData}
            />
            <Modal className={'max-w-[450px]'} modalDialogTrigger={false} label={"Modal loading state"} isOpen={openEditItemModal}
                onOpen={setOpenEditItemModal}
                title={`Edit Line ${get(childFormik, "values.item_code")}`}
                primaryAction={childFormik.submitForm}
                disablePrimaryButton={updating}
            >

                <TupleCard>
                    <TupleCardLine valuePosition="end" title="Item Name" value={get(childFormik, "values.description")} />
                    <TupleCardLine valuePosition="end" title="Item Code" value={get(childFormik, "values.item_code")} />
                    <TupleCardLine valuePosition="end" title="Unit Price" value={currencyFormatter(get(childFormik, "values.price_list_rate"))} />
                    <TupleCardLine valuePosition="end" title="Rate" value={currencyFormatter(get(childFormik, "values.rate"))} />
                </TupleCard>

                <div className="grid grid-cols-2 gap-3">

                    <FormInput isDisabled={isPricingRuleEnabled} isRequired type="number" label="Unit Price" name="price_list_rate" formik={childFormik} />
                    <FormInput isRequired type="number" label="Qty" name="qty" formik={childFormik} />
                    {/* <FormInput type="number" min={0} label="Amount" formik={childFormik} name="amount" /> */}
                    <FormInput type="number" label="Discount Amount" formik={childFormik} name="discount_amount" />
                    <FormDropDown
                        swrKey={`item-warehouse-view-delivery-note-${get(childFormik.values, 'item_code')}`}
                        isRequired methodBody={{ _id: get(childFormik.values, 'item_code') }}
                        swrConfig={{ revalidateIfStale: true }}
                        method={DELIVERY_NOTE.GET_ITEM_AVAILABLE_WAREHOUSES} label="Warehouse"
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
                <TableCell colSpan={9} key={"12jnj"}>
                    <p className="font-bold"> Total</p>
                </TableCell>
                <TableCell key={"434323"}>
                    <p className={`font-bold text-right ${isEditable ? '' : 'text-right'} text-green-700`}>
                        {get(taxAndDiscount, 'total', 0)}
                    </p>
                </TableCell>
            </TableRow>
            <TableRow>
                <TableCell colSpan={9} key={"22"}>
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
                <TableCell colSpan={9} key={"33"}>
                    <p className="font-bold">Total After Discount</p>
                </TableCell>

                <TableCell key={"3333"}>
                    <p className={`font-bold text-right ${isEditable ? '' : 'text-right'}`}>{get(taxAndDiscount, 'total_after_order_discount', 0)}</p>
                </TableCell>
            </TableRow>
        </>
    )
}
