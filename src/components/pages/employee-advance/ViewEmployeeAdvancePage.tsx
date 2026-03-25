import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import TupleCard from "@/components/common/tuple-card/TupleCard"
import TupleCardLine, { EditableTupleCardLineTextProps } from "@/components/common/tuple-card/TupleCardLine"
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog"
import { useFormikX } from "@/components/hooks/useFormikX"
import useIsLoading from "@/components/hooks/useIsLoading"
import { useObjChange } from "@/components/hooks/useObjChange"
import { htmlSanitizer } from "@/components/libs/libs"
import { EMPLOYEE_ADVANCE } from "@/consts/methods.consts"
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusMapper } from "@/consts/schema.consts"
import { EMPLOYEE_ADVANCE_TAGS } from "@/consts/tag.consts"
import { currencyFormatter, dateFormatter, getFormikUpdatedFields } from "@/utils/utils"
import { Error as Er } from "frappe-js-sdk/lib/frappe_app/types"
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetCall, useFrappeUpdateDoc } from "frappe-react-hooks"
import { get, isEmpty } from "lodash"
import { useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import * as Yup from "yup"
import PaymentEntryListDataTable from "./components/PaymentEntryListDataTable"
import { Panel } from "@/components/common/panel/Panel"

export const ViewEmployeeAdvancePage = () => {
    const navigate = useNavigate()
    const { id } = useParams()
    const swrKey = `${EMPLOYEE_ADVANCE_TAGS.VIEW}-${id}`

    const { showConfirmationDialog } = useConfirmationDialog()

    const { data: _data, isLoading, isValidating }: any = useFrappeGetCall(EMPLOYEE_ADVANCE.GET,
        { id }, swrKey)

    const data = get(_data, 'message')

    const { updateDoc } = useFrappeUpdateDoc()
    const { deleteDoc } = useFrappeDeleteDoc()

    const isPageLoading = useIsLoading(isLoading, isValidating)

    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({
            advance_amount: Yup.number().required("Advance amount is required"),
            posting_date: Yup.date().required("Posting date is required"),
            purpose: Yup.string().required("Purpose is required")
        }),
        onSubmit: () => {
            if (id) {
                let changes = getFormikUpdatedFields(formik)
                toast.promise(updateDoc("Employee Advance", id, changes), {
                    loading: "Saving...",
                    error: (error: Er) => {
                        const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                        return htmlSanitizer(err_msg?.message || "An error occurred");
                    },
                    success() {
                        return "Employee advance has been updated";
                    }
                });
            } else {
                toast.error("The document id cannot be found")
            }
        },
    })


    const formik = formikX.formik
    const { isChanged, setInitialObj } = useObjChange(formik.values)
    const isEditable = get(data, 'docstatus') == 0 ? true : false

    useEffect(() => {
        if (!isEmpty(data)) {
            formik.setValues(data)
            setInitialObj(data)
        }
    }, [data])


    const tupleCardConfig = {
        posting_date: {
            formikX,
            name: "posting_date",
            inputType: "date",
            editable: isEditable,
            type: "input"
        } as EditableTupleCardLineTextProps,
        advance_amount: {
            formikX,
            name: "advance_amount",
            inputType: "number",
            editable: isEditable,
            type: "input"
        } as EditableTupleCardLineTextProps,
        purpose: {
            formikX,
            name: "purpose",
            editable: isEditable,
            type: "textarea"
        } as EditableTupleCardLineTextProps

    }

    const onSubmitHandler = () => {
        if (id) {
            toast.promise(updateDoc("Employee Advance", id, { docstatus: 1 }), {
                loading: "Submitting...",
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success() {
                    keyInvalidator([swrKey, EMPLOYEE_ADVANCE_TAGS.LIST])
                    return 'Employee advance has been submitted';
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }
    const onCancelHandler = () => {
        if (id) {
            toast.promise(updateDoc("Employee Advance", id, {
                docstatus: 2
            }), {
                loading: "Canceling...",
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success() {
                    keyInvalidator([swrKey, EMPLOYEE_ADVANCE_TAGS.LIST])
                    return 'Employee advance has been canceled';
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const onDeleteDoc = () => {
        toast.promise(deleteDoc("Employee Advance", id), {
            loading: "Deleting...",
            error: (error: Er) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success() {
                keyInvalidator([EMPLOYEE_ADVANCE_TAGS.LIST])
                navigate(-1)
                return "Employee advance has been deleted";
            }
        });
    }

    const actionByStatus = {
        0: [
            {
                text: isChanged ? "Save" : "Submit",
                isDisabled: data?.docstatus,
                onClick: isChanged ? formik.submitForm : () =>
                    showConfirmationDialog({
                        title: "Submit Employee Advance",
                        description: "Are you sure, You want to submit the employee advance?",
                        onConfirm: onSubmitHandler
                    })
                ,
                buttonVariant: "default"
            },
            {
                text: "Delete",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Delete Employee Advance",
                        description: "Are you sure, You want to delete the employee advance?",
                        onConfirm: onDeleteDoc
                    })
                },

                buttonVariant: "destructive",
            },
        ],
        1:
            [
                {
                    text: "Cancel",
                    onClick: () => {
                        showConfirmationDialog({
                            title: "Cancel Employee Advance",
                            description: "Are you sure, You want to cancel the employee advance?",
                            onConfirm: onCancelHandler
                        })
                    },
                    buttonVariant: "destructive"
                },

            ]
        ,
        2: [
            {
                text: "Delete",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Delete excess Payment",
                        description: "Are you sure, You want to delete the expense payment?",
                        onConfirm: onDeleteDoc
                    })
                },

                buttonVariant: "destructive",
            },
        ]
    }

    const pageActions: PageHeaderActions = [
        ...get(actionByStatus, get(data, 'docstatus'), []),
    ]

    return (
        <>
            <PageHeader
                formik={formik}
                enableBackButton
                isLoading={isPageLoading}
                subtitle="Employee Advance"
                title={get(formik, "values.name")}
                status={get(data, 'status')}
                statusColorSchema={get(docStatusColorSchemaV2, get(data, 'status'))}
                actions={pageActions} />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={isPageLoading} title="General Information">
                    <TupleCardLine type="link" onLinkClick={() => navigate(`/app/employee/${get(formik, "values.employee")}`)} title="Employee Name" value={get(formik, "values.employee_name", "N/A")} />
                    <TupleCardLine editableConfig={tupleCardConfig.posting_date} title="Posting Date" value={get(formik, "values.posting_date", "N/A")} />
                    <TupleCardLine editableConfig={tupleCardConfig.advance_amount} title="Advance Amount" value={currencyFormatter(get(formik, "values.advance_amount", "N/A"))} />
                    <TupleCardLine editableConfig={tupleCardConfig.purpose} title="Purpose" value={get(formik, "values.purpose", "N/A")} />
                </TupleCard>

                <TupleCard isLoading={isPageLoading} title="Document Information">
                    <TupleCardLine type="badge" colorSchema={docStatusColorSchema[data?.docstatus]}
                        title="Document Status" value={docStatusMapper[data?.docstatus]} />
                    <TupleCardLine title="Created On" value={dateFormatter(get(formik, "values.creation"))} />
                    <TupleCardLine title="Modified On" value={dateFormatter(get(formik, "values.modified"))} />
                    <TupleCardLine title="Owner" value={get(formik, "values.owner")} />
                    <TupleCardLine title="Modified By" value={get(formik, "values.modified_by")} />
                </TupleCard>
            </div>

            <Panel title="Payments">
                <PaymentEntryListDataTable />
            </Panel>
        </>
    )
}

export default ViewEmployeeAdvancePage

