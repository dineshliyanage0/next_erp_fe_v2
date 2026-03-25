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
import { SHIFT_TAG } from "@/consts/tag.consts";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { useFrappePostCall } from "frappe-react-hooks";
import { LoaderIcon } from "lucide-react";
import { FC, useEffect } from "react";
import { toast } from "sonner";
import * as Yup from "yup";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown.tsx";
import { useParams } from "react-router-dom";
import { get } from "lodash";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog.tsx";

interface IProps {
    disclosure: UseDisclosureProps
    shift: string
}

const AssignedNewEmployeeDialog: FC<IProps> = ({ disclosure, shift }) => {
    const { id }: any = useParams()
    const swrKey = SHIFT_TAG.SHIFT + id

    const { showConfirmationDialog } = useConfirmationDialog()

    const { call, loading } = useFrappePostCall(SHIFT.ASSIGN_NEW_EMP, { invalidateKeys: [swrKey] })
    const { call: getPumpDetailsCall } = useFrappePostCall(SHIFT.GET_PUMP_DETAILS)

    const create = async (values: any) => {
        const pumpDetailsResponse = await getPumpDetailsCall({
            pump: get(values, 'pump'),
            pumper: get(values, 'pumper')
        })

        toast.promise(call({ ...values, shift: id, in_reading: get(pumpDetailsResponse, "message.in_reading") }), {
            loading: "Saving...",
            error: (error: Error) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return err_msg?.message || "An error occurred";
            },
            success(_res: any) {
                return "Pumper Assigned successfully!";
            },
            finally: () => {
                disclosure.onClose();
                formik.resetForm();
            }
        });
    }

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            pumper: Yup.string().required("Pumper is required"),
            pump: Yup.string().required("Pump is required"),
        }),
        onSubmit: create
    })

    useEffect(() => {
        if (!disclosure.isOpen) {
            formik.resetForm();
        }
    }, [disclosure.isOpen])

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[420px]">
                <DialogHeader>
                    <DialogTitle>Assign New Employee</DialogTitle>
                    <DialogDescription>
                        Adding a New Employee to the current Shift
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
                        swrKey={SHIFT_TAG.GET_PUMPS_FOR_SHIFT}
                        method={SHIFT.GET_PUMPS_FOR_SHIFT_ASSIGNMENT}
                        methodBody={{
                            shift
                        }}
                        swrConfig={{ revalidateIfStale: true }} />
                </div>
                <DialogFooter className="gap-1">
                    <Button disabled={loading} onClick={disclosure.onClose} variant={'secondary'}
                        type="submit">Cancel</Button>
                    <Button disabled={loading} onClick={() => {
                        showConfirmationDialog({
                            title: "Assign New Employee",
                            description: "Are you sure you want to assign new employee?",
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

export default AssignedNewEmployeeDialog;