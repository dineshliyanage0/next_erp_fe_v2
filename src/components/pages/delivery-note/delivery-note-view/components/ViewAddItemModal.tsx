import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import Modal from "@/components/common/modal/Modal";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { COMMON, DELIVERY_NOTE, SALES_INVOICE, SALES_ORDER } from "@/consts/methods.consts";
import { DELIVERY_NOTE_TAGS, SALES_ORDER_TAGS } from "@/consts/tag.consts";
import { frappeErrorHandlerV2 } from "@/utils/utils";
import { useFormik } from "formik";
import { useFrappeGetCall, useFrappePostCall, useFrappeUpdateDoc } from "frappe-react-hooks";
import { debounce, get, size } from "lodash";
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const ViewAddItemModal = ({ openAddItemModal, setOpenAddItemModal, parentFormik }: any) => {
    const { id }: any = useParams()
    const swrKey: any = useSwrKey(DELIVERY_NOTE_TAGS.VIEW, [id])
    const { data: pricingRuleEnabled } = useFrappeGetCall(SALES_INVOICE.ENABLE_PRICE_RULE)
    const { call, loading } = useFrappePostCall(SALES_ORDER.GET_ITEM_EXTRA_DETAILS);
    const { call: itemPriceCall } = useFrappePostCall(SALES_INVOICE.GET_ITEM_PRICE_WITH_PRICE_RULES);
    const isPricingRuleEnabled = get(pricingRuleEnabled, 'message', 0)

    const {
        updateDoc,
        loading: updating
    } = useFrappeUpdateDoc({
        invalidateKeys: [
            swrKey, SALES_ORDER_TAGS.SALES_ORDER_LIST, SALES_ORDER_TAGS.SALES_ORDER_VIEW, DELIVERY_NOTE_TAGS.LIST
        ]
    })

    const addItemFormik = useFormik({
        initialValues: {} as any,
        validationSchema: Yup.object({
            item_code: Yup.string().required("Item is required"),
            qty: Yup.number().required("Quantity is required").typeError('only numbers are allowed'),
            price_list_rate: Yup.number().required("Rate is required").typeError('only numbers are allowed'),
            discount_amount: Yup.number().typeError('only numbers are allowed').min(0, 'Discount amount cannot be negative'),
            warehouse: Yup.string().required("Warehouse is required"),
        }),
        onSubmit: async (values) => {

            const toastID = toast.loading('Adding item...')
            const tableData = get(parentFormik.values, 'items', [])

            const { price_list_rate, ...updatedValues } = values;
            const finalValues = isPricingRuleEnabled ? updatedValues : values;

            try {
                const lineDetailsResponse = await call({
                    ...finalValues,
                    customer: get(parentFormik.values, 'customer')
                })
                const lineDetails = get(lineDetailsResponse, 'message', {})

                const { price_list_rate, ...updatedLineValues } = lineDetails;
                const finalLineValues = isPricingRuleEnabled ? updatedLineValues : lineDetails;

                updateDoc('Delivery Note', id, {
                    items: [
                        ...tableData, {
                            ...finalLineValues,
                            amount: get(lineDetails, 'line_total'),
                            idx: size(tableData) + 1,
                        }
                    ]
                }).catch((error: any) => {
                    toast.error(frappeErrorHandlerV2(error))
                })

                addItemFormik.resetForm()
                setOpenAddItemModal(false)
            } catch (error: any) {
                toast.error('something went wrong')
                throw error
            } finally {
                toast.dismiss(toastID)
            }
        }
    });

    const priceListRate = get(addItemFormik.values, 'price_list_rate')
    const transactionDate = get(parentFormik.values, 'posting_date')
    const customer = get(parentFormik.values, 'customer')

    useEffect(() => {
        const fetchItemPrice = () => {
            itemPriceCall({
                item_code: addItemFormik.values.item_code,
                transaction_date: transactionDate,
                qty: addItemFormik.values.qty,
                customer: customer
            }).then((data) => {
                const itemPrice = get(data, "message.price_list_rate", null);
                const pricingRule = get(data, "message.pricing_rule")

                if (pricingRule) {
                    if (priceListRate != itemPrice) {
                        addItemFormik.setFieldValue('price_list_rate', itemPrice)
                        addItemFormik.setFieldValue('pricing_rule', pricingRule)
                    }

                    return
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
    }, [addItemFormik.values.qty]);


    useEffect(() => {
        const fetchItemPrice = () => {
            itemPriceCall({
                item_code: addItemFormik.values.item_code,
                transaction_date: transactionDate,
                qty: addItemFormik.values.qty,
                customer: customer
            }).then((data) => {
                console.log(data, 'data')
                const itemPrice = get(data, "message.price_list_rate", null);
                const pricingRule = get(data, "message.pricing_rule")

                addItemFormik.setFieldValue('price_list_rate', itemPrice)
                addItemFormik.setFieldValue('pricing_rule', pricingRule)



            }).catch((error) => {
                console.error("Error fetching item price:", error);
            })
        };

        const debouncedFetchItemPrice = debounce(fetchItemPrice, 500);

        debouncedFetchItemPrice();

        return () => {
            debouncedFetchItemPrice.cancel();
        };
    }, [addItemFormik.values.item_code]);

    const selectedItemPrice = get(addItemFormik.values, 'price_list_rate')

    useEffect(() => {
        if (get(addItemFormik.values, 'item_code')) {
            addItemFormik.setFieldValue('price_list_rate', selectedItemPrice ? selectedItemPrice : 0)
        }
    }, [JSON.stringify(selectedItemPrice)])

    useEffect(() => {
        if (!openAddItemModal) {
            addItemFormik.resetForm()
        }

    }, [openAddItemModal])

    return (
        <Modal className="w-[700px]" modalDialogTrigger={false} label={"Modal loading state"}
            isOpen={openAddItemModal}
            disablePrimaryButton={loading || updating}
            onOpen={setOpenAddItemModal} title={"Add New Item"}
            primaryAction={() => addItemFormik.submitForm()}>

            <div className="grid grid-cols-2 gap-3">
                <FormSearchableDropdown
                    isDisabled={loading}
                    isRequired
                    label="Item"
                    name="item_code"
                    formik={addItemFormik}
                    method={COMMON.GET_ITEM_LIST_FOR_DD}
                    methodBody={{}}
                    swrConfig={{ revalidateIfStale: true }}
                    swrKey={SALES_ORDER_TAGS.ITEMS_DD} />

                <FormInput type="number" min={0} label="Quantity" formik={addItemFormik} name="qty"
                    isRequired />

                <FormInput isRequired isDisabled={isPricingRuleEnabled} type="number" min={0} label="Unit Price" formik={addItemFormik} name="price_list_rate"
                />
                <FormInput type="number" label="Discount Amount" formik={addItemFormik} name="discount_amount" />

                <FormDropDown
                    swrKey={`item-warehouse-new-delivery-note-${get(addItemFormik.values, 'item_code')}`}
                    isRequired methodBody={{ _id: get(addItemFormik.values, 'item_code') }}
                    swrConfig={{ revalidateIfStale: true }}
                    method={DELIVERY_NOTE.GET_ITEM_AVAILABLE_WAREHOUSES} label="Warehouse"
                    name="warehouse" formik={addItemFormik} />
            </div>
        </Modal>
    )
}



export default ViewAddItemModal