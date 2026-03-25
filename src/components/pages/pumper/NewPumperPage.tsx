import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormTextArea from "@/components/common/form-components/FormTextArea.tsx";
import { useLoading } from "@/components/common/form-components/hooks/useLoading.tsx";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { PUMPER } from "@/consts/methods.consts.ts";
import { PUMPER_TAGS } from "@/consts/tag.consts.ts";
import { frappeErrorHandlerV2 } from "@/utils/utils";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { useFrappePostCall } from "frappe-react-hooks";
import moment from "moment";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import { GENDER_OPTIONS } from "../data";

const NewPumperPage = () => {
    const navigate = useNavigate()
    const { hideLoading, showLoading } = useLoading();

    const { call, loading } = useFrappePostCall(PUMPER.ADD_PUMPER, { invalidateKeys: [PUMPER_TAGS.PUMPER_LIST] })

    const create = (values: any) => {
        showLoading();
        toast.promise(call(values), {
            loading: "Saving...",
            error: (error: Error) => {
                return frappeErrorHandlerV2(error)
            },
            success(res: any) {
                const docName = res?.message.name
                const navigationPath = docName ? `/app/pumpers/${docName}` : "/app/pumpers"
                navigate(navigationPath, { replace: true })
                return "Pumper registered successfully";
            },
            finally() {
                hideLoading();
            },
        });
    }

    const formik = useFormik({
        initialValues: {
            nic: "",
            first_name: "",
            date_joined: moment().format('YYYY-MM-DD'),
        },
        validationSchema: Yup.object({
            nic: Yup.string().matches(/^([0-9]{9}[x|X|v|V]|[0-9]{12})$/, 'Enter valid NIC number')
                .required('NIC is required'),
            first_name: Yup.string().required("First name is required"),
            date_joined: Yup.string().required("Joined date is required"),
            gender: Yup.string().required("Gender is required"),
            date_of_birth: Yup.string().required("Date of birth is required"),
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
            text: "Reset",
            onClick: formik.resetForm,
            buttonVariant: "destructive"
        }
    ]

    return (
        <>
            <PageHeader enableBackButton isLoading={loading} title="Pumper" subtitle="Fuel Management"
                actions={pageActions} />

            <Panel title={"Pumper Information"} disabled={loading} classNames="grid grid-cols-4 gap-3">
                <FormInput label="First Name" name="first_name" formik={formik} isRequired />
                <FormInput label="Last Name" name="last_name" formik={formik} />
                <FormInput isRequired isDisabled={loading} type="date" label="Date of Birth" name="date_of_birth" formik={formik} />
                <FormDropDown
                    isDisabled={loading}
                    isRequired
                    label="Gender"
                    name="gender"
                    options={GENDER_OPTIONS}
                    formik={formik} />
                <FormInput label="NIC" name="nic" formik={formik} isRequired />
                <FormInput label="Date Joined" type="date" formik={formik} name="date_joined" isRequired />
            </Panel>
            <div className="mt-3">
                <div className="grid grid-cols-2 gap-3">
                    <Panel title={"Extra Information"}>
                        <FormTextArea label="Address" name="address" formik={formik} />
                        {/* <FormTextArea label="Pumper Details" name="customer_details" formik={formik} /> */}
                    </Panel>
                </div>
            </div>
        </>
    )
}

export default NewPumperPage