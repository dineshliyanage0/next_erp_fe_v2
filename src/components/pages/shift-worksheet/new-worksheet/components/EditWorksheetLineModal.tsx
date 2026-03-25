import FormDropDown from "@/components/common/form-components/FormDropDown"
import FormInput from "@/components/common/form-components/FormInput"
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown"
import FormTextArea from "@/components/common/form-components/FormTextArea"
import Modal from "@/components/common/modal/Modal"
import { COMMON, COMMON_METHODS, WORKSHEET } from "@/consts/methods.consts"
import { WORKSHEET_TAG } from "@/consts/tag.consts"
import { useFormik } from "formik"
import { useFrappePostCall } from "frappe-react-hooks"
import { cloneDeep, get } from "lodash"
import { useEffect } from "react"
import * as Yup from "yup"

const EditWorksheetLineModal = ({ disclosure, parentFormik }: any) => {
    const { call: getCustomerName, loading: customerNameLoading } = useFrappePostCall(WORKSHEET.GET_CUSTOMER_NAME_BY_ID)
    const { isOpen, setIsOpen, state = [] } = disclosure
    const lines = get(state, 'lines')
    const selectedLine = get(state, 'selectedLine')
    const index = get(state, 'index')

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            type: Yup.string().required("Type is required"),
            customer: Yup.string().required("Customer is required"),
            total: Yup.number().required("Total is required"),
        }),
        onSubmit: async (values: any) => {

            const customerNameDetails = await getCustomerName({
                id: get(values, 'customer'),
            })
            const customerName = get(customerNameDetails, 'message', '')

            let clonedLines = cloneDeep(lines)
            clonedLines[index] = {
                ...values, customer_name: customerName
            }

            parentFormik.setFieldValue('shift_worksheet_lines', clonedLines)
            formik.resetForm()
            disclosure.onClose()

        }
    });

    useEffect(() => {
        if (isOpen) {
            formik.setValues(selectedLine)
        }
    }, [JSON.stringify(selectedLine)])

    return (
        <Modal className="w-[500px]" modalDialogTrigger={false} label={"Modal loading state"}
            isOpen={isOpen}
            disablePrimaryButton={customerNameLoading}
            onOpen={setIsOpen} title={"Edit Line"}
            primaryAction={() => formik.submitForm()}>

            <div className="grid grid-cols-2 gap-3">
                <FormDropDown
                    isRequired
                    label="Mode of Payment"
                    name="type"
                    method={WORKSHEET.GET_MOD_OF_PAYMENTS}
                    methodBody={{}}
                    swrKey="worksheet-line-mod"
                    formik={formik}
                    swrConfig={{ revalidateIfStale: true }}
                />

                <FormSearchableDropdown
                    isRequired
                    label="Customer"
                    name="customer"
                    swrKey={WORKSHEET_TAG.VIEW_EDIT_CUSTOMER_DD}
                    formik={formik}
                    method={COMMON.SEARCH}
                    methodBody={{
                        "doctype": "Customer",
                        "reference_doctype": "Sales Invoice",
                        "page_length": 10

                    }}
                    swrConfig={{ revalidateIfStale: true }} />

                <FormInput
                    label="Total"
                    name={"total"}
                    type="number"
                    formik={formik}
                    isRequired />

                <FormTextArea
                    label="Remarks"
                    name={"remarks"}
                    formik={formik} />
            </div>
        </Modal>
    )
}

export default EditWorksheetLineModal

const workSheetLineTypes = [
    {
        "label": "Credit",
        "value": "Credit"
    },
    {
        "label": "Cash",
        "value": "Cash"
    },
    {
        "label": "Bulk",
        "value": "Bulk"
    }
]