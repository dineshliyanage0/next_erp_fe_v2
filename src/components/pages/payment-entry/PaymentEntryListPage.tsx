import { useNavigate } from "react-router-dom";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import PaymentEntryListDataTable from "@/components/pages/payment-entry/components/PaymentEntryListDataTable.tsx";

const PaymentEntryListPage = () => {
    const navigate = useNavigate();

    const pageActions: PageHeaderActions = [
        {
            text: "Add Payment Entry",
            onClick: () => {
                navigate("new")
            },
            buttonVariant: 'default'
        },
        {
            text: "Add Bulk Payment Entry",
            onClick: () => {
                navigate("/app/bulk-payment")
            },
            buttonVariant: 'default'
        },
        {
            text: "Payment Entry Report",
            onClick: () => {
                navigate('/app/report/payment-entries-report')
            },
            buttonVariant: 'default'
        }
    ]

    return (
        <>
            <PageHeader title="Payment Entry" subtitle="Accounting" actions={pageActions} />

            <Panel>
                <PaymentEntryListDataTable />
            </Panel>
        </>
    )
}

export default PaymentEntryListPage