import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import TupleCard from "@/components/common/tuple-card/TupleCard"
import TupleCardLine from "@/components/common/tuple-card/TupleCardLine"
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog"
import useIsLoading from "@/components/hooks/useIsLoading"
import { useSwrKey } from "@/components/hooks/useSwrKey"
import { Badge } from "@/components/ui/badge"
import { SALARY_SLIP } from "@/consts/methods.consts"
import { docStatusColorSchema, docStatusMapper } from "@/consts/schema.consts"
import { currencyFormatter, dateFormatter, frappeErrorHandlerV2 } from "@/utils/utils"
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetCall, useFrappeUpdateDoc } from "frappe-react-hooks"
import { get } from "lodash"
import { useEffect, useMemo } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import EarningTable from "./components/EarningTable"
import DeductionTable from "./components/DeductionTable"
import { SALARY_PAYROLL_ENTRY_TAG, SALARY_SLIP_TAG } from "@/consts/tag.consts"

const ViewSalarySlipPage = () => {

    const [searchParams] = useSearchParams();
    const id: any = searchParams.get('id')
    const navigate = useNavigate()

    const { showConfirmationDialog } = useConfirmationDialog()

    const swrKey: any = id ? useSwrKey(SALARY_SLIP_TAG.VIEW, [id]) : null

    const { data: _data, isLoading, isValidating }: any = useFrappeGetCall(SALARY_SLIP.GET, { id }, swrKey)
    const { updateDoc, loading: updating } = useFrappeUpdateDoc()
    const { deleteDoc, loading: deleting } = useFrappeDeleteDoc()

    const buttonsDisabled = updating || deleting || isLoading || isValidating
    const isPageLoading = useIsLoading(isLoading, isValidating)
    const data = get(_data, 'message', {})


    const onCancelHandler = () => {
        if (id) {
            toast.promise(updateDoc("Salary Slip", id, {
                docstatus: 2
            }), {
                loading: "Canceling...",
                error: (error: any) => {
                    return frappeErrorHandlerV2(error)
                },
                success() {
                    keyInvalidator([swrKey, SALARY_SLIP_TAG.LIST, SALARY_PAYROLL_ENTRY_TAG.SALARY_SLIPS])
                    return 'Salary slip has been canceled';
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const onDeleteDoc = () => {
        toast.promise(deleteDoc("Salary Slip", id), {
            loading: "Deleting...",
            error: (error: any) => {
                return frappeErrorHandlerV2(error)
            },
            success() {
                keyInvalidator([swrKey, SALARY_SLIP_TAG.LIST, SALARY_PAYROLL_ENTRY_TAG.SALARY_SLIPS])
                navigate(-1)
                return "Salary slip has been deleted";
            }
        });
    }

    const pageActions: PageHeaderActions = [
        {
            text: "Cancel",
            isDisabled: buttonsDisabled,
            onClick: () => {
                showConfirmationDialog({
                    title: "Cancel Salary Slip",
                    description: "Are you sure, You want to cancel the salary slip?",
                    onConfirm: onCancelHandler
                })
            },
            buttonVariant: "destructive",
            // hide: true,
        },
        {
            text: "Delete",
            isDisabled: buttonsDisabled,
            onClick: () => {
                showConfirmationDialog({
                    title: "Delete Salary Slip",
                    description: "Are you sure, You want to delete this salary slip?",
                    onConfirm: onDeleteDoc
                })
            },

            buttonVariant: "destructive",
        },
    ]

    return (
        <>
            <PageHeader enableBackButton title={get(data, 'name', "")} subtitle="Salary Slip" />
            <div className="grid grid-cols-2 gap-3">

                <TupleCard isLoading={isPageLoading} title="Basic Information">
                    <TupleCardLine title="Posting Date" value={get(data, "posting_date")} />
                    <TupleCardLine title="Employee" value={get(data, "employee")} />
                    <TupleCardLine onLinkClick={() => navigate(`/app/employee/${get(data, 'employee')}`)} type="link" title="Employee Name" value={get(data, "employee_name")} />
                </TupleCard>

                <TupleCard isLoading={isPageLoading} title="Document Information">
                    <TupleCardLine type="badge" colorSchema={docStatusColorSchema[data?.docstatus]}
                        title="Document Status" value={docStatusMapper[data?.docstatus]} />
                    <TupleCardLine title="Created On" value={dateFormatter(get(data, "creation"))} />
                    <TupleCardLine title="Modified On" value={dateFormatter(get(data, "modified"))} />
                    <TupleCardLine title="Owner" value={get(data, "owner")} />
                    <TupleCardLine title="Modified By" value={get(data, "modified_by")} />
                </TupleCard>
            </div>
            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={isPageLoading} title="Payroll Informations">
                    <TupleCardLine title="Payroll Entry" value={get(data, "payroll_entry")} />
                    <TupleCardLine title="Payroll Frequency" value={get(data, "payroll_frequency")} />
                    <TupleCardLine title="Start Date" value={get(data, "start_date")} />
                    <TupleCardLine title="End Date" value={get(data, "end_date")} />
                </TupleCard>

                <TupleCard isLoading={isPageLoading} title="Payment Informations">
                    <TupleCardLine title="Gross Pay" value={currencyFormatter(get(data, "gross_pay"))} />
                    <TupleCardLine title="Total Deduction" value={currencyFormatter(get(data, "total_deduction"))} />
                    <TupleCardLine title="Net Pay" value={currencyFormatter(get(data, "net_pay"))} />
                    <TupleCardLine title="Rounded Total" value={currencyFormatter(get(data, "rounded_total"))} />
                </TupleCard>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <EarningTable earnings={get(data, 'earnings', [])} />
                <DeductionTable deductions={get(data, 'deductions', [])} />
            </div>
        </>
    )
}

export default ViewSalarySlipPage