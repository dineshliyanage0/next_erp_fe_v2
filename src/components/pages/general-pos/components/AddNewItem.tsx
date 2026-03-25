import FormInput from "@/components/common/form-components/FormInput"
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown"
import { Panel } from "@/components/common/panel/Panel"
import { useSwrKey } from "@/components/hooks/useSwrKey"
import { Button } from "@/components/ui/button"
import { COMMON, GENERAL_POS } from "@/consts/methods.consts"
import { SALES_INVOICE_TAG } from "@/consts/tag.consts"
import { currencyFormatter, getNumber } from "@/utils/utils"
import { useFormik } from "formik"
import { useFrappeGetCall, useSWR } from "frappe-react-hooks"
import { get, isEmpty } from "lodash"
import { X } from "lucide-react"
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react"

type AddNewItemTypes = {
    formik: any,
    loading: boolean
}

export const AddNewItem = forwardRef(({ formik, loading }: AddNewItemTypes, ref) => {
    const itemRef = useRef<any>(null)
    const qtyRef = useRef<any>(null)
    const listPriceRef = useRef<any>(null)
    const discountRef = useRef<any>(null)
    const sellingPriceRef = useRef<any>(null)
    const customer = get(formik, "values.customer")

    const itemFormik = useFormik({
        initialValues: {
            "qty": 1
        },
        onSubmit() { }
    })

    const itemCode = get(itemFormik, "values.item_code")
    const qty = getNumber(get(itemFormik, "values.qty", 1) || 1)

    const itemSwrKey = useSwrKey(
        GENERAL_POS.GET_ITEM,
        [itemCode, qty]
    )

    const { data, isValidating, isLoading } = useFrappeGetCall(
        GENERAL_POS.GET_ITEM,
        { "customer": customer, "item_code": itemCode, "qty": 1 },
        itemCode ? itemSwrKey : null,
        { revalidateIfStale: true, keepPreviousData: true }
    )

    useEffect(() => {
        if (!isEmpty(data)) {
            itemFormik.setFieldValue("itemData", data)
        }
    }, [JSON.stringify(data)])

    // Item variables
    const itemData = get(itemFormik, "values.itemData", {})
    const buyingPrice = get(itemData, "message.buying_price")
    const sellingPrice = get(itemData, "message.item_details.price_list_rate")
    const item = get(itemData, "message.item", {}) || {}
    const hasStockData = !isEmpty(get(itemData, "message.item_stock_data", []))
    const stockData = get(itemData, "message.item_stock_data", []) || []

    // local line variables
    const priceListRate = getNumber(get(itemFormik, "values.price_list_rate"))
    const discount = getNumber(get(itemFormik, "values.discount"))

    useEffect(() => {
        itemFormik.setFieldValue("price_list_rate", sellingPrice)
        itemFormik.setFieldValue("rate", sellingPrice)
    }, [sellingPrice])

    useEffect(() => {
        itemFormik.setFieldValue("rate", priceListRate)
    }, [priceListRate])

    useEffect(() => {
        const newRate = priceListRate - discount
        itemFormik.setFieldValue("rate", newRate)
    }, [discount])

    useEffect(() => {
        if ((itemFormik.values as any)?.item_code) {
            setTimeout(() => {
                qtyRef.current.select()
                qtyRef.current.focus()
            }, 300)
        }
    }, [(itemFormik.values as any)?.item_code])

    const onPressEnter = (e: any, key: string) => {
        if (e.key === 'Enter') {
            if (key == "qty") {
                listPriceRef.current.select()
                listPriceRef.current?.focus();
            }

            if (key == "listPrice") {
                discountRef.current.select()
                discountRef.current?.focus();
            }

            if (key == "discount") {
                sellingPriceRef.current.select()
                sellingPriceRef.current?.focus()
            }

            if (key == "sellingPrice") {
                itemFormik.resetForm()
                itemRef.current?.reset()
                itemRef.current?.focus()

                const rate = priceListRate - discount
                const lineTotal = rate * qty

                const itemMeta = {
                    lineTotal,
                    description: get(item, "item_name")
                }

                const lines = get(formik.values, "lines", []) || []

                formik.setFieldValue("lines", [
                    ...lines,
                    { ...itemFormik.values, discount, qty, ...itemMeta }
                ])
            }
        }
    }

    const onClear = () => {
        itemFormik.resetForm()

        setTimeout(() => {
            itemRef.current?.focus()
        }, 100)
    }

    useImperativeHandle(ref, () => {
        return {
            reset: () => {
                itemFormik.resetForm()
                setTimeout(() => {
                    if (itemRef?.current) {
                        itemRef.current.focus()
                    }
                }, 200)
            }
        }
    })

    const stockDataMarkup = (stockData || []).map((item: any) => (
        <div className="flex items-center gap-10">
            <p className="font-bold text-red-500">{item.actual_qty}</p>
            <p className="border-r"></p>
            <p> {item.valuation_rate}</p>
            <p>{item.warehouse}</p>
        </div>
    ))

    return (
        <Panel>
            <div className="grid grid-cols-5 gap-3 items-end">
                <FormSearchableDropdown
                    isDisabled={loading}
                    isRequired
                    label="Item"
                    ref={itemRef}
                    autoFocus
                    name="item_code"
                    formik={itemFormik}
                    method={COMMON.GET_ITEM_LIST_FOR_DD}
                    swrConfig={{ revalidateIfStale: true }}
                    methodBody={{}}
                    swrKey={SALES_INVOICE_TAG.ITEMS_DD} />

                <FormInput
                    disabled={loading}
                    onKeyUp={(e) => onPressEnter(e, "qty")}
                    ref={qtyRef}
                    type="number" min={0}
                    label="Quantity"
                    formik={itemFormik}
                    name="qty"
                    isRequired />

                <FormInput
                    disabled={loading || isLoading || isValidating}
                    onKeyUp={(e) => onPressEnter(e, "listPrice")}
                    ref={listPriceRef}
                    type="number"
                    min={0}
                    label="List Price"
                    formik={itemFormik}
                    name="price_list_rate" />

                <FormInput
                    disabled={loading}
                    onKeyUp={(e) => onPressEnter(e, "discount")}
                    ref={discountRef}
                    type="number"
                    min={1}
                    label="Discount"
                    formik={itemFormik}
                    name="discount" />

                <FormInput
                    disabled={loading}
                    onKeyUp={(e) => onPressEnter(e, "sellingPrice")}
                    ref={sellingPriceRef}
                    type="number"
                    min={0}
                    label="Selling Price"
                    formik={itemFormik}
                    name="rate" />

                {/* <FormInput type="number" min={0} label="Percentage" formik={itemFormik} name="amount" /> */}

                {buyingPrice ? (
                    <div className="flex flex-col h-fit border px-2 py-1 rounded-md bg-slate-100">
                        <p>Buying Price</p>
                        <p className="font-bold text-red-500">{currencyFormatter(buyingPrice)}</p>
                    </div>
                ) : null}

                {hasStockData ? (
                    <div className="flex flex-col h-fit col-span-4 border px-2 py-1 rounded-md bg-slate-100">
                        <p>Available Stock</p>
                        {stockDataMarkup}
                    </div>
                ) : null}

                {buyingPrice ? (
                    <div className="col-span-5">
                        <Button disabled={loading} onClick={onClear} className="w-full bg-red-50" variant={"outline"} size={"sm"}>
                            <X className="h-4" />
                            Clear
                        </Button>
                    </div>
                ) : null}
            </div>
        </Panel>
    )
})