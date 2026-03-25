import { DropdownOption } from "@/components/common/form-components/types/forms.types"
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import TupleCard from "@/components/common/tuple-card/TupleCard"
import TupleCardLine, { EditableTupleCardLineDropdownProps, EditableTupleCardLineTextProps } from "@/components/common/tuple-card/TupleCardLine"
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog"
import { useFormikX } from "@/components/hooks/useFormikX"
import useIsLoading from "@/components/hooks/useIsLoading"
import { useTupleCardDirtyDetector } from "@/components/hooks/useTupleCardDirtyDetector"
import { htmlSanitizer } from "@/components/libs/libs"
import { EMPLOYEE } from "@/consts/methods.consts"
import { EMPLOYEE_TAGS, PUMPER_TAGS } from "@/consts/tag.consts"
import { dateFormatter, getFormikUpdatedFields } from "@/utils/utils"
import { Error as Er } from "frappe-js-sdk/lib/frappe_app/types"
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetCall, useFrappeUpdateDoc } from "frappe-react-hooks"
import { get } from "lodash"
import { useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import * as Yup from "yup"
import { GENDER_OPTIONS } from "../data"
import CreateEmployeeAdvance from "../employee-advance/components/CreateEmployeeAdvance"
import useDisclosure from "@/components/hooks/useDisclosure"
import { NewEmployeeAdvanceBase } from "@/classes/NewEmployeeAdvanceBase"
import SalarySlipTable from "./components/SalarySlipTable"

export const ViewEmployeePage = () => {
    const navigate = useNavigate()
    const advanceDisclosure = useDisclosure()
    const { id } = useParams()

    const swrKey = `${EMPLOYEE_TAGS.VIEW}-${id}`

    const { showConfirmationDialog } = useConfirmationDialog()

    const { data: _data, isLoading, isValidating }: any = useFrappeGetCall(EMPLOYEE.GET_EMPLOYEE,
        { id }, swrKey)

    const data = get(_data, 'message')

    const { updateDoc } = useFrappeUpdateDoc({ invalidateKeys: [EMPLOYEE_TAGS.LIST, swrKey] })
    const { deleteDoc } = useFrappeDeleteDoc()

    const isPageLoading = useIsLoading(isLoading, isValidating)
    const designation = get(data, "designation", null)

    const formikX = useFormikX({
        initialValues: {
            relieving_date: "",
        },
        validationSchema: Yup.object().shape({
            date_of_birth: Yup.string().required("Date of birth is required"),
            date_of_joining: Yup.string().required("Date of joining is required"),
            gender: Yup.string().required("Gender is required"),
            relieving_date: Yup
                .string()
                .when("status", (status: any, schema) => {
                    if (status == "Left")
                        return schema.required("Relieving date is required")
                    return schema
                })
        }),
        onSubmit: () => {
            if (id) {
                let changes = getFormikUpdatedFields(formik)

                if (changes?.status != "Left") {
                    changes.relieving_date = null
                }

                toast.promise(updateDoc("Employee", id, changes), {
                    loading: "Saving...",
                    error: (error: Er) => {
                        const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                        return htmlSanitizer(err_msg?.message || "An error occurred");
                    },
                    success() {
                        keyInvalidator([PUMPER_TAGS.PUMPER_LIST, PUMPER_TAGS.VIEW])
                        return "Employee has been updated";
                    }
                });
            } else {
                toast.error("The document id cannot be found")
            }
        },
    })

    useEffect(() => {
        formikX.formik.setValues(data)
    }, [data])

    const formik = formikX.formik

    const tupleCardConfig = {
        relieving_date: {
            formikX,
            name: "relieving_date",
            inputType: "date",
            type: "input"
        } as EditableTupleCardLineTextProps,
        date_of_birth: {
            formikX,
            name: "date_of_birth",
            inputType: "date",
            type: "input"
        } as EditableTupleCardLineTextProps,
        gender: {
            formikX,
            name: "gender",
            type: "dropdown",
            options: GENDER_OPTIONS
        } as EditableTupleCardLineDropdownProps,
        status: {
            formikX,
            name: "status",
            type: "dropdown",
            options: STATUS_OPTIONS
        } as EditableTupleCardLineDropdownProps
    }

    const onDeleteDoc = () => {
        toast.promise(deleteDoc("Employee", id), {
            loading: "Deleting...",
            error: (error: Er) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success() {
                keyInvalidator([EMPLOYEE_TAGS.LIST, swrKey])
                navigate(-1)
                return "Employee account has been deleted";
            }
        });
    }

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            isDisabled: !useTupleCardDirtyDetector(formikX.formik),
            onClick: formik.submitForm,
            buttonVariant: "default"
        },
        {
            text: "New Advance",
            onClick() {
                advanceDisclosure.onOpen()
            },
            buttonVariant: "default"
        },
        {
            text: "Delete",
            onClick: () => {
                showConfirmationDialog({
                    title: "Delete Employee!",
                    description: "Are you sure, You want to delete the employee account?",
                    onConfirm: onDeleteDoc
                })
            },

            buttonVariant: "destructive",
        }
    ]

    const advanceBase = new NewEmployeeAdvanceBase()
    advanceBase.setEmployee(id as string)

    return (
        <>
            <CreateEmployeeAdvance disclosure={advanceDisclosure} base={advanceBase} />
            <PageHeader
                formik={formik}
                enableBackButton
                isLoading={isPageLoading}
                subtitle="Employee"
                status={designation}
                statusColorSchema="yellow"
                title={get(data, "name")}
                actions={pageActions} />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={isPageLoading} title="Employee Information">
                    <TupleCardLine
                        title="Name"
                        value={get(formik, "values.employee_name", "")} />

                    <TupleCardLine
                        type="badge"
                        editableConfig={tupleCardConfig.status}
                        colorSchema={colorSchema[formik.values?.status]}
                        title="Status"
                        value={formik.values?.status} />

                    {formik.values?.status == "Left" ? (
                        <TupleCardLine
                            editableConfig={tupleCardConfig.relieving_date}
                            title="Relieving Date"
                            value={get(formik, "values.relieving_date", "N/A")} />
                    ) : <></>}

                    <TupleCardLine
                        editableConfig={tupleCardConfig.gender}
                        title="Gender"
                        value={get(formik, "values.gender", "N/A")} />

                    <TupleCardLine
                        editableConfig={tupleCardConfig.date_of_birth}
                        title="Date of Birth"
                        value={get(formik, "values.date_of_birth", "N/A")} />

                    <TupleCardLine
                        title="Date Joined"
                        value={get(formik, "values.date_of_joining", "N/A")} />

                    <TupleCardLine
                        title="Designation"
                        value={get(formik, "values.designation", "N/A")} />
                </TupleCard>

                <TupleCard isLoading={isPageLoading} title="Document Information">
                    <TupleCardLine title="Created On" value={dateFormatter(get(formik, "values.creation"))} />
                    <TupleCardLine title="Modified On" value={dateFormatter(get(formik, "values.modified"))} />
                    <TupleCardLine title="Owner" value={get(formik, "values.owner")} />
                    <TupleCardLine title="Modified By" value={get(formik, "values.modified_by")} />
                </TupleCard>
            </div>
            {/* <SalarySlipTable/> */}
        </>
    )
}

const colorSchema: any = {
    "Active": "green",
    "Inactive": "gray",
    "Suspended": "red",
    "Left": "orange"
}

const STATUS_OPTIONS: DropdownOption[] = [
    {
        label: "Active",
        value: "Active"
    },
    {
        label: "Inactive",
        value: "Inactive"
    },
    {
        label: "Suspended",
        value: "Suspended"
    },
    {
        label: "Left",
        value: "Left"
    }
]

export default ViewEmployeePage

