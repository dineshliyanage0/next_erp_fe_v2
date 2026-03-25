import PageHeader, {PageHeaderActions} from "@/components/common/page-header/PageHeader.tsx";
import {Panel} from "@/components/common/panel/Panel.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import {COMMON, PETTY_CASH, SHIFT} from "@/consts/methods.consts.ts";
import {get} from "lodash";
import {useFormik} from "formik";
import * as Yup from "yup";
import {toast} from "sonner";
import {customeJsonParser} from "@/utils/utils.ts";
import {useNavigate} from "react-router-dom";
import {useFrappeGetCall, useFrappePostCall} from "frappe-react-hooks";
import {PETTY_CASH_TAGS} from "@/consts/tag.consts.ts";
import {useEffect} from "react";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown.tsx";
import FormTextArea from "@/components/common/form-components/FormTextArea.tsx";

const CreateNewPettyCashPage = () => {
    const navigate = useNavigate();

    const {call, loading} = useFrappePostCall(PETTY_CASH.CREATE, {
        invalidateKeys: [PETTY_CASH_TAGS.LIST]
    });
    const {data: openShift} = useFrappeGetCall(SHIFT.GET_OPEN_SHIFT, {}, "invoice-shift-search", {revalidateIfStale: true})

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            shift: Yup.string().required("Shift is required"),
            type: Yup.string().required("Type is required"),
            pumper: Yup.string().test(
                'pumper-required-if-type-pumper',
                'Pumper is required if type is Pumper',
                function (value: any) {
                    return this.parent.type ? this.parent.type !== 'Pumper' || (value && value.trim() !== '') : true;
                }
            ),
            purpose: Yup.string().required("Purpose is required"),
            note: Yup.string().test(
                'note-required-if-purpose-other',
                'Note is required if purpose is other',
                function (value: any) {
                    return this.parent?.purpose_meta ? this.parent.purpose_meta.label.toLowerCase() !== 'other' || (value && value.trim() !== '') : true;
                }
            ),
        }),
        onSubmit: (values) => {
            toast.promise(call({payload: values}), {
                loading: 'Saving...',
                error: (error: any) => {
                    const serverMessages = get(error, '_server_messages', {})
                    const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                    const message = customeJsonParser(jsonParsedServerMessage, '')
                    return message?.message || error.message || "An error occurred";
                },
                success(response) {
                    navigate(`/app/petty-cash/${get(response, 'name')}`, {replace: true})
                    return "Petty cash been created successfully.";
                },
                finally() {
                    return
                },
            });
        }
    });

    useEffect(() => {
        if (openShift) {
            formik.setFieldValue("shift", get(openShift, ["message", 0, "value"]))
        }
    }, [openShift])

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
            <PageHeader enableBackButton isLoading={loading} title="Petty Cash" subtitle="Accounting"
                        actions={pageActions}/>

            <Panel classNames="grid grid-cols-4 gap-3" disabled={loading} title={"Petty Cash Information"}>
                <FormDropDown name="shift" label="Shift" isRequired formik={formik}
                              options={get(openShift, "message", [])}/>
                <FormDropDown name="type" label="Type" isRequired formik={formik}
                              options={typeOptions}/>
                <FormSearchableDropdown name="purpose" label="Purpose" isRequired formik={formik}
                                        swrConfig={{revalidateIfStale: true}} method={COMMON.SEARCH} methodBody={{
                    "doctype": "Petty Cash Expense Purpose",
                    "reference_doctype": "Petty Cash Record"
                }}/>
                <FormTextArea formik={formik} name="note" label="Note"/>
            </Panel>
        </>
    )
}

export default CreateNewPettyCashPage

const typeOptions = [
    {
        label: "Pumper",
        value: "Pumper"
    },
    {
        label: "Flot",
        value: "Flot"
    }
]