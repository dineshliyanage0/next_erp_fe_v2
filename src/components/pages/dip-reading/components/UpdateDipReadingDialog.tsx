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
import { DIP_READING } from "@/consts/methods.consts";
import { DIP_READING_TAGS } from "@/consts/tag.consts";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { useFrappePostCall } from "frappe-react-hooks";
import { LoaderIcon } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import * as Yup from "yup";
import { useLoading } from "@/components/hooks/useLoading";
import FormInput from "@/components/common/form-components/FormInput";
interface UpdateAccountDialogProps {
    disclosure: UseDisclosureProps;
    data: any;
}

const UpdateDipReadingDialog = ({ disclosure, data }: UpdateAccountDialogProps) => {
    const { hideLoading, showLoading } = useLoading();

    const { call, loading } = useFrappePostCall(DIP_READING.UPDATE_DIP_READING, {
        invalidateKeys: [
            DIP_READING_TAGS.LIST,
            DIP_READING_TAGS.DIP_READING_CHANGE_LOG
        ]
    })

    const create = (values: any) => {
        showLoading();
        toast.promise(call({
            name: values.name,
            dip_reading: values.dip_reading
        }), {
            error: (error: Error) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return err_msg?.message || "An error occurred";
            },
            success(res: any) {
                return 'The dip reading has been successfully updated.'

            },
            finally() {
                disclosure.onClose()
                formik.resetForm()
                hideLoading();
            },
        });
    }

    const formik = useFormik({
        initialValues: {

        },
        enableReinitialize: true,
        validationSchema: Yup.object({
            dip_reading: Yup.number()
                .typeError("Dip reading must be a number")
                .required("Dip reading is required")
                .min(0, "Dip reading must be greater than or equal to 0"),
        }),
        onSubmit: create
    })

    useEffect(() => {
        if (disclosure.isOpen && data) {
            formik.setValues(data);
        }
    }, [disclosure.isOpen, JSON.stringify(data)]);

    useEffect(() => {
        if (!disclosure.isOpen) {
            formik.resetForm();
        }
    }, [disclosure.isOpen])

    return (
        <>
            <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
                <DialogContent onOpenAutoFocus={(event) => event.preventDefault()}>
                    <DialogHeader>
                        <DialogTitle>Update Dip Reading</DialogTitle>
                        <DialogDescription>

                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col gap-3">

                        <FormInput
                            isDisabled={loading}
                            isRequired
                            label="Dip Reading"
                            name="dip_reading"
                            formik={formik}
                            type="number"
                            autoFocus={false}
                        />
                    </div>
                    <DialogFooter>
                        <Button disabled={loading} onClick={disclosure.onClose} variant={'destructive'} type="submit">Cancel</Button>
                        <Button disabled={loading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                            {loading && <LoaderIcon className="animate-spin" />}
                            Save
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default UpdateDipReadingDialog;
