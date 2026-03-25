import FormInput from "@/components/common/form-components/FormInput"
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown"
import Modal from "@/components/common/modal/Modal"
import { COMMON, WORKSHEET } from "@/consts/methods.consts"
import { WORKSHEET_TAG } from "@/consts/tag.consts"
import { frappeErrorHandler, truncateToTwoDecimals } from "@/utils/utils"
import { useFormik } from "formik"
import { keyInvalidator, useFrappePostCall, useFrappeUpdateDoc } from "frappe-react-hooks"
import { cloneDeep, debounce, get } from "lodash"
import { useEffect } from "react"
import { toast } from "sonner"
import * as Yup from "yup"

const AddOtherSalesLineModal = ({ disclosure, parentFormik, id, swrKey }: any) => {
    const { updateDoc, loading: updating } = useFrappeUpdateDoc()
    const { call, loading } = useFrappePostCall(WORKSHEET.GET_ITEM_EXTRA_DETAILS);

    const { isOpen, setIsOpen, state = [] } = disclosure
    const lines = get(parentFormik, 'values.other_sales')

    const onUpdateHandler = async (values: any) => {
        try {
            let rate = get(values, 'price_list_rate', 0) - get(values, 'discount_amount', 0)
            const lineTotal = truncateToTwoDecimals(rate * get(values, 'qty', 0))

            await updateDoc('Shift Worksheet', id, {
                "other_sales": [
                    {
                        ...values,
                        rate: rate,
                        line_total: lineTotal

                    },
                    ...lines]
            })
        }
        catch (error) {
            throw error
        }
    }

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            item_code: Yup.string()
                .required("Item is required"),

            qty: Yup.number()
                .typeError("Only numbers are allowed")
                .required("Quantity is required"),

            price_list_rate: Yup.number()
                .typeError("Only numbers are allowed")
                .moreThan(0, "Rate must be greater than zero") // cannot be 0 or negative
                .required("Rate is required"),

            discount_amount: Yup.number()
                .typeError("Only numbers are allowed")
                .min(0, "Discount cannot be negative") // 
        }),
        onSubmit: async (values: any) => {

            toast.promise(onUpdateHandler(values), {
                loading: 'Updating...',
                error: (error: any) => {
                    return frappeErrorHandler(error)
                },
                success(response) {
                    formik.resetForm()
                    keyInvalidator([swrKey, WORKSHEET_TAG.SHIFT_WS_LIST])
                    return "Worksheet has been updated successfully.";
                },
                finally() {
                    setIsOpen(false)
                    return
                },
            });
        }
    });

    const qty = get(formik, 'values.qty')
    const itemCode = get(formik, 'values.item_code')
    const priceListRate = get(formik, 'values.price_list_rate')

    useEffect(() => {
        if (!formik?.values?.item_code) {
            return
        }
        const fetchItemPrice = () => {
            call({
                customer: get(parentFormik, 'values.pumper'),
                item_code: formik.values.item_code,
                transaction_date: get(parentFormik, 'values.posting_date'),
                qty: formik.values.qty,
            }).then((data) => {
                const itemPrice = get(data, "message.price_list_rate", null);

                if (priceListRate != itemPrice) {
                    formik.setFieldValue('price_list_rate', itemPrice)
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
    }, [qty, itemCode]);


    useEffect(() => {
        if (isOpen) formik.resetForm()
    }, [isOpen])

    return (
        <Modal className="w-[500px]" modalDialogTrigger={false} label={"Modal loading state"}
            isOpen={isOpen}
            disablePrimaryButton={loading || updating}
            onOpen={setIsOpen} title={"Add New Line"}
            primaryAction={() => formik.submitForm()}>

            <div className="grid grid-cols-2 gap-3">
                <FormSearchableDropdown
                    isDisabled={!get(parentFormik, 'values.posting_date')}
                    isRequired
                    label="Item"
                    name="item_code"
                    formik={formik}
                    method={COMMON.GET_ITEM_LIST_WITHOUT_FUEL_FOR_DD}
                    methodBody={{
                        only_stock_items: false
                    }}
                    swrKey={'worksheet_line'} />

                <FormInput
                    type="number"
                    min={0}
                    label="Quantity"
                    formik={formik}
                    name="qty"
                    isRequired
                />


                <FormInput
                    type="number"
                    min={0}
                    label="Unit Price"
                    formik={formik}
                    name="price_list_rate"
                />

                <FormInput
                    type="number"
                    min={0}
                    label="Discount"
                    formik={formik}
                    name="discount_amount"
                />
            </div>

        </Modal >
    )
}

export default AddOtherSalesLineModal