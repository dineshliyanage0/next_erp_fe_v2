import FormDropDown from "@/components/common/form-components/FormDropDown"
import FormInput from "@/components/common/form-components/FormInput"
import Modal from "@/components/common/modal/Modal"
import { WORKSHEET } from "@/consts/methods.consts"
import { WORKSHEET_TAG } from "@/consts/tag.consts"
import { useFormik } from "formik"
import { useFrappePostCall } from "frappe-react-hooks"
import { cloneDeep, get } from "lodash"
import { useEffect } from "react"
import * as Yup from "yup"

const EditPumpLineModal = ({ disclosure, parentFormik, postingDate }: any) => {
    const { call: getPumpLine, loading: pumpLineLoading } = useFrappePostCall(WORKSHEET.GET_PUMP_LINE_DETAILS)
    const { call: getPumpLastReading, loading: pumpReading } = useFrappePostCall(WORKSHEET.GET_PUMP_LAST_READING)

    const { isOpen, setIsOpen, state = [] } = disclosure
    const lines = get(state, 'lines')
    const selectedLine = get(state, 'selectedLine')
    const index = get(state, 'index')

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
            const isExists = lines.filter((line: any) => (line.pump !== values.pump)).some((row: any) => row.pump === values.pump)

            // if (isExists) {
            //     toast.warning("Pump already exists in the assignment!");
            //     return
            // }

            let lineDetails = await getPumpLine({ ...values, posting_date: postingDate })
            lineDetails = get(lineDetails, 'message', '')

            let clonedLines = cloneDeep(lines)
            clonedLines[index] = {
                ...values,
                ...lineDetails
            }

            parentFormik.setFieldValue('worksheet_pump_assignment', clonedLines)
            formik.resetForm()
            disclosure.onClose()

        }
    });

    const pump = get(formik, 'values.pump')
    const selectedPump = get(selectedLine, 'pump')

    const onChangePump = () => {
        getPumpLastReading({ posting_date: postingDate, pump }).then((res: any) => {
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
        if (isOpen) {
            formik.setValues(selectedLine)
        }
    }, [JSON.stringify(selectedLine)])

    return (
        <Modal className="w-[500px]" modalDialogTrigger={false} label={"Modal loading state"}
            isOpen={isOpen}
            disablePrimaryButton={pumpLineLoading}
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
                    isRequired />

            </div>
        </Modal>
    )
}

export default EditPumpLineModal
