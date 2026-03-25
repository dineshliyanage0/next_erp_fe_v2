import FormDropDown from "@/components/common/form-components/FormDropDown"
import FormInput from "@/components/common/form-components/FormInput"
import Modal from "@/components/common/modal/Modal"
import { WORKSHEET } from "@/consts/methods.consts"
import { WORKSHEET_TAG } from "@/consts/tag.consts"
import { frappeErrorHandler } from "@/utils/utils"
import { useFormik } from "formik"
import { keyInvalidator, useFrappePostCall, useFrappeUpdateDoc } from "frappe-react-hooks"
import { cloneDeep, get } from "lodash"
import { useEffect } from "react"
import { toast } from "sonner"
import * as Yup from "yup"

const EditPumpAssignLineModal = ({ disclosure, id, swrKey, postingDate }: any) => {
    const { updateDoc, loading: updating } = useFrappeUpdateDoc()
    const { call: getPumpLine, loading: pumpLineLoading } = useFrappePostCall(WORKSHEET.GET_PUMP_LINE_DETAILS)
    const { call: getPumpLastReading, loading: pumpReading } = useFrappePostCall(WORKSHEET.GET_PUMP_LAST_READING)

    const { isOpen, setIsOpen, state = [] } = disclosure
    const lines = get(state, 'lines')
    const selectedLine = get(state, 'selectedLine')

    const onUpdateHandler = async (values: any) => {
        try {
            const index = lines.findIndex((line: any) => line.name === values.name)

            if (index < 0) {
                return
            }

            let lineDetails = await getPumpLine({ ...values, posting_date: postingDate })
            lineDetails = get(lineDetails, 'message', '')
            console.log(lineDetails, 'lineDetails')

            let clonedLines = cloneDeep(lines)
            clonedLines[index] = {
                ...values,
                ...lineDetails
            }

            await updateDoc('Shift Worksheet', id, { "worksheet_pump_assignment": clonedLines })
        }
        catch (error) {
            throw error
        }
    }

    const formik = useFormik({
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

    const pump = get(formik, 'values.pump')
    const selectedPump = get(selectedLine, 'pump')

    const onChangePump = () => {
        getPumpLastReading({ pump, "posting_date": postingDate }).then((res: any) => {
            const current_reading = get(res, 'message')
            formik.setFieldValue('in_reading', current_reading)

        })
    }

    useEffect(() => {
        if (selectedPump && pump && selectedPump != pump) {
            onChangePump()
        }

        if (selectedPump && pump && selectedPump == pump) {
            formik.setFieldValue('in_reading', get(selectedLine, 'in_reading'))
        }
    }, [JSON.stringify(pump)])

    useEffect(() => {
        formik.setValues(selectedLine)
    }, [JSON.stringify(selectedLine)])

    return (
        <Modal className="w-[500px]" modalDialogTrigger={false} label={"Modal loading state"}
            isOpen={isOpen}
            disablePrimaryButton={pumpLineLoading || updating}
            onOpen={setIsOpen} title={"Edit Line"}
            primaryAction={() => formik.submitForm()}>

            <div className="grid grid-cols-2 gap-3">
                <FormDropDown
                    isRequired
                    label="Pump"
                    name="pump"
                    formik={formik}
                    method={WORKSHEET.GET_PUMPS_DD}
                    swrKey={WORKSHEET_TAG.PUMPS_DD}
                    swrConfig={{ revalidateIfStale: true }} />

                <FormInput
                    isRequired
                    label="In Reading"
                    name="in_reading"
                    type="number"
                    formik={formik}
                />

                <FormInput
                    label="Out Reading"
                    name="out_reading"
                    type="number"
                    formik={formik}
                    isRequired />

                <FormInput
                    label="Tested Quantity"
                    name="tested_qty"
                    type="number"
                    formik={formik}
                 />

            </div>
        </Modal>
    )
}

export default EditPumpAssignLineModal
