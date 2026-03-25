import FormDropDown from "@/components/common/form-components/FormDropDown";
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
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { useFrappePostCall } from "frappe-react-hooks";
import { LoaderIcon } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import * as Yup from "yup";
import FormCheckBox from "@/components/common/form-components/FormCheckBox";
import { htmlSanitizer } from "@/components/libs/libs";
import { SUPPLIER } from "@/consts/methods.consts";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { SUPPLIER_TAGS } from "@/consts/tag.consts";

const CreateContactModal = ({ disclosure, id }: any) => {
    const { call, loading } = useFrappePostCall(SUPPLIER.CREATE_CONTACT, {
        invalidateKeys: [
            useSwrKey(SUPPLIER_TAGS.VIEW_CONTACT, id) as any
        ]
    })

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            salutation: Yup
                .string()
                .nullable(),

            first_name: Yup
                .string()
                .trim()
                .required("First name is required"),
            middle_name: Yup
                .string()
                .trim()
                .nullable(),
            last_name: Yup.string()
                .trim()
                .nullable(),
            designation: Yup
                .string()
                .trim()
                .nullable(),
            gender: Yup
                .string()
                .nullable(),
            phone: Yup
                .string()
                .matches(/^\d{10}$/, 'Please enter a valid phone number'),
            mobile_no: Yup
                .string()
                .matches(/^\d{10}$/, 'Please enter a valid mobile phone number'),
            email_id: Yup
                .string()
                .email("Invalid email address")
                .nullable(),
            is_primary_contact: Yup.boolean(),
            is_billing_contact: Yup.boolean()
        }),
        onSubmit: (values: any) => {
            toast.promise(call({
                id, ...values
            }), {
                loading: "Saving",
                error: (error: Error) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success() {
                    disclosure.onClose();
                    formik.resetForm();
                    return "Contact created successfully.";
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
                    <DialogTitle>Create New Contact</DialogTitle>
                    <DialogDescription>
                        Create a new contact in the system
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-3 py-4 max-h-[60vh] overflow-y-auto">

                    <FormDropDown
                        isDisabled={loading}
                        options={salutation}
                        label="Salutation"
                        name="salutation"
                        formik={formik}
                        placeholder="Salutation"
                    />

                    <FormInput
                        isRequired
                        isDisabled={loading}
                        label="First Name"
                        name="first_name"
                        formik={formik}
                        type="text"
                        placeholder="First Name"
                    />

                    <FormInput
                        isDisabled={loading}
                        label="Middle Name"
                        name="middle_name"
                        formik={formik}
                        type="text"
                        placeholder="Middle Name"
                    />

                    <FormInput
                        isDisabled={loading}
                        label="Last Name"
                        name="last_name"
                        formik={formik}
                        type="text"
                        placeholder="Last Name"
                    />

                    <FormInput
                        isDisabled={loading}
                        label="Designation"
                        name="designation"
                        formik={formik}
                        type="text"
                        placeholder="Designation" />

                    <FormDropDown
                        isDisabled={loading}
                        options={genders}
                        label="Gender"
                        name="gender"
                        formik={formik}
                        placeholder="Gender"
                    />

                    <FormInput
                        isDisabled={loading}
                        label="Phone"
                        name="phone"
                        formik={formik}
                        type="number"
                        placeholder="Phone"
                    />

                    <FormInput
                        isDisabled={loading}
                        label="Mobile Phone"
                        name="mobile_no"
                        formik={formik}
                        type="number"
                        placeholder="Mobile Phone"
                    />

                    <FormInput
                        isDisabled={loading}
                        label="Email"
                        name="email_id"
                        formik={formik}
                        type="email"
                        placeholder="Email"
                    />
                    <div className="col-span-2 flex items-center gap-8">
                        <FormCheckBox
                            isDisabled={loading}
                            label="Primary Contact"
                            name="is_primary_contact"
                            formik={formik}
                        />

                        <FormCheckBox
                            isDisabled={loading}
                            label="Billing Contact"
                            name="is_billing_contact"
                            formik={formik}
                        />
                        <FormCheckBox
                            isDisabled={loading}
                            label="Email Contact"
                            name="custom_is_email_contact"
                            formik={formik}
                        />
                    </div>
                    <div className="col-span-2 flex items-center gap-8">

                        <FormCheckBox
                            isDisabled={loading}
                            label="SMS Contact"
                            name="custom_is_sms_contact"
                            formik={formik}
                        />
                    </div>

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

export default CreateContactModal;

const salutation = [
    { "label": "Miss", "value": "Miss" },
    { "label": "Madam", "value": "Madam" },
    { "label": "Mrs", "value": "Mrs" },
    { "label": "Ms", "value": "Ms" },
    { "label": "Mr", "value": "Mr" },
    { "label": "Dr", "value": "Dr" }
]

const genders = [
    { "label": "Female", "value": "Female" },
    { "label": "Male", "value": "Male" },
    { "label": "Other", "value": "Other" },
]