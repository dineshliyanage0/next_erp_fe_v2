import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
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
import { formikValueSetter } from "@/utils/utils";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappePostCall } from "frappe-react-hooks";
import { LoaderIcon } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import * as Yup from "yup";
import { InterimPaymentBase } from "../classes/InterimPaymentBase";

const CreateNewInterimPaymentDialog = ({ disclosure, base }: { disclosure: UseDisclosureProps, base: InterimPaymentBase }) => {
    const { call, loading } = useFrappePostCall(SHIFT.NEW_INTERIM_PAYMENT, { invalidateKeys: [SHIFT_TAG.GET_INTERIM_PAYMENTS, SHIFT_TAG.SHIFT] })

    const create = (values: any) => {
        toast.promise(call(values), {
            loading: "Saving...",
            error: (error: Error) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return err_msg?.message || "An error occurred";
            },
            success(res: any) {
                disclosure.onClose();
                formik.resetForm();
                keyInvalidator([SHIFT_TAG.GET_PUMP_WISE_TUPLE_CARD_VALUES])
                return "Interim payment record created successfully!";
            }
        });
    }

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            shift: Yup.string().required("Shift is required"),
            pumper: Yup.string().required("Pumper is required"),
            amount: Yup.number().required("Amount is required").typeError("Amount must be a number"),
        }),
        onSubmit: create
    })

    useEffect(() => {
        if (base) {
            const baseObj = base.build() as any
            formikValueSetter(formik, baseObj)
        }
    }, [base])

    useEffect(() => {
        if (!disclosure.isOpen) {
            formik.resetForm();
        }
    }, [disclosure.isOpen])

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[420px]">
                <DialogHeader>
                    <DialogTitle>Create New Interim Payment</DialogTitle>
                    <DialogDescription>
                        Create interim payment in the system
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-1 gap-4 py-4">
                    <TupleCard>
                        <TupleCardLine title="Shift" value={base.getShift()} />
                    </TupleCard>
                    <FormDropDown
                        isDisabled={loading}
                        isRequired
                        label="Pumper"
                        name="pumper"
                        formik={formik}
                        method={SHIFT.GET_ASSIGNED_PUMPER_LIST}
                        swrConfig={{ revalidateIfStale: true }}
                        methodBody={{
                            shift: base.getShift()
                        }}
                    />
                    <FormInput type="number" isDisabled={loading} isRequired label="Amount" name="amount" formik={formik} />
                </div>
                <DialogFooter className="gap-3">
                    <Button disabled={loading} onClick={disclosure.onClose} variant={'secondary'} type="submit">Cancel</Button>
                    <Button disabled={loading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                        {loading && <LoaderIcon className="animate-spin" />}
                        Save changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

    );
};

export default CreateNewInterimPaymentDialog;