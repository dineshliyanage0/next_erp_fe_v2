import PageHeader, { PageHeaderActions } from '@/components/common/page-header/PageHeader'
import TupleCard from '@/components/common/tuple-card/TupleCard'
import TupleCardLine from '@/components/common/tuple-card/TupleCardLine'
import { useConfirmationDialog } from '@/components/hooks/useConfirmationDialog'
import { CREDIT_LIMIT_APPROVAL } from '@/consts/methods.consts'
import { creditLimitApprovalsStatusSchema } from '@/consts/schema.consts'
import { CREDIT_LIMIT_APPROVAL_TAG, SALES_INVOICE_TAG } from '@/consts/tag.consts'
import { dateFormatter, frappeErrorHandler, stringIsEmpty } from '@/utils/utils'
import { keyInvalidator, useFrappeGetCall, useFrappePostCall } from 'frappe-react-hooks'
import { get } from 'lodash'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'

const ViewCreditLimitApprovalPage = () => {
    const { id } = useParams()

    const { showConfirmationDialog, hideConfirmationDialog } = useConfirmationDialog()
    const navigate = useNavigate()
    const swrKey = CREDIT_LIMIT_APPROVAL_TAG.GET + id

    const { data: _data, isLoading } = useFrappeGetCall(CREDIT_LIMIT_APPROVAL.GET, { id: id }, swrKey)
    const { call: approve } = useFrappePostCall(CREDIT_LIMIT_APPROVAL.APPROVE)
    const { call: reject } = useFrappePostCall(CREDIT_LIMIT_APPROVAL.REJECT)

    const data = get(_data, 'message', {})

    const pageActions: PageHeaderActions = [
        {
            text: "Approve",
            onClick: () => {
                showConfirmationDialog({
                    title: "Approve this request?",
                    description: "Are you sure, You want to approve this request?. This will submit the related invoice",
                    onConfirm: () => {
                        hideConfirmationDialog()
                        toast.promise(approve({ id }), {
                            loading: "Approving...",
                            error: (error: any) => {
                                const err_msg: any = error._server_messages ? JSON.parse(error._server_messages) : null
                                if (err_msg) {
                                    const firstMessage = err_msg[0];
                                    const parsed = JSON.parse(firstMessage);
                                    return (parsed.message || "An unexpected error occurred.");
                                }
                                return 'Unable to approve request'
                            },
                            success() {
                                keyInvalidator([
                                    CREDIT_LIMIT_APPROVAL_TAG.GET_LIST,
                                    CREDIT_LIMIT_APPROVAL_TAG.GET + id,
                                    SALES_INVOICE_TAG.GET_CREDIT_APPROVAL,
                                    'sales-invoice-view'
                                ])
                                return "Credit limit request has been approved and related invoice has been submitted";
                            }
                        });
                    }
                })
            },
            buttonVariant: "default",
            hide: data?.status == "Approved" || data?.status == "Rejected"

        },
        {
            text: "Reject",
            buttonVariant: "destructive",
            onClick: () => {
                showConfirmationDialog({
                    title: "Reject this request?",
                    description: "Are you sure, You want to reject this request?",
                    onConfirm: () => {
                        hideConfirmationDialog()
                        toast.promise(reject({ id }), {
                            loading: "Rejecting...",
                            error: (error: any) => {
                                const err_msg: any = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                                return err_msg?.message || "An error occurred";
                            },
                            success() {
                                keyInvalidator([
                                    CREDIT_LIMIT_APPROVAL_TAG.GET_LIST,
                                    CREDIT_LIMIT_APPROVAL_TAG.GET + id,
                                    SALES_INVOICE_TAG.GET_CREDIT_APPROVAL,
                                    'sales-invoice-view'
                                ])
                                return "Credit limit request has been rejected!";
                            }
                        });
                    }
                })
            },
            hide: data?.status == "Approved" || data?.status == "Rejected"
        },
    ]

    return (
        <>
            <PageHeader
                enableBackButton
                isLoading={isLoading}
                title={data?.name}
                subtitle="Credit Limit Approvals"
                actions={pageActions} />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={isLoading} title="Request Information">
                    <TupleCardLine type="link" onLinkClick={() => {
                        navigate(`/app/invoice/${get(data, 'invoice_ref')}`)
                    }} title="Invoice Reference" value={get(data, 'invoice_ref')} />

                    <TupleCardLine type="link" onLinkClick={() => {
                        navigate(`/app/customer/${get(data, 'customer')}`)
                    }} title="Customer" value={get(data, 'customer')} />

                    <TupleCardLine type="badge" colorSchema={get(creditLimitApprovalsStatusSchema, get(data, 'status'))}
                        title="Status" value={get(data, 'status')} />

                    <TupleCardLine title="Approved By" value={stringIsEmpty(get(data, 'approved'))} />
                </TupleCard>

                <TupleCard isLoading={isLoading} title="Document Information">
                    <TupleCardLine title="Created On" value={dateFormatter(get(data, 'creation'))} />
                    <TupleCardLine title="Modified On" value={dateFormatter(get(data, 'modified'))} />
                    <TupleCardLine title="Owner" value={get(data, 'owner')} />
                    <TupleCardLine title="Modified By" value={get(data, 'modified_by')} />
                </TupleCard>
            </div>
        </>
    )
}

export default ViewCreditLimitApprovalPage