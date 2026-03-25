import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import { Panel } from "@/components/common/panel/Panel"
import TupleCard from "@/components/common/tuple-card/TupleCard"
import TupleCardLine from "@/components/common/tuple-card/TupleCardLine"
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog"
import { useFormikX } from "@/components/hooks/useFormikX"
import { useSwrKey } from "@/components/hooks/useSwrKey"
import { BANK_TRANSACTION_TAG } from "@/consts/tag.consts"
import { currencyFormatter, dateFormatter, frappeErrorHandler } from "@/utils/utils"
import { keyInvalidator, useFrappeGetDoc, useFrappePostCall, useFrappeUpdateDoc } from "frappe-react-hooks"
import { get, size } from "lodash"
import { useParams } from "react-router-dom"
import { toast } from "sonner"
import * as Yup from "yup"
import PaymentEntryTable from "./components/PaymentEntryTable"

const ViewBankTransactionPage = () => {
    const { id } = useParams()

    const swrKey = id ? useSwrKey(BANK_TRANSACTION_TAG.VIEW, [id]) : null

    const { showConfirmationDialog, hideConfirmationDialog } = useConfirmationDialog()
    const { data, isLoading, isValidating }: any = useFrappeGetDoc('Bank Transaction', id, swrKey)
    const { call, loading: unreconciling } = useFrappePostCall('run_doc_method')
    const { updateDoc, loading: updating } = useFrappeUpdateDoc()

    const loadingState = isLoading || isValidating

    const onUpdateDoc = (values: any) => {
        if (!id) return
        toast.promise(updateDoc("Bank Transaction", id, values), {
            loading: 'Updating...',
            error: (error: any) => {
                return frappeErrorHandler(error)
            },
            success() {
                keyInvalidator([BANK_TRANSACTION_TAG.LIST, swrKey as any])
                return "Bank transaction has been cancelled successfully";
            },
        });
    }

    const unreconcileTransaction = (values: any) => {
        if (!id) return
        toast.promise(call(values), {
            loading: 'Updating...',
            error: (error: any) => {
                return frappeErrorHandler(error)
            },
            success() {
                keyInvalidator([BANK_TRANSACTION_TAG.LIST, swrKey as any])
                return "Bank transaction has been unreconciled successfully";
            },
        });
    }

    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({
            item_code: Yup.string()
                .required("Item Code is required")
                .matches(/^[^/]*$/, "Item Code should not contain '/'"),

            item_name: Yup.string()
                .required("Item Name is required")
                .matches(/^[^/]*$/, "Item Name should not contain '/'"),
            custom_sales_commission: Yup.number().positive("Sales Commission must be a positive number").min(0),
            item_group: Yup.string().required("Item Name is required"),
        }),
        onSubmit: values => showConfirmationDialog({
            onConfirm: () => onUpdateDoc(values),
            description: "Are you sure, You want to update this document?"
        })
    })
    const formik = formikX.formik;


    const pageActions: PageHeaderActions = [
        {
            text: "Cancel",
            onClick: () => showConfirmationDialog({
                onConfirm: () => onUpdateDoc({ docstatus: 2 }),
                description: "Are you sure, You want to cancel this document?"
            }),
            hide: [0, 2].includes(get(data, 'docstatus')),
            isDisabled: updating,
            buttonVariant: "destructive"
        },
        {
            text: "Unreconcile Transaction",
            onClick: () => showConfirmationDialog({
                onConfirm: () => unreconcileTransaction({ docs: data, method: "remove_payment_entries" }),
                description: "Are you sure, You want to unreconcile this transaction?"
            }),
            hide: size(get(data, 'payment_entries')) <= 0,
            isDisabled: updating || unreconciling,
            buttonVariant: "default"
        },
    ]

    return (
        <>
            <PageHeader formik={formik} status={get(data, 'status')} statusColorSchema={get(statusColorSchema, get(data, 'status'))} enableBackButton isLoading={loadingState} title={get(data, 'name', "")} subtitle="Bank Transaction"
                actions={pageActions} />
            <div className=" grid grid-cols-2 gap-3">
                <TupleCard isLoading={loadingState} title="Bank Transaction Information">
                    <TupleCardLine title="Date" value={get(data, 'date')} />
                    <TupleCardLine title="Bank Account" value={get(data, 'bank_account')} />
                    <TupleCardLine title="Deposit" value={currencyFormatter(get(data, 'deposit'))} />
                    <TupleCardLine title="WithDrawal" value={currencyFormatter(get(data, 'withdrawal'))} />
                    <TupleCardLine title="Allocated Amount" value={currencyFormatter(get(data, 'allocated_amount'))} />
                    <TupleCardLine title="Unallocated Amount" value={currencyFormatter(get(data, 'unallocated_amount'))} />
                </TupleCard>
                <TupleCard isLoading={loadingState} title="Document Information">
                    <TupleCardLine type="badge" title="Status" value={get(data, 'status')} colorSchema={get(statusColorSchema, get(data, 'status'))} />
                    <TupleCardLine title="Created On" value={dateFormatter(data?.creation)} />
                    <TupleCardLine title="Modified On" value={dateFormatter(data?.modified)} />
                    <TupleCardLine title="Owner" value={data?.owner} />
                    <TupleCardLine title="Modified By" value={data?.modified_by} />
                </TupleCard>

            </div>
            <Panel title="Payment Entries">
                <PaymentEntryTable tableData={get(data, 'payment_entries')} />
            </Panel>
        </>
    )
}

export default ViewBankTransactionPage


const statusColorSchema = {
    Pending: "yellow",
    Settled: "blue",
    Unreconciled: "red",
    Reconciled: "green",
    Cancelled: "orange"
}