import { NewEmployeeAdvanceBase } from "@/classes/NewEmployeeAdvanceBase";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import FormTextArea from "@/components/common/form-components/FormTextArea";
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
import { EMPLOYEE, EMPLOYEE_ADVANCE } from "@/consts/methods.consts";
import { EMPLOYEE_ADVANCE_TAGS } from "@/consts/tag.consts";
import { formikValueSetter } from "@/utils/utils";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappePostCall } from "frappe-react-hooks";
import { LoaderIcon } from "lucide-react";
import moment from "moment";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const CreateEmployeeAdvance = ({ disclosure, base }: { disclosure: UseDisclosureProps, base?: NewEmployeeAdvanceBase }) => {
    const { id } = useParams()
    const navigate = useNavigate()

    const { call, loading } = useFrappePostCall(EMPLOYEE_ADVANCE.NEW)

    const create = (values: any) => {
        toast.promise(call({ id, ...values }), {
            loading: "Creating...",
            error: (error: Error) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success(res: any) {
                keyInvalidator([EMPLOYEE_ADVANCE_TAGS.LIST])
                disclosure.onClose();
                formik.resetForm();
                const docName = res?.message.name
                const navigationPath = docName ? `/app/employee-advance/${docName}` : "/app/employee-advance"
                navigate(navigationPath)

                return "Employee advance created successfully";
            }
        });
    }

    const formik = useFormik({
        initialValues: {
            posting_date: moment().format("YYYY-MM-DD"),
        },
        validationSchema: Yup.object({
            employee: Yup.string().required("Employee is required"),
            posting_date: Yup.string().required("Posting date is required"),
            advance_amount: Yup.number().required("Advance amount is required"),
            purpose: Yup.string().required("Purpose is required"),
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
            <DialogContent className="max-w-[400px]">
                <DialogHeader>
                    <DialogTitle>Create New Employee Advance</DialogTitle>
                    <DialogDescription>
                        Create new employee advance in the system
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-1 gap-4 py-4">
                    <FormDropDown
                        isDisabled={loading || Boolean(base?.getEmployee())}
                        isRequired
                        label="Employee"
                        name="employee"
                        method={EMPLOYEE.GET_EMPLOYEE_LIST_FOR_DROPDOWN}
                        methodBody={{}}
                        formik={formik}
                    />

                    <FormInput isRequired type="date" name="posting_date" formik={formik} label="Posting Date" />
                    <FormInput isRequired type="number" name="advance_amount" formik={formik} label="Advance Amount" />
                    <FormTextArea isRequired name="purpose" formik={formik} label="Purpose" />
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

export default CreateEmployeeAdvance;