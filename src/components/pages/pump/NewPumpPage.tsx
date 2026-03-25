import FormInput from "@/components/common/form-components/FormInput.tsx";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { PUMP } from "@/consts/methods.consts";
import { PUMP_TAG } from "@/consts/tag.consts";
import { customeJsonParser } from "@/utils/utils";
import { useFormik } from "formik";
import { useFrappePostCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import { htmlSanitizer } from "@/components/libs/libs";

const NewPumpPage = () => {
    const navigate = useNavigate();

    const { call, loading } = useFrappePostCall(PUMP.CREATE, {
        invalidateKeys: [PUMP_TAG.PUMP_LIST]
    });

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            code: Yup.string().required("Code is required"),
            title: Yup.string().required("Title is required"),
            warehouse: Yup.string().required("Warehouse is required"),
            current_reading: Yup.number().required("Current reading is required").typeError('Enter only numbers'),
            item: Yup.string().required("Item is required"),
        }),
        onSubmit: (values) => {
            toast.promise(call({ payload: values }), {
                loading: 'Saving...',
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(response) {
                    navigate(`/app/pump/${get(response, 'message.name')}`, { replace: true })
                    return "Pump has been created successfully.";
                },
                finally() {
                    return
                },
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
        }
    ]

    return (
        <>
            <PageHeader enableBackButton isLoading={loading} title="Pump" subtitle="Fuel Management"
                actions={pageActions} />

            <Panel classNames="grid grid-cols-4 gap-3" disabled={loading} title={"Pump Information"}>
                <FormInput label="Code" name="code" formik={formik} isRequired />
                <FormInput label="Title" name="title" formik={formik} isRequired />
                <FormInput type="number" label="Current Reading" name="current_reading" formik={formik} isRequired />
                <FormDropDown
                    isRequired
                    label="Warehouse"
                    name={"warehouse"}
                    formik={formik}
                    method={PUMP.GET_WAREHOUSE_LIST}
                    swrConfig={{ revalidateIfStale: true }} />

                <FormDropDown
                    swrKey={PUMP.GET_ITEM_LIST}
                    method={PUMP.GET_ITEM_LIST}
                    isRequired
                    formik={formik}
                    name="item"
                    label="Item"
                    swrConfig={{ revalidateIfStale: true }} />
            </Panel>
        </>
    )
}

export default NewPumpPage