import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import { Panel } from "@/components/common/panel/Panel"
import TupleCard from "@/components/common/tuple-card/TupleCard"
import TupleCardLine, { EditableTupleCardLineSearchableSelectProps, EditableTupleCardLineTextProps } from "@/components/common/tuple-card/TupleCardLine"
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog"
import { useFormikX } from "@/components/hooks/useFormikX"
import { useObjChange } from "@/components/hooks/useObjChange"
import { useTabs } from "@/components/hooks/useTabs"
import { htmlSanitizer } from "@/components/libs/libs"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { COMMON_METHODS, SALARY_STRUCTURE_ASSIGMENT } from "@/consts/methods.consts"
import { docStatusColorSchema, docStatusMapper } from "@/consts/schema.consts"
import { SALARY_STRUCTURE_ASSIGMENT_TAG, SALARY_STRUCTURE_TAG } from "@/consts/tag.consts"
import { dateFormatter, stringIsEmpty } from "@/utils/utils"
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetCall, useFrappeUpdateDoc } from "frappe-react-hooks"
import { get } from "lodash"
import { useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import * as Yup from "yup"

const ViewSalStructAssignmentPage = () => {
    const { id }: any = useParams()
    const tabProps = useTabs("general")

    const swrKey = SALARY_STRUCTURE_ASSIGMENT_TAG.VIEW + id
    const navigate = useNavigate();
    const { showConfirmationDialog } = useConfirmationDialog()

    const { data: _data, isLoading, isValidating } = useFrappeGetCall(SALARY_STRUCTURE_ASSIGMENT.GET, { id }, id ? swrKey : null)
    const { updateDoc, loading: updating } = useFrappeUpdateDoc({ invalidateKeys: [swrKey, SALARY_STRUCTURE_TAG.LIST] })
    const { deleteDoc, loading: deleting } = useFrappeDeleteDoc()

    const data = get(_data, 'message')

    const isEditable = get(data, 'docstatus') == 0 ? true : false
    const docstatus = get(data, 'docstatus', 0) || 0
    const loadingState = isLoading || isValidating

    const formikX = useFormikX({
        initialValues: {
        },
        validationSchema: Yup.object({
            employee: Yup.string().required("Employee is required"),
            salary_structure: Yup.string().required("Salary structure is required"),
            from_date: Yup.string().required("From date is required"),
        }),
        onSubmit(values: any) {
            onUpdateDoc({
                employee: get(values, 'employee'),
                salary_structure: get(values, 'salary_structure'),
                from_date: get(values, 'from_date'),
                name: get(values, 'name')
            },
                "Salary structure assignment has been updated successfully"
            )
        }
    })

    const formik = formikX.formik;

    const editableConfigs = {
        employee: {
            formikX,
            name: "employee",
            editable: isEditable,
            type: "searchable",
            resolvedValueKeyName: 'employee_name',
            method: COMMON_METHODS.SEARCH,
            swrKey: SALARY_STRUCTURE_ASSIGMENT_TAG.EMPLOYEE_LIST_SINGLE_DD,
            methodBody: {
                doctype: "Employee",
                reference_doctype: "Salary Structure Assignment",
                page_length: 20,
                query: "erpnext.controllers.queries.employee_query"
            }
        } as EditableTupleCardLineSearchableSelectProps,

        salary_structure: {
            formikX,
            name: "salary_structure",
            type: "searchable",
            editable: isEditable,
            method: COMMON_METHODS.SEARCH,
            swrKey: SALARY_STRUCTURE_ASSIGMENT_TAG.SALARY_STRUCTURE_LIST_SINGLE_DD,
            methodBody: {
                doctype: "Salary Structure",
                reference_doctype: "Salary Structure Assignment",
                page_length: 20,
                filters: { "docstatus": 1, "is_active": "Yes" }
            }
        } as EditableTupleCardLineSearchableSelectProps,

        from_date: {
            formikX,
            name: "from_date",
            type: "input",
            inputType: 'date',
            editable: isEditable,
        } as EditableTupleCardLineTextProps,
    }

    const onUpdateDoc = (value: any, successMsg: string) => {
        if (id) {

            toast.promise(updateDoc("Salary Structure Assignment", id, value), {
                loading: "Updating...",
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(_response) {
                    keyInvalidator([SALARY_STRUCTURE_ASSIGMENT_TAG.LIST, SALARY_STRUCTURE_TAG.ASSIGNMENT_TABLE, swrKey])
                    return successMsg;
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }


    const onSubmitHandler = () => showConfirmationDialog({
        onConfirm: () => onUpdateDoc({ docstatus: 1 }, "Document has been submitted successfully"),
        description: (<p> Are you sure, You want to submit this document?</p>)
    })

    const onCancelHandler = () => showConfirmationDialog({
        onConfirm: () => onUpdateDoc({ docstatus: 2 }, "Document has been canceled successfully"),
        description: `Are you sure, You want to cancel this document?`
    })

    const onDeleteHandler = () => showConfirmationDialog({
        onConfirm: () => {
            if (id) {
                toast.promise(deleteDoc("Salary Structure Assignment", id), {
                    loading: "Deleting...",
                    error: (error: any) => {
                        const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                        return htmlSanitizer(err_msg?.message || "An error occurred");
                    },
                    success(_response) {
                        keyInvalidator([SALARY_STRUCTURE_ASSIGMENT_TAG.LIST, swrKey])
                        navigate('/app/salary-structure-assignment', { replace: true })
                        return 'Salary structure assignment has been deleted successfully';
                    },
                });
            } else {
                toast.error("The document id cannot be found")
            }

        },
        description: `Are you sure, You want to delete this document`
    })


    const { isChanged, setInitialObj } = useObjChange(formik.values)


    useEffect(() => {
        const values = {
            ...data
        }
        formik.setValues(values)
        setInitialObj(values)
    }, [JSON.stringify(data)])



    const actionByStatus: PageHeaderActions = [
        {
            text: "Submit",
            onClick: () => onSubmitHandler(),
            hide: !(docstatus == 0) || isChanged,
            isDisabled: updating || deleting,
            buttonVariant: "default"
        },
        {
            text: "Save",
            onClick: formik.submitForm,
            hide: !([0, 1].includes(docstatus) && isChanged),
            buttonVariant: 'default',
            isDisabled: updating || deleting
        },
        {
            text: "Delete",
            onClick: () => onDeleteHandler(),
            hide: (docstatus == 1),
            isDisabled: updating || deleting,
            buttonVariant: "destructive"
        },
        {
            text: "Cancel",
            onClick: () => onCancelHandler(),
            hide: !(docstatus == 1),
            isDisabled: updating || deleting,
            buttonVariant: "destructive"
        },
    ]


    return (

        <>
            <PageHeader formik={formik} enableBackButton isLoading={loadingState} title={id ?? ""} subtitle="Salary Structure Assignment"
                actions={actionByStatus} />
            <div className="grid grid-cols-2 gap-3 ">
                <div className="flex flex-col  min-h-0">
                    <TupleCard className="flex-1" isLoading={loadingState} title="Basic Information">
                        <TupleCardLine
                            title="Employee"
                            editableConfig={editableConfigs.employee}
                            type="link"
                            onLinkClick={() => navigate(`/app/employee/${get(formik, 'values.employee')}`)}
                            value={get(formik, 'values.employee_name')}
                        />
                        <TupleCardLine
                            title="Salary Structure"
                            editableConfig={editableConfigs.salary_structure}
                            type="link"
                            onLinkClick={() => navigate(`/app/salary-structure/${get(formik, 'values.salary_structure')}`)}
                            value={stringIsEmpty(get(formik, 'values.salary_structure'))}
                        />

                        <TupleCardLine
                            title="From Date"
                            editableConfig={editableConfigs.from_date}
                            value={stringIsEmpty(get(formik, 'values.from_date'))}
                        />

                    </TupleCard>
                </div>
                <div className="flex flex-col h-full min-h-0">
                    <TupleCard className="flex-1" isLoading={loadingState} title="Document Information">
                        <TupleCardLine
                            type="badge"
                            colorSchema={docStatusColorSchema[data?.docstatus]}
                            title="Document Status" value={docStatusMapper[data?.docstatus]}
                        />

                        <TupleCardLine
                            title="Created On"
                            value={dateFormatter(data?.creation)}
                        />

                        <TupleCardLine
                            title="Modified On"
                            value={dateFormatter(data?.modified)}
                        />

                        <TupleCardLine
                            title="Owner"
                            value={data?.owner}
                        />

                        <TupleCardLine
                            title="Modified By"
                            value={data?.modified_by}
                        />
                    </TupleCard>
                </div>
            </div>
        </>
    )
}

export default ViewSalStructAssignmentPage