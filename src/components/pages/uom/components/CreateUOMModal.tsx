import FormCheckBox from "@/components/common/form-components/FormCheckBox";
import FormInput from "@/components/common/form-components/FormInput";
import { htmlSanitizer } from "@/components/libs/libs";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { frappeErrorHandlerV2 } from "@/utils/utils";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeCreateDoc } from "frappe-react-hooks";
import { LoaderIcon } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import * as Yup from "yup";

const CreateUOMModal = ({ disclosure }: any) => {
    const { createDoc, loading } = useFrappeCreateDoc()

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            uom_name: Yup
                .string()
                .trim()
                .required("UOM name is required"),
        }),
        onSubmit: (values: any) => {
            toast.promise(createDoc("UOM", { ...values, enabled: 1 }), {
                loading: "Saving",
                error: (error: Error) => {
                    return frappeErrorHandlerV2(error)
                },
                success() {
                    disclosure.onClose();
                    formik.resetForm();
                    keyInvalidator(["uom-list"]);
                    return "UOM created successfully.";
                }
            });
        }
    })

    useEffect(() => {
        if (!disclosure.isOpen) {
            formik.resetForm();
        }
    }, [disclosure.isOpen])

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="rounded-lg">
                <DialogHeader>
                    <DialogTitle>New UOM</DialogTitle>
                    <DialogDescription>
                        Create a new uom in the system
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-1 gap-3 py-4 overflow-y-auto">

                    <FormInput
                        isRequired
                        isDisabled={loading}
                        label="UOM"
                        name="uom_name"
                        formik={formik}
                        type="text"
                        placeholder="UOM Name"
                    />
                    <div className=" flex items-end">
                        <FormCheckBox
                            name="must_be_whole_number"
                            formik={formik} label={"Must be whole number"}
                        />
                    </div>

                </div>

                <DialogFooter className="flex flex-col gap-3">
                    <Button disabled={loading} onClick={disclosure.onClose} variant={'secondary'}
                        type="submit">Cancel</Button>
                    <Button disabled={loading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                        {loading && <LoaderIcon className="animate-spin" />}
                        Save
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog >
    );
};

export default CreateUOMModal;
