import { useFormik } from "formik";
import * as Yup from "yup";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import { SUPPLIER } from "@/consts/methods.consts.ts";
import { useFrappeCreateDoc } from "frappe-react-hooks";
import { SUPPLIER_TAGS } from "@/consts/tag.consts.ts";
import { useNavigate } from "react-router-dom";
import { useLoading } from "@/components/common/form-components/hooks/useLoading.tsx";
import { toast } from "sonner";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog.tsx";

const NewSupplierPage = () => {
    const navigate = useNavigate()
    const { isLoading, hideLoading, showLoading } = useLoading();
    const { showConfirmationDialog } = useConfirmationDialog()

    const { createDoc, loading } = useFrappeCreateDoc({
        invalidateKeys: [SUPPLIER_TAGS.SUPPLIER_LIST]
    });

    const create = (values: any) => {
        showLoading();
        toast.promise(createDoc("Supplier", values), {
            loading: "Saving...",
            error: (error: Error) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return err_msg?.message || "An error occurred";
            },
            success(res: any) {
                const docName = res?.name
                const navigationPath = docName ? `/app/supplier/${docName}` : "/app/supplier"
                navigate(navigationPath, { replace: true })
                return "Supplier successfully added";
            },
            finally() {
                hideLoading();
            },
        });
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
        onSubmit: (values) => showConfirmationDialog({ onConfirm: () => create(values) })
    });

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: formik.submitForm,
            buttonVariant: "default",
        },
        {
            text: "Cancel",
            onClick: formik.resetForm,
            buttonVariant: "destructive"
        }
    ]

    return (
        <>
            <PageHeader enableBackButton isLoading={isLoading || loading} title="Supplier" subtitle="Purchasing" actions={pageActions} />

            <div className="grid grid-cols-2 gap-3">
                <Panel disabled={isLoading || loading} classNames="grid grid-cols-2 gap-2"
                    title={"Supplier Information"}>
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
                </Panel>
            </div>
        </>
    )
}

const supplierTypeList = [
    { label: "Company", value: "Company" },
    { label: "Individual", value: "Individual" },
    { label: "Proprietorship", value: "Proprietorship" },
    { label: "Partnership", value: "Partnership" },
    { label: "MPCS", value: "MPCS" },
    { label: "Government", value: "Government" },
    { label: "PLC", value: "PLC" }
]

export default NewSupplierPage