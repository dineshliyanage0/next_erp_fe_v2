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
import { PUMPER } from "@/consts/methods.consts";
import { EMPLOYEE_TAGS, PUMPER_TAGS } from "@/consts/tag.consts";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappePostCall } from "frappe-react-hooks";
import { LoaderIcon } from "lucide-react";
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import { GENDER_OPTIONS } from "../../data";

const CreateEmployeeDialog = ({ disclosure }: { disclosure: UseDisclosureProps }) => {
    const { id } = useParams()

    const { call, loading } = useFrappePostCall(PUMPER.CREATE_EMPLOYEE_ACCOUNT)

    const create = (values: any) => {
        toast.promise(call({ id, ...values }), {
            loading: "Creating...",
            error: (error: Error) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success() {
                keyInvalidator([PUMPER_TAGS.VIEW + id, EMPLOYEE_TAGS.LIST])
                disclosure.onClose();
                return "Employee account created successfully";
            }
        });
    }

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            gender: Yup.string().required("Gender is required"),
            date_of_birth: Yup.string().required("Date of birth is required"),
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
            <DialogContent className="max-w-[400px]">
                <DialogHeader>
                    <DialogTitle>Create New Employee Account</DialogTitle>
                    <DialogDescription>
                        Create new employee in the system
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-1 gap-4 py-4">
                    <FormInput isRequired isDisabled={loading} type="date" label="Date of Birth" name="date_of_birth" formik={formik} />
                    <FormDropDown
                        isDisabled={loading}
                        isRequired
                        label="Gender"
                        name="gender"
                        options={GENDER_OPTIONS}
                        formik={formik} />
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

export default CreateEmployeeDialog;