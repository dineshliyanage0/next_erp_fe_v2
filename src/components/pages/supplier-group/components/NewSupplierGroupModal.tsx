import FormInput from "@/components/common/form-components/FormInput";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { SUPPLIER_GROUP_TAGS } from "@/consts/tag.consts";
import { frappeErrorHandlerV2 } from "@/utils/utils";
import { useFormik } from "formik";
import { useFrappeCreateDoc } from "frappe-react-hooks";
import { useEffect } from "react";
import { toast } from "sonner";
import * as Yup from "yup";

const NewSupplierGroupModal = ({ disclosure }: any) => {

    const { isOpen, setIsOpen, onClose } = disclosure
    const { createDoc, loading } = useFrappeCreateDoc({
        invalidateKeys: [SUPPLIER_GROUP_TAGS.LIST]
    });

    const formik = useFormik({
        initialValues: {

        },
        validationSchema: Yup.object({
            supplier_group_name: Yup.string().required("Supplier group name is required"),
        }),
        onSubmit: (values: any) => {
            toast.promise(createDoc("Supplier Group", { ...values, "parent_supplier_group": "All Supplier Groups" }), {
                loading: "Saving...",
                error: (error: Error) => {
                    return frappeErrorHandlerV2(error)
                },
                success(res: any) {
                    onClose()
                    return "Supplier group has been created successfully";
                },
            });
        }
    })

    useEffect(() => {
        if (isOpen) {
            formik.resetForm()
            return
        }
        formik.resetForm()

    }, [isOpen])

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="max-w-[400px]">
                <DialogHeader>
                    <DialogTitle>New Supplier Group</DialogTitle>
                    <DialogDescription>
                        Add a new supplier group to organize your suppliers.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-1">
                    <FormInput label="Group Name" formik={formik} name={"supplier_group_name"} />
                </div>
                <DialogFooter className="gap-2">
                    <Button onClick={onClose} variant={'secondary'} type="submit">Cancel</Button>
                    <Button disabled={loading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                        Save
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

    );
};

export default NewSupplierGroupModal;