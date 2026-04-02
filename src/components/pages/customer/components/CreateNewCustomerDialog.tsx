import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import { UseDisclosureProps } from "@/components/hooks/useDisclosure";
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
import { CUSTOMER } from "@/consts/methods.consts";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeCreateDoc } from "frappe-react-hooks";
import { LoaderIcon } from "lucide-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import FormTextArea from "@/components/common/form-components/FormTextArea";
import { frappeErrorHandlerV2 } from "@/utils/utils";
import { CUSTOMER_TAGS } from "@/consts/tag.consts";

interface CreateNewCustomerDialogProps {
    disclosure: UseDisclosureProps;
    autoNavigate?: boolean;
    invalidateKeys?: string[];
}

const CreateNewCustomerDialog = ({ disclosure, autoNavigate, invalidateKeys = [] }: CreateNewCustomerDialogProps) => {
    const navigate = useNavigate()
    const { createDoc, loading } = useFrappeCreateDoc()

    const create = (values: any) => {
        toast.promise(createDoc("Customer", { ...values, country: "Sri lanka" }), {
            loading: "Saving...",
            error: (error: Error) => {
                return frappeErrorHandlerV2(error)
            },
            success(res: any) {
                disclosure.onClose();
                formik.resetForm();

                const docName = res?.name
                const navigationPath = docName ? `/app/customer/${docName}` : "/app/customer"

                if (autoNavigate) {
                    navigate(navigationPath, { replace: true })
                }

                keyInvalidator([CUSTOMER_TAGS.LIST, ...invalidateKeys])

                return "Customer created successfully!";
            }
        });
    }

    const formik = useFormik({
        initialValues: {
            territory: "Sri Lanka"
        } as any,
        validationSchema: Yup.object({
            customer_name: Yup.string().required("Customer Name is required"),
            customer_type: Yup.string().required("Customer Type is required"),
            customer_group: Yup.string().required("Customer Group is required"),
            territory: Yup.string().required("Territory is required"),
            custom_mobile: Yup.number().typeError("Mobile must be a number")
        }),
        onSubmit: create
    });

    useEffect(() => {
        if (!disclosure.isOpen) {
            formik.resetForm();
        }
    }, [disclosure.isOpen])

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>New Customer</DialogTitle>
                    <DialogDescription>
                        Create new customer in the system
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 ">
                    <FormInput
                        label="Customer Name"
                        name="customer_name"
                        formik={formik}
                        isRequired
                    />
                    <FormDropDown
                        label="Territory"
                        name="territory"
                        formik={formik}
                        method={CUSTOMER.GET_CUSTOMER_TERRITORY_LIST}
                        isRequired
                    />

                    <FormDropDown
                        label="Customer Type"
                        name="customer_type"
                        formik={formik}
                        options={customerType}
                        isRequired
                    />
                    <FormInput
                        label="Mobile"
                        name="custom_mobile"
                        formik={formik}
                    />
                    <FormDropDown
                        label="Customer Group"
                        name="customer_group"
                        formik={formik}
                        method={CUSTOMER.GET_CUSTOMER_GROUP_LIST} isRequired
                    />

                    <FormTextArea
                        label="Address"
                        name="custom_address"
                        formik={formik}
                    />
                </div>
                <DialogFooter className="gap-3">
                    <Button disabled={loading} onClick={disclosure.onClose} variant={'secondary'} type="submit">Cancel</Button>
                    <Button disabled={loading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                        {loading && <LoaderIcon className="animate-spin" />}
                        Create
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

    );
};

export default CreateNewCustomerDialog;

export const customerType: Array<any> = [
    { label: "Company", value: "Company" },
    { label: "Individual", value: "Individual" },
    // { label: "Proprietorship", value: "Proprietorship" },
    { label: "Partnership", value: "Partnership" }
]