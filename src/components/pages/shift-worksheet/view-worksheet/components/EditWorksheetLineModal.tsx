import FormDropDown from "@/components/common/form-components/FormDropDown"
import FormInput from "@/components/common/form-components/FormInput"
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown"
import FormTextArea from "@/components/common/form-components/FormTextArea"
import Modal from "@/components/common/modal/Modal"
import { COMMON, COMMON_METHODS, WORKSHEET } from "@/consts/methods.consts"
import { WORKSHEET_TAG } from "@/consts/tag.consts"
import { customeJsonParser } from "@/utils/utils"
import { useFormik } from "formik"
import { keyInvalidator, useFrappeUpdateDoc } from "frappe-react-hooks"
import { cloneDeep, get } from "lodash"
import { useEffect } from "react"
import { toast } from "sonner"
import * as Yup from "yup";

const EditWorksheetLineModal = ({ disclosure, id, swrKey }: any) => {
    const { updateDoc, loading: updating } = useFrappeUpdateDoc()
    const { isOpen, setIsOpen, state = [] } = disclosure
    const lines = get(state, 'lines')
    const selectedLine = get(state, 'selectedLine')

    const childFormik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            type: Yup.string().required("Type is required"),
            customer: Yup.string().required("Customer is required"),
            total: Yup.number().required("Total is required"),
        }),
        onSubmit: async (values: any) => {
            const index = lines.findIndex((line: any) => line.name === values.name)

            if (index < 0) {
                return
            }

            let clonedLines = cloneDeep(lines)
            clonedLines[index] = values

            toast.promise(updateDoc('Shift Worksheet', id, { shift_worksheet_lines: clonedLines }), {
                loading: 'Updating...',
                error: (error: any) => {
                    const serverMessages = get(error, '_server_messages', {})
                    const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                    const message = customeJsonParser(jsonParsedServerMessage[0], '')
                    return message?.message || error.message || "An error occurred";
                },
                success(response) {
                    childFormik.resetForm()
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

    useEffect(() => {
        childFormik.setValues(selectedLine)
    }, [JSON.stringify(selectedLine)])

    return (
        <Modal className="w-[500px]" modalDialogTrigger={false} label={"Modal loading state"}
            isOpen={isOpen}
            disablePrimaryButton={updating}
            onOpen={setIsOpen} title={"Edit Line"}
            primaryAction={() => childFormik.submitForm()}>

            <div className="grid grid-cols-2 gap-3">
                <FormDropDown
                    isRequired
                    label="Mode of Payment"
                    name="type"
                    method={WORKSHEET.GET_MOD_OF_PAYMENTS}
                    methodBody={{}}
                    swrKey="worksheet-line-mod"
                    formik={childFormik}
                    swrConfig={{ revalidateIfStale: true }}
                />

                <FormSearchableDropdown
                    isRequired
                    label="Customer"
                    name="customer"
                    swrKey={WORKSHEET_TAG.VIEW_EDIT_CUSTOMER_DD}
                    formik={childFormik}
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
                    formik={childFormik}
                    isRequired />

                <FormTextArea
                    label="Remarks"
                    name={"remarks"}
                    formik={childFormik} />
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