import { useFormik } from "formik";
import { get, isArray, size } from "lodash";
import moment from "moment";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader";
import { Panel } from "@/components/common/panel/Panel";

import MessageBox from "@/components/common/message-box/MessageBox";
import { SALARY_PAYROLL_ENTRY } from "@/consts/methods.consts";
import { SALARY_PAYROLL_ENTRY_TAG } from "@/consts/tag.consts";
import { frappeErrorHandler } from "@/utils/utils";
import { keyInvalidator, useFrappeCreateDoc, useFrappePostCall } from "frappe-react-hooks";
import EmployeesTable from "./components/EmployeesTable";

const payrollFrequencyOptions = [
    { label: "Monthly", value: "Monthly" },
    { label: "Fortnightly", value: "Fortnightly" },
    { label: "Bimonthly", value: "Bimonthly" },
    { label: "Weekly", value: "Weekly" },
    { label: "Daily", value: "Daily" }
];

export const frequencyToDays: any = {
    Daily: 1,
    Weekly: 7,
    Fortnightly: 14,
    Monthly: 30,
    Bimonthly: 60,
};

const NewPayrollEntryPage = () => {
    const navigate = useNavigate();
    const { createDoc, loading } = useFrappeCreateDoc();
    const { call, loading: loadingEmployees } = useFrappePostCall(SALARY_PAYROLL_ENTRY.GET_EMPLOYEES)
    const { call: getStartDateAndEndDate, loading: startEnddateLoading } = useFrappePostCall(SALARY_PAYROLL_ENTRY.GET_START_DATE_AND_END_DATE)
    const { call: getEndDate, loading: endDateLoading } = useFrappePostCall(SALARY_PAYROLL_ENTRY.GET_END_DATE)

    const formik = useFormik({
        initialValues: {
            start_date: moment().format("YYYY-MM-DD"),
            payroll_frequency: "Monthly",
        },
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
                        if (payroll_frequency == "Daily") {
                            return endDateObj >= startDateObj;
                        } else {
                            return endDateObj > startDateObj;
                        }
                    }
                ),
        }),
        onSubmit: (values: any) => {
            if (size(get(values, 'employees')) <= 0) {
                toast.warning('Select at least one employee')
                return
            }
            toast.promise(
                createDoc("Payroll Entry", { ...values }),
                {
                    loading: "Saving...",
                    error: (error: any) => frappeErrorHandler(error),
                    success: (res: any) => {
                        const docName = res?.name;
                        keyInvalidator([SALARY_PAYROLL_ENTRY_TAG.LIST]);
                        const path = docName ? `/app/salary-payroll-entry/${docName}` : "/app/salary-payroll-entry";
                        navigate(path, { replace: true });
                        return "Payroll Entry has been created successfully.";
                    },
                }
            );
        },
    });

    const { payroll_frequency, start_date, end_date } = formik.values;

    const enableLoadEmployeeTable = payroll_frequency && start_date && end_date

    const getEmployees = () => {
        toast.promise(
            call({ payroll_frequency, start_date, end_date, }),
            {
                loading: "Loding...",
                error: (error: any) => frappeErrorHandler(error),
                success: (res: any) => {
                    const employess = get(res, 'message', [])
                    if (isArray(employess)) {
                        formik.setFieldValue('employees', employess)
                    }
                    return "Employees has been loaded successfully.";
                },
            }
        );
    }

    const pageActions: PageHeaderActions = [
        { text: "Get Employees", onClick: getEmployees, buttonVariant: "default", isDisabled: loadingEmployees || startEnddateLoading || endDateLoading },
        { text: "Save", onClick: formik.submitForm, buttonVariant: "default", isDisabled: loadingEmployees || startEnddateLoading || endDateLoading },
        { text: "Cancel", onClick: formik.resetForm, buttonVariant: "destructive", isDisabled: loadingEmployees || startEnddateLoading || endDateLoading },
    ];

    useEffect(() => {
        getStartDateAndEndDate({ payroll_frequency, start_date }).then((res: any) => {
            res = get(res, 'message')
            formik.setFieldValue("end_date", get(res, 'end_date'));
            formik.setFieldValue("start_date", get(res, 'start_date'));
        })

    }, [payroll_frequency])

    useEffect(() => {
        getEndDate({ frequency: payroll_frequency, start_date }).then((res: any) => {
            res = get(res, 'message')
            formik.setFieldValue("end_date", get(res, 'end_date'));
        })

    }, [start_date])

    return (
        <div>
            <PageHeader
                enableBackButton
                title="New Payroll Entry"
                subtitle="Salary Payout"
                actions={pageActions}
            />

            <Panel classNames="grid md:grid-cols-4 gap-3" disabled={loading} title="Basic Information">
                <FormInput isRequired label="Posting Date" type="date" name="posting_date" formik={formik} />
                <FormDropDown
                    isRequired
                    options={payrollFrequencyOptions}
                    label="Payroll Frequency"
                    name="payroll_frequency"
                    formik={formik}
                />
                <FormInput isRequired label="Start Date" type="date" name="start_date" formik={formik} />
                <FormInput isRequired label="End Date" type="date" name="end_date" formik={formik} />
                <FormSearchableDropdown
                    method={SALARY_PAYROLL_ENTRY.GET_PAYROLL_ACCOUNTS_DD}
                    methodBody={{}}
                    swrKey={SALARY_PAYROLL_ENTRY_TAG.SALARY_PAYROLL_ACCOUNT_TAG}
                    swrConfig={{ revalidateIfStale: true }}
                    label="Payment Account"
                    name="payment_account"
                    formik={formik}
                    isRequired
                />
            </Panel>
            {
                enableLoadEmployeeTable ? (
                    <div className="mt-3">
                        <EmployeesTable formik={formik} />
                    </div>
                ) : <MessageBox type="message" className="mt-3">
                    <p>Please Select payroll Fequency , Start Date and End Date to get employees</p>
                </MessageBox>
            }

        </div>
    );
};

export default NewPayrollEntryPage;
