import FormCheckBox from "@/components/common/form-components/FormCheckBox";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import FormTextArea from "@/components/common/form-components/FormTextArea";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader";
import { Panel } from "@/components/common/panel/Panel";
import { frappeErrorHandlerV2 } from "@/utils/utils";
import { useFormik } from "formik";
import { keyInvalidator, useFrappeCreateDoc } from "frappe-react-hooks";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import { SALARY_COMPONENT_CATEGORY_OPTIONS, SALARY_TYPE_OPTIONS } from "./salary.const";
import { COMMON_TAG, SALARY_COMPONENT_TAG } from "@/consts/tag.consts";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import { COMMON_METHODS, SALARY_COMPONENT } from "@/consts/methods.consts";
import { get } from "lodash";

const NewSalaryComponentPage = () => {
    const navigate = useNavigate();

    const { createDoc, loading } = useFrappeCreateDoc();

    const formik = useFormik({
        initialValues: {
            depends_on_payment_days: 1,
            remove_if_zero_valued: 1
        },
        validationSchema: Yup.object({
            salary_component: Yup.string().required("Name is required"),
            type: Yup.string().required("Type is required"),
            custom_category: Yup.string().required("Category is required"),
            account: Yup.string().required("Account is required"),
        }),
        onSubmit: (values: any) => {
            const modifiedValues = {
                ...values
            }
            toast.promise(createDoc('Salary Component', modifiedValues), {
                loading: 'Saving...',
                error: (error: any) => {
                    return frappeErrorHandlerV2(error)
                },
                success(res: any) {
                    const docName = res?.name
                    const navigationPath = docName ? `/app/salary-component/${docName}` : "/app/salary-component"
                    navigate(navigationPath, { replace: true })
                    keyInvalidator([SALARY_COMPONENT_TAG.LIST])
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
            <PageHeader enableBackButton title="Salary Component" subtitle="Salary Payout"
                actions={pageActions} />

            <div className="grid md:grid-cols-2 gap-3">

                <Panel classNames="grid md:grid-cols-2 gap-3" disabled={loading} title={"Basic Information"}>
                    <FormInput isRequired label="Name" name="salary_component" formik={formik} />
                    <FormDropDown isRequired label="Type" options={SALARY_TYPE_OPTIONS} name="type" formik={formik} />
                    <FormDropDown isRequired options={SALARY_COMPONENT_CATEGORY_OPTIONS} label="Category" name="custom_category" formik={formik} />
                    <FormSearchableDropdown
                        name="account"
                        label="Account"
                        formik={formik}
                        method={SALARY_COMPONENT.GET_ACCOUNTS_DD}
                        swrConfig={{ revalidateIfStale: true }}
                        swrKey={SALARY_COMPONENT_TAG.ACCOUNTS_DD}
                        methodBody={{
                        }}
                        isRequired
                    />
                    <FormTextArea name="description" label="Description" formik={formik} />
                </Panel>
                <Panel classNames="grid md:grid-cols-2 gap-3" disabled={loading} title={"Other Information"}>
                    <div className="flex items-end">
                        <FormCheckBox label="Disableds" name="disabled" formik={formik} />
                    </div>

                    <div className="flex items-end">
                        <FormCheckBox label="Depends on Payment Days" name="depends_on_payment_days" formik={formik} />
                    </div>

                    <div className="flex items-end">
                        <FormCheckBox label="Round to the Nearest Integer" name="round_to_the_nearest_integer" formik={formik} />
                    </div>

                    <div className="flex items-end">
                        <FormCheckBox label="Do Not Include in Total" name="do_not_include_in_total" formik={formik} />
                    </div>

                    <div className="flex items-end">
                        <FormCheckBox label="Remove if Zero Valued" name="remove_if_zero_valued" formik={formik} />
                    </div>
                </Panel>

            </div>
        </div>
    )
}

export default NewSalaryComponentPage
