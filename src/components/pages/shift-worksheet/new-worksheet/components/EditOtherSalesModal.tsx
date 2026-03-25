import FormInput from "@/components/common/form-components/FormInput"
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown"
import Modal from "@/components/common/modal/Modal"
import { COMMON, WORKSHEET } from "@/consts/methods.consts"
import { truncateToTwoDecimals } from "@/utils/utils"
import { useFormik } from "formik"
import { useFrappePostCall } from "frappe-react-hooks"
import { cloneDeep, debounce, get } from "lodash"
import { useEffect } from "react"
import * as Yup from "yup"

const EditOtherSalesModal = ({ disclosure, parentFormik, postingDate }: any) => {
    const { call, loading } = useFrappePostCall(WORKSHEET.GET_ITEM_EXTRA_DETAILS);
    const { isOpen, setIsOpen, state = [], onClose } = disclosure
    const selectedLine = get(state, 'selectedLine')
    const index = get(state, 'index')
    const tableData = get(parentFormik, 'values.other_sales')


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
            const discountAmount = +get(values, 'discount_amount', 0)
            const priceListRate = +get(values, 'price_list_rate', 0)
            const itemName = get(values, 'item_code_meta.label', 0)
            const rate = truncateToTwoDecimals(priceListRate - discountAmount)

            const lineTotal = truncateToTwoDecimals(rate * +get(values, 'qty', 0))

            let clonedTable = cloneDeep(tableData)
            clonedTable[index] = {
                ...values, line_total: lineTotal, item_name: itemName, discount_amount: discountAmount, rate: rate
            }
            parentFormik.setFieldValue('other_sales', clonedTable)
            formik.resetForm()
            onClose()
        }
    });

    useEffect(() => {
        if (!formik.values.item_code) {
            return
        }
        const fetchItemPrice = () => {
            call({
                customer: get(parentFormik, 'values.pumper'),
                item_code: formik.values.item_code,
                transaction_date: postingDate,
                qty: formik.values.qty,
            }).then((data) => {
                if (get(formik, 'values.item_code') !== get(selectedLine, 'item_code')) {
                    const itemPrice = get(data, "message.price_list_rate", null);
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
    }, [formik.values.qty, formik.values.item_code]);

    // useEffect(() => {
    //     const rate = truncateToTwoDecimals(get(formik, 'values.price_list_rate', 0) - get(formik, 'values.discount_amount'))
    //     formik.setFieldValue('rate', rate)
    // }, [get(formik, 'values.price_list_rate'), get(formik, 'values.discount_amount')])


    useEffect(() => {
        if (isOpen) {
            formik.setValues(selectedLine)
        }
    }, [JSON.stringify(selectedLine)])

    return (
        <Modal className="w-[500px]" modalDialogTrigger={false} label={"Modal loading state"}
            isOpen={isOpen}
            disablePrimaryButton={loading}
            onOpen={setIsOpen} title={"Edit Line"}
            primaryAction={() => formik.submitForm()}>

            <div className="grid grid-cols-2 gap-3">
                <FormSearchableDropdown
                    isDisabled={!get(parentFormik.values, 'posting_date')}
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
                {/* <FormInput
                    type="number"
                    min={0}
                    label="Rate"
                    isDisabled
                    formik={formik}
                    name="rate"
                /> */}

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

export default EditOtherSalesModal
