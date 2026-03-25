import MessageBox from "@/components/common/message-box/MessageBox"
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import { Panel } from "@/components/common/panel/Panel"
import TupleCard from "@/components/common/tuple-card/TupleCard"
import TupleCardLine, { EditableTupleCardLineDropdownProps, EditableTupleCardLineSearchableSelectProps, EditableTupleCardLineTextProps } from "@/components/common/tuple-card/TupleCardLine"
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog"
import useDisclosureState from "@/components/hooks/useDisclosureState"
import { useFormikX } from "@/components/hooks/useFormikX"
import useIsLoading from "@/components/hooks/useIsLoading"
import { useSwrKey } from "@/components/hooks/useSwrKey"
import { useTabs } from "@/components/hooks/useTabs"
import { useTupleCardDirtyDetector } from "@/components/hooks/useTupleCardDirtyDetector"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SALARY_PAYROLL_ENTRY } from "@/consts/methods.consts"
import { docStatusColorSchema, docStatusMapper } from "@/consts/schema.consts"
import { SALARY_PAYROLL_ENTRY_TAG } from "@/consts/tag.consts"
import { dateFormatter, frappeErrorHandlerV2, getFormikUpdatedFields, stringIsEmpty } from "@/utils/utils"
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetCall, useFrappePostCall, useFrappeUpdateDoc } from "frappe-react-hooks"
import { get, isArray, isEmpty } from "lodash"
import { useEffect, useRef } from "react"
import { useNavigate, useParams, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import * as Yup from "yup"
import AddEmployee from "./components/AddEmployee"
import EmployeesTable from "./components/EmployeesTable"
import JournalEntriesTabContent from "./components/JournalEntriesTabContent"
import SalarySlipTabContent from "./components/SalarySlipTabContent"
import moment from "moment"

const payrollFrequencyOptions = [
    { label: "Monthly", value: "Monthly" },
    { label: "Fortnightly", value: "Fortnightly" },
    { label: "Bimonthly", value: "Bimonthly" },
    { label: "Weekly", value: "Weekly" },
    { label: "Daily", value: "Daily" }
]

const ViewPayrollEntryPage = () => {
    const { id } = useParams()
    const swrKey: any = id ? useSwrKey(SALARY_PAYROLL_ENTRY_TAG.VIEW, [id]) : null
    const [searchParams, setSearchParams] = useSearchParams();
    const disclosure = useDisclosureState()
    const didMountRef = useRef(false);
    const tabProps = useTabs("general")
    const navigate = useNavigate()

    const { showConfirmationDialog } = useConfirmationDialog()

    const { data: _data, isLoading, isValidating }: any = useFrappeGetCall(SALARY_PAYROLL_ENTRY.GET, { id }, swrKey, { revalidateIfStale: true })

    const { call: getStartDateAndEndDate, loading: startEnddateLoading } = useFrappePostCall(SALARY_PAYROLL_ENTRY.GET_START_DATE_AND_END_DATE)
    const { call: submitSalarySlips, loading: submittingSalarySlips } = useFrappePostCall(SALARY_PAYROLL_ENTRY.SUBMIT_SALARY_SLIPS)
    const { call: createBankEntry, loading: creatingBankPayment } = useFrappePostCall(SALARY_PAYROLL_ENTRY.CREATE_BANK_PAYMENT)
    const { call: getEndDate, loading: endDateLoading } = useFrappePostCall(SALARY_PAYROLL_ENTRY.GET_END_DATE)
    const { call: getEmployees, loading: loadingEmployees } = useFrappePostCall(SALARY_PAYROLL_ENTRY.GET_EMPLOYEES)
    const { updateDoc, loading: updating } = useFrappeUpdateDoc()
    const { deleteDoc, loading: deleting } = useFrappeDeleteDoc()

    const isPageLoading = useIsLoading(isLoading, isValidating)

    const data = get(_data, 'message', {})
    const salarySlipSubmitted = get(data, 'salary_slips_submitted', false)
    const salarySlipCreated = get(data, 'salary_slips_created', false)
    const hasBankEntries = get(data, 'has_bank_entries', false)
    const errorMessage = get(data, 'error_message', "")
    const docstatus = get(data, 'docstatus')
    const status = get(data, 'status')
    const inqueue = Boolean(status == 'Queued')

    const buttonsDisabled = [
        submittingSalarySlips,
        creatingBankPayment,
        startEnddateLoading,
        loadingEmployees,
        endDateLoading,
        isValidating,
        isLoading,
        updating,
        deleting,
        inqueue,
    ].some(Boolean);

    const showCreatePayment = ([1].includes(docstatus) && salarySlipCreated && salarySlipSubmitted && !hasBankEntries && !inqueue)
    const showSalarySlipSubmition = ([1].includes(docstatus) && salarySlipCreated && !salarySlipSubmitted && !inqueue)
    const showSalarySlipCreation = ([0, 1].includes(docstatus) && !salarySlipCreated && !inqueue)

    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({
            posting_date: Yup.string().required("Posting Date is required"),
            payroll_frequency: Yup.string().required("Payroll Frequency is required"),
            start_date: Yup.string().required("Start Date is required"),
            payment_account: Yup.string().required("Payment account is required"),
            end_date: Yup.date()
                .required("End Date is required")
                .test(
                    'end-date-check',
                    'End Date must be on or after the Start Date',
                    function (endDate) {
                        const { start_date, payroll_frequency } = this.parent;

                        if (!start_date || !endDate) {
                            return true;
                        }

                        const startDateObj = moment(start_date).format('YYYY-MM-DD');
                        const endDateObj = moment(endDate).format('YYYY-MM-DD');

                        if (payroll_frequency === "Daily") {
                            return endDateObj >= startDateObj;
                        } else {
                            return endDateObj > startDateObj;
                        }
                    }
                ),
        }),
        onSubmit: (values) => {

            if (id) {
                toast.promise(updateDoc("Payroll Entry", id, values), {
                    loading: "Saving...",
                    error: (error: any) => {
                        return frappeErrorHandlerV2(error)
                    },
                    success() {
                        keyInvalidator([swrKey, SALARY_PAYROLL_ENTRY_TAG.LIST])
                        return "Payroll Entry has been updated";
                    }
                });
            } else {
                toast.error("The document id cannot be found")
            }
        },
    })

    const formik = formikX.formik
    const isEditable = get(data, 'docstatus') == 0 ? true : false
    const dataLoaded = (!isEmpty(formik.values) && !isLoading) ? true : false

    useEffect(() => {
        if (!isEmpty(data)) {
            formik.setValues(data)
        }
    }, [data])

    const tupleCardConfig = {
        posting_date: {
            formikX,
            name: "posting_date",
            inputType: "date",
            editable: isEditable,
            type: "input",
        } as EditableTupleCardLineTextProps,
        payroll_frequency: {
            formikX,
            name: "payroll_frequency",
            inputType: "date",
            editable: isEditable,
            options: payrollFrequencyOptions,
            type: "dropdown"
        } as EditableTupleCardLineDropdownProps,
        start_date: {
            formikX,
            name: "start_date",
            inputType: "date",
            editable: isEditable,
            type: "input"
        } as EditableTupleCardLineTextProps,
        end_date: {
            formikX,
            name: "end_date",
            inputType: "date",
            editable: isEditable,
            type: "input"
        } as EditableTupleCardLineTextProps,
        payment_account: {
            formikX,
            name: "payment_account",
            method: SALARY_PAYROLL_ENTRY.GET_PAYROLL_ACCOUNTS_DD,
            editable: isEditable,
            swrConfig: { revalidateIfStale: true },
            swrKey: SALARY_PAYROLL_ENTRY_TAG.SALARY_PAYROLL_ACCOUNT_TAG,
            methodBody: {},
            type: "searchable"
        } as EditableTupleCardLineSearchableSelectProps,
    }

    let changes = getFormikUpdatedFields(formik)
    const removeEmployees = ['start_date', 'end_date', 'payroll_frequency']
        .some(key => key in changes);

    const isChange = useTupleCardDirtyDetector(formik)
    const { payroll_frequency, start_date, end_date } = formik.values;

    const onSubmitSalaraySlipsHandler = () => {
        if (id) {
            toast.promise(submitSalarySlips({ id }), {
                loading: "Submitting Salary Slips...",
                error: (error: any) => {
                    return frappeErrorHandlerV2(error)
                },
                success(res) {
                    const message = frappeErrorHandlerV2(res)
                    if (message) {
                        toast.warning(message)
                    }

                    keyInvalidator([swrKey, SALARY_PAYROLL_ENTRY_TAG.LIST])
                    return 'Salary Slip submission is queued. It may take a few minutes';
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }


    const onSubmitHandler = () => {
        if (id) {
            toast.promise(updateDoc("Payroll Entry", id, { docstatus: 1 }), {
                loading: "Creating Salary Slips...",
                error: (error: any) => {
                    return frappeErrorHandlerV2(error)
                },
                success() {
                    keyInvalidator([swrKey, SALARY_PAYROLL_ENTRY_TAG.LIST])
                    return 'Salary slips have been created';
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }
    const onCancelHandler = () => {
        if (id) {
            toast.promise(updateDoc("Payroll Entry", id, {
                docstatus: 2
            }), {
                loading: "Canceling...",
                error: (error: any) => {
                    return frappeErrorHandlerV2(error)
                },
                success() {
                    keyInvalidator([swrKey, SALARY_PAYROLL_ENTRY_TAG.LIST])
                    return 'Payroll Entry has been canceled';
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }


    const onCreatePaymentHandler = () => {
        toast.promise(createBankEntry({ id }), {
            loading: "Creating Payment...",
            error: (error: any) => {
                return frappeErrorHandlerV2(error)
            },
            success() {
                keyInvalidator([
                    swrKey,
                    SALARY_PAYROLL_ENTRY_TAG.LIST,
                    SALARY_PAYROLL_ENTRY_TAG.SALARY_SLIPS,
                    SALARY_PAYROLL_ENTRY_TAG.JOURNAL_ENTRIES
                ])
                setSearchParams({ "tab": "journal_entries" })
                return "Payment has been created";
            }
        });
    }

    const onDeleteDoc = () => {
        toast.promise(deleteDoc("Payroll Entry", id), {
            loading: "Deleting...",
            error: (error: any) => {
                return frappeErrorHandlerV2(error)
            },
            success() {
                keyInvalidator([swrKey, SALARY_PAYROLL_ENTRY_TAG.LIST])
                navigate(-1)
                return "Payroll Entry has been deleted";
            }
        });
    }

    const getEmployeesHandler = () => {
        getEmployees({ payroll_frequency, start_date, end_date, }).then((res: any) => {
            const employess = get(res, 'message', [])

            if (isArray(employess)) {
                if (id) {
                    toast.promise(updateDoc("Payroll Entry", id, {
                        ...formik.values, employees: employess
                    }), {
                        loading: "Saving...",
                        error: (error: any) => {
                            return frappeErrorHandlerV2(error)
                        },
                        success() {
                            keyInvalidator([swrKey, SALARY_PAYROLL_ENTRY_TAG.LIST])
                            return "Payroll Entry has been updated";
                        }
                    });
                } else {
                    toast.error("The document id cannot be found")
                }
            }
        }).catch((error: any) => {
            toast.warning(frappeErrorHandlerV2(error))
        })
    }

    useEffect(() => {
        if (dataLoaded) {
            if (removeEmployees) {
                formik.setFieldValue('employees', [])
            }
        }
    }, [removeEmployees])


    useEffect(() => {
        if (didMountRef.current) {
            getStartDateAndEndDate({ payroll_frequency, start_date }).then((res: any) => {
                res = get(res, 'message')
                formik.setFieldValue("end_date", get(res, 'end_date'));
                formik.setFieldValue("start_date", get(res, 'start_date'));
            })
        }
        else if (dataLoaded && get(formik, 'values.start_date')) {
            didMountRef.current = true;
        }
    }, [payroll_frequency]);

    useEffect(() => {
        if (didMountRef.current) {
            getEndDate({ frequency: payroll_frequency, start_date }).then((res: any) => {
                res = get(res, 'message')
                formik.setFieldValue("end_date", get(res, 'end_date'));
            })

        } else if (dataLoaded && get(formik, 'values.start_date')) {
            didMountRef.current = true;
        }
    }, [start_date]);



    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            isDisabled: buttonsDisabled,
            hide: !isChange,
            onClick: () =>
                showConfirmationDialog({
                    title: "Save Payroll Entry",
                    description: "Are you sure, You want to update the payroll entry?",
                    onConfirm: formik.submitForm
                })
            ,
            buttonVariant: "default"
        },
        {
            text: "Create Salary Slips",
            isDisabled: buttonsDisabled,
            hide: !showSalarySlipCreation,
            onClick: () =>
                showConfirmationDialog({
                    title: "Create Salary Slips",
                    description: "Are you sure, You want to create salary slips?",
                    onConfirm: onSubmitHandler
                })
            ,
            buttonVariant: "default"
        },
        {
            text: 'Add Employee',
            onClick: () => disclosure.onOpen({
                employees: get(formik, 'values.employees', []),
                employeeDDValues: {
                    "payroll_frequency": get(formik, 'values.payroll_frequency'),
                    "start_date": get(formik, 'values.start_date'),
                    "end_date": get(formik, 'values.end_date'),
                },
                allValues: formik.values

            }),
            buttonVariant: "default",
            isDisabled: !isEditable || buttonsDisabled,
            hide: !isEditable
        },
        {
            text: 'Add All Employees',
            onClick: getEmployeesHandler,
            buttonVariant: "default",
            isDisabled: !isEditable || buttonsDisabled,
            hide: !isEditable
        },
        {
            text: "Submit Salary Slips",
            isDisabled: buttonsDisabled,
            hide: !showSalarySlipSubmition,
            onClick: () =>
                showConfirmationDialog({
                    title: "Submit Salary Slips",
                    description: "Are you sure, You want to submit salary slips?",
                    onConfirm: onSubmitSalaraySlipsHandler
                })
            ,
            buttonVariant: "default"
        },
        {
            text: "Create Payments",
            isDisabled: buttonsDisabled,
            hide: !showCreatePayment,
            onClick: () =>
                showConfirmationDialog({
                    title: "Create Payments",
                    description: "Are you sure, You want to create payments for salary slips?",
                    onConfirm: onCreatePaymentHandler
                })
            ,
            buttonVariant: "default"
        },
        {
            text: "Cancel",
            isDisabled: buttonsDisabled,
            onClick: () => {
                showConfirmationDialog({
                    title: "Cancel Payroll Entry",
                    description: "Are you sure, You want to cancel the payroll entry?",
                    onConfirm: onCancelHandler
                })
            },
            buttonVariant: "destructive",
            hide: [0, 2].includes(get(data, 'docstatus')),
        },
        {
            text: "Delete",
            isDisabled: buttonsDisabled,
            hide: [1].includes(get(data, 'docstatus')),
            onClick: () => {
                showConfirmationDialog({
                    title: "Delete Payroll Entry",
                    description: "Are you sure, You want to delete the Payroll Entry?",
                    onConfirm: onDeleteDoc
                })
            },

            buttonVariant: "destructive",
        },
    ]

    return (
        <>
            <PageHeader formik={formik} enableBackButton isLoading={isPageLoading} subtitle="Payroll Entry" title={get(formik, "values.name")} actions={pageActions} />
            {
                errorMessage &&
                (
                    <MessageBox type="error">
                        {errorMessage}
                    </MessageBox>
                )
            }
            <Tabs {...tabProps}>
                <Panel>
                    <TabsList>
                        <TabsTrigger value="general">
                            Basic Information
                        </TabsTrigger>
                        <TabsTrigger value="journal_entries">
                            Journal Entries
                        </TabsTrigger>
                    </TabsList>
                </Panel>
                <TabsContent value="general" className="mt-3">
                    <div className="grid grid-cols-2 gap-3">
                        <TupleCard isLoading={isPageLoading} title="Payment Voucher Information">
                            <TupleCardLine editableConfig={tupleCardConfig.posting_date} title="Posting Date" value={get(formik, "values.posting_date")} />
                            <TupleCardLine editableConfig={tupleCardConfig.payroll_frequency} title="Payroll Frequency" value={get(formik, "values.payroll_frequency")} />
                            <TupleCardLine editableConfig={tupleCardConfig.start_date} title="Start Date" value={get(formik, "values.start_date")} />
                            <TupleCardLine editableConfig={tupleCardConfig.end_date} title="End Date" value={get(formik, "values.end_date")} />
                            <TupleCardLine editableConfig={tupleCardConfig.payment_account} title="Payment Account" value={stringIsEmpty(get(formik, "values.payment_account"))} />
                        </TupleCard>

                        <TupleCard isLoading={isPageLoading} title="Document Information">
                            <TupleCardLine type="badge" colorSchema={docColourSchemasv2[data?.status]}
                                title="Status" value={data?.status} />
                            <TupleCardLine type="badge" colorSchema={docStatusColorSchema[data?.docstatus]}
                                title="Document Status" value={docStatusMapper[data?.docstatus]} />
                            <TupleCardLine title="Created On" value={dateFormatter(get(formik, "values.creation"))} />
                            <TupleCardLine title="Modified On" value={dateFormatter(get(formik, "values.modified"))} />
                            <TupleCardLine title="Owner" value={get(formik, "values.owner")} />
                            <TupleCardLine title="Modified By" value={get(formik, "values.modified_by")} />
                        </TupleCard>

                    </div>
                    <EmployeesTable formik={formik} />
                    <div className="mt-3">
                        <SalarySlipTabContent />
                    </div>
                </TabsContent>
                <TabsContent value="journal_entries" className="mt-3">
                    <JournalEntriesTabContent />
                </TabsContent>
            </Tabs>
            <AddEmployee disclosure={disclosure} />
        </>
    )
}

export default ViewPayrollEntryPage

const docColourSchemasv2: any = {
    "Submitted": "green",
    "Draft": "yellow",
    "Queued": "blue",
    "Failed": "red",
    "Cancelled": "orange",
}