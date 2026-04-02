import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import FormTextArea from "@/components/common/form-components/FormTextArea";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { SUPPLIER } from "@/consts/methods.consts";
import { SUPPLIER_TAGS } from "@/consts/tag.consts";
import { frappeErrorHandlerV2 } from "@/utils/utils";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeCreateDoc } from "frappe-react-hooks";
import { LoaderIcon } from "lucide-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const AddNewSupplier = ({ disclosure }: any) => {
    const navigate = useNavigate()
    const { showConfirmationDialog } = useConfirmationDialog()

    const { createDoc, loading } = useFrappeCreateDoc();

    const create = (values: any) => {

    }

    const formik = useFormik({
        initialValues: {
            supplier_name: "",
            supplier_group: "",
            supplier_type: "",
        },
        validationSchema: Yup.object({
            supplier_name: Yup.string().required("Supplier name is required"),
            supplier_group: Yup.string().required("Supplier group is required"),
            supplier_type: Yup.string().required("Supplier type is required"),
        }),
        onSubmit: (values) => {
            toast.promise(createDoc("Supplier", values), {
                loading: "Saving...",
                error: (error: Error) => {
                    createDoc
                    return frappeErrorHandlerV2(error)
                },
                success(res: any) {
                    const docName = res?.name
                    const navigationPath = docName ? `/app/supplier/${docName}` : "/app/supplier"
                    keyInvalidator([SUPPLIER_TAGS.SUPPLIER_LIST])
                    navigate(navigationPath, { replace: true })
                    return "Supplier successfully added";
                }
            });
        }
    });

    useEffect(() => {
        if (!disclosure.isOpen) {
            formik.resetForm();
        }
    }, [disclosure.isOpen])

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="rounded-lg">
                <DialogHeader>
                    <DialogTitle>Create New Supplier</DialogTitle>
                    <DialogDescription>
                        Create a new supplier in the system
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-3 ">

                    <FormInput label="Name" name="supplier_name" formik={formik} isRequired />
                    <FormInput label="Tax No" name="tax_id" formik={formik} />
                    <FormDropDown method={SUPPLIER.GET_SUPPLIER_GROUP_LIST}
                        swrConfig={{ revalidateIfStale: true }}
                        formik={formik}
                        label="Supplier Group"
                        name="supplier_group"
                        isRequired />
                    <FormDropDown
                        method={SUPPLIER.GET_SUPPLIER_TYPE_DD}
                        swrConfig={{ revalidateIfStale: true }}
                        formik={formik} label="Supplier Type" name="supplier_type"
                        isRequired />
                    <FormTextArea
                        label="Address"
                        name="custom_address"
                        formik={formik}
                    />
                </div>

                <DialogFooter className="flex flex-col gap-3">
                    <Button disabled={loading} onClick={disclosure.onClose} variant={'secondary'}
                        type="submit">Cancel</Button>
                    <Button disabled={loading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                        {loading && <LoaderIcon className="animate-spin" />}
                        Save changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog >
    );
};

export default AddNewSupplier;