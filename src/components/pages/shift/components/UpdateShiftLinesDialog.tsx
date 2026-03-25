import TupleCard from "@/components/common/tuple-card/TupleCard";
import TupleCardLine from "@/components/common/tuple-card/TupleCardLine";
import { UseDisclosureProps } from "@/components/hooks/useDisclosure";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { SHIFT } from "@/consts/methods.consts";
import { SALES_INVOICE_TAG, SHIFT_TAG } from "@/consts/tag.consts";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeGetCall, useFrappePostCall } from "frappe-react-hooks";
import { LoaderIcon } from "lucide-react";
import { FC, useEffect } from "react";
import { toast } from "sonner";
import * as Yup from "yup";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown.tsx";
import { get } from "lodash";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog.tsx";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import FormInput from "@/components/common/form-components/FormInput";
import { frappeErrorHandler } from "@/utils/utils";

interface IProps {
    disclosure: UseDisclosureProps
    shift: string
    shiftLine: any
}

const UpdateShiftLinesDialog: FC<IProps> = ({ disclosure, shift, shiftLine }) => {

    const { showConfirmationDialog } = useConfirmationDialog()

    const { call, loading } = useFrappePostCall(SHIFT.UPDATE_SHIFT_LINE, { invalidateKeys: [] })

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            pumper: Yup.string().required("Pumper is required"),
            pump: Yup.string().required("Pump is required"),
            in_reading: Yup.string().required("In Reading is required")
        }),
        onSubmit: (values) => {
            toast.promise(call({ ...values, shift_line: get(shiftLine, 'name') }), {
                loading: "Saving...",
                error: (error: Error) => {
                    return frappeErrorHandler(error)
                },
                success(_res: any) {
                    keyInvalidator(['shift-sales-invoices' + shift, 'shift' + shift, SALES_INVOICE_TAG.LIST, SHIFT_TAG.GET_PUMP_SUMMARY, SHIFT_TAG.GET_PUMP_WISE_SALES_INVOICES])
                    return "Shift Line Updated successfully!";
                },
                finally: () => {
                    disclosure.onClose();
                    formik.resetForm();
                }
            });
        }
    })

    const inReadingSwrKey = useSwrKey(SHIFT_TAG.GET_IN_READING_FOR_THE_PUMP, [get(formik.values, 'pump')])

    const { data: InReadingData }: any = useFrappeGetCall(
        SHIFT.GET_IN_READING_FOR_PUMP,
        { pump: get(formik.values, 'pump', '') },
        inReadingSwrKey, { revalidateIfStale: true }
    );

    useEffect(() => {
        const reading = get(InReadingData, 'message.in_reading', null);
        if (reading !== null) {
            formik.setFieldValue('in_reading', reading);
        }
    }, [JSON.stringify(InReadingData), get(formik.values, 'pump')]);

    useEffect(() => {
        if (!disclosure.isOpen) {
            formik.resetForm();
            return
        }
        formik.setValues(shiftLine)
    }, [disclosure.isOpen, shiftLine])

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[420px]">
                <DialogHeader>
                    <DialogTitle>Update Shift Line</DialogTitle>
                    <DialogDescription>
                        Edit the selected shift line.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-1 gap-4 py-4">
                    <TupleCard>
                        <TupleCardLine title="Shift" value={shift} />
                    </TupleCard>

                    <FormSearchableDropdown
                        isRequired
                        label="Pumper"
                        name="pumper"
                        formik={formik}
                        swrKey={SHIFT_TAG.GET_PUMPERS_FOR_SHIFT}
                        method={SHIFT.SEARCH_PUMPER}
                        methodBody={{}}
                        swrConfig={{ revalidateIfStale: true }} />

                    <FormSearchableDropdown
                        isRequired
                        label="Fuel Pump"
                        name="pump"
                        formik={formik}
                        swrKey={useSwrKey(SHIFT_TAG.GET_PUMPS_FOR_SHIFT, [shift]) as any}
                        method={SHIFT.GET_PUMP_FOR_SHIFT_LINE_UPDATE}
                        methodBody={{
                            shift,
                            current_pump: get(shiftLine, 'pump', '')
                        }}
                        swrConfig={{ revalidateIfStale: true }}
                    />

                    <FormInput
                        isDisabled
                        isRequired
                        label="In Reading"
                        name="in_reading"
                        formik={formik}
                    />
                </div>
                <DialogFooter className="gap-1">
                    <Button disabled={loading} onClick={disclosure.onClose} variant={'secondary'}
                        type="submit">Cancel</Button>
                    <Button disabled={loading} onClick={() => {
                        showConfirmationDialog({
                            title: "Update Shift Line",
                            description: "Are you sure you want to update this shift line?",
                            onConfirm: formik.submitForm
                        })
                    }} className="flex gap-2" type="submit">
                        {loading && <LoaderIcon className="animate-spin" />}
                        Save
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default UpdateShiftLinesDialog;