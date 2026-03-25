import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import { Panel } from "@/components/common/panel/Panel"
import TupleCard from "@/components/common/tuple-card/TupleCard"
import TupleCardLine, { EditableTupleCardLineDropdownProps, EditableTupleCardLineTextProps } from "@/components/common/tuple-card/TupleCardLine"
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog"
import { useFormikX } from "@/components/hooks/useFormikX"
import { useObjChange } from "@/components/hooks/useObjChange"
import { useTabs } from "@/components/hooks/useTabs"
import { htmlSanitizer } from "@/components/libs/libs"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SALARY_STRUCTURE } from "@/consts/methods.consts"
import { docStatusColorSchema, docStatusMapper, yesNoOptionsV2 } from "@/consts/schema.consts"
import { ASSESTS_TAG, PURCHASE_ORDER_TAGS, SALARY_STRUCTURE_TAG } from "@/consts/tag.consts"
import { dateFormatter, stringIsEmpty } from "@/utils/utils"
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetCall, useFrappeUpdateDoc } from "frappe-react-hooks"
import { get } from "lodash"
import { useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import * as Yup from "yup"
import DeductionsTable from "./components/DeductionsTable"
import EarningsTable from "./components/EarningsTable"
import AssignmentTable from "./components/AssignmentTable"

const ViewSalaryStructurePage = () => {
    const { id }: any = useParams()
    const tabProps = useTabs("general")

    const swrKey = SALARY_STRUCTURE_TAG.VIEW + id
    const navigate = useNavigate();
    const { showConfirmationDialog } = useConfirmationDialog()

    const { data: _data, isLoading, isValidating } = useFrappeGetCall(SALARY_STRUCTURE.GET, { id }, id ? swrKey : null)
    const { updateDoc, loading: updating } = useFrappeUpdateDoc({ invalidateKeys: [swrKey, SALARY_STRUCTURE_TAG.LIST] })
    const { deleteDoc, loading: deleting } = useFrappeDeleteDoc()

    const data = get(_data, 'message')

    const isEditable = get(data, 'docstatus') == 0 ? true : false
    const docstatus = get(data, 'docstatus', 0) || 0
    const loadingState = isLoading || isValidating
    const showAssignments = [1, 2].includes(docstatus)

    const formikX = useFormikX({
        initialValues: {
        },
        validationSchema: Yup.object({
            name: Yup.string().required("Name is required"),
            is_active: Yup.string().required("Active Status is required"),
            payroll_frequency: Yup.string().required("Payroll Frequency is required"),
        }),
        onSubmit(values: any) {
            onUpdateDoc({
                is_active: get(values, 'is_active'),
                payroll_frequency: get(values, 'payroll_frequency'),
                leave_encashment_amount_per_day: get(values, 'leave_encashment_amount_per_day'),
                name: get(values, 'name')
            },
                "Salary structure has been updated successfully"
            )
        }
    })

    const formik = formikX.formik;

    const editableConfigs = {
        is_active: {
            formikX,
            name: "is_active",
            editable: !(docstatus == 2),
            type: "dropdown",
            options: yesNoOptionsV2
        } as EditableTupleCardLineDropdownProps,

        payroll_frequency: {
            formikX,
            name: "payroll_frequency",
            type: "dropdown",
            editable: isEditable,
            options: payrollFrequencyOptions
        } as EditableTupleCardLineDropdownProps,

        leave_encashment_amount_per_day: {
            formikX,
            name: "leave_encashment_amount_per_day",
            type: "input",
            inputType: 'number',
            editable: !(docstatus == 2),
        } as EditableTupleCardLineTextProps,
    }

    const onUpdateDoc = (value: any, successMsg: string) => {
        if (id) {

            toast.promise(updateDoc("Salary Structure", id, value), {
                loading: "Updating...",
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(_response) {
                    keyInvalidator([PURCHASE_ORDER_TAGS.VIEW, PURCHASE_ORDER_TAGS.PURCHASE_RECEIPT_LIST, ASSESTS_TAG.LIST, ASSESTS_TAG.VIEW])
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
                toast.promise(deleteDoc("Salary Structure", id), {
                    loading: "Deleting...",
                    error: (error: any) => {
                        const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                        return htmlSanitizer(err_msg?.message || "An error occurred");
                    },
                    success(_response) {
                        keyInvalidator([SALARY_STRUCTURE_TAG.LIST, SALARY_STRUCTURE_TAG.VIEW])
                        navigate('/app/salary-structure', { replace: true })
                        return 'Salary structure has been deleted successfully';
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
            <PageHeader formik={formik} enableBackButton isLoading={loadingState} title={id ?? ""} subtitle="Salary Structure"
                actions={actionByStatus} />

            <Tabs {...tabProps}>
                <Panel>
                    <TabsList>
                        <TabsTrigger value="general">
                            General Information
                        </TabsTrigger>
                        {showAssignments && < TabsTrigger value="assignment">
                            Assignment
                        </TabsTrigger>}
                    </TabsList>
                </Panel>

                <TabsContent value="general" className="mt-3">
                    <div className="grid grid-cols-2 gap-3 h-full">
                        <div className="flex flex-col h-full min-h-0">
                            <TupleCard className="flex-1" isLoading={loadingState} title="Basic Information">
                                <TupleCardLine
                                    title="Name"
                                    value={data?.name}
                                />
                                <TupleCardLine
                                    title="Is Active"
                                    editableConfig={editableConfigs.is_active}
                                    value={stringIsEmpty(formik.values.is_active)}
                                />

                                <TupleCardLine
                                    title="Payroll Frequency"
                                    editableConfig={editableConfigs.payroll_frequency}
                                    value={stringIsEmpty(formik.values.payroll_frequency)}
                                />

                                <TupleCardLine
                                    title="Leave Encashment Amount Per Day"
                                    editableConfig={editableConfigs.leave_encashment_amount_per_day}
                                    value={stringIsEmpty(formik.values.leave_encashment_amount_per_day)}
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
                    <div className="">
                        <EarningsTable formik={formik} />
                    </div>
                    <div className="mt-3">
                        <DeductionsTable formik={formik} />
                    </div>

                </TabsContent>

                {showAssignments && <TabsContent value="assignment" className="mt-3">
                    <div className="mt-3">
                        <AssignmentTable />
                    </div>
                </TabsContent>}
            </Tabs >

        </>
    )
}

export default ViewSalaryStructurePage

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
