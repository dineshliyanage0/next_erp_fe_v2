import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader";
import { Panel } from "@/components/common/panel/Panel";
import { yesNoOptionsV2 } from "@/consts/schema.consts";
import { SALARY_STRUCTURE_TAG } from "@/consts/tag.consts";
import { frappeErrorHandler } from "@/utils/utils";
import { useFormik } from "formik";
import { keyInvalidator, useFrappeCreateDoc } from "frappe-react-hooks";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import DeductionsTable from "./components/DeductionsTable";
import EarningsTable from "./components/EarningsTable";

const NewSalaryStructurePage = () => {
    const navigate = useNavigate();

    const { createDoc, loading } = useFrappeCreateDoc();

    const formik = useFormik({
        initialValues: {

        },
        validationSchema: Yup.object({
            name: Yup.string().required("Name is required"),
            is_active: Yup.string().required("Active Status is required"),
            payroll_frequency: Yup.string().required("Payroll Frequency is required"),
        }),
        onSubmit: (values: any) => {
            toast.promise(createDoc('Salary Structure', { ...values, __newname: values.name }), {
                loading: 'Saving...',
                error: (error: any) => {
                    return frappeErrorHandler(error)
                },
                success(res: any) {
                    const docName = res?.name
                    keyInvalidator([SALARY_STRUCTURE_TAG.LIST])
                    const navigationPath = docName ? `/app/salary-structure/${docName}` : "/app/salary-structure"
                    navigate(navigationPath, { replace: true })
                    return "Salary Component has been created successfully.";
                }
            });
        }
    });

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: formik.submitForm,
            buttonVariant: "default"
        },
        {
            text: "Cancel",
            onClick: formik.resetForm,
            buttonVariant: "destructive"
        }
    ]


    return (
        <div>
            <PageHeader enableBackButton title="Salary Structure" subtitle="Salary Structure"
                actions={pageActions} />
            <Panel classNames="grid md:grid-cols-4 gap-3" disabled={loading} title={"Basic Information"}>
                <FormInput isRequired label="Name" name="name" formik={formik} />
                <FormDropDown isRequired label="Is Active" options={yesNoOptionsV2} name="is_active" formik={formik} />
                <FormDropDown isRequired options={payrollFrequencyOptions} label="Payroll Frequency" name="payroll_frequency" formik={formik} />
                <FormInput label="Leave Encashment Amount Per Day" name="leave_encashment_amount_per_day" type="number" formik={formik} />
            </Panel>
            <div className="mt-3">
                <EarningsTable formik={formik} />
            </div>
            <div className="mt-3">
                <DeductionsTable formik={formik} />
            </div>
        </div>
    )
}

export default NewSalaryStructurePage

const payrollFrequencyOptions = [
    {
        "label": "Monthly",
        "value": "Monthly"
    },
    {
        "label": "Fortnightly",
        "value": "Fortnightly"
    },
    {
        "label": "Bimonthly",
        "value": "Bimonthly"
    },
    {
        "label": "Weekly",
        "value": "Weekly"
    },
    {
        "label": "Daily",
        "value": "Daily"
    }
]