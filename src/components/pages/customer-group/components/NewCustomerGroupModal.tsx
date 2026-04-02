import FormCheckBox from "@/components/common/form-components/FormCheckBox";
import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { COMMON } from "@/consts/methods.consts";
import { CUSTOMER_GROUP_TAGS } from "@/consts/tag.consts";
import { frappeErrorHandlerV2 } from "@/utils/utils";
import { useFormik } from "formik";
import { keyInvalidator, useFrappeCreateDoc } from "frappe-react-hooks";
import { Check } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import * as Yup from "yup";

const NewCustomerGroupModal = ({ disclosure }: any) => {

    const { isOpen, setIsOpen, onClose } = disclosure
    const { createDoc, loading } = useFrappeCreateDoc();

    const formik = useFormik({
        initialValues: {

        },
        validationSchema: Yup.object({
            customer_group_name: Yup.string().required("Customer group name is required"),

        }),
        onSubmit: (values: any) => {
            toast.promise(createDoc("Customer Group", { ...values, "parent_customer_group": "All Customer Groups" }), {
                loading: "Saving...",
                error: (error: Error) => {
                    return frappeErrorHandlerV2(error)
                },
                success(res: any) {
                    keyInvalidator([CUSTOMER_GROUP_TAGS.LIST])
                    onClose()
                    return "Customer group has been created successfully";
                },
            });
        }
    })

    useEffect(() => {
        if (!isOpen) {
            formik.resetForm()
            return
        }

    }, [isOpen])

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="max-w-[400px]">
                <DialogHeader>
                    <DialogTitle>New Customer Group</DialogTitle>
                    <DialogDescription>
                        Add a new customer group to organize your customers.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-1 gap-3">
                    <FormInput
                        label="Group Name"
                        formik={formik}
                        name={"customer_group_name"}
                    />


                    {/* <FormSearchableDropdown
                        name={"parent_customer_group"}
                        method={COMMON.SEARCH}
                        label="Parent Customer Group"
                        methodBody={{
                            "doctype": "Customer Group",
                            "reference_doctype": "Customer Group",
                            "page_length": 10,
                            "filters": { "is_group": 1, "name": ["!=", null] }
                        }}
                        swrKey="customer-group-cutomer-group-new-dd"
                        formik={formik}
                    />

                    <FormSearchableDropdown
                        name={"default_price_list"}
                        label="Default Price List"
                        method={COMMON.SEARCH}
                        methodBody={{
                            "doctype": "Price List",
                            "reference_doctype": "Customer Group",
                            "page_length": 10,
                        }}
                        swrKey="default-pricelist-cutomer-group-dd"
                        formik={formik}
                    />

                    <FormCheckBox
                        label="Is Group"
                        formik={formik}
                        name={"is_group"}
                    /> */}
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

export default NewCustomerGroupModal;