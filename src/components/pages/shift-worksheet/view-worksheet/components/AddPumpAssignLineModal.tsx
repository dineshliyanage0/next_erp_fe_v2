import FormDropDown from "@/components/common/form-components/FormDropDown"
import FormInput from "@/components/common/form-components/FormInput"
import Modal from "@/components/common/modal/Modal"
import { WORKSHEET } from "@/consts/methods.consts"
import { WORKSHEET_TAG } from "@/consts/tag.consts"
import { frappeErrorHandler } from "@/utils/utils"
import { useFormik } from "formik"
import { keyInvalidator, useFrappePostCall, useFrappeUpdateDoc } from "frappe-react-hooks"
import { get } from "lodash"
import { useEffect } from "react"
import { toast } from "sonner"
import * as Yup from "yup"

const AddPumpAssignLineModal = ({ disclosure, id, swrKey, shift, postingDate }: any) => {
    const { updateDoc, loading: updating } = useFrappeUpdateDoc()
    const { call: getPumpLine, loading: pumpLineLoading } = useFrappePostCall(WORKSHEET.GET_PUMP_LINE_DETAILS)
    const { call: getPumpLastReading, loading: pumpReading } = useFrappePostCall(WORKSHEET.GET_PUMP_LAST_READING)
    const { isOpen, setIsOpen, onOpen, onClose, state = [] } = disclosure

    const childFormik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            pump: Yup.string().required("Pump is required"),
            in_reading: Yup.number()
                .required("In reading is required"),
            out_reading: Yup.number()
                .required("Out reading is required")
                .test(
                    "is-greater",
                    "Out reading must be greater than In reading",
                    function (value) {
                        return value > this.parent.in_reading;
                    }
                ),
        }),
        onSubmit: async (values: any) => {

            const isExists = state.some((row: any) => row.pump === values.pump);

            // if (isExists) {
            //     toast.warning("Pump already exists in the assignment!");
            //     return
            // }

            toast.promise(addLineHandler(values), {
                loading: 'Updating...',
                error: (error: any) => {
                    return frappeErrorHandler(error)
                },
                success(response) {
                    childFormik.resetForm()
                    keyInvalidator([swrKey, WORKSHEET_TAG.SHIFT_WS_LIST, WORKSHEET_TAG.LIST])
                    return "Worksheet has been updated successfully.";
                },
                finally() {
                    setIsOpen(false)
                    return
                },
            });
        }
    });

    const pump = get(childFormik, 'values.pump')

    const onChangePump = () => {
        getPumpLastReading({ posting_date: postingDate, pump }).then((res: any) => {
            const current_reading = get(res, 'message')
            childFormik.setFieldValue('in_reading', current_reading)
        })
    }

    useEffect(() => {
        onChangePump()
    }, [JSON.stringify(pump)])

    const addLineHandler = async (values: any) => {
        try {

            let lineDetails = await getPumpLine({ ...values, posting_date: postingDate })
            lineDetails = get(lineDetails, 'message', '')

            const modified_values = {
                ...values,
                ...lineDetails
            }

            await updateDoc('Shift Worksheet', id, { worksheet_pump_assignment: [...state, modified_values] })

        }
        catch (error: any) {

        }

    }

    return (
        <Modal className="w-[500px]" modalDialogTrigger={false} label={"Modal loading state"}
            isOpen={isOpen}
            disablePrimaryButton={updating || pumpLineLoading}
            onOpen={setIsOpen} title={"Add New Line"}
            primaryAction={() => childFormik.submitForm()}>

            <div className="grid grid-cols-2 gap-3">
                <FormDropDown
                    isRequired
                    label="Pump"
                    name="pump"
                    formik={childFormik}
                    method={WORKSHEET.GET_PUMPS_DD}
                    swrKey={WORKSHEET_TAG.PUMPS_DD}
                    swrConfig={{ revalidateIfStale: true }} />

                <FormInput
                    isRequired
                    label="In Reading"
                    name="in_reading"
                    type="number"
                    formik={childFormik}
                />

                <FormInput
                    label="Out Reading"
                    name="out_reading"
                    type="number"
                    formik={childFormik}
                    isRequired />

                <FormInput
                    label="Tested Quantity"
                    name="tested_qty"
                    type="number"
                    formik={childFormik}
                />
            </div>
        </Modal>
    )
}

export default AddPumpAssignLineModal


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