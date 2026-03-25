import FormCheckBox from "@/components/common/form-components/FormCheckBox";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader";
import TupleCard from "@/components/common/tuple-card/TupleCard";
import TupleCardLine, { EditableTupleCardLineDropdownProps, EditableTupleCardLineSearchableSelectProps, EditableTupleCardLineTextProps } from "@/components/common/tuple-card/TupleCardLine";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import { useFormikX } from "@/components/hooks/useFormikX";
import { useObjChange } from "@/components/hooks/useObjChange";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { SALARY_COMPONENT } from "@/consts/methods.consts";
import { SALARY_COMPONENT_TAG } from "@/consts/tag.consts";
import { frappeErrorHandler, stringIsEmpty } from "@/utils/utils";
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetCall, useFrappeUpdateDoc } from "frappe-react-hooks";
import { get } from "lodash";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import { SALARY_COMPONENT_CATEGORY_OPTIONS, SALARY_TYPE_OPTIONS } from "./salary.const";

const ViewSalaryComponentPage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate()
    const swrKey = id ? useSwrKey(SALARY_COMPONENT_TAG.VIEW, [id]) : null
    const { data: _data, isLoading, isValidating } = useFrappeGetCall(SALARY_COMPONENT.GET, { id }, swrKey)
    const { updateDoc, loading: updating } = useFrappeUpdateDoc()
    const { deleteDoc, loading: deleling } = useFrappeDeleteDoc()
    const { showConfirmationDialog } = useConfirmationDialog()

    const data = get(_data, 'message', {})
    const loading = isValidating || updating || isLoading || deleling

    const formikX = useFormikX({
        initialValues: {

        },
        validationSchema: Yup.object({
            account: Yup.string().required("Account is required"),
        }),
        onSubmit(values: any) {
            if (!id) return
            showConfirmationDialog({
                title: "Confirmation Required",
                description: "Are you sure, You want to update this document?",
                onConfirm: () => {
                    toast.promise(updateDoc("Salary Component", id, values), {
                        loading: "Saving...",
                        error: (error: any) => {
                            return frappeErrorHandler(error)
                        },
                        success(res: any) {
                            formik.resetForm();
                            if (swrKey) {
                                keyInvalidator([swrKey, SALARY_COMPONENT_TAG.LIST, SALARY_COMPONENT_TAG.VIEW])
                            }
                            return "Salary Component has been updated successfully!";
                        }
                    });
                }
            })
        }
    })

    const formik = formikX.formik;
    const { isChanged, setInitialObj } = useObjChange(formik.values)

    useEffect(() => {
        formik.setValues(data)
        setInitialObj(data)

    }, [JSON.stringify(data)])

    const deleteHandler = () => {
        if (!id) return
        showConfirmationDialog({
            title: "Confirmation Required",
            description: "Are you sure, You want to delete this document?",
            onConfirm: () => {
                toast.promise(deleteDoc("Salary Component", id), {
                    loading: "Deleting...",
                    error: (error: any) => {
                        return frappeErrorHandler(error)
                    },
                    success(res: any) {
                        formik.resetForm();
                        if (swrKey) {
                            keyInvalidator([swrKey, SALARY_COMPONENT_TAG.LIST])
                        }
                        navigate('/app/salary-component', { replace: true })
                        return "Salary Component has been deleted successfully!";
                    }
                });
            }
        })
    }

    const editableConfigs = {
        type: {
            formikX,
            name: "type",
            type: "dropdown",
            options: SALARY_TYPE_OPTIONS
        } as EditableTupleCardLineDropdownProps,
        custom_category: { 
            formikX,
            name: "custom_category",
            type: "dropdown",
            options: SALARY_COMPONENT_CATEGORY_OPTIONS
        } as EditableTupleCardLineDropdownProps,
        description: {
            formikX,
            name: "description",
            type: "textarea",
        } as EditableTupleCardLineTextProps,
        account: {
            formikX,
            name: "account",
            type: "searchable",
            method: SALARY_COMPONENT.GET_ACCOUNTS_DD,
            methodBody: {},
            swrConfig: { revalidateIfStale: true },
            swrKey: SALARY_COMPONENT_TAG.ACCOUNTS_DD,
            isRequired: true
        } as EditableTupleCardLineSearchableSelectProps,
    }

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: formik.submitForm,
            isDisabled: loading || !isChanged,
            buttonVariant: "default"
        },
        {
            text: "Delete",
            onClick: deleteHandler,
            isDisabled: loading,
            buttonVariant: "destructive"
        },
    ]

    return (
        <div>
            <PageHeader enableBackButton actions={pageActions} title={get(data, 'name', "")} subtitle="Salary Component" />
            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={isLoading} title="Basic Information">
                    <TupleCardLine title="Name"
                        value={get(formik, 'values.name')} />
                    <TupleCardLine title="Type" value={get(formik, 'values.type')} editableConfig={editableConfigs.type} />
                    <TupleCardLine title="Category" value={get(formik, 'values.custom_category')} editableConfig={editableConfigs.custom_category} />
                    <TupleCardLine title="Account" value={get(formik, 'values.account')} editableConfig={editableConfigs.account} />
                    <TupleCardLine title="Description" value={stringIsEmpty(get(formik, 'values.description'))} editableConfig={editableConfigs.description} />
                </TupleCard>

                <div className=" bg-white p-3 mb-3 rounded-lg drop-shadow-sm border w-full" >
                    <div className="flex items-center justify-between">
                        <p className="font-semibold mb-2">Other Information</p>
                    </div>
                    <div className="grid md:grid-cols-2 gap-3">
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

                    </div>
                </div>
            </div>
        </div>
    )
}

export default ViewSalaryComponentPage