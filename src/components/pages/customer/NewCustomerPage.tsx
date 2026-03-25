import { useFormik } from "formik";
import * as Yup from "yup";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormTextArea from "@/components/common/form-components/FormTextArea.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import { CUSTOMER } from "@/consts/methods.consts.ts";
import { useFrappeCreateDoc } from "frappe-react-hooks";
import { toast } from "sonner";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { useLoading } from "@/components/common/form-components/hooks/useLoading.tsx";
import { useNavigate } from "react-router-dom";
import { htmlSanitizer } from "@/components/libs/libs";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";

const NewCustomerPage = () => {
    const navigate = useNavigate()
    const { hideLoading, showLoading } = useLoading();

    const { createDoc, loading, } = useFrappeCreateDoc({
        invalidateKeys: ["customer-list"]
    });

    const create = (values: any) => {
        showLoading();
        toast.promise(createDoc("Customer", { ...values, country: "Sri lanka" }), {
            loading: "Saving...",
            error: (error: Error) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success(res: any) {
                const docName = res?.name
                const navigationPath = docName ? `/app/customer/${docName}` : "/app/customer"
                navigate(navigationPath, { replace: true })
                return "Successfully created a customer";
            },
            finally() {
                hideLoading();
            },
        });
    }

    const formik = useFormik({
        initialValues: {
            territory: "Sri Lanka"
        } as any,
        validationSchema: Yup.object({
            customer_name: Yup.string()
                .required("Customer Name is required")
                .matches(/^[^/]*$/, "Customer Name should not contain '/'"),

            customer_type: Yup.string().required("Customer Type is required"),
            customer_group: Yup.string().required("Customer Group is required"),
            territory: Yup.string().required("Territory is required")
        }),
        onSubmit: create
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
        <>
            <PageHeader enableBackButton isLoading={loading} title="Customer" subtitle="Accounting" actions={pageActions} />

            <Panel disabled={loading} title={"Customer Information"}>
                <div className="grid grid-cols-4 gap-3">
                    <FormInput label="Customer Name" name="customer_name" formik={formik} isRequired />
                    <FormInput label="Tax No" name="tax_id" formik={formik} />
                    <FormDropDown label="Customer Type" name="customer_type" formik={formik} options={customerType}
                        isRequired />
                    <FormDropDown label="Customer Group" name="customer_group" formik={formik}
                        method={CUSTOMER.GET_CUSTOMER_GROUP_LIST} isRequired />
                    <FormDropDown label="Territory" name="territory" formik={formik}
                        method={CUSTOMER.GET_CUSTOMER_TERRITORY_LIST} isRequired />

                    <FormSearchableDropdown
                        label="Sales Person"
                        name="default_sales_partner"
                        formik={formik}
                        swrKey="default-sales-perters-dd-customer"
                        method={CUSTOMER.GET_SALES_PARTNERS_DD}
                        isRequired
                        swrConfig={{ revalidateIfStale: true }}
                        methodBody={{}}
                    />
                </div>
            </Panel>
            <div className="mt-3">
                <div className="grid grid-cols-2 gap-3">
                    <Panel disabled={loading} title={"Extra Information"}>
                        <FormTextArea label="Customer Details" name="customer_details" formik={formik} />
                    </Panel>
                </div>
            </div>
        </>
    )
}

export const customerType: Array<any> = [
    { label: "Company", value: "Company" },
    { label: "Individual", value: "Individual" },
    // { label: "Proprietorship", value: "Proprietorship" },
    { label: "Partnership", value: "Partnership" }
]

export default NewCustomerPage